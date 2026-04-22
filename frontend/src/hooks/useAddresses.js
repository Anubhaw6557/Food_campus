import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/apiClient'
import { toast } from 'sonner'

const BASE = '/users/addresses/'

export function useAddresses() {
    return useQuery({
        queryKey: ['addresses'],
        queryFn: async () => {
            const res = await api.get(BASE)
            return res.data
        },
        staleTime: 1000 * 60 * 2,
    })
}

export function useCreateAddress() {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data) => api.post(BASE, data).then(r => r.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['addresses'] })
            toast.success('Address saved!')
        },
        onError: () => toast.error('Failed to save address.'),
    })
}

export function useUpdateAddress() {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({ id, ...data }) => api.patch(`${BASE}${id}/`, data).then(r => r.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['addresses'] })
            toast.success('Address updated!')
        },
        onError: () => toast.error('Failed to update address.'),
    })
}

export function useDeleteAddress() {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id) => api.delete(`${BASE}${id}/`),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['addresses'] })
            toast.success('Address removed.')
        },
        onError: () => toast.error('Failed to remove address.'),
    })
}

export function useSetDefaultAddress() {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id) => api.post(`${BASE}${id}/set-default/`).then(r => r.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['addresses'] })
            toast.success('Default address updated.')
        },
    })
}
