import { useQuery } from '@tanstack/react-query'
import { api } from '../services/apiClient'

export function useTracking(orderId, orderStatus) {
    return useQuery({
        queryKey: ['tracking', orderId],
        queryFn: async () => {
            const { data } = await api.get(`/tracking/?order=${orderId}`)
            // Expected: Array of objects [{ latitude, longitude, timestamp }, ...]
            return Array.isArray(data) ? data : data?.results || []
        },
        refetchInterval: 5000, // Poll every 5 seconds
        enabled: !!orderId && orderStatus === 'OUT_FOR_DELIVERY',
    })
}
