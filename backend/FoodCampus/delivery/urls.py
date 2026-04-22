from django.urls import path
from . import views

urlpatterns = [
    # ── Admin / list endpoints ─────────────────────────────────────────────────
    path('agents/', views.get_agents),
    path('agents/<int:pk>/', views.get_agent),
    path('agents/<int:pk>/update-status/', views.update_agent_status),
    path('agents/<int:pk>/location/', views.update_agent_location),
    path('assign-order/', views.assign_order),

    # ── "Me" shortcuts (no PK needed) ─────────────────────────────────────────
    path('agents/me/status/', views.get_my_status),              # GET
    path('agents/me/update-status/', views.update_my_status),    # PATCH

    # ── Assignments ────────────────────────────────────────────────────────────
    path('assignments/', views.get_agent_assignments),                          # GET list
    path('assignments/<int:pk>/', views.get_assignment_detail),                 # GET detail
    path('assignments/<int:pk>/update/', views.update_assignment_status),       # PATCH status
    path('assignments/<int:pk>/location/', views.update_assignment_live_location),  # POST GPS

    # ── Agent-level aggregates ─────────────────────────────────────────────────
    path('dashboard/', views.get_agent_dashboard),
    path('history/', views.get_agent_history),
    path('earnings/', views.get_agent_earnings),
    
    # ── Open Orders broadcasting network ───────────────────────────────────────
    path('available-orders/', views.get_available_orders),
    path('orders/<int:order_id>/accept/', views.accept_available_order),
    path('orders/<int:order_id>/reject/', views.reject_available_order),
]
