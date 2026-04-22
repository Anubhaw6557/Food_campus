from rest_framework import serializers
from .models import FoodCourt


class FoodCourtSerializer(serializers.ModelSerializer):
    # 🔴 FIX: Use method field that we'll annotate in views
    shop_count = serializers.IntegerField(read_only=True, default=0)
    is_open = serializers.BooleanField(source='is_active', read_only=True)

    class Meta:
        model = FoodCourt
        fields = ['id', 'name', 'location', 'description', 'image', 'is_active',
                  'is_open', 'shop_count', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']