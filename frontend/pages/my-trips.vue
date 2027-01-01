<script setup lang="ts">
import type { SavedTrip, TripItem } from '~/types';

definePageMeta({ middleware: 'auth' });

const config = useRuntimeConfig();
const api = useApi();
const token = useCookie<string | null>('ske_token', { default: () => null });

const { data, pending, error, refresh } = await useFetch<SavedTrip[]>(
  `${config.public.apiBase}/trips`,
  {
    key: 'my-trips',
    headers: token.value ? { Authorization: `Bearer ${token.value}` } : undefined,
  },
);

const trips = computed(() => data.value ?? []);
const totalBudget = computed(() =>
  trips.value.reduce((sum, trip) => sum + Number(trip.totalBudgetUsd), 0),
);

const expandedId = ref<number | null>(null);
const itemsCache = reactive<Record<number, TripItem[]>>({});
const itemsLoading = ref<number | null>(null);
const itemsError = reactive<Record<number, string>>({});

const downloadingId = ref<number | null>(null);
const pdfError = ref('');

const authHeaders = computed(() => {
  const headers: Record<string, string> = {};
  if (token.value) headers.Authorization = `Bearer ${token.value}`;
  return headers;
});

async function toggleTrip(trip: SavedTrip) {
  if (expandedId.value === trip.id) {
    expandedId.value = null;
    return;
  }

  expandedId.value = trip.id;
  if (itemsCache[trip.id]) return;

  itemsLoading.value = trip.id;
  itemsError[trip.id] = '';
  try {
    const detail = await api<SavedTrip>(`/trips/${trip.id}`);
    itemsCache[trip.id] = detail.items ?? [];
  } catch (err) {
    itemsError[trip.id] = apiErrorMessage(err);
  } finally {
    itemsLoading.value = null;
  }
}

function groupByDay(items: TripItem[]) {
  const days = new Map<number, TripItem[]>();
  for (const item of items) {
    const list = days.get(item.dayNumber) ?? [];
    list.push(item);
    days.set(item.dayNumber, list);
  }
  return [...days.entries()]
    .sort(([a], [b]) => a - b)
    .map(([day, list]) => ({ day, items: list }));
}

