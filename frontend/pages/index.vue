<script setup lang="ts">
import type { MapMarker, Province, SearchResults } from '~/types';
import { isCambodiaProvince, provinceSearchTerm } from '~/utils/cambodiaProvinces';

const config = useRuntimeConfig();
const apiBase = config.public.apiBase;
const { openPhrasebook } = usePhrasebook();

const {
  data: provinces,
  pending: provincesPending,
  error: provincesError,
} = await useFetch<Province[]>(`${apiBase}/provinces`, { key: 'home-provinces', lazy: true });

const query = ref('');
const category = ref('');
const budgetTier = ref('');
const results = ref<SearchResults | null>(null);
const searchPending = ref(false);
const searchError = ref('');
const searchRan = ref(false);

const REGIONS = ['All', 'Northwest', 'Central', 'South Coast', 'Gulf Islands', 'Northeast'];
const REGION_GROUP: Record<string, string> = { North: 'Northwest', 'Southwest Coast': 'South Coast' };
const region = ref('All');
const search = ref('');
const showAllProvinces = ref(false);
const inRegion = computed(() =>
  (provinces.value ?? []).filter(
    (p) => region.value === 'All' || (REGION_GROUP[p.region] ?? p.region) === region.value,
  ),
);
// A search looks through every province, whichever region chip is selected.
const matches = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return inRegion.value;
  return (provinces.value ?? []).filter((p) => p.name.toLowerCase().includes(term));
});
const shownProvinces = computed(() =>
  showAllProvinces.value || search.value.trim() ? matches.value : matches.value.slice(0, 6),
);

const selectedId = ref<number | null>(null);
const selected = computed(() => provinces.value?.find((p) => p.id === selectedId.value));

const searchActive = computed(() => searchRan.value);
const hasFilters = computed(() => Boolean(query.value.trim() || category.value || budgetTier.value));

const mapMarkers = computed<MapMarker[]>(() =>
  (provinces.value ?? []).map((province) => ({
    id: province.id,
    name: province.name,
    lat: province.latitude,
    lng: province.longitude,
    kind: 'province' as const,
    href: `/provinces/${province.slug}`,
    sublabel: province.region,
  })),
);

const totalDishes = computed(() =>
  (provinces.value ?? []).reduce((sum, province) => sum + (province.foodCount ?? 0), 0),
);

const totalSights = computed(() =>
  (provinces.value ?? []).reduce(
    (sum, province) => sum + (province.visitCount ?? 0) + (province.playCount ?? 0),
    0,
  ),
);

const comingSoonProvince = computed(() => {
  const name = query.value.trim();
  return isCambodiaProvince(name) ? name : '';
});

const resultCount = computed(() => {
  if (!results.value) return 0;
  return results.value.places.length + results.value.foods.length;
});

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function runSearch() {
  if (!hasFilters.value) {
    // Nothing typed: just take the visitor to the province cards.
    scrollToId('provinces');
    return;
  }

  searchRan.value = true;
  searchPending.value = true;
  searchError.value = '';
  await nextTick();
  scrollToId('search-results');

  try {
    results.value = await $fetch<SearchResults>(`${apiBase}/search`, {
      query: {
        q: provinceSearchTerm(query.value) || undefined,
        category: category.value || undefined,
        budget_tier: budgetTier.value || undefined,
      },
    });
  } catch (error) {
    searchError.value = apiErrorMessage(error);
    results.value = null;
  } finally {
    searchPending.value = false;
  }
}

