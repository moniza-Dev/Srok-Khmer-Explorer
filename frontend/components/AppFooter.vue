<script setup lang="ts">
const contact = {
  address: 'Orkide The Botanic City, National Road 6A, Khan Chroy Changvar, Phnom Penh, Cambodia',
  phone: '+855 12345678',
  email: 'srokkhmer@gmail.com'
}
const social = {
  facebook: 'https://www.facebook.com/moo.zaaz.56',
  instagram: 'https://www.instagram.com/_sweetiesss_zunee_',
  telegram: 'https://t.me/chanmoniza_cheat'
}
const { openPhrasebook } = usePhrasebook();
const year = new Date().getFullYear();
const { t } = useLocale();
</script>

<template>
  <footer class="mt-10 bg-forest-900 text-cream">
    <div class="container-page grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-3 xl:grid-cols-[1.5fr_1fr_1.2fr_1.2fr_0.8fr] xl:gap-x-10 xl:py-20">
      <div class="col-span-2 flex flex-col items-center md:col-span-3 xl:col-span-1">
        <AppLogo size="lg" />
        <p class="mt-4 max-w-xs text-center text-sm leading-6 text-cream/55 [text-wrap:balance]">
          {{ t('Discover places, local food and activities across Cambodia, planned around your budget.') }}
        </p>
      </div>

      <div>
        <h3 class="text-base font-semibold text-white">{{ t('Explore') }}</h3>
        <ul class="mt-5 space-y-3 text-sm text-cream/55">
          <li><NuxtLink to="/" class="transition-colors hover:text-amber-300">{{ t('Home') }}</NuxtLink></li>
          <li><NuxtLink to="/#map" class="transition-colors hover:text-amber-300">{{ t('Interactive map') }}</NuxtLink></li>
          <li><NuxtLink to="/#provinces" class="transition-colors hover:text-amber-300">{{ t('Featured provinces') }}</NuxtLink></li>
          <li><NuxtLink to="/#food" class="transition-colors hover:text-amber-300">{{ t('Local food guide') }}</NuxtLink></li>
          <li><button type="button" class="text-left transition-colors hover:text-amber-300" @click="openPhrasebook">{{ t('Khmer phrasebook') }}</button></li>
        </ul>
      </div>

      <div>
        <h3 class="text-base font-semibold text-white">{{ t('Plan') }}</h3>
        <ul class="mt-5 space-y-3 text-sm text-cream/55">
          <li><NuxtLink to="/budget-planner" class="transition-colors hover:text-amber-300">{{ t('Trip budget planner') }}</NuxtLink></li>
          <li><NuxtLink to="/my-trips" class="transition-colors hover:text-amber-300">{{ t('My trips & offline PDF') }}</NuxtLink></li>
          <li><NuxtLink to="/safety" class="transition-colors hover:text-amber-300">{{ t('Travel safety & emergency') }}</NuxtLink></li>
          <li><NuxtLink to="/login" class="transition-colors hover:text-amber-300">{{ t('Log in') }}</NuxtLink> / <NuxtLink to="/register" class="transition-colors hover:text-amber-300">{{ t('Create an account') }}</NuxtLink></li>
        </ul>
      </div>

      <div>
        <h3 class="text-base font-semibold text-white">{{ t('Contact Us') }}</h3>
        <ul class="mt-5 space-y-3 text-sm text-cream/55">
          <li class="leading-6">{{ contact.address }}</li>
          <li><a :href="`tel:${contact.phone.replace(/\s/g, '')}`" class="transition-colors hover:text-amber-300">{{ contact.phone }}</a></li>
          <li><a :href="`mailto:${contact.email}`" class="break-all transition-colors hover:text-amber-300">{{ contact.email }}</a></li>
        </ul>
      </div>

      <div>
        <h3 class="text-base font-semibold text-white">{{ t('Follow Us') }}</h3>
        <div class="-ml-2 mt-4 flex text-white">
          <a :href="social.facebook" target="_blank" rel="noopener noreferrer" aria-label="Facebook" class="p-2 transition-colors hover:text-amber-300">
            <svg viewBox="0 0 24 24" class="h-5 w-5" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v7h4v-7H17l.5-4h-4V8.8c0-.5.2-.8.5-.8Z" fill="currentColor" /></svg>
          </a>
          <a :href="social.instagram" target="_blank" rel="noopener noreferrer" aria-label="Instagram" class="p-2 transition-colors hover:text-amber-300">
            <svg viewBox="0 0 24 24" class="h-5 w-5" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></g><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" /></svg>
          </a>
          <a :href="social.telegram" target="_blank" rel="noopener noreferrer" aria-label="Telegram" class="p-2 transition-colors hover:text-amber-300">
            <svg viewBox="0 0 24 24" class="h-5 w-5" aria-hidden="true"><path d="M21.5 4 2.8 11.3c-.9.4-.9 1.2 0 1.5l4.7 1.5 1.8 5.6c.2.7.9.8 1.4.3l2.6-2.5 4.8 3.5c.8.5 1.5.2 1.7-.8L23 5.200c.2-1.100-.5-1.600-1.500-1.200ZM9 14l9-6-7.400 7.200-.3 3Z" fill="currentColor" /></svg>
          </a>
        </div>
      </div>
    </div>

    <div class="border-t border-white/10">
      <div class="container-page flex flex-col gap-2 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-center text-xs text-cream/45 items-center">
        <p>© {{ year }} Srok Khmer Explorer. {{ t('Crafted for slow travel in the Kingdom of Wonder.') }}</p>
        <p>{{ t('Prices are indicative. Always confirm locally.') }}</p>
      </div>
    </div>
  </footer>
</template>