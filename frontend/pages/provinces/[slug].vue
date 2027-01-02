<script setup lang="ts">
import type { MapMarker, ProvinceDetail } from '~/types';
import { shortSeason } from '~/utils/shortSeason';

const route = useRoute();
const config = useRuntimeConfig();
const { openPhrasebook } = usePhrasebook();

const slug = String(route.params.slug);

const { data, pending, error } = await useFetch<ProvinceDetail>(
  `${config.public.apiBase}/provinces/${slug}`,
  { key: `province-${slug}` },
);


const province = computed(() => data.value?.province ?? null);

const mapMarkers = computed<MapMarker[]>(() => {
  if (!data.value) return [];
  return [...data.value.placesToVisit, ...data.value.thingsToDo].map((place) => ({
    id: `place-${place.id}`,
    name: place.name,
    lat: place.latitude,
    lng: place.longitude,
    kind: 'place' as const,
    sublabel: place.entryFeeUsd === 0 ? 'Free entry' : `${formatUsd(place.entryFeeUsd)} entry`,
  }));
});

const mapCenter = computed<[number, number]>(() =>
  province.value ? [province.value.latitude, province.value.longitude] : [12.5657, 104.991],
);


useSeoMeta({
  title: () =>
    province.value
      ? `${province.value.name} - Places, Activities & Local Food | Srok Khmer Explorer`
      : 'Province | Srok Khmer Explorer',
  description: () =>
    province.value
      ? province.value.description.slice(0, 155)
      : 'Explore Cambodian provinces, activities and local dishes with Srok Khmer Explorer.',
  ogTitle: () => (province.value ? `${province.value.name} | Srok Khmer Explorer` : 'Srok Khmer Explorer'),
  ogDescription: () => (province.value ? province.value.description.slice(0, 155) : ''),
  ogImage: () => (province.value?.imageUrl ? province.value.imageUrl : undefined),
});
const { t } = useLocale();
</script>

