const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

/**
 * Ensures that an image path or URL from the backend is fully qualified.
 * If the path starts with '/', it prepends the backend BASE_URL.
 * If it's already a full URL (http:// or https://), it returns it as is.
 * 
 * @param {string} path - The image path or URL
 * @returns {string} - The fully qualified image URL
 */
export function getFullImageUrl(path) {
    if (!path) return ''
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path
    }
    // Remove leading slash if BASE_URL already has a trailing slash, or add if missing
    const cleanBaseUrl = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL
    const cleanPath = path.startsWith('/') ? path : `/${path}`

    return `${cleanBaseUrl}${cleanPath}`
}
