/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bzart: {
          charcoal: '#27272A',
          wine: '#73020C',
          wineHover: '#5A0209',
          navy: '#103B58',
          steel: '#5E6064',
          rosewood: '#603535',
          gold: '#F7B718',
        },
      },
      fontFamily: {
        heading: ['Montserrat', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
