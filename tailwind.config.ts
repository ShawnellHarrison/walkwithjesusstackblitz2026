import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        gold: {
          50: '#fefdf5',
          100: '#fdf8e1',
          200: '#fbefc3',
          300: '#f7e09a',
          400: '#f2cc5e',
          500: '#d4a843',
          600: '#b8882e',
          700: '#8c601e',
          800: '#6b4815',
          900: '#4a3010',
        },
        cream: {
          50: '#fffef9',
          100: '#fdf8f0',
          200: '#faf0e0',
          300: '#f5e6cc',
        },
        sage: {
          50: '#f4f7f4',
          100: '#e6ede6',
          200: '#c5d5c5',
          300: '#9ab89a',
          400: '#6d996d',
          500: '#4a7a4a',
          600: '#3a623a',
          700: '#2e4d2e',
        },
        warm: {
          50: '#fff8f0',
          100: '#ffeedd',
          200: '#ffd9b3',
          300: '#ffbd80',
          400: '#e8903a',
          500: '#d4751a',
          600: '#b85e10',
        },
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      backgroundImage: {
        'gradient-sunrise': 'linear-gradient(135deg, #ff8c42 0%, #f0a84e 30%, #d4a843 100%)',
        'gradient-warm': 'linear-gradient(160deg, #fdf8f0 0%, #fbefc3 50%, #faf0e0 100%)',
        'gradient-spiritual': 'linear-gradient(160deg, #fdf8f0 0%, #f5e6cc 40%, #e6ede6 100%)',
        'gradient-prayer': 'linear-gradient(135deg, #2d1e0f 0%, #4a3010 40%, #3a4a30 100%)',
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      boxShadow: {
        'warm': '0 4px 24px rgba(180, 120, 40, 0.12), 0 1px 4px rgba(180, 120, 40, 0.08)',
        'warm-lg': '0 8px 40px rgba(180, 120, 40, 0.16), 0 2px 8px rgba(180, 120, 40, 0.1)',
        'gold': '0 0 20px rgba(212, 168, 67, 0.35), 0 0 40px rgba(212, 168, 67, 0.15)',
        'gold-sm': '0 0 10px rgba(212, 168, 67, 0.25), 0 4px 20px rgba(212, 168, 67, 0.1)',
        'inner-warm': 'inset 0 1px 4px rgba(180, 120, 40, 0.1)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 15px rgba(212, 168, 67, 0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(212, 168, 67, 0.6), 0 0 60px rgba(212, 168, 67, 0.2)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'breath': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.8' },
          '50%': { transform: 'scale(1.05)', opacity: '1' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
        'breath': 'breath 4s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'fade-in-up': 'fade-in-up 0.5s ease-out forwards',
        'fade-in': 'fade-in 0.4s ease-out forwards',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
export default config;
