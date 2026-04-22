import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/apiClient'
import { toast } from 'sonner'

export function useReviews(shopId) {
    return useQuery({
        queryKey: ['reviews', shopId],
        queryFn: async () => {
            const { data } = await api.get(`/shops/${shopId}/reviews/`)
            return Array.isArray(data.results) ? data.results : data
        },
        enabled: !!shopId,
    })
}

export function useCreateReview() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            // API expects POST /menu/review/ with { shop_id: 1, rating: 5, comment: "..." }
            const { data } = await api.post('/menu/review/', payload)
            return data
        },
        onSuccess: (_, variables) => {
            if (variables.shop_id) {
                queryClient.invalidateQueries(['reviews', String(variables.shop_id)])
                toast.success("Thanks for your review!")
            }
        },
        onError: (error) => {
            const msg = error.response?.data?.detail || "Could not submit review."
            toast.error(msg)
        },
    })
}
