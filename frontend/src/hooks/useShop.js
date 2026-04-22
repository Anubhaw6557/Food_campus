import { useQuery } from '@tanstack/react-query'
import { api } from '../services/apiClient'

export function useShop(shopId) {
    return useQuery({
        queryKey: ['shop', shopId],
        queryFn: async () => {
            const { data } = await api.get(`/shops/${shopId}/`)
            return data
        },
        enabled: !!shopId,
        staleTime: 1000 * 60 * 5, // 5 minutes
    })
}
