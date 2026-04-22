import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '../services/apiClient'
import { toast } from 'sonner'

// ─── Orders ───────────────────────────────────────────────────────────────────

export function useOrders(params = {}) {
    return useQuery({
        queryKey: ['orders', params],
        queryFn: async () => {
            const { data } = await api.get('/orders/', { params })
            return Array.isArray(data.results) ? data.results : data
        },
        refetchInterval: 5000, // Keep list views synced and actively tracking
    })
}

export function useOrder(orderId) {
    return useQuery({
        queryKey: ['order', orderId],
        queryFn: async () => {
            const { data } = await api.get(`/orders/${orderId}/`)
            return data
        },
        enabled: !!orderId,
        refetchInterval: 5000, // Poll every 5s for real-time tracking
    })
}

export function useCreateOrder() {
    return useMutation({
        mutationFn: async (payload) => {
            const { data } = await api.post('/orders/', payload)
            return data
        },
        onError: (error) => {
            const msg = error.response?.data?.detail || "Failed to create order."
            toast.error(msg)
        },
    })
}

// ─── Payments ─────────────────────────────────────────────────────────────────

export function useCreateRazorpayOrder() {
    return useMutation({
        mutationFn: async (orderId) => {
            // Adjusted route to match user spec
            const { data } = await api.post('/payments/create-order/', { order_id: orderId })
            return data
        },
        onError: () => {
            toast.error("Failed to initialize payment gateway.")
        }
    })
}

export function useVerifyPayment() {
    return useMutation({
        mutationFn: async (payload) => {
            // Adjusted route: POST /payments/verify-payment/
            const { data } = await api.post('/payments/verify-payment/', payload)
            return data
        },
        onError: () => {
            toast.error("Payment verification failed. If money was deducted, it will be refunded.")
        }
    })
}
