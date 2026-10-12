/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        google: {
          blue: '#1A73E8',
          'blue-hover': '#1765CC',
          'blue-light': '#E8F0FE',
          'blue-dark': '#A8C7FA',
          bg: '#F8FAFD',
          surface: '#FFFFFF',
          text: '#202124',
          secondary: '#5F6368',
          border: '#DADCE0',
          hover: '#F1F3F4',
          success: '#188038',
          'success-light': '#E6F4EA',
          error: '#D93025',
          'error-light': '#FCE8E6',
          warning: '#F29900',
          'warning-light': '#FEF7E0',
          dark: {
            bg: '#131314',
            surface: '#1E1F20',
            elevated: '#282A2C',
            text: '#E3E3E3',
            secondary: '#BFC1C5',
            border: '#444746',
            hover: '#303134',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'google-sm': '0 1px 2px 0 rgba(60,64,67,0.3), 0 1px 3px 1px rgba(60,64,67,0.15)',
        'google-md': '0 1px 3px 0 rgba(60,64,67,0.3), 0 4px 8px 3px rgba(60,64,67,0.15)',
        'google-elevation': '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
      }
    },
  },
  plugins: [],
}
