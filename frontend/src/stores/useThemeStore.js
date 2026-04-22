import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useThemeStore = create(
    persist(
        (set, get) => ({
            theme: 'dark', // 'dark' | 'light'

            // Apply the theme attribute to the document root and return current theme
            applyTheme: (theme) => {
                document.documentElement.setAttribute('data-theme', theme)
            },

            toggleTheme: () => {
                const next = get().theme === 'dark' ? 'light' : 'dark'
                document.documentElement.setAttribute('data-theme', next)
                set({ theme: next })
            },

            initTheme: () => {
                const stored = get().theme
                document.documentElement.setAttribute('data-theme', stored)
            },
        }),
        {
            name: 'fc-theme', // key in localStorage
        }
    )
)

export default useThemeStore
