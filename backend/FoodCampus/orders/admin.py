from django.contrib import admin
from .models import Order, OrderItem

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('price_at_order',)

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user', 'shop', 'delivery_agent', 'status', 'total_price', 'payment_status', 'placed_at')
    list_filter = ('status', 'payment_status', 'shop', 'delivery_agent', 'placed_at')
    search_fields = ('order_number', 'user__username', 'contact_number', 'delivery_agent__username')
    inlines = [OrderItemInline]
    readonly_fields = ('order_number', 'placed_at', 'accepted_at', 'picked_at', 'delivered_at', 'cancelled_at')
