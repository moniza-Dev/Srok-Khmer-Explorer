<script setup lang="ts">
import { CAMBODIA_PROVINCES } from '~/utils/cambodiaProvinces';

const contacts = [
  { icon: 'police', km: 'នគរបាល', en: 'Police', number: '117', tel: '117' },
  { icon: 'fire', km: 'ពន្លត់អគ្គីភ័យ', en: 'Fire', number: '118', tel: '118' },
  { icon: 'ambulance', km: 'រថយន្តសង្គ្រោះ', en: 'Ambulance', number: '119', tel: '119' },
  { icon: 'luggage', km: 'នគរបាលទេសចរណ៍', en: 'Tourist Police (Phnom Penh)', number: '012 942 484', tel: '+85512942484' },
];

const tips = [
  { icon: 'bulb', km: 'ស្នាក់នៅកន្លែងមានភ្លឺ', en: 'At night, stay in well-lit, busy areas.' },
  { icon: 'hotel', km: 'សុំជំនួយពីកន្លែងស្នាក់នៅ', en: 'Ask your hotel or guesthouse for help and local advice.' },
  { icon: 'beach', km: 'ប្រយ័ត្ននៅឆ្នេរ ភ្នំ និងផ្លូវស្ងាត់', en: 'Take care at beaches, in the hills and on quiet roads.' },
];

const showAll = ref(false);
const { lang, t } = useLocale();
const travelTips = [
  ['car', 'Getting around', 'Ride apps such as PassApp and Grab show the price before you go, in the cities they cover.'],
  ['cash', 'Cash & ATMs', 'Carry clean, untorn US dollar notes. Small change often comes back in riel.'],
  ['temple', 'Temple etiquette', 'Cover your shoulders and knees, and take off shoes where asked.'],
  ['mobile', 'SIM & internet', 'Buy a local SIM or eSIM on arrival. Bring your passport to register it.'],
];
const mapUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

useSeoMeta({ title: 'Tourist Safety - Srok Khmer Explorer' });
</script>

<template>
  <div class="min-h-screen bg-[whitesmoke] py-12">
    <div class="container-page max-w-3xl space-y-10">
      <header class="text-center">
        <p class="text-4xl" aria-hidden="true"><AppIcon name="shield" /></p>
        <h1 class="mt-3 text-3xl font-bold text-forest-900">{{ lang === 'km' ? 'ធ្វើដំណើរដោយសុវត្ថិភាព' : 'Stay safe' }}</h1>
        <p v-if="lang === 'km'" class="mt-1 text-forest-700/70" lang="km">សុវត្ថិភាពភ្ញៀវទេសចរ</p>
      </header>

      <section>
        <h2 class="font-semibold text-forest-900"><template v-if="lang !== 'km'">Emergency numbers</template><span v-if="lang === 'km'" lang="km">លេខសង្គ្រោះបន្ទាន់</span></h2>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <a
            v-for="contact in contacts"
            :key="contact.tel"
            :href="`tel:${contact.tel}`"
            class="flex items-center gap-4 rounded-3xl bg-white p-4"
          >
            <span class="grid h-12 w-12 place-items-center rounded-full bg-rose-50 text-2xl text-forest-700" aria-hidden="true"><AppIcon :name="contact.icon" /></span>
            <span class="flex-1">
              <span class="block text-xl font-bold text-forest-900">{{ contact.number }}</span>
              <span class="block text-xs text-forest-700/70"><template v-if="lang !== 'km'">{{ contact.en }}</template><span v-if="lang === 'km'" lang="km">{{ contact.km }}</span></span>
            </span>
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest-900 text-white" aria-hidden="true"><AppIcon name="phone" /></span>
          </a>
        </div>
      </section>

      <section>
        <h2 class="font-semibold text-forest-900"><template v-if="lang !== 'km'">Safety tips</template><span v-if="lang === 'km'" lang="km">គន្លឹះសុវត្ថិភាព</span></h2>
        <ul class="mt-4 space-y-3">
          <li v-for="tip in tips" :key="tip.en" class="flex items-center gap-4 rounded-3xl bg-white p-4">
            <span class="text-2xl" aria-hidden="true"><AppIcon :name="tip.icon" /></span>
            <span class="text-sm text-forest-900"><template v-if="lang !== 'km'">{{ tip.en }}</template><span v-if="lang === 'km'" class="block text-forest-700/60" lang="km">{{ tip.km }}</span></span>
          </li>
        </ul>
      </section>

      <section>
        <h2 class="font-semibold text-forest-900"><template v-if="lang !== 'km'">Find a police station</template><span v-if="lang === 'km'" lang="km">ទីតាំងប៉ុស្តិ៍នគរបាល</span></h2>
        <div class="mt-4 flex flex-wrap gap-2">
          <a :href="mapUrl('police station near me')" target="_blank" rel="noopener" class="rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white"><AppIcon name="pin" /> {{ t('Near me') }}</a>
          <button
            type="button"
            class="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-forest-900"
            :aria-expanded="showAll"
            @click="showAll = !showAll"
          >
            {{ showAll ? t('Hide provinces') : t('Choose a province') }}
          </button>
          <template v-if="showAll">
            <a
              v-for="name in CAMBODIA_PROVINCES"
              :key="name"
              :href="mapUrl(`police station ${name} Cambodia`)"
              target="_blank"
              rel="noopener"
              class="rounded-full bg-white px-4 py-2 text-xs font-medium text-forest-900"
            >{{ name }}</a>
          </template>
        </div>
        <p class="mt-3 text-xs text-forest-700/60">{{ t('Opens Google Maps. Results come from Google, so call ahead if you can.') }}</p>
      </section>

      <section>
        <h2 class="font-semibold text-forest-900">{{ t('Practical travel tips') }}</h2>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <div v-for="[icon, title, text] in travelTips" :key="title" class="rounded-3xl bg-white p-4">
            <p class="font-semibold text-forest-900"><AppIcon :name="icon" /> {{ t(title) }}</p>
            <p class="mt-1 text-sm text-forest-700/70">{{ t(text) }}</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>