/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef4ff',
          100: '#d9e6ff',
          200: '#bcd4ff',
          300: '#8eb8ff',
          400: '#5990ff',
          500: '#2f66f5',
          600: '#1a47ea',
          700: '#1536c7',
          800: '#172ea1',
          900: '#192b7f',
          950: '#101a4d',
        },
        accent: {
          50: '#fff8ed',
          100: '#ffefd4',
          200: '#ffdba8',
          300: '#ffc170',
          400: '#ff9b37',
          500: '#ff7a12',
          600: '#f05f07',
          700: '#c74608',
          800: '#9e380f',
          900: '#7f3010',
        },
        ink: '#1a1f2e',
        muted: '#5f6b7c',
        surface: '#f7f8fa',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,26,77,0.04), 0 6px 16px rgba(16,26,77,0.06)',
      },
    },
  },
  plugins: [],
}
