import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import apiClient from '../services/apiClient'

export function useCancelOrder() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (orderId) => {
            const res = await apiClient.post(`/orders/${orderId}/cancel/`)
            return res.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] })
            toast.success("Order cancelled successfully")
        },
        onError: (error) => {
            toast.error(error?.response?.data?.error || "Failed to cancel order")
        }
    })
}
