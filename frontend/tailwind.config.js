/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Primary brand color
                primary: {
                    DEFAULT: 'var(--primary)',
                    dark: 'var(--primary-dark)',
                    light: 'var(--primary-light)',
                    50: '#FFF3EE',
                    100: '#FFE4D5',
                    200: '#FFC9AA',
                    300: '#FFA57A',
                    400: '#FF7D48',
                    500: '#FF5722',
                    600: '#E53D0B',
                    700: '#BF2E06',
                    800: '#9A2508',
                    900: '#7D2009',
                    950: '#3F0C01',
                },
                // Background shades — point to CSS vars so dark/light mode works
                bg: {
                    base: 'var(--bg-base)',
                    surface: 'var(--bg-surface)',
                    card: 'var(--bg-card)',
                    elevated: 'var(--bg-elevated)',
                },
                // Border palette
                border: {
                    DEFAULT: 'var(--border)',
                    hover: 'var(--border-hover)',
                },
                // Text palette
                text: {
                    primary: 'var(--text-primary)',
                    secondary: 'var(--text-secondary)',
                    muted: 'var(--text-muted)',
                    disabled: 'var(--text-muted)',
                },
                // Semantic colors (keep as fixed hex — these don't change between modes)
                success: {
                    DEFAULT: '#22C55E',
                    light: '#4ADE80',
                    bg: 'rgba(34,197,94,0.12)',
                },
                warning: {
                    DEFAULT: '#F59E0B',
                    light: '#FCD34D',
                    bg: 'rgba(245,158,11,0.12)',
                },
                danger: {
                    DEFAULT: '#EF4444',
                    light: '#F87171',
                    bg: 'rgba(239,68,68,0.12)',
                },
                info: {
                    DEFAULT: '#3B82F6',
                    light: '#93C5FD',
                    bg: 'rgba(59,130,246,0.12)',
                },
            },
            fontFamily: {
                display: ['"Clash Display"', 'system-ui', 'sans-serif'],
                body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
                mono: ['"JetBrains Mono"', 'monospace'],
            },
            fontSize: {
                '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
            },
            borderRadius: {
                '4xl': '2rem',
                '5xl': '2.5rem',
            },
            boxShadow: {
                'glow': '0 0 20px rgba(255, 87, 34, 0.35)',
                'glow-sm': '0 0 10px rgba(255, 87, 34, 0.25)',
                'glow-lg': '0 0 40px rgba(255, 87, 34, 0.45)',
                'inner-glow': 'inset 0 0 20px rgba(255, 87, 34, 0.1)',
                'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
                'card-hover': '0 8px 40px rgba(0, 0, 0, 0.5)',
                'glass': '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
                'hero-glow': 'radial-gradient(ellipse at center top, rgba(255,87,34,0.15) 0%, transparent 70%)',
                'card-gradient': 'linear-gradient(135deg, rgba(255,87,34,0.08) 0%, transparent 60%)',
                'glass-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
                'orange-glow-hero': 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(255,87,34,0.25) 0%, transparent 70%)',
            },
            keyframes: {
                shimmer: {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(100%)' },
                },
                'pulse-glow': {
                    '0%, 100%': { boxShadow: '0 0 20px rgba(255, 87, 34, 0.35)' },
                    '50%': { boxShadow: '0 0 40px rgba(255, 87, 34, 0.6)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-8px)' },
                },
                'slide-up': {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                'spin-slow': {
                    from: { transform: 'rotate(0deg)' },
                    to: { transform: 'rotate(360deg)' },
                },
            },
            animation: {
                shimmer: 'shimmer 2s infinite',
                'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
                float: 'float 3s ease-in-out infinite',
                'slide-up': 'slide-up 0.4s ease-out',
                'fade-in': 'fade-in 0.3s ease-out',
                'spin-slow': 'spin-slow 8s linear infinite',
            },
            backdropBlur: {
                xs: '2px',
            },
        },
    },
    plugins: [],
}
