/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#1F3D32', dark: '#142B24', light: '#2A5243' },
        ivory: '#F7F5F0',
        gold: '#C6A675',
        sage: '#E7EDE7',
        dark: '#222222',
        muted: '#777777',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
