/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        revox: {
          red: '#C91929',
          'red-hover': '#A91422',
          'red-light': '#FDF2F3',
          dark: '#18252B',
          'dark-surface': '#1F2F37',
          'dark-card': '#1C2A31',
          light: '#F4F5F7',
          'light-card': '#FFFFFF',
          neutral: '#A5AAB2',
          'neutral-dark': '#646D7D',
          'neutral-border': '#E4E7EB',
        }
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Be Vietnam Pro"', 'Montserrat', 'Inter', 'sans-serif'],
        display: ['"Be Vietnam Pro"', 'Montserrat', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(23, 32, 45, 0.06), 0 2px 6px -1px rgba(23, 32, 45, 0.04)',
        'card-hover': '0 20px 35px -5px rgba(23, 32, 45, 0.12), 0 8px 16px -2px rgba(23, 32, 45, 0.06)',
        'red-glow': '0 8px 25px -4px rgba(201, 31, 44, 0.35)',
        'dark-glow': '0 10px 30px -5px rgba(23, 32, 45, 0.45)',
        'pill': '0 8px 30px rgba(0, 0, 0, 0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSubtle: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.02)', opacity: '0.9' },
        }
      }
    },
  },
  plugins: [],
}

