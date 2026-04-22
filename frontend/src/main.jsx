import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import App from './App.jsx'
import './index.css'

// ─── React Query Client ───────────────────────────────────────────────────────
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 2,  // 2 minutes
            gcTime: 1000 * 60 * 10, // 10 minutes (was cacheTime)
            retry: 1,
            refetchOnWindowFocus: false,
        },
        mutations: {
            retry: 0,
        },
    },
})

// ─── Root render ──────────────────────────────────────────────────────────────
ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <QueryClientProvider client={queryClient}>
                <App />

                {/* Toast notifications — premium dark design */}
                <Toaster
                    position="top-right"
                    theme="dark"
                    gap={10}
                    toastOptions={{
                        duration: 3500,
                        className: 'fc-toast',
                        style: {
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                        },
                    }}
                    closeButton
                />

            </QueryClientProvider>
        </BrowserRouter>
    </React.StrictMode>
)
