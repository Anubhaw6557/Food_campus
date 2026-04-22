from rest_framework import serializers
from .models import DeliveryAgent, AgentOrderAssignment, AgentEarnings
from django.contrib.auth import get_user_model

User = get_user_model()

# Lazy import to avoid circular dependency
def get_order_serializer():
    from orders.serializers import OrderSerializer
    return OrderSerializer

class DeliveryAgentSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.get_full_name', read_only=True)
    phone = serializers.CharField(source='user.phone_number', read_only=True)

    class Meta:
        model = DeliveryAgent
        fields = [
            'id', 'user', 'name', 'phone', 'agent_id', 'vehicle_type', 
            'vehicle_number', 'status', 'is_verified', 'total_deliveries', 
            'rating', 'current_latitude', 'current_longitude', 'created_at'
        ]
        read_only_fields = ['is_verified', 'total_deliveries', 'rating', 'created_at']

class AgentOrderAssignmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='order.user.get_full_name', read_only=True)
    student_phone = serializers.CharField(source='order.user.phone_number', read_only=True)
    delivery_address = serializers.CharField(source='order.delivery_address', read_only=True)
    shop_name = serializers.CharField(source='order.shop.name', read_only=True)
    order = serializers.SerializerMethodField()

    class Meta:
        model = AgentOrderAssignment
        fields = [
            'id', 'agent', 'order', 'status', 'assigned_at', 'accepted_at',
            'picked_up_at', 'delivered_at', 'rejection_reason',
            'delivery_proof_image', 'customer_otp', 'notes',
            'student_name', 'student_phone', 'delivery_address', 'shop_name'
        ]
        read_only_fields = ['assigned_at', 'customer_otp']

    def get_order(self, obj):
        """Return full order data (nested) so the Agent Dashboard gets all details."""
        try:
            OrderSerializer = get_order_serializer()
            return OrderSerializer(obj.order).data
        except Exception:
            return obj.order_id  # Fall back to ID if anything breaks

class AgentEarningsSerializer(serializers.ModelSerializer):
    class Meta:
        model = AgentEarnings
        fields = '__all__'
        read_only_fields = ['created_at']
