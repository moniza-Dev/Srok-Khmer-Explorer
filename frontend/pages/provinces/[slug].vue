<script setup lang="ts">
import type { MapMarker, ProvinceDetail } from '~/types';

const route = useRoute();
const config = useRuntimeConfig();
const { openPhrasebook } = usePhrasebook();

const slug = String(route.params.slug);

const { data, pending, error } = await useFetch<ProvinceDetail>(
  `${config.public.apiBase}/provinces/${slug}`,
  { key: `province-${slug}` },
);

const activeTab = ref<'visit' | 'play' | 'food' | 'tips'>('visit');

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

const tabs = computed(() => [
  { key: 'visit' as const, label: 'Places to Visit', count: data.value?.placesToVisit.length ?? 0 },
  { key: 'play' as const, label: 'Things to Do', count: data.value?.thingsToDo.length ?? 0 },
  { key: 'food' as const, label: 'Must-Eat Local Food', count: data.value?.foods.length ?? 0 },
  { key: 'tips' as const, label: 'Travel Tips', count: null },
]);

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
</script>

<template>
  <div>
    <section v-if="pending" class="container-page py-20">
      <div class="mx-auto max-w-xl text-center">
        <p class="eyebrow">Loading province</p>
        <div class="mx-auto mt-4 h-3 w-48 animate-pulse rounded-full bg-forest-100" />
      </div>
    </section>

    <section v-else-if="error || !province" class="container-page py-20">
      <div class="card mx-auto max-w-xl px-6 py-12 text-center">
        <p class="font-display text-2xl font-bold text-forest-800">We could not load that province</p>
        <p class="mt-2 text-sm leading-6 text-forest-700/60">
          {{ error ? apiErrorMessage(error) : 'The province does not exist.' }}
        </p>
        <NuxtLink to="/" class="btn-primary mt-6">Back to the map</NuxtLink>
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
            <NuxtLink to="/" class="hover:text-cream">Home</NuxtLink>
            <span>/</span>
            <NuxtLink to="/#map" class="hover:text-cream">Provinces</NuxtLink>
            <span>/</span>
            <span class="text-cream/90">{{ province.name }}</span>
          </nav>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            <span class="badge bg-temple-500/20 text-temple-200">{{ province.region }}</span>
            <span class="badge bg-white/10 text-cream/80">{{ province.bestSeason }}</span>
          </div>

          <h1 class="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            {{ province.name }}
          </h1>
          <p class="mt-4 max-w-2xl text-sm leading-7 text-cream/75 sm:text-base">
            {{ province.description }}
          </p>

          <div class="mt-6 flex flex-wrap gap-3">
            <NuxtLink to="/budget-planner" class="btn-gold">Plan a trip here</NuxtLink>
            <button type="button" class="btn !border !border-white/20 !text-cream hover:!bg-white/10" @click="openPhrasebook">
              Khmer food phrasebook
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
            height-class="h-[420px]"
          />
          <div class="flex flex-col justify-between rounded-xl bg-forest-50/70 p-5">
            <div>
              <p class="eyebrow">At a glance</p>
              <dl class="mt-4 space-y-3 text-sm">
                <div class="flex items-start justify-between gap-4">
                  <dt class="text-forest-700/60">Region</dt>
                  <dd class="text-right font-semibold text-forest-800">{{ province.region }}</dd>
                </div>
                <div class="flex items-start justify-between gap-4">
                  <dt class="text-forest-700/60">Best season</dt>
                  <dd class="text-right font-semibold text-forest-800">{{ province.bestSeason }}</dd>
                </div>
                <div class="flex items-start justify-between gap-4">
                  <dt class="text-forest-700/60">Coordinates</dt>
                  <dd class="text-right font-semibold text-forest-800">
                    {{ province.latitude.toFixed(4) }}, {{ province.longitude.toFixed(4) }}
                  </dd>
                </div>
                <div class="flex items-start justify-between gap-4">
                  <dt class="text-forest-700/60">Sights &amp; activities</dt>
                  <dd class="text-right font-semibold text-forest-800">
                    {{ (data?.placesToVisit.length ?? 0) + (data?.thingsToDo.length ?? 0) }}
                  </dd>
                </div>
                <div class="flex items-start justify-between gap-4">
                  <dt class="text-forest-700/60">Local dishes</dt>
                  <dd class="text-right font-semibold text-forest-800">{{ data?.foods.length ?? 0 }}</dd>
                </div>
              </dl>
            </div>

            <div class="mt-6 rounded-xl bg-white px-4 py-3 text-xs leading-5 text-forest-700/70">
              Map pins show every attraction in this province. Distances are easiest by tuk-tuk or
              rented scooter.
            </div>
          </div>
        </div>
      </section>

      <!-- Tabs -->
      <section v-if="data && data.placesToVisit.length + data.thingsToDo.length" class="container-page pt-10">
        <ArcGallery
          :key="slug"
          :items="[...data.placesToVisit, ...data.thingsToDo]"
          :title="`Highlights of ${province.name}`"
        />
      </section>

      <section class="container-page py-12 sm:py-16">
        <div class="flex flex-wrap gap-2 border-b border-forest-700/10 pb-3" role="tablist" aria-label="Province guide">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.key"
            class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition"
            :class="
              activeTab === tab.key
                ? 'bg-forest-700 text-cream shadow-soft'
                : 'bg-white text-forest-700/70 hover:bg-forest-50 hover:text-forest-800'
            "
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
            <span
              v-if="tab.count !== null"
              class="rounded-full px-1.5 py-0.5 text-[10px]"
              :class="activeTab === tab.key ? 'bg-white/15 text-cream' : 'bg-forest-700/5 text-forest-700/60'"
            >
              {{ tab.count }}
            </span>
          </button>
        </div>

        <div class="mt-8">
          <div v-if="activeTab === 'visit'">
            <div v-if="(data?.placesToVisit.length ?? 0) > 0" class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <PlaceCard v-for="place in data?.placesToVisit ?? []" :key="place.id" :place="place" />
            </div>
            <p v-else class="card px-6 py-10 text-center text-sm text-forest-700/60">
              No sightseeing spots have been added for this province yet.
            </p>
          </div>

          <div v-else-if="activeTab === 'play'">
            <div v-if="(data?.thingsToDo.length ?? 0) > 0" class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <PlaceCard v-for="place in data?.thingsToDo ?? []" :key="place.id" :place="place" />
            </div>
            <p v-else class="card px-6 py-10 text-center text-sm text-forest-700/60">
              No activities have been added for this province yet.
            </p>
          </div>

          <div v-else-if="activeTab === 'food'">
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-temple-50 px-5 py-4">
              <p class="text-sm text-temple-800">
                Show the Khmer script to your host - it is the easiest way to order the right dish.
              </p>
              <button type="button" class="btn-gold !py-2 text-xs" @click="openPhrasebook">
                Open phrasebook
              </button>
            </div>
            <div v-if="(data?.foods.length ?? 0) > 0" class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <FoodCard v-for="food in data?.foods ?? []" :key="food.id" :food="food" />
            </div>
            <p v-else class="card px-6 py-10 text-center text-sm text-forest-700/60">
              No local dishes have been added for this province yet.
            </p>
          </div>

          <div v-else class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div class="card p-6">
              <p class="eyebrow">Travel tips</p>
              <h2 class="mt-2 font-sans text-xl font-semibold text-forest-800">Know before you go</h2>
              <p class="prose-tips mt-4 whitespace-pre-line">{{ province.travelTips }}</p>
            </div>

            <div class="space-y-4">
              <div class="card p-5">
                <h3 class="font-sans text-base font-semibold text-forest-800">Best season</h3>
                <p class="mt-2 text-sm leading-6 text-forest-700/70">{{ province.bestSeason }}</p>
              </div>
              <div class="card p-5">
                <h3 class="font-sans text-base font-semibold text-forest-800">Money</h3>
                <p class="mt-2 text-sm leading-6 text-forest-700/70">
                  US dollars are used everywhere and riel arrives as change under one dollar. Keep
                  the 1 USD = 4,000 KHR rate in mind and carry small notes.
                </p>
              </div>
              <div class="card p-5">
                <h3 class="font-sans text-base font-semibold text-forest-800">Respect</h3>
                <p class="mt-2 text-sm leading-6 text-forest-700/70">
                  Cover shoulders and knees at temples, remove shoes at shrines and ask before
                  photographing people or monks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>