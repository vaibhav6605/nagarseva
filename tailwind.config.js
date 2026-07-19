/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'govt-blue': '#2563eb',
        'govt-blue-light': '#3b82f6',
        'govt-green': '#10b981',
      }
    },
  },
  plugins: [],
}
