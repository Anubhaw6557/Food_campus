import axios from 'axios'
import { toast } from 'sonner'

// ─── Base Configuration ───────────────────────────────────────────────────────
// In dev the Vite proxy forwards /api/* → http://localhost:8000/api/*
// This means we never hit CORS in development.
// In production set VITE_API_URL in your .env file.
const BASE_URL = import.meta.env.VITE_API_URL || ''

const apiClient = axios.create({
    baseURL: `${BASE_URL}/api`,
    withCredentials: true,   // REQUIRED: sends Django session cookie with every request
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
    timeout: 15_000, // 15 s
})

// ─── CSRF Helper ─────────────────────────────────────────────────────────────
/**
 * Reads the `csrftoken` cookie set by Django.
 * Django's SessionAuthentication + CSRF middleware requires this on
 * all state-changing requests (POST / PUT / PATCH / DELETE).
 */
function getCsrfToken() {
    const name = 'csrftoken'
    const value = `; ${document.cookie}`
    const parts = value.split(`; ${name}=`)
    if (parts.length === 2) return parts.pop().split(';').shift()
    return null
}

// ─── Request Interceptor ─────────────────────────────────────────────────────
apiClient.interceptors.request.use(
    (config) => {
        // Attach CSRF token for mutating methods
        const mutatingMethods = ['post', 'put', 'patch', 'delete']
        if (mutatingMethods.includes(config.method?.toLowerCase())) {
            const csrf = getCsrfToken()
            if (csrf) {
                config.headers['X-CSRFToken'] = csrf
            }
        }
        return config
    },
    (error) => Promise.reject(error)
)

// ─── Response Interceptor ─────────────────────────────────────────────────────
apiClient.interceptors.response.use(
    // ✅ 2xx — pass through
    (response) => response,

    // ❌ Error handling
    async (error) => {
        const { response, config } = error

        if (!response) {
            // Network error (Django not running, no internet, etc.)
            toast.error('Network error — please check your connection.')
            return Promise.reject(error)
        }

        const { status, data } = response

        switch (status) {
            case 400: {
                // Validation errors from DRF — usually an object of field → [messages]
                const message = extractErrorMessage(data) || 'Invalid request. Please check your inputs.'
                toast.error(message)
                break
            }

            case 401:
                // Session expired or not logged in.
                // IMPORTANT: Don't fire auth:logout if the 401 came from the login endpoint itself
                // (bad credentials) — that would clear state before the login handler can read the error.
                if (!config?.url?.includes('/users/login/')) {
                    window.dispatchEvent(new CustomEvent('auth:logout'))
                }
                break

            case 403:
                toast.error('You don\'t have permission to do that.')
                break

            case 404:
                // Silently reject — callers decide whether to show a message
                break

            case 429:
                toast.error('Too many requests. Please slow down.')
                break

            case 500:
            case 502:
            case 503:
                toast.error('Server error. Please try again later.')
                break

            default:
                if (status >= 500) {
                    toast.error('An unexpected error occurred.')
                }
        }

        return Promise.reject(error)
    }
)

// ─── Utility: extract human-readable DRF error messages ──────────────────────
/**
 * DRF can return errors in many shapes:
 *   { "email": ["This field is required."] }
 *   { "non_field_errors": ["Invalid credentials."] }
 *   { "detail": "Not found." }
 *   "Some plain string"
 */
export function extractErrorMessage(data) {
    if (!data) return null
    if (typeof data === 'string') return data
    if (data.detail) return data.detail
    if (data.non_field_errors) return data.non_field_errors.join(' ')
    if (data.message) return data.message

    // Collect field-level errors
    const fieldErrors = Object.entries(data)
        .map(([field, msgs]) => {
            const msg = Array.isArray(msgs) ? msgs[0] : msgs
            return `${field}: ${msg}`
        })
        .join(' · ')

    return fieldErrors || null
}

// ─── Named exports for convenience ───────────────────────────────────────────
export const api = {
    get: (url, config) => apiClient.get(url, config),
    post: (url, data, config) => apiClient.post(url, data, config),
    put: (url, data, config) => apiClient.put(url, data, config),
    patch: (url, data, config) => apiClient.patch(url, data, config),
    delete: (url, config) => apiClient.delete(url, config),
}

export default apiClient
