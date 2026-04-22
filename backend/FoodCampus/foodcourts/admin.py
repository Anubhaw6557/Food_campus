from django.contrib import admin
from .models import FoodCourt
from shops.models import Shop

class ShopInline(admin.TabularInline):
    model = Shop
    extra = 1
    fields = ('name', 'opening_time', 'closing_time', 'is_manually_closed')

@admin.register(FoodCourt)
class FoodCourtAdmin(admin.ModelAdmin):
    list_display = ('name', 'location', 'is_active', 'created_at')
    list_filter = ('is_active',)
    search_fields = ('name', 'location')
    inlines = [ShopInline]
