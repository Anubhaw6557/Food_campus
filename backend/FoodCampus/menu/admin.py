from django.contrib import admin
from django import forms
from .models import MenuItem, Review
from foodcourts.models import FoodCourt

class MenuItemForm(forms.ModelForm):
    food_court = forms.ModelChoiceField(
        queryset=FoodCourt.objects.all(),
        required=False,
        help_text="Step 2: Select Food Court"
    )

    class Meta:
        model = MenuItem
        fields = '__all__'

class ReviewInline(admin.TabularInline):
    model = Review
    extra = 0
    readonly_fields = ('user', 'order', 'rating', 'comment', 'created_at')
    can_delete = False
    
    def has_add_permission(self, request, obj=None):
        return False

@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    form = MenuItemForm
    list_display = ('name', 'shop', 'category', 'price', 'is_available', 'average_rating')
    list_filter = ('shop', 'category', 'is_available')
    search_fields = ('name', 'shop__name')
    inlines = [ReviewInline]
    
    fieldsets = (
        ('Hierarchy (Select Step-by-Step)', {
            'fields': ('food_court', 'shop'),
        }),
        ('Item Info', {
            'fields': ('name', 'description', 'category', 'price', 'image', 'is_available', 'preparation_time'),
        }),
        ('Stats', {
            'fields': ('average_rating', 'total_reviews'),
            'classes': ('collapse',),
        }),
    )

    class Media:
        js = ('admin/js/menu_hierarchy_v2.js',)

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('user', 'menu_item', 'rating', 'created_at')
    list_filter = ('rating', 'created_at')