async function downloadPdf(trip: SavedTrip) {
  if (downloadingId.value !== null) return;

  downloadingId.value = trip.id;
  pdfError.value = '';
  try {
    const blob = await $fetch<Blob>(`${config.public.apiBase}/trips/${trip.id}/export-pdf`, {
      responseType: 'blob',
      headers: authHeaders.value,
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slugify(trip.tripName) || 'srok-khmer-trip'}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    pdfError.value = apiErrorMessage(err);
  } finally {
    downloadingId.value = null;
  }
}

useSeoMeta({
  title: 'My Trips | Srok Khmer Explorer',
  description: 'Your saved Cambodia itineraries, budgets and offline PDF exports.',
  robots: 'noindex',
});
const { t } = useLocale();
</script>

<template>
  <div class="container-page py-12 sm:py-16">
    <header class="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p class="eyebrow">{{ t('Trip library') }}</p>
        <h1 class="section-title mt-2">{{ t('My Trips') }}</h1>
        <p class="mt-3 max-w-xl text-sm leading-7 text-forest-700/70">
          {{ t('Every itinerary you saved from the budget planner lives here. Download a PDF to carry your plan offline - useful when the wifi disappears on the islands.') }}
        </p>
      </div>
      <NuxtLink to="/budget-planner" class="btn-gold">{{ t('Plan another trip') }}</NuxtLink>
    </header>

    <div v-if="trips.length > 0" class="mt-8 grid gap-4 sm:grid-cols-3">
      <div class="card px-5 py-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-forest-700/40">{{ t('Saved trips') }}</p>
        <p class="mt-1 font-display text-3xl font-bold text-forest-800">{{ trips.length }}</p>
      </div>
      <div class="card px-5 py-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-forest-700/40">{{ t('Total planned budget') }}</p>
        <p class="mt-1 font-display text-3xl font-bold text-forest-800">{{ formatUsd(totalBudget) }}</p>
      </div>
      <div class="card px-5 py-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-forest-700/40">{{ t('In riel') }}</p>
        <p class="mt-1 font-display text-3xl font-bold text-forest-800">{{ formatKhr(totalBudget) }}</p>
      </div>
    </div>

    <p v-if="pdfError" class="mt-6 rounded-xl bg-clay-50 px-4 py-3 text-sm text-clay-700">
      {{ pdfError }}
    </p>

    <div v-if="pending" class="mt-10 space-y-4">
      <div v-for="n in 3" :key="n" class="card h-32 animate-pulse bg-forest-50/60" />
    </div>

    <div v-else-if="error" class="card mt-10 px-6 py-12 text-center">
      <p class="font-display text-2xl font-bold text-forest-800">{{ t('We could not load your trips') }}</p>
      <p class="mt-2 text-sm leading-6 text-forest-700/60">{{ apiErrorMessage(error) }}</p>
      <p class="mt-1 text-xs text-forest-700/50">
        {{ t('If your session expired, log in again and come back.') }}
      </p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" class="btn-outline" @click="refresh()">{{ t('Try again') }}</button>
        <NuxtLink to="/login?redirect=/my-trips" class="btn-primary">{{ t('Log in') }}</NuxtLink>
      </div>
    </div>

    <div v-else-if="trips.length === 0" class="card mt-10 px-6 py-16 text-center">
      <p class="font-display text-2xl font-bold text-forest-800">{{ t('No saved trips yet') }}</p>
      <p class="mx-auto mt-3 max-w-md text-sm leading-6 text-forest-700/60">
        {{ t('Run the budget calculator, review your picks and hit “Save trip & picks”. Your itinerary and PDF will appear here.') }}
      </p>
      <NuxtLink to="/budget-planner" class="btn-gold mt-6">{{ t('Open the budget planner') }}</NuxtLink>
    </div>

    <div v-else class="mt-10 space-y-5">
      <article v-for="trip in trips" :key="trip.id" class="card overflow-hidden">
        <div class="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="font-display text-2xl font-bold text-forest-800">{{ trip.tripName }}</h2>
              <span class="badge bg-forest-100 text-forest-800">{{ trip.days }} {{ t('days') }}</span>
              <span class="badge bg-temple-100 text-temple-800">{{ formatUsd(trip.totalBudgetUsd) }}</span>
              <span v-if="trip.includeHotel" class="badge bg-clay-100 text-clay-700">{{ t('Hotel included') }}</span>
            </div>
            <p class="mt-2 text-xs text-forest-700/50">
              {{ t('Saved on') }} {{ formatDate(trip.createdAt) }} · {{ trip.itemCount ?? 0 }} {{ t('itinerary items') }} ·
              {{ formatKhr(trip.totalBudgetUsd) }} {{ t('total') }}
            </p>
          </div>

          <div class="flex flex-wrap gap-3">
            <button
              type="button"
              class="btn-outline !py-2.5 text-xs"
              :aria-expanded="expandedId === trip.id"
              @click="toggleTrip(trip)"
            >
              {{ expandedId === trip.id ? t('Hide itinerary') : t('View itinerary') }}
            </button>
            <button
              type="button"
              class="btn-primary !py-2.5 text-xs"
              :disabled="downloadingId !== null"
              @click="downloadPdf(trip)"
            >
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              {{ downloadingId === trip.id ? t('Preparing PDF…') : t('Download PDF') }}
            </button>
          </div>
        </div>

        <div v-if="expandedId === trip.id" class="border-t border-forest-700/10 bg-forest-50/40 p-5 sm:p-6">
          <p v-if="itemsLoading === trip.id" class="text-sm text-forest-700/60">{{ t('Loading itinerary…') }}</p>
          <p
            v-else-if="itemsError[trip.id]"
            class="rounded-xl bg-clay-50 px-4 py-3 text-sm text-clay-700"
          >
            {{ itemsError[trip.id] }}
          </p>
          <p v-else-if="(itemsCache[trip.id]?.length ?? 0) === 0" class="text-sm text-forest-700/60">
            {{ t('This trip has no items yet. Recommendations are added when you save from the planner.') }}
          </p>
          <div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <section
              v-for="group in groupByDay(itemsCache[trip.id] ?? [])"
              :key="group.day"
              class="rounded-xl bg-white p-4 ring-1 ring-forest-700/5"
            >
              <h3 class="text-xs font-bold uppercase tracking-[0.15em] text-temple-700">
                {{ t('Day') }} {{ group.day }}
              </h3>
              <ul class="mt-3 space-y-3">
                <li v-for="item in group.items" :key="item.id" class="flex gap-3">
                  <span
                    class="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full"
                    :class="item.itemType === 'place' ? 'bg-forest-100 text-forest-700' : 'bg-temple-100 text-temple-700'"
                  >
                    <svg v-if="item.itemType === 'place'" viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor">
                      <path d="M12 2l1.9 4.8H10L12 2zm-5 6l1.5 4H4.5L7 8zm10 0l1.5 4h-3.5L17 8zM3 14h18v2H3v-2zm2 3h14v5h-3v-3h-2v3h-4v-3H8v3H5v-5z" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8">
                      <path d="M5 3v8a3 3 0 006 0V3M8 3v18M16 3c-1.5 2-2 3.5-2 6a2 2 0 004 0c0-2.5-.5-4-2-6zm0 8v10" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </span>
                  <div class="min-w-0">
                    <p class="text-sm font-semibold leading-snug text-forest-800">
                      {{ item.itemName ?? 'Removed item' }}
                    </p>
                    <p v-if="item.itemType === 'food' && item.khmerName" class="font-khmer text-base leading-snug text-clay-600">
                      {{ item.khmerName }}
                    </p>
                    <p v-if="item.pronunciation" class="text-[11px] italic text-forest-700/50">
                      {{ item.pronunciation }}
                    </p>
                    <p class="text-[11px] uppercase tracking-wide text-forest-700/40">
                      {{ item.itemType === 'place' ? t('Place / activity') : t('Local dish') }}
                    </p>
                  </div>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>
