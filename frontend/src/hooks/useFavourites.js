import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import apiClient from '../services/apiClient'
import useAuthStore from '../stores/useAuthStore'

export function useFavourites() {
    const { isAuthenticated } = useAuthStore()

    return useQuery({
        queryKey: ['favourites'],
        queryFn: async () => {
            const res = await apiClient.get('/users/favourites/')
            return res.data
        },
        enabled: isAuthenticated,
        staleTime: 60000,
    })
}

export function useToggleFavourite() {
    const queryClient = useQueryClient()
    const { isAuthenticated } = useAuthStore()

    return useMutation({
        mutationFn: async ({ shopId, foodCourtId }) => {
            if (!isAuthenticated) throw new Error('Must be logged in to favourite')

            const payload = {}
            if (shopId) payload.shop = shopId
            if (foodCourtId) payload.food_court = foodCourtId

            const res = await apiClient.post('/users/favourites/', payload)
            return {
                data: res.data,
                type: shopId ? 'shop' : 'food_court',
                id: shopId || foodCourtId
            }
        },
        onMutate: async (newFav) => {
            // Optimistic update
            await queryClient.cancelQueries({ queryKey: ['favourites'] })
            const previousFavs = queryClient.getQueryData(['favourites'])

            // We just let the backend handle the actual toggle logic for now 
            // and rely on invalidation, as optimistic toggle when we don't know 
            // the exact 'Favourite' ID is tricky. The API is fast enough.

            return { previousFavs }
        },
        onError: (err, newFav, context) => {
            queryClient.setQueryData(['favourites'], context.previousFavs)
            toast.error(err.response?.data?.detail || 'Failed to update favourites')
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['favourites'] })
            if (data.data.status === 'added') {
                toast.success('Added to favourites', { icon: '❤️' })
            } else if (data.data.status === 'removed') {
                toast('Removed from favourites', { icon: '💔' })
            }
        },
    })
}
