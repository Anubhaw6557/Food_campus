from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.conf import settings
from decimal import Decimal

class MenuItem(models.Model):
    """
    Menu item in a shop
    """
    
    CATEGORY_CHOICES = (
        ('VEG', 'Vegetarian'),
        ('NON_VEG', 'Non-Vegetarian'),
        ('VEGAN', 'Vegan'),
        ('BEVERAGE', 'Beverage'),
        ('DESSERT', 'Dessert'),
    )
    
    food_court = models.ForeignKey(
        'foodcourts.FoodCourt',
        on_delete=models.CASCADE,
        related_name='menu_items',
        null=True,
        blank=True,
        help_text="Food court this item belongs to"
    )

    shop = models.ForeignKey(
        'shops.Shop',
        on_delete=models.CASCADE,
        related_name='menu_items',
        help_text="Shop this item belongs to"
    )
    
    name = models.CharField(
        max_length=200,
        help_text="Name of the item"
    )
    
    description = models.TextField(
        blank=True,
        null=True,
        help_text="Item description"
    )
    
    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        default='VEG'
    )
    
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        help_text="Price in INR"
    )
    
    image = models.ImageField(
        upload_to='menu/',
        blank=True,
        null=True,
        help_text="Item image"
    )
    
    is_available = models.BooleanField(
        default=True,
        help_text="Is this item currently available?"
    )
    
    preparation_time = models.IntegerField(
        default=15,
        help_text="Estimated preparation time in minutes"
    )
    
    average_rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=0.00
    )
    
    total_reviews = models.IntegerField(
        default=0
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Menu Item'
        verbose_name_plural = 'Menu Items'
        ordering = ['shop', 'name']
    
    def __str__(self):
        return f"{self.name} - {self.shop.name}"
    
    def update_rating(self):
        """Recalculate average rating"""
        from django.db.models import Avg, Count
        result = self.reviews.aggregate(
            avg_rating=Avg('rating'),
            count=Count('id')
        )
        self.average_rating = result['avg_rating'] if result['avg_rating'] else 0.00
        self.total_reviews = result['count']
        self.save()


class Review(models.Model):
    """
    Student reviews for menu items
    """
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    
    menu_item = models.ForeignKey(
        MenuItem,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    
    order = models.ForeignKey(
        'orders.Order',
        on_delete=models.CASCADE,
        related_name='reviews',
        null=True,
        blank=True
    )
    
    rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Rating from 1 to 5"
    )
    
    comment = models.TextField(
        blank=True,
        null=True,
        help_text="Optional comment"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Review'
        verbose_name_plural = 'Reviews'
        ordering = ['-created_at']
        unique_together = ['user', 'menu_item', 'order']
    
    def __str__(self):
        return f"{self.user.username} - {self.menu_item.name} - {self.rating}*"
    
    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Update menu item rating
        self.menu_item.update_rating()
