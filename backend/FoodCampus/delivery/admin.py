from django.contrib import admin
from .models import DeliveryAgent, AgentOrderAssignment, AgentEarnings

@admin.register(DeliveryAgent)
class DeliveryAgentAdmin(admin.ModelAdmin):
    list_display = ('agent_id', 'user', 'status', 'is_verified', 'total_deliveries', 'rating')
    list_filter = ('status', 'is_verified')
    search_fields = ('agent_id', 'user__username', 'vehicle_number')

@admin.register(AgentOrderAssignment)
class AgentOrderAssignmentAdmin(admin.ModelAdmin):
    list_display = ('order', 'agent', 'status', 'assigned_at', 'delivered_at')
    list_filter = ('status', 'assigned_at')
    search_fields = ('order__order_number', 'agent__agent_id', 'agent__user__username')
    readonly_fields = ('assigned_at', 'accepted_at', 'picked_up_at', 'delivered_at')

@admin.register(AgentEarnings)
class AgentEarningsAdmin(admin.ModelAdmin):
    list_display = ('agent', 'assignment', 'base_amount', 'bonus_amount', 'total_amount', 'is_paid', 'created_at')
    list_filter = ('is_paid', 'created_at')
    search_fields = ('agent__agent_id', 'agent__user__username', 'assignment__order__order_number')
