from django.db import models
from django.utils import timezone
from datetime import time
from django.conf import settings

class Shop(models.Model):
    """
    Shop inside a food court with open/close logic
    Example: Chai Stall, Maggi Corner
    """
    
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='shops_owned',
        limit_choices_to={'role': 'SHOPKEEPER'},
        help_text="The shopkeeper who owns this shop"
    )
    
    name = models.CharField(
        max_length=200,
        help_text="Name of the shop"
    )
    
    foodcourt = models.ForeignKey(
        'foodcourts.FoodCourt',
        on_delete=models.CASCADE,
        related_name='shops',
        null=True,
        blank=True,
        help_text="Food court this shop belongs to"
    )
    
    cuisine = models.CharField(
        max_length=100,
        blank=True,
        default='',
        help_text="Type of cuisine (e.g., South Indian, Fast Food)"
    )
    
    delivery_time = models.CharField(
        max_length=50,
        blank=True,
        default='20-30 min',
        help_text="Estimated delivery time (e.g., 20-30 min)"
    )
    
    description = models.TextField(
        blank=True,
        null=True,
        help_text="Brief description"
    )
    
    image = models.ImageField(
        upload_to='shops/',
        blank=True,
        null=True,
        help_text="Shop image"
    )
    
    opening_time = models.TimeField(
        default=time(8, 0),
        help_text="Shop opening time (e.g., 08:00)"
    )
    
    closing_time = models.TimeField(
        default=time(22, 0),
        help_text="Shop closing time (e.g., 22:00)"
    )
    
    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        help_text="GPS latitude of shop location"
    )
    
    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        help_text="GPS longitude of shop location"
    )
    
    is_manually_closed = models.BooleanField(
        default=False,
        help_text="Admin can manually close shop"
    )
    
    average_rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=0.00,
        help_text="Average rating from reviews"
    )
    
    total_orders = models.IntegerField(
        default=0,
        help_text="Total number of orders"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Shop'
        verbose_name_plural = 'Shops'
        ordering = ['foodcourt', 'name']
        unique_together = ['name', 'foodcourt']
    
    def __str__(self):
        return f"{self.name} - {self.foodcourt.name}"
    
    def is_open(self):
        """
        Returns True if shop is currently open
        (Modified: Currently hardcoded to always be open)
        """
        return True
    
    def get_status(self):
        """Returns human-readable status"""
        if self.is_manually_closed:
            return "Closed by Admin"
        elif self.is_open():
            return "Open"
        else:
            return "Closed"
