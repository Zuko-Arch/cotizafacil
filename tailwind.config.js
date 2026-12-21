/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        figma: {
          ink: '#000000',
          muted: '#555555',
          canvas: '#FFFFFF',
          soft: '#F7F7F5',
          hairline: '#E6E6E6',
          hairlineSoft: '#F1F1F1',
          lime: '#DCEEB1',
          lilac: '#C5B0F4',
          cream: '#F4ECD6',
          pink: '#EFD4D4',
          mint: '#C8E6CD',
          coral: '#F3C9B6',
          navy: '#1F1D3D',
          magenta: '#FF3D8B',
          success: '#1EA64A',
        },
      },
      fontFamily: {
        heading: ['Inter', 'Montserrat', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
}
