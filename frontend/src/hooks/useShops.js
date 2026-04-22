import { useQuery } from '@tanstack/react-query'
import { api } from '../services/apiClient'

export function useShops(foodCourtId, params = {}) {
    return useQuery({
        queryKey: ['shops', foodCourtId, params],
        queryFn: async () => {
            const { data } = await api.get('/shops/', {
                params: { foodcourt: foodCourtId, ...params },
            })
            // Unwrap DRF pagination if present
            return data.results !== undefined ? data.results : data
        },
        // Only fetch if a food court ID exists
        enabled: !!foodCourtId,
        // Keep data fresh locally for 5 mins
        staleTime: 1000 * 60 * 5,
    })
}
