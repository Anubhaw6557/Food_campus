from rest_framework import serializers
from .models import Shop


class ShopSerializer(serializers.ModelSerializer):
    status = serializers.SerializerMethodField()
    rating = serializers.DecimalField(source='average_rating', read_only=True, max_digits=3, decimal_places=2)
    review_count = serializers.IntegerField(default=0, read_only=True)
    is_open = serializers.SerializerMethodField()
    foodcourt_name = serializers.CharField(source='foodcourt.name', read_only=True, default='')

    class Meta:
        model = Shop
        fields = [
            'id', 'name', 'cuisine', 'foodcourt', 'foodcourt_name', 'description', 'image',
            'opening_time', 'closing_time', 'delivery_time',
            'latitude', 'longitude',
            'status', 'rating', 'review_count', 'is_open', 'total_orders',
            'is_manually_closed'
        ]
        read_only_fields = ['average_rating', 'total_orders']

    def get_is_open(self, obj):
        return obj.is_open()

    def get_status(self, obj):
        return obj.get_status()