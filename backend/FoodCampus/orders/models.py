from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator
from django.utils import timezone

class Order(models.Model):
    """
    Main Order model - tracks complete order lifecycle
    """
    
    STATUS_CHOICES = (
        ('PLACED', 'Order Placed'),
        ('PENDING', 'Pending Approval'),
        ('ACCEPTED', 'Accepted by Agent'),
        ('PREPARING', 'Preparing'),
        ('READY', 'Ready for Pickup'),
        ('PICKED', 'Picked Up'),
        ('OUT_FOR_DELIVERY', 'Out for Delivery'),
        ('DELIVERED', 'Delivered'),
        ('CANCELLED', 'Cancelled'),
    )
    
    PAYMENT_METHOD_CHOICES = (
        ('COD', 'Cash on Delivery'),
        ('ONLINE', 'Online Payment'),
    )
    
    PAYMENT_STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('PAID', 'Paid'),
        ('FAILED', 'Failed'),
    )
    
    # Identification
    order_number = models.CharField(
        max_length=20,
        unique=True,
        help_text="Unique order number"
    )
    
    # Relationships
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='orders'
    )
    
    shop = models.ForeignKey(
        'shops.Shop',
        on_delete=models.CASCADE,
        related_name='orders'
    )
    
    delivery_agent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='deliveries'
    )
    
    # Order Status
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PLACED'
    )
    
    # Pricing
    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )
    
    delivery_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00
    )
    
    # Payment
    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_METHOD_CHOICES,
        default='COD'
    )
    
    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default='PENDING'
    )
    
    razorpay_order_id = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )
    
    razorpay_payment_id = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )
    
    # Delivery Info
    delivery_address = models.TextField(
        help_text="Complete delivery address"
    )
    
    contact_number = models.CharField(
        max_length=15,
        help_text="Contact number"
    )
    
    delivery_instructions = models.TextField(
        blank=True,
        null=True
    )
    
    delivery_latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        help_text="GPS latitude for delivery drop-off"
    )
    
    delivery_longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        help_text="GPS longitude for delivery drop-off"
    )
    
    # Timestamps
    placed_at = models.DateTimeField(auto_now_add=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    picked_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Order'
        verbose_name_plural = 'Orders'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Order {self.order_number}"
    
    def save(self, *args, **kwargs):
        # Generate unique order number
        if not self.order_number:
            from datetime import datetime
            timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
            self.order_number = f"ORD{timestamp}{self.user.id}"
        
        # Update timestamps
        if self.status == 'ACCEPTED' and not self.accepted_at:
            self.accepted_at = timezone.now()
        elif self.status == 'PICKED' and not self.picked_at:
            self.picked_at = timezone.now()
        elif self.status == 'DELIVERED' and not self.delivered_at:
            self.delivered_at = timezone.now()
        elif self.status == 'CANCELLED' and not self.cancelled_at:
            self.cancelled_at = timezone.now()
        
        super().save(*args, **kwargs)


class OrderItem(models.Model):
    """
    Individual items in an order
    """
    
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )
    
    menu_item = models.ForeignKey(
        'menu.MenuItem',
        on_delete=models.CASCADE
    )
    
    quantity = models.IntegerField(
        validators=[MinValueValidator(1)]
    )
    
    price_at_order = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        help_text="Price at time of order"
    )
    
    special_instructions = models.TextField(
        blank=True,
        null=True
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Order Item'
        verbose_name_plural = 'Order Items'
    
    def __str__(self):
        return f"{self.quantity}x {self.menu_item.name}"
    
    def get_subtotal(self):
        return self.quantity * self.price_at_order
    
    def save(self, *args, **kwargs):
        # Store current price if not set
        if not self.price_at_order:
            self.price_at_order = self.menu_item.price
        super().save(*args, **kwargs)
