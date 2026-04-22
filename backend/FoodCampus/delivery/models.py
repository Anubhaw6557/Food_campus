from django.db import models
from django.conf import settings

class DeliveryAgent(models.Model):
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('busy', 'Busy'),
        ('offline', 'Offline'),
    ]
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE,
        related_name='agent_profile'
    )
    agent_id = models.CharField(max_length=20, unique=True)  
    vehicle_type = models.CharField(max_length=50, blank=True)  
    vehicle_number = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='offline')
    is_verified = models.BooleanField(default=False)
    total_deliveries = models.PositiveIntegerField(default=0)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=5.00)
    current_latitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    current_longitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.agent_id} - {self.user.get_full_name()}"

    class Meta:
        verbose_name = "Delivery Agent"
        verbose_name_plural = "Delivery Agents"


class AgentOrderAssignment(models.Model):
    STATUS_CHOICES = [
        ('assigned', 'Assigned'),
        ('accepted', 'Accepted'),
        ('preparing', 'Preparing'),
        ('ready_for_pickup', 'Ready for Pickup'),
        ('rejected', 'Rejected'),
        ('picked_up', 'Picked Up'),
        ('out_for_delivery', 'Out for Delivery'),
        ('delivered', 'Delivered'),
        ('failed', 'Failed'),
    ]
    agent = models.ForeignKey(
        DeliveryAgent, on_delete=models.SET_NULL, null=True,
        related_name='assignments'
    )
    order = models.OneToOneField(
        'orders.Order', on_delete=models.CASCADE,
        related_name='delivery_assignment'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='assigned')
    assigned_at = models.DateTimeField(auto_now_add=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    picked_up_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)
    delivery_proof_image = models.ImageField(
        upload_to='delivery_proofs/', null=True, blank=True
    )
    customer_otp = models.CharField(max_length=6, blank=True)  # OTP on delivery
    notes = models.TextField(blank=True)

    def __str__(self):
        return f"Order #{self.order.id} → {self.agent}"

    class Meta:
        verbose_name = "Agent Order Assignment"
        verbose_name_plural = "Agent Order Assignments"


class AgentEarnings(models.Model):
    agent = models.ForeignKey(
        DeliveryAgent, on_delete=models.CASCADE, related_name='earnings'
    )
    assignment = models.OneToOneField(
        AgentOrderAssignment, on_delete=models.CASCADE
    )
    base_amount = models.DecimalField(max_digits=8, decimal_places=2)
    bonus_amount = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=8, decimal_places=2)
    is_paid = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.agent} - ₹{self.total_amount}"

    class Meta:
        verbose_name = "Agent Earning"
        verbose_name_plural = "Agent Earnings"