import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { api } from '../services/apiClient'
import { toast } from 'sonner'
import useCartStore from './useCartStore'

// ─── Auth Store ───────────────────────────────────────────────────────────────
/**
 * Persisted to localStorage so the UI can show the correct role-based
 * layout immediately on refresh (before the /users/me/ call resolves).
 *
 * Django owns the real auth state via the session cookie.
 * We only cache the user object locally for display purposes.
 */
const useAuthStore = create(
    persist(
        (set, get) => ({
            // ── State ────────────────────────────────────────────────────────────
            user: null,    // { id, email, first_name, last_name, role, … }
            isAuthenticated: false,
            isLoading: false,
            error: null,

            // ── Getters (derived) ─────────────────────────────────────────────
            isAdmin: () => get().user?.role === 'ADMIN',
            isStudent: () => get().user?.role === 'STUDENT',
            isDeliveryAgent: () => get().user?.role === 'DELIVERY_AGENT',
            isVendor: () => get().user?.role === 'SHOPKEEPER',
            getFullName: () => {
                const u = get().user
                if (!u) return ''
                return `${u.first_name ?? ''} ${u.last_name ?? ''}`.trim() || u.email
            },

            // ── Actions ───────────────────────────────────────────────────────

            /**
             * POST /api/users/login/
             * credentials: { email, password }
             */
            login: async (credentials) => {
                set({ isLoading: true, error: null })
                try {
                    const res = await api.post('/users/login/', credentials)
                    const user = res.data.user ?? res.data  // handle both shapes
                    set({ user, isAuthenticated: true, isLoading: false })

                    // Clear cart strictly on cross-login to guarantee scoping
                    useCartStore.getState().clearCart()

                    // 🟢 Auto-set delivery agent to 'available' on login
                    if (user.role === 'DELIVERY_AGENT') {
                        try {
                            await api.patch('/delivery/agents/me/update-status/', { status: 'available' })
                        } catch (_) {
                            // Non-blocking — dashboard will show the real status
                        }
                    }

                    toast.success(`Welcome back, ${user.first_name || user.email}! 👋`)
                    return { success: true, user }
                } catch (err) {
                    const msg = err.response?.data?.detail || err.response?.data?.error || 'Login failed. Please try again.'
                    set({ isLoading: false, error: msg })
                    return { success: false, error: msg }
                }
            },

            /**
             * POST /api/users/register/
             * data: { email, password, first_name, last_name, … }
             */
            register: async (data) => {
                set({ isLoading: true, error: null })
                try {
                    await api.post('/users/register/', data)
                    // ✅ Do NOT set isAuthenticated here — user must sign in manually
                    set({ isLoading: false })
                    return { success: true }
                } catch (err) {
                    const msg = err.response?.data?.detail || 'Registration failed.'
                    set({ isLoading: false, error: msg })
                    return { success: false, error: msg }
                }
            },

            /**
             * POST /api/users/logout/
             */
            logout: async () => {
                const currentUser = get().user
                try {
                    // 🔴 Auto-set delivery agent to 'offline' before logout
                    if (currentUser?.role === 'DELIVERY_AGENT') {
                        try {
                            await api.patch('/delivery/agents/me/update-status/', { status: 'offline' })
                        } catch (_) {
                            // Non-blocking
                        }
                    }
                    await api.post('/users/logout/')
                } catch (_) {
                    // Even if the server call fails, clear local state
                } finally {
                    // Immediately dump the cart to prevent next user inheritance
                    useCartStore.getState().clearCart()

                    set({ user: null, isAuthenticated: false, error: null })
                    toast.success('Logged out successfully.')
                }
            },

            /**
             * GET /api/users/me/
             * Call on app mount to sync server state with local cache.
             */
            fetchMe: async () => {
                set({ isLoading: true })
                try {
                    const res = await api.get('/users/me/')
                    set({ user: res.data, isAuthenticated: true, isLoading: false })
                    return res.data
                } catch (err) {
                    // 401 → not logged in any more
                    if (err.response?.status === 401) {
                        set({ user: null, isAuthenticated: false })
                    }
                    set({ isLoading: false })
                    return null
                }
            },

            /**
             * PUT/PATCH /api/users/profile/update/
             */
            updateProfile: async (data) => {
                set({ isLoading: true, error: null })
                try {
                    const res = await api.patch('/users/profile/update/', data)
                    set({ user: res.data, isLoading: false })
                    toast.success('Profile updated!')
                    return { success: true }
                } catch (err) {
                    const msg = err.response?.data?.detail || 'Update failed.'
                    set({ isLoading: false, error: msg })
                    return { success: false, error: msg }
                }
            },

            /** Clear any stored error */
            clearError: () => set({ error: null }),
        }),

        {
            name: 'fc-auth',                        // localStorage key
            storage: createJSONStorage(() => localStorage),
            // Only persist the essentials — don't persist transient loading/error
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
)

// ─── Listen for the 401 event fired by apiClient interceptor ─────────────────
// This avoids a circular import between apiClient → authStore.
if (typeof window !== 'undefined') {
    window.addEventListener('auth:logout', () => {
        useAuthStore.getState().logout()
    })
}

export default useAuthStore
