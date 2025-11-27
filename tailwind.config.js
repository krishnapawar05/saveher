/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E3A8A',
          light: '#3B82F6',
          dark: '#1E40AF',
        },
        accent: {
          DEFAULT: '#3B82F6',
          light: '#60A5FA',
        },
        background: '#F8FAFC',
        danger: '#EF4444',
        success: '#10B981',
      },
    },
  },
  plugins: [],
}

