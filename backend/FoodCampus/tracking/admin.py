from django.contrib import admin
from .models import DeliveryTracking, DeliveryStatusLog


@admin.register(DeliveryTracking)
class DeliveryTrackingAdmin(admin.ModelAdmin):
    list_display = ('order', 'delivery_agent', 'latitude', 'longitude', 'timestamp')
    list_filter = ('delivery_agent', 'timestamp')
    search_fields = ('order__order_number',)


@admin.register(DeliveryStatusLog)
class DeliveryStatusLogAdmin(admin.ModelAdmin):
    list_display = ('order', 'old_status', 'new_status', 'changed_by', 'timestamp')
    list_filter = ('new_status', 'timestamp')
    search_fields = ('order__order_number',)
