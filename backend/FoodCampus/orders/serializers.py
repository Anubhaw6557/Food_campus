from rest_framework import serializers
from .models import Order, OrderItem
from menu.serializers import MenuItemSerializer
from shops.models import Shop
import random


class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_details = MenuItemSerializer(source='menu_item', read_only=True)
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item', 'menu_item_details', 'quantity', 'price_at_order', 'special_instructions', 'subtotal']
        read_only_fields = ['price_at_order']

    def get_subtotal(self, obj):
        return obj.get_subtotal()



class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user = serializers.StringRelatedField(read_only=True)
    shop_name = serializers.SerializerMethodField()
    food_court_name = serializers.SerializerMethodField()
    items_count = serializers.SerializerMethodField()
    assignment = serializers.SerializerMethodField()
    delivery_coords = serializers.SerializerMethodField()
    
    # Allow delivery_address and contact_number to be optional in the request
    delivery_address = serializers.CharField(required=False)
    contact_number = serializers.CharField(required=False)
    shop = serializers.PrimaryKeyRelatedField(queryset=Shop.objects.all(), required=False)

    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ['order_number', 'user', 'total_price', 'delivery_fee', 'status', 'placed_at']

    def get_shop_name(self, obj):
        if obj.shop:
            return obj.shop.name
        return "Food Campus"

    def get_food_court_name(self, obj):
        try:
            if obj.shop and obj.shop.food_court:
                return obj.shop.food_court.name
        except AttributeError:
            pass
        return "Main Campus"

    def get_items_count(self, obj):
        return obj.items.count()

    def get_assignment(self, obj):
        # Return the active assignment details (primarily the OTP)
        # We wrap in try block in case the related_name changes or isn't prefetched
        try:
            assignment = getattr(obj, 'delivery_assignment', None)
            
            if assignment:
                return {
                    "customer_otp": assignment.customer_otp,
                    "status": assignment.status
                }
        except Exception:
            pass
        return None

    def get_delivery_coords(self, obj):
        if obj.delivery_latitude and obj.delivery_longitude:
            return {
                "latitude": float(obj.delivery_latitude),
                "longitude": float(obj.delivery_longitude)
            }
        return None

    def create(self, validated_data):
        items_data = self.context.get('items_data', [])
        request = self.context.get('request')
        user = request.user
        
        # Check authentication - provide a better error if missing
        if not user or not user.is_authenticated:
            # For debugging/dev purposes, we might want to check why auth is failing
            raise serializers.ValidationError({"error": "Session expired or user not logged in. Please log in again."})

        if not items_data or len(items_data) == 0:
            raise serializers.ValidationError({"error": "No items in cart to place an order."})

        from menu.models import MenuItem
        from decimal import Decimal, ROUND_HALF_UP
        
        # 1. First Pass: Validate items and calculate base subtotal
        subtotal = Decimal('0.00')
        valid_items_data = []
        
        for item_data in items_data:
            try:
                # Support both 'id' (frontend style) and 'menu_item' (serializer style)
                menu_item_id = item_data.get('id') or item_data.get('menu_item')
                if not menu_item_id:
                    continue
                menu_item = MenuItem.objects.get(id=menu_item_id)
                quantity = int(item_data.get('quantity', 1))
                
                valid_items_data.append({
                    'menu_item': menu_item,
                    'quantity': quantity,
                    'special_instructions': item_data.get('special_instructions', '')
                })
                subtotal += (menu_item.price * quantity)
            except MenuItem.DoesNotExist:
                raise serializers.ValidationError({"error": f"Item with ID {menu_item_id} not found."})
            except Exception as e:
                continue

        if not valid_items_data:
            raise serializers.ValidationError({"error": "No valid items selected."})

        # 2. Determine Shop (from first item)
        if 'shop' not in validated_data:
            validated_data['shop'] = valid_items_data[0]['menu_item'].shop

        # 3. Calculate Fees and Taxes (matching frontend logic)
        delivery_fee = Decimal('0.00') if subtotal > Decimal('200.00') else Decimal('20.00')
        tax = (subtotal * Decimal('0.05')).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        final_total = subtotal + delivery_fee + tax

        # 4. Handle default delivery/contact info/instructions
        if 'delivery_address' not in validated_data:
            address = request.data.get('delivery_location') or getattr(user, 'address', 'Campus Delivery')
            validated_data['delivery_address'] = address if address else 'Campus Delivery'

        if 'contact_number' not in validated_data:
            phone = getattr(user, 'phone_number', '0000000000')
            validated_data['contact_number'] = phone if phone else '0000000000'

        if 'delivery_instructions' not in validated_data:
            validated_data['delivery_instructions'] = request.data.get('special_instructions', '')

        if 'payment_method' not in validated_data:
            validated_data['payment_method'] = request.data.get('payment_method', 'COD')

        # Capture incoming delivery coordinates
        if 'delivery_latitude' in request.data:
            validated_data['delivery_latitude'] = request.data.get('delivery_latitude')
        if 'delivery_longitude' in request.data:
            validated_data['delivery_longitude'] = request.data.get('delivery_longitude')

        # 5. Create Order
        try:
            order = Order.objects.create(
                user=user,
                total_price=final_total,
                delivery_fee=delivery_fee,
                **validated_data
            )
            
            # 6. Create Order Items
            for item in valid_items_data:
                OrderItem.objects.create(
                    order=order,
                    menu_item=item['menu_item'],
                    quantity=item['quantity'],
                    special_instructions=item['special_instructions'],
                    price_at_order=item['menu_item'].price
                )



            return order
        except Exception as e:
            raise serializers.ValidationError({"error": f"Order creation failed: {str(e)}"})
