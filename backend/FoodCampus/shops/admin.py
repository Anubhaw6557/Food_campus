from django.contrib import admin
from .models import Shop
from menu.models import MenuItem

class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 1
    fields = ('name', 'category', 'price', 'is_available', 'preparation_time')

@admin.register(Shop)
class ShopAdmin(admin.ModelAdmin):
    list_display = ('name', 'foodcourt', 'opening_time', 'closing_time', 'is_manually_closed', 'average_rating')
    list_filter = ('foodcourt', 'is_manually_closed')
    search_fields = ('name', 'foodcourt__name')
    inlines = [MenuItemInline]
