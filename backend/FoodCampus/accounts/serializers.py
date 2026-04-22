from rest_framework import serializers
from .models import CustomUser, DeliveryAddress, Notification, Favourite


class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    agent_profile_id = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'password', 'first_name', 'last_name',
            'role', 'phone_number', 'address', 'profile_picture', 'is_available',
            'is_active', 'date_joined',
            'name', 'agent_profile_id',
        ]
        read_only_fields = ['date_joined']
        extra_kwargs = {
            'password': {'write_only': True},
            'username': {'required': False}
        }

    def get_name(self, obj):
        if obj.first_name or obj.last_name:
            return f"{obj.first_name} {obj.last_name}".strip()
        return obj.username

    def get_agent_profile_id(self, obj):
        """Return the DeliveryAgent PK if this user has an agent profile, else None."""
        try:
            return obj.agent_profile.id
        except Exception:
            return None

    def create(self, validated_data):
        password = validated_data.pop('password')
        if 'username' not in validated_data or not validated_data['username']:
            email = validated_data.get('email', '')
            base_username = email.split('@')[0] if email else 'user'
            import random
            username = base_username
            while CustomUser.objects.filter(username=username).exists():
                username = f"{base_username}{random.randint(1000, 9999)}"
            validated_data['username'] = username
        user = CustomUser(**validated_data)
        user.set_password(password)
        user.save()
        return user


class DeliveryAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliveryAddress
        fields = [
            'id', 'label', 'full_name', 'phone',
            'hostel_block', 'room_number', 'landmark',
            'instructions', 'latitude', 'longitude',
            'is_default', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']


class FavouriteSerializer(serializers.ModelSerializer):
    shop_details = serializers.SerializerMethodField(read_only=True)
    food_court_details = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Favourite
        fields = ['id', 'shop', 'food_court', 'shop_details', 'food_court_details', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_shop_details(self, obj):
        if obj.shop:
            from shops.serializers import ShopSerializer
            return ShopSerializer(obj.shop).data
        return None

    def get_food_court_details(self, obj):
        if obj.food_court:
            from foodcourts.serializers import FoodCourtSerializer
            return FoodCourtSerializer(obj.food_court).data
        return None
