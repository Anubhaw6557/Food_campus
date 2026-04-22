from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    email = models.EmailField(unique=True)
    ROLE_CHOICES = (
        ('STUDENT', 'Student'),
        ('DELIVERY_AGENT', 'Delivery Agent'),
        ('ADMIN', 'Admin'),
        ('SHOPKEEPER', 'Shopkeeper'),
    )
    
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='STUDENT',
        help_text="User role in the system"
    )
    
    phone_number = models.CharField(
        max_length=15,
        blank=True,
        null=True,
        help_text="Contact phone number"
    )
    
    address = models.TextField(
        blank=True,
        null=True,
        help_text="User address"
    )
    
    profile_picture = models.ImageField(
        upload_to='profile_pics/',
        blank=True,
        null=True
    )
    
    is_available = models.BooleanField(
        default=True,
        help_text="Availability status (mainly for delivery agents)"
    )

    def __str__(self):
        return f"{self.username} ({self.role})"


# ==========================================
# Signals for Automatic Profile Creation
# ==========================================
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils.crypto import get_random_string

@receiver(post_save, sender=CustomUser)
def create_or_update_user_profile(sender, instance, created, **kwargs):
    """
    Automatically create a DeliveryAgent profile if the user's role is
    set to DELIVERY_AGENT and the profile doesn't exist.
    This handles cases where an admin changes the role via Django Admin.
    """
    if instance.role == 'DELIVERY_AGENT':
        from delivery.models import DeliveryAgent
        # Check if the agent profile already exists to prevent duplicate creation errors
        if not DeliveryAgent.objects.filter(user=instance).exists():
            # Generate a unique agent_id (e.g., AGT-123456)
            unique_agent_id = f"AGT-{get_random_string(length=6).upper()}"
            
            # Ensure the generated ID is truly unique
            while DeliveryAgent.objects.filter(agent_id=unique_agent_id).exists():
                unique_agent_id = f"AGT-{get_random_string(length=6).upper()}"
                
            DeliveryAgent.objects.create(
                user=instance,
                agent_id=unique_agent_id,
                status='offline',
                is_verified=True # Automatically verify if created by admin or system
            )


class DeliveryAddress(models.Model):
    """A saved delivery address belonging to a user."""
    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='delivery_addresses'
    )
    label = models.CharField(
        max_length=50,
        default='Home',
        help_text="Short label e.g. Home, Hostel, Library"
    )
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=15)
    hostel_block = models.CharField(max_length=100)
    room_number = models.CharField(max_length=30)
    landmark = models.CharField(max_length=200, blank=True, null=True)
    instructions = models.TextField(blank=True, null=True)
    latitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True,
        help_text="GPS latitude of delivery location"
    )
    longitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True,
        help_text="GPS longitude of delivery location"
    )
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-is_default', '-created_at']

    def save(self, *args, **kwargs):
        if self.is_default:
            DeliveryAddress.objects.filter(
                user=self.user, is_default=True
            ).exclude(pk=self.pk).update(is_default=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.label} - {self.user.email}"


class Notification(models.Model):
    """In-app notifications for users."""
    user = models.ForeignKey(
        CustomUser, 
        on_delete=models.CASCADE, 
        related_name='notifications'
    )
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} for {self.user.username}"


class Favourite(models.Model):
    """User's favourite shops or food courts."""
    user = models.ForeignKey(
        CustomUser, 
        on_delete=models.CASCADE, 
        related_name='favourites'
    )
    # We use string references to avoid circular imports, 
    # assuming 'shops.Shop' and 'foodcourts.FoodCourt' exist.
    shop = models.ForeignKey(
        'shops.Shop',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='favourited_by'
    )
    food_court = models.ForeignKey(
        'foodcourts.FoodCourt',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='favourited_by'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        # Prevent duplicate identical favourites
        constraints = [
            models.UniqueConstraint(fields=['user', 'shop'], name='unique_user_shop_favourite'),
            models.UniqueConstraint(fields=['user', 'food_court'], name='unique_user_foodcourt_favourite')
        ]

    def clean(self):
        from django.core.exceptions import ValidationError
        if not self.shop and not self.food_court:
            raise ValidationError("A favourite must be either a shop or a food court.")
        if self.shop and self.food_court:
            raise ValidationError("A favourite cannot be both a shop and a food court simultaneously.")

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)

    def __str__(self):
        item = self.shop.name if self.shop else self.food_court.name
        return f"{self.user.username} favourited {item}"
