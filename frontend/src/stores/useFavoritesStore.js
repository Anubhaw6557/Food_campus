import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

/**
 * useFavoritesStore
 * Persisted to localStorage — purely client-side.
 * Stores favourite shop IDs for quick lookup.
 */
const useFavoritesStore = create(
    persist(
        (set, get) => ({
            // State: Set of shop IDs that the user has favourited
            favoriteIds: [],   // Array<number>

            // ── Getters ────────────────────────────────────────────────────────
            isFavorite: (shopId) => get().favoriteIds.includes(shopId),

            // ── Actions ────────────────────────────────────────────────────────
            toggleFavorite: (shopId) => {
                const current = get().favoriteIds
                if (current.includes(shopId)) {
                    set({ favoriteIds: current.filter((id) => id !== shopId) })
                } else {
                    set({ favoriteIds: [...current, shopId] })
                }
            },

            addFavorite: (shopId) => {
                if (!get().favoriteIds.includes(shopId)) {
                    set({ favoriteIds: [...get().favoriteIds, shopId] })
                }
            },

            removeFavorite: (shopId) => {
                set({ favoriteIds: get().favoriteIds.filter((id) => id !== shopId) })
            },

            clearFavorites: () => set({ favoriteIds: [] }),
        }),
        {
            name: 'fc-favorites',
            storage: createJSONStorage(() => localStorage),
        }
    )
)

export default useFavoritesStore
