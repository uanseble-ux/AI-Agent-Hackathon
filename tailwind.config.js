module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f8ff',
          100: '#dcefff',
          200: '#b9dcff',
          300: '#8bb2ff',
          400: '#5f7dff',
          500: '#4360ff',
          600: '#364de6',
          700: '#2d3eb8',
          800: '#2a3596',
          900: '#242d79'
        }
      },
      boxShadow: {
        soft: '0 24px 80px rgba(15, 23, 42, 0.12)'
      }
    }
  },
  plugins: []
};
