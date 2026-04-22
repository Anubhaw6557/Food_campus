import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/apiClient'
import { toast } from 'sonner'
import useAuthStore from '../stores/useAuthStore'

// ── Agent Status ──────────────────────────────────────────────────────────────

/**
 * GET /api/delivery/agents/me/status/
 * Returns { id, status, active_deliveries, today_earnings, rating }
 */
export function useAgentStatus() {
    const { user } = useAuthStore()

    return useQuery({
        queryKey: ['agentStatus'],
        queryFn: async () => {
            const { data } = await api.get('/delivery/agents/me/status/')
            return data
        },
        enabled: !!user && user.role === 'DELIVERY_AGENT',
        staleTime: 30_000,
    })
}

/**
 * PATCH /api/delivery/agents/me/update-status/
 * payload: { status: 'available' | 'busy' | 'offline' }
 */
export function useUpdateAgentStatus() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (statusPayload) => {
            const { data } = await api.patch('/delivery/agents/me/update-status/', statusPayload)
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['agentStatus'] })
            queryClient.invalidateQueries({ queryKey: ['agentDashboard'] })
            toast.success('Status updated')
        },
        onError: () => {
            toast.error('Failed to update status')
        },
    })
}

// ── Agent Assignments ─────────────────────────────────────────────────────────

/**
 * GET /api/delivery/assignments/
 * List of all assignments for the currently logged-in agent.
 */
export function useAgentDeliveries(params = {}) {
    return useQuery({
        queryKey: ['agentDeliveries', params],
        queryFn: async () => {
            const { data } = await api.get('/delivery/assignments/', { params })
            return Array.isArray(data.results) ? data.results : Array.isArray(data) ? data : []
        },
        refetchInterval: 5000, // Poll active assignments 
    })
}

/**
 * GET /api/delivery/assignments/<id>/
 * Single assignment detail.
 */
export function useAgentDelivery(assignmentId) {
    return useQuery({
        queryKey: ['agentDelivery', assignmentId],
        queryFn: async () => {
            const { data } = await api.get(`/delivery/assignments/${assignmentId}/`)
            return data
        },
        enabled: !!assignmentId,
        refetchInterval: 5000,
    })
}

/**
 * PATCH /api/delivery/assignments/<id>/update/
 * Update assignment status (e.g. accepted → picked_up → delivered + OTP)
 */
export function useUpdateDeliveryStatus() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async ({ assignmentId, payload }) => {
            const { data } = await api.patch(`/delivery/assignments/${assignmentId}/update/`, payload)
            return data
        },
        onSuccess: (_, { assignmentId }) => {
            queryClient.invalidateQueries({ queryKey: ['agentDelivery', assignmentId] })
            queryClient.invalidateQueries({ queryKey: ['agentDeliveries'] })
            queryClient.invalidateQueries({ queryKey: ['agentStatus'] })
        },
        onError: () => {
            toast.error('Failed to update delivery status')
        },
    })
}

/**
 * POST /api/delivery/assignments/<id>/location/
 * Push a live GPS coordinate for this assignment.
 * payload: { latitude, longitude }
 */
export function useUpdateLiveLocation() {
    return useMutation({
        mutationFn: async ({ assignmentId, latitude, longitude }) => {
            const { data } = await api.post(`/delivery/assignments/${assignmentId}/location/`, {
                latitude,
                longitude,
            })
            return data
        },
        // Silently fail — location pings shouldn't disrupt the UX
        onError: () => { },
    })
}

/**
 * GET /api/delivery/available-orders/
 * Polls every 15s — powers the new-order notification badge on the Agent Dashboard.
 */
export function useAgentPendingOrders() {
    const { user } = useAuthStore()
    return useQuery({
        queryKey: ['agentPendingOrders'],
        queryFn: async () => {
            const { data } = await api.get('/delivery/available-orders/')
            return Array.isArray(data.results) ? data.results : Array.isArray(data) ? data : []
        },
        enabled: !!user && user.role === 'DELIVERY_AGENT',
        refetchInterval: 15_000,
    })
}

/**
 * Accept an assignment — POST /api/delivery/orders/<id>/accept/
 * Note: Our mocked assignment struct in get_available_orders returns "new_{order_id}"
 * We need to extract the real order ID before hitting the endpoint.
 */
export function useAcceptAssignment() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (mockAssignmentId) => {
            // mockAssignmentId looks like "new_42", so we extract "42"
            const orderId = String(mockAssignmentId).replace('new_', '')
            const { data } = await api.post(`/delivery/orders/${orderId}/accept/`)
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['agentPendingOrders'] })
            // Use exact invalidate matching for dashboard listener
            queryClient.invalidateQueries({ queryKey: ['agentDeliveries'] })
            queryClient.invalidateQueries({ queryKey: ['agentDeliveries', { active: 'true' }] })
            queryClient.invalidateQueries({ queryKey: ['agentStatus'] })
            toast.success('Order accepted! Head to the pickup location.')
        },
        onError: (err) => toast.error(err.response?.data?.error || 'Failed to accept order'),
    })
}

/**
 * Reject an assignment — POST /api/delivery/orders/<id>/reject/
 */
export function useRejectAssignment() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (mockAssignmentId) => {
            const orderId = String(mockAssignmentId).replace('new_', '')
            const { data } = await api.post(`/delivery/orders/${orderId}/reject/`)
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['agentPendingOrders'] })
            toast.info('Order declined.')
        },
        onError: (err) => toast.error(err.response?.data?.error || 'Failed to reject order'),
    })
}
