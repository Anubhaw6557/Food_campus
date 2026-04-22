import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import apiClient from '../services/apiClient'
import useAuthStore from '../stores/useAuthStore'

export function useNotifications() {
    const { isAuthenticated } = useAuthStore()
    const queryClient = useQueryClient()
    const prevUnreadCount = useRef(0)

    const query = useQuery({
        queryKey: ['notifications'],
        queryFn: async () => {
            const res = await apiClient.get('/users/notifications/')
            return res.data
        },
        enabled: isAuthenticated,
        refetchInterval: 15000, // Poll every 15 seconds
        staleTime: 5000,
    })

    // Detect new unread notifications and show toast
    useEffect(() => {
        if (query.data) {
            const currentUnreadCount = query.data.filter(n => !n.is_read).length

            if (currentUnreadCount > prevUnreadCount.current && prevUnreadCount.current !== 0) {
                // Find the newest unread to show in toast
                const unreadNotifs = query.data.filter(n => !n.is_read)
                if (unreadNotifs.length > 0) {
                    const latest = unreadNotifs[0] // Assuming sorted by -created_at from backend
                    toast(latest.title, {
                        description: latest.message,
                        position: 'top-center',
                        icon: '🔔',
                    })
                }
            }
            prevUnreadCount.current = currentUnreadCount
        }
    }, [query.data])

    return query
}

export function useMarkNotificationRead() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const res = await apiClient.post(`/users/notifications/${id}/mark-read/`)
            return res.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] })
        }
    })
}

export function useMarkAllNotificationsRead() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async () => {
            const res = await apiClient.post(`/users/notifications/mark-all-read/`)
            return res.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] })
            toast.success("All caught up!")
        }
    })
}
