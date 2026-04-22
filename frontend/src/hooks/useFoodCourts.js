import { useQuery } from '@tanstack/react-query'
import { api } from '../services/apiClient'

export function useFoodCourts(params = {}) {
    return useQuery({
        queryKey: ['foodcourts', params],
        queryFn: async () => {
            const { data } = await api.get('/foodcourts/', { params })
            // Often DRF list endpoints return { count, next, previous, results }
            // If so, return data.results. Otherwise return data directly.
            return data.results !== undefined ? data.results : data
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
    })
}

export function useFoodCourt(id) {
    return useQuery({
        queryKey: ['foodcourt', id],
        queryFn: async () => {
            const { data } = await api.get(`/foodcourts/${id}/`)
            return data
        },
        enabled: !!id,
    })
}
