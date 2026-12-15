export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        // QUOKKA BRAND
        forest: {
          DEFAULT: '#244C43',
          dark: '#193A33',
          light: '#41675D',
        },
        sage: {
          DEFAULT: '#668B76',
          light: '#E3EDE4',
          soft: '#F0F5EF',
        },
        sand: {
          DEFAULT: '#E8E2D3',
          dark: '#D8CFBC',
        },
        ivory: '#F8F6EF',
        coral: {
          DEFAULT: '#E99B72',
          light: '#F7E4D8',
        },
        ochre: {
          DEFAULT: '#D7B95D',
          light: '#F5EECF',
        },

        // LEGACY ALIASES
        // Dipertahankan agar halaman lama tetap berjalan.
        orange: {
          DEFAULT: '#FF9F5A',
          soft: '#FFE3CC',
          deep: '#E27A2C',
        },
        sky: {
          DEFAULT: '#7CC4F2',
          soft: '#DDF0FC',
        },
        sun: {
          DEFAULT: '#FFD966',
          soft: '#FFF3C9',
        },
        mint: {
          DEFAULT: '#A8DDB5',
          soft: '#E3F5E8',
        },
        lilac: {
          DEFAULT: '#C9B8F0',
          soft: '#EFEAFB',
        },
        paper: '#FFFAF3',
        ink: {
          DEFAULT: '#3A3350',
          soft: '#6F6887',
        },
      },
    },
  },
  plugins: [],
}