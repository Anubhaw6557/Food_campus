from rest_framework import serializers
from .models import MenuItem, Review


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'user', 'username', 'menu_item', 'rating', 'comment', 'created_at']
        read_only_fields = ['user', 'created_at']


class MenuItemSerializer(serializers.ModelSerializer):
    reviews = ReviewSerializer(many=True, read_only=True)
    shop_name = serializers.CharField(source='shop.name', read_only=True)
    isVeg = serializers.SerializerMethodField()
    isBestseller = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = '__all__'
        read_only_fields = ['average_rating', 'total_reviews']

    def get_isVeg(self, obj):
        return obj.category in ['VEG', 'VEGAN']

    def get_isBestseller(self, obj):
        return obj.average_rating >= 4.5
