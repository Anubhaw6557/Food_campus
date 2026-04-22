from rest_framework import serializers
from .models import Payment

class PaymentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'id',
            'user',
            'user_name',
            'order',
            'order_number',
            'amount',
            'razorpay_order_id',
            'razorpay_payment_id',
            'razorpay_signature',
            'transaction_id',
            'status',
            'payment_method',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['user', 'created_at', 'updated_at']