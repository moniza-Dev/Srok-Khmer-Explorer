import type { Config } from 'tailwindcss';

export default <Partial<Config>>{
  content: [
    './app.vue',
    './components/**/*.{vue,js,ts}',
    './composables/**/*.{js,ts}',
    './layouts/**/*.vue',
    './middleware/**/*.ts',
    './pages/**/*.vue',
    './stores/**/*.{js,ts}',
    './utils/**/*.{js,ts}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F5',
        temple: {
          50: '#FBF6E7',
          100: '#F5EAC8',
          200: '#EEDB9F',
          300: '#E6CB74',
          400: '#DCBC52',
          500: '#D4AF37',
          600: '#B9962C',
          700: '#94761F',
          800: '#6F5716',
          900: '#513F10',
        },
        forest: {
          50: '#EDF3F0',
          100: '#D3E3DB',
          200: '#A8C7B7',
          300: '#7BAA93',
          400: '#4E8B70',
          500: '#2D6A4F',
          600: '#245741',
          700: '#1B4332',
          800: '#143225',
          900: '#0F2A1F',
        },
        clay: {
          50: '#FBF0EB',
          100: '#F6DED2',
          200: '#EDBDA7',
          300: '#E09B7C',
          400: '#D47A55',
          500: '#C85A32',
          600: '#A84A28',
          700: '#863A1F',
          800: '#632B17',
          900: '#451E10',
        },
      },
      fontFamily: {
        // English: Google Sans. Khmer glyphs are not in Google Sans, so the
        // browser falls back per-character to Kuntumruy Pro.
        hero: ['"Google Sans"', '"Kuntumruy Pro"', 'system-ui', 'sans-serif'],
        display: ['"Google Sans"', '"Kuntumruy Pro"', 'system-ui', 'sans-serif'],
        sans: ['"Google Sans"', '"Kuntumruy Pro"', 'system-ui', 'sans-serif'],
        khmer: ['"Kuntumruy Pro"', '"Khmer UI"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(27, 67, 50, 0.25)',
      },
      backgroundImage: {
        'forest-fade': 'linear-gradient(135deg, rgba(27, 67, 50, 0.96), rgba(15, 42, 31, 0.9))',
      },
    },
  },
};