function clearSearch() {
  query.value = '';
  category.value = '';
  budgetTier.value = '';
  results.value = null;
  searchError.value = '';
  searchRan.value = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

useSeoMeta({
  title: 'Srok Khmer Explorer - Places, Activities & Local Food in Cambodia',
  description:
    'Plan a Cambodia trip around your budget: explore Siem Reap, Phnom Penh, Kampot, Koh Rong, Battambang and Mondulkiri, discover local dishes with Khmer script, and export an offline PDF itinerary.',
});
const { t } = useLocale();

const phraseGroup = ref<'Food' | 'Travel'>('Food');
const teaserPhrases = {
  Food: [
                                { km: 'សូមមិនហឹរ', en: 'Not spicy, please', ph: 'som min heur' },
                { km: 'សូមមួយទៀត', en: 'One more, please', ph: 'som muoy tiet' },
                { km: 'សូមគិតលុយ', en: 'The bill, please', ph: 'som kit luy' },
  ],
  Travel: [
                { km: 'សូមជូនខ្ញុំទៅទីនេះ', en: 'Please take me here', ph: 'soum choun khnhom tov ti nih' },
                { km: 'សូមឈប់ទីនេះ', en: 'Please stop here', ph: 'soum chhob ti nih' },
                { km: 'ថ្លៃប៉ុន្មាន?', en: 'How much?', ph: 'thlai ponman?' },
  ],
};
</script>

<template>
  <div>
    <!-- Hero -->
    <HomeHero
      v-model:query="query"
      v-model:category="category"
      v-model:budget-tier="budgetTier"
      :provinces="provinces ?? []"
      @search="runSearch"
    />

    <!-- Quick facts -->
    <section class="border-b border-forest-700/10 bg-white">
      <div class="container-page grid grid-cols-2 gap-6 py-8 text-center sm:grid-cols-4">
        <div>
          <p class="font-display text-3xl font-bold text-forest-800">{{ provinces?.length ?? 6 }}</p>
          <p class="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-700/55">{{ t('Provinces') }}</p>
        </div>
        <div>
          <p class="font-display text-3xl font-bold text-forest-800">{{ totalSights || 31 }}</p>
          <p class="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-700/55">{{ t('Sights & activities') }}</p>
        </div>
        <div>
          <p class="font-display text-3xl font-bold text-forest-800">{{ totalDishes || 15 }}</p>
          <p class="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-700/55">{{ t('Local dishes') }}</p>
        </div>
        <div>
          <p class="font-display text-3xl font-bold text-clay-500">4,000 &#6107;</p>
          <p class="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-700/55">{{ t('KHR = 1 USD') }}</p>
        </div>
      </div>
    </section>

    <!-- Search results -->
    <section v-if="searchActive" id="search-results" class="scroll-mt-24 py-12 sm:py-16">
      <div class="container-page">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="eyebrow">Search</p>
            <h2 class="section-title mt-2">
              {{ searchPending ? t('Looking around Cambodia...') : `${resultCount} ${t('matches')}` }}
            </h2>
          </div>
          <button type="button" class="btn-outline !py-2 text-xs" @click="clearSearch">{{ t('Clear search') }}</button>
        </div>

        <p v-if="searchError" class="mt-6 rounded-2xl bg-clay-50 px-5 py-4 text-sm text-clay-700">
          {{ searchError }}
        </p>

        <div v-else-if="searchPending && !results" class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard v-for="index in 3" :key="index" />
        </div>

        <div v-else-if="results" class="mt-8 space-y-10">
          <div v-if="results.places.length > 0">
            <h3 class="text-sm font-semibold uppercase tracking-[0.16em] text-forest-700/60">
              {{ t('Places & activities') }} ({{ results.places.length }})
            </h3>
            <div class="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <PlaceCard v-for="place in results.places" :key="place.id" :place="place" show-province />
            </div>
          </div>

          <div v-if="results.foods.length > 0">
            <h3 class="text-sm font-semibold uppercase tracking-[0.16em] text-forest-700/60">
              {{ t('Local dishes') }} ({{ results.foods.length }})
            </h3>
            <div class="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <FoodCard v-for="food in results.foods" :key="food.id" :food="food" show-province />
            </div>
          </div>

          <div
            v-if="results.places.length === 0 && results.foods.length === 0"
            class="card px-6 py-14 text-center"
          >
            <template v-if="comingSoonProvince && !category && !budgetTier">
              <p class="font-display text-2xl font-bold text-forest-800">
                {{ comingSoonProvince }} is coming soon
              </p>
              <p class="mx-auto mt-2 max-w-md text-sm text-forest-700/60">
                We have not added places and food for {{ comingSoonProvince }} yet. Try Siem Reap,
                Phnom Penh, Kampot &amp; Kep, Koh Rong, Battambang or Mondulkiri.
              </p>
            </template>
            <template v-else>
              <p class="font-display text-2xl font-bold text-forest-800">{{ t('Nothing matched yet') }}</p>
              <p class="mx-auto mt-2 max-w-md text-sm text-forest-700/60">
                Try a wider budget tier, a different category, or a simpler place name such as "Kampot".
              </p>
            </template>
          </div>
        </div>
      </div>
    </section>

    <!-- Map -->
   <section id="map" class="scroll-mt-24 bg-[whitesmoke] py-16">
  <div class="container-page max-w-4xl text-center">
    <h2 class="section-title">{{ t('Where to next?') }} <AppIcon name="map" /></h2>
    <p class="mt-3 text-sm text-forest-700/70">{{ t('Tap a pin to explore a province.') }}</p>

    <div class="mt-8 overflow-hidden rounded-3xl bg-white p-2">
      <div class="relative isolate">
        <CambodiaMap :markers="mapMarkers" height-class="h-[420px]" no-popup @select="selectedId = $event" />
        <div v-if="selected" class="absolute bottom-8 right-3 z-[1000] w-56 overflow-hidden rounded-2xl bg-white text-left shadow-xl">
          <button type="button" class="absolute right-2 top-2 z-10 h-7 w-7 rounded-full bg-white" aria-label="Close" @click="selectedId = null">✕</button>
          <SafeImage :src="selected.imageUrl ?? ''" :alt="selected.name" class="h-24 w-full object-cover" />
          <div class="p-3">
            <p class="eyebrow">{{ selected.region }}</p>
            <p class="font-semibold text-forest-900">{{ selected.name }}</p>
            <p class="line-clamp-1 text-xs text-forest-700/70">{{ selected.description }}</p>
            <NuxtLink :to="`/provinces/${selected.slug}`" class="btn-gold mt-2 w-full !py-1.5 text-xs">{{ t('Explore Province') }} →</NuxtLink>
          </div>
        </div>
      </div>
    </div>

    <details class="mt-5">
      <summary class="inline-block cursor-pointer list-none rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-forest-900">
        <AppIcon name="pin" /> {{ t('Browse all provinces') }}
      </summary>
      <div class="mt-4 flex flex-wrap justify-center gap-2">
        <NuxtLink
          v-for="province in provinces ?? []"
          :key="province.id"
          :to="`/provinces/${province.slug}`"
          class="rounded-full bg-white px-3.5 py-2 text-xs font-medium text-forest-800 hover:bg-temple-300/40"
        >
          {{ province.name }}
        </NuxtLink>
      </div>
    </details>
  </div>
</section>

    <!-- Provinces -->
    <section id="provinces" class="scroll-mt-24 bg-forest-50/60 py-16 sm:py-20">
      <div class="container-page">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 class="section-title mt-3">{{ t('Where will you start?') }}</h2>
            <p class="mt-3 max-w-xl text-sm leading-6 text-forest-800/70">
              {{ t('Temple country, river towns, island beaches and misty highlands - every province includes a curated map, budget tiers and local food.') }}
            </p>
          </div>
          <NuxtLink to="/#map" class="btn-outline !py-2 text-xs">{{ t('View them on the map') }}</NuxtLink>
        </div>

        <div v-if="provincesPending" class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard v-for="index in 6" :key="index" />
        </div>

        <div v-else-if="provincesError" class="mt-8 card px-6 py-12 text-center">
          <p class="font-display text-2xl font-bold text-forest-800">The guide is loading its data</p>
          <p class="mx-auto mt-2 max-w-lg text-sm leading-6 text-forest-700/60">
            Start the API (port 3001) and seed the Oracle database, then refresh this page.
          </p>
          <p class="mt-4 rounded-xl bg-clay-50 px-4 py-3 text-xs text-clay-700">
            {{ apiErrorMessage(provincesError) }}
          </p>
        </div>

        <div v-else>
          <div class="relative mb-4 max-w-sm">
            <input
              v-model="search"
              type="search"
              class="input !rounded-full !px-5"
              :placeholder="t('Search for a province...')"
              aria-label="Search provinces by name"
            />
          </div>
          <div class="mt-6 flex gap-2 overflow-x-auto pb-1">
            <button
              v-for="name in REGIONS"
              :key="name"
              type="button"
              class="whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold"
              :class="!search.trim() && region === name ? 'bg-forest-900 text-white' : 'bg-white text-forest-800'"
              @click="region = name; search = ''; showAllProvinces = false"
            >{{ t(name) }}</button>
          </div>
          <p v-if="search.trim() && !matches.length" class="mt-8 text-sm text-forest-700/60" role="status">
            No province matches “{{ search.trim() }}”.
          </p>
          <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <ProvinceCard
            v-for="province in shownProvinces"
            class="transition-all hover:-translate-y-1"
            :key="province.id"
            :province="province"
          />
          </div>
          <button v-if="!search.trim() && inRegion.length > 6" type="button" class="btn-outline mx-auto mt-8 flex" @click="showAllProvinces = !showAllProvinces">
            {{ showAllProvinces ? t('Show fewer') : `${t('View all provinces')} (${inRegion.length})` }}
          </button>
        </div>
      </div>
    </section>

    <!-- Budget -->
    <section id="budget" class="scroll-mt-24 py-16 sm:py-20">
      <div class="container-page">
        <div class="space-y-8">
          <div class="max-w-2xl">
            <h2 class="section-title mt-3">{{ t('Tell us your budget. We will shape the trip.') }}</h2>
            <p class="mt-4 text-sm leading-7 text-forest-800/70">
              {{ t('Enter a total budget and trip length. We calculate a daily USD and riel allowance, classify your travel style, split the money 40/35/25 and pull real places, activities and dishes that fit.') }}
            </p>
            <ul class="mt-5 space-y-2 text-sm text-forest-700/70">
              <li class="flex gap-2"><span class="text-clay-500">-</span> {{ t('Hotel reserve handled per tier') }}</li>
              <li class="flex gap-2"><span class="text-clay-500">-</span> {{ t('1 USD = 4,000 KHR at a glance') }}</li>
              <li class="flex gap-2"><span class="text-clay-500">-</span> {{ t('Save the plan, export it as a PDF') }}</li>
            </ul>
          </div>

          <BudgetCalculator compact />
        </div>
      </div>
    </section>

    <!-- Phrasebook teaser -->
    <section id="food" class="scroll-mt-24 pb-16 sm:pb-20">
      <div class="container-page">
        <div class="relative overflow-hidden rounded-3xl bg-forest-800 px-6 py-10 text-cream sm:px-10 lg:px-14">
          <div class="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-temple-500/15 blur-2xl" aria-hidden="true" />
          <div class="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p class="eyebrow !text-temple-300">{{ t('Eat like a local') }}</p>
              <h2 class="mt-3 font-display text-3xl font-bold sm:text-4xl">
                "ឆ្ងាញ់ណាស់" {{ t('means delicious. Use it a lot.') }}
              </h2>
              <p class="mt-4 max-w-xl text-sm leading-7 text-cream/70">
                {{ t('Open the show-to-vendor phrasebook for Khmer script, English and a pronunciation guide - no spicy, no MSG, one more plate, the bill, and the polite basics.') }}
              </p>
              <div class="mt-6 flex flex-wrap gap-3">
                <button type="button" class="btn-gold" @click="openPhrasebook">{{ t('Open the phrasebook') }}</button>
                <NuxtLink to="/#provinces" class="btn !border !border-white/20 !text-cream hover:!bg-white/10">
                  {{ t('Browse must-eat dishes') }}
                </NuxtLink>
              </div>
            </div>

            <div class="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div class="flex gap-2">
                <button
                  v-for="group in (['Food', 'Travel'] as const)"
                  :key="group"
                  type="button"
                  class="rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold"
                  :class="phraseGroup === group ? 'bg-temple-500 text-forest-900' : 'text-cream'"
                  :aria-pressed="phraseGroup === group"
                  @click="phraseGroup = group"
                >
                  {{ t(group) }}
                </button>
              </div>
              <div v-for="phrase in teaserPhrases[phraseGroup]" :key="phrase.km" class="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p class="font-khmer text-xl text-temple-200">{{ phrase.km }}</p>
                <p class="mt-1 text-xs font-semibold text-cream/80">{{ phrase.en }}</p>
                <p class="text-[11px] italic text-cream/45">{{ phrase.ph }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>