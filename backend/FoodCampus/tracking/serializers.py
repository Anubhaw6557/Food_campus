from rest_framework import serializers
from .models import DeliveryTracking, DeliveryStatusLog


class DeliveryTrackingSerializer(serializers.ModelSerializer):
    delivery_agent_name = serializers.CharField(source='delivery_agent.username', read_only=True)

    class Meta:
        model = DeliveryTracking
        fields = ['id', 'order', 'delivery_agent', 'delivery_agent_name', 'latitude', 'longitude', 'timestamp']


class DeliveryStatusLogSerializer(serializers.ModelSerializer):
    changed_by_username = serializers.CharField(source='changed_by.username', read_only=True)

    class Meta:
        model = DeliveryStatusLog
        fields = ['id', 'order', 'old_status', 'new_status', 'changed_by', 'changed_by_username', 'timestamp']
