import { useQuery } from '@tanstack/react-query'
import { api } from '../services/apiClient'

export function usePopularItems() {
    return useQuery({
        queryKey: ['menu', 'popular'],
        queryFn: async () => {
            const { data } = await api.get('/menu/popular/')
            // Handle Django Rest Framework pagination format if present
            return Array.isArray(data.results) ? data.results : data
        },
        staleTime: 1000 * 60 * 10, // 10 minutes cache
    })
}

export function useShopMenu(shopId) {
    return useQuery({
        queryKey: ['menu', 'shop', shopId],
        queryFn: async () => {
            const { data } = await api.get('/menu/', { params: { shop_id: shopId } })
            return Array.isArray(data.results) ? data.results : data
        },
        enabled: !!shopId,
    })
}
