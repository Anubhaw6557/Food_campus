from django.db import models


class FoodCourt(models.Model):
    """
    Represents a food court on campus
    Example: BH1 Food Court, GM Food Court
    """
    
    name = models.CharField(
        max_length=200,
        unique=True,
        help_text="Name of the food court"
    )


    location = models.CharField(
        max_length=300,
        help_text="Physical location on campus"
    )
    
    description = models.TextField(
        blank=True,
        null=True,
        help_text="Brief description of the food court"
    )
    
    image = models.ImageField(
        upload_to='foodcourts/',
        blank=True,
        null=True,
        help_text="Food court image"
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text="Is this food court currently active?"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Food Court'
        verbose_name_plural = 'Food Courts'
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    def get_active_shops_count(self):
        """Returns count of active shops"""
        return self.shops.filter(is_manually_closed=False).count()
    
    def get_total_shops(self):
        """Returns total shops"""
        return self.shops.count()