<template>
  <div>
    <section v-if="pending" class="container-page py-20">
      <div class="mx-auto max-w-xl text-center">
        <p class="eyebrow">{{ t('Loading province') }}</p>
        <div class="mx-auto mt-4 h-3 w-48 animate-pulse rounded-full bg-forest-100" />
      </div>
    </section>

    <section v-else-if="error || !province" class="container-page py-20">
      <div class="card mx-auto max-w-xl px-6 py-12 text-center">
        <p class="font-display text-2xl font-bold text-forest-800">{{ t('We could not load that province') }}</p>
        <p class="mt-2 text-sm leading-6 text-forest-700/60">
          {{ error ? apiErrorMessage(error) : t('The province does not exist.') }}
        </p>
        <NuxtLink to="/" class="btn-primary mt-6">{{ t('Back to the map') }}</NuxtLink>
      </div>
    </section>

    <div v-else>
      <!-- Hero -->
      <section class="relative overflow-hidden bg-forest-900 text-cream">
        <SafeImage
          :src="province.imageUrl"
          :alt="`${province.name} landscape`"
          img-class="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/60 to-forest-900/20" />
        <div class="container-page relative pb-10 pt-16 sm:pb-14 sm:pt-20">
          <nav class="flex items-center gap-2 text-xs text-cream/60" aria-label="Breadcrumb">
            <NuxtLink to="/" class="hover:text-cream">{{ t('Home') }}</NuxtLink>
            <span>/</span>
            <NuxtLink to="/#map" class="hover:text-cream">{{ t('Provinces') }}</NuxtLink>
            <span>/</span>
            <span class="text-cream/90">{{ province.name }}</span>
          </nav>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            <span class="badge bg-temple-500/20 text-temple-200">{{ province.region }}</span>
            <span class="badge bg-white/10 text-cream/80">{{ shortSeason(province.bestSeason) }}</span>
          </div>

          <h1 class="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            {{ t(province.name) }}
          </h1>
          <p class="mt-4 max-w-2xl text-sm leading-7 text-cream/75 sm:text-base">
            {{ t(province.description) }}
          </p>

          <div class="mt-6 flex flex-wrap gap-3">
            <NuxtLink :to="`/budget-planner?province=${slug}`" class="btn-gold">{{ t('Plan a trip here') }}</NuxtLink>
            <a href="#reviews" class="btn-gold">★ {{ t('Traveller experiences') }}</a>
            <button type="button" class="btn !border !border-white/20 !text-cream hover:!bg-white/10" @click="openPhrasebook">
              {{ t('Khmer food phrasebook') }}
            </button>
          </div>
        </div>
      </section>

      <!-- Map + quick facts -->
      <section class="container-page -mt-8 relative z-10">
        <div class="card grid gap-2 overflow-hidden p-2 lg:grid-cols-[1.35fr_0.65fr]">
          <CambodiaMap
            :markers="mapMarkers"
            :center="mapCenter"
            :zoom="11"
            google-maps
            height-class="h-[420px]"
          />
          <div class="flex flex-col justify-between rounded-xl bg-forest-50/70 p-5">
            <div>
              <p class="eyebrow">{{ t('At a glance') }}</p>
              <dl class="mt-4 space-y-3 text-sm">
                <div class="flex items-baseline justify-between gap-4">
                  <dt class="text-forest-700/60">{{ t('Region') }}</dt>
                  <dd class="max-w-[60%] text-right font-semibold text-forest-800">{{ province.region }}</dd>
                </div>
                <div class="flex items-baseline justify-between gap-4">
                  <dt class="text-forest-700/60">{{ t('Best season') }}</dt>
                  <dd class="max-w-[60%] text-right font-semibold text-forest-800">{{ shortSeason(province.bestSeason) }}</dd>
                </div>
                <div class="flex items-baseline justify-between gap-4">
                  <dt class="text-forest-700/60">{{ t('Coordinates') }}</dt>
                  <dd class="max-w-[60%] text-right font-semibold text-forest-800">
                    {{ province.latitude.toFixed(4) }}, {{ province.longitude.toFixed(4) }}
                  </dd>
                </div>
                <div class="flex items-baseline justify-between gap-4">
                  <dt class="text-forest-700/60">{{ t('Sights & activities') }}</dt>
                  <dd class="max-w-[60%] text-right font-semibold text-forest-800">
                    {{ (data?.placesToVisit.length ?? 0) + (data?.thingsToDo.length ?? 0) }}
                  </dd>
                </div>
                <div class="flex items-baseline justify-between gap-4">
                  <dt class="text-forest-700/60">{{ t('Local dishes') }}</dt>
                  <dd class="max-w-[60%] text-right font-semibold text-forest-800">{{ data?.foods.length ?? 0 }}</dd>
                </div>
              </dl>
            </div>

            <p class="mt-6 flex items-center gap-2 border-t border-stone-200/70 pt-4 text-xs text-stone-500">
              <span aria-hidden="true">ⓘ</span>
              <span>Map pins show every attraction in this province. Distances are easiest by tuk-tuk or
              rented scooter.</span>
            </p>
          </div>
        </div>
      </section>

      <section v-if="data && data.placesToVisit.length + data.thingsToDo.length" class="container-page py-12">
        <ArcGallery
          :key="slug"
          :items="[...data.placesToVisit, ...data.thingsToDo]"
          :title="`${t('Highlights of')} ${province.name}`"
        />
      </section>

      <section v-if="data?.foods.length" class="container-page py-12">
        <h2 class="mb-8 text-center text-2xl font-semibold text-forest-800">{{ t('Must-eat local food') }}</h2>
        <DishGrid :key="slug" :foods="data.foods" />
      </section>

      <section class="container-page py-12 sm:py-16">
          <div class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div class="card p-6">
              <p class="eyebrow">{{ t('Travel tips') }}</p>
              <h2 class="mt-2 font-sans text-xl font-semibold text-forest-800">{{ t('Know before you go') }}</h2>
              <p class="prose-tips mt-4 whitespace-pre-line">{{ province.travelTips?.split('\n').map(t).join('\n') }}</p>
            </div>

            <div class="space-y-4">
              <div class="card p-5">
                <h3 class="font-sans text-base font-semibold text-forest-800">{{ t('Best season') }}</h3>
                <p class="mt-2 text-sm leading-6 text-forest-700/70">{{ t(province.bestSeason) }}</p>
              </div>
              <div class="card p-5">
                <h3 class="font-sans text-base font-semibold text-forest-800">{{ t('Money') }}</h3>
                <p class="mt-2 text-sm leading-6 text-forest-700/70">
                  {{ t('US dollars are used everywhere and riel arrives as change under one dollar. Keep the 1 USD = 4,000 KHR rate in mind and carry small notes.') }}
                </p>
              </div>
              <div class="card p-5">
                <h3 class="font-sans text-base font-semibold text-forest-800">{{ t('Respect') }}</h3>
                <p class="mt-2 text-sm leading-6 text-forest-700/70">
                  {{ t('Cover shoulders and knees at temples, remove shoes at shrines and ask before photographing people or monks.') }}
                </p>
              </div>
            </div>
          </div>
      </section>

      <ProvinceReviews :key="slug" :slug="String(slug)" />
    </div>
  </div>
</template>