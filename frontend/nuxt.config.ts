export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },

  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt'],

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    viewer: false,
  },

  css: ['leaflet/dist/leaflet.css'],

  routeRules: {
    '/api/**': { proxy: 'http://localhost:3001/api/**' },
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001/api',
      khrRate: 4000,
    },
  },

  app: {
    head: {
      // Apply the saved (or system) theme before the page paints, to avoid a flash.
      script: [
        {
          innerHTML:
            "try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
        },
      ],
      htmlAttrs: { lang: 'en' },
      title: 'Srok Khmer Explorer - Cambodia Travel & Local Food Guide',
      meta: [
        {
          name: 'description',
          content:
            'Discover Cambodia province by province: places to visit, fun activities, must-eat local food, a smart trip budget planner and Khmer food phrases to show vendors.',
        },
        { name: 'theme-color', content: '#1B4332' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Srok Khmer Explorer' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&family=Kantumruy+Pro:wght@300..700&display=swap',
        },
      ],
    },
  },

  typescript: {
    strict: true,
  },
});