/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      keyframes: {
        aurora: {
          '0%, 100%': { transform: 'translate3d(-4%, -3%, 0) scale(1)' },
          '50%': { transform: 'translate3d(5%, 4%, 0) scale(1.12)' }
        },
        drift: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' }
        }
      },
      animation: {
        aurora: 'aurora 11s ease-in-out infinite alternate',
        drift: 'drift 5s ease-in-out infinite'
      }
    }
  },
  plugins: []
}
