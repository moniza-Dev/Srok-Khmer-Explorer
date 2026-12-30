<script setup lang="ts">
import type { BudgetRecommendation } from '~/types';

const props = withDefaults(
  defineProps<{
    compact?: boolean;
    initialBudget?: number;
    initialDays?: number;
    initialHotel?: boolean;
    autoRun?: boolean;
    initialProvince?: string;
  }>(),
  {
    compact: false,
    initialBudget: 600,
    initialDays: 5,
    initialHotel: true,
    autoRun: false,
    initialProvince: '',
  },
);

const emit = defineEmits<{ daily: [rate: number] }>();
const api = useApi();
const config = useRuntimeConfig();
const { data: provinces } = useFetch<{ slug: string; name: string }[]>(`${config.public.apiBase}/provinces`, {
  key: 'planner-provinces',
  lazy: true,
});
const auth = useAuthStore();

const form = reactive({
  totalBudgetUsd: props.initialBudget,
  days: props.initialDays,
  includeHotel: props.initialHotel,
  provinceSlug: props.initialProvince,
  secondProvinceSlug: '',
});
const dailyRate = computed(() => {
  const rate = Number(form.totalBudgetUsd) / Number(form.days);
  return Number.isFinite(rate) && rate > 0 ? rate : 0;
});
watch(dailyRate, (rate) => emit('daily', rate), { immediate: true });

const result = ref<BudgetRecommendation | null>(null);
const loading = ref(false);
const errorMsg = ref('');
const tripName = ref('');
const saving = ref(false);
const saveMessage = ref('');
const saveError = ref('');

const splitBars = computed(() => {
  if (!result.value) return [];
  const { breakdown } = result.value;
  return [
    { key: 'food', label: 'Food', data: breakdown.food, bar: 'bg-temple-500' },
    { key: 'activities', label: 'Activities', data: breakdown.activities, bar: 'bg-forest-500' },
    { key: 'transport', label: 'Transport', data: breakdown.transport, bar: 'bg-clay-500' },
  ];
});

// One card per province on the route: where to sleep, what to see and what to eat.
const glance = computed(() => {
  const plan = result.value?.itinerary;
  if (!plan) return [];
  const unique = (items: string[]) => [...new Set(items)];
  return plan.route.map((leg) => {
    const days = plan.days.filter((day) => day.provinceSlug === leg.provinceSlug);
    const steps = days.flatMap((day) => day.steps);
    return {
      ...leg,
      firstDay: days[0]?.day ?? 0,
      lastDay: days[days.length - 1]?.day ?? 0,
      stay: steps.find((step) => step.kind === 'stay'),
      places: unique(steps.filter((step) => step.kind === 'place').map((step) => step.title)),
      dishes: unique(
        steps.filter((step) => step.kind === 'meal' && step.foodId).map((step) => step.title.replace(/^[^:]+:\s*/, '')),
      ),
    };
  });
});

const SLOT_LABELS: Record<string, string> = {
  breakfast: 'Breakfast',
  morning: 'Morning',
  lunch: 'Lunch',
  afternoon: 'Afternoon',
  evening: 'Evening',
  dinner: 'Dinner',
  transit: 'Getting there',
  stay: 'Tonight',
};

const LODGING_LABELS: Record<string, string> = {
  hotel: 'Hotel',
  guesthouse: 'Guesthouse / hostel',
  homestay: 'Homestay',
  resort: 'Resort',
};

function lodgingLabel(type?: string): string {
  return type ? (LODGING_LABELS[type] ?? type) : '';
}

function slotLabel(slot: string): string {
  return SLOT_LABELS[slot] ?? slot;
}

function stepIconClass(kind: string): string {
  switch (kind) {
    case 'place':
      return 'bg-temple-100 text-temple-700';
    case 'meal':
      return 'bg-clay-100 text-clay-700';
    case 'transit':
      return 'bg-forest-700 text-cream';
    case 'stay':
      return 'bg-forest-100 text-forest-700';
    default:
      return 'bg-forest-50 text-forest-700/60';
  }
}

const tierPanelClass = computed(() => {
  switch (result.value?.tier) {
    case 'budget':
      return 'bg-forest-100 text-forest-800';
    case 'premium':
      return 'bg-clay-100 text-clay-700';
    default:
      return 'bg-temple-100 text-temple-800';
  }
});

async function calculate() {
  errorMsg.value = '';
  saveMessage.value = '';
  saveError.value = '';

  const budget = Number(form.totalBudgetUsd);
  const days = Math.floor(Number(form.days));

  if (!Number.isFinite(budget) || budget <= 0 || !Number.isFinite(days) || days < 1) {
    errorMsg.value = 'Enter a total budget above zero and at least one day.';
    return;
  }

  loading.value = true;
  try {
    result.value = await api<BudgetRecommendation>('/budget/recommend', {
      method: 'POST',
      body: {
        totalBudgetUsd: budget,
        days,
        includeHotel: form.includeHotel,
        provinceSlug: form.provinceSlug || undefined,
        secondProvinceSlug: (form.provinceSlug && form.secondProvinceSlug) || undefined,
      },
    });
    if (!tripName.value) {
      tripName.value = `${days}-Day Cambodia Trip`;
    }
  } catch (error) {
    errorMsg.value = apiErrorMessage(error);
    result.value = null;
  } finally {
    loading.value = false;
  }
}

// A guest's plan is kept in this browser tab while they log in or sign up.
const PLAN_KEY = 'srok-pending-plan';

function keepPlan() {
  try {
    sessionStorage.setItem(PLAN_KEY, JSON.stringify({ form, result: result.value, tripName: tripName.value }));
  } catch {
    // Storage is blocked: they can still log in and calculate again.
  }
}

function restorePlan(): boolean {
  try {
    const saved = sessionStorage.getItem(PLAN_KEY);
    if (!saved) return false;
    const plan = JSON.parse(saved);
    Object.assign(form, plan.form);
    result.value = plan.result;
    tripName.value = plan.tripName;
    // Keep it until they are logged in, in case they come back without finishing.
    if (auth.isLoggedIn) sessionStorage.removeItem(PLAN_KEY);
    return true;
  } catch {
    return false;
  }
}

async function saveTrip() {
  const recommendation = result.value;
  if (!recommendation || saving.value) return;

  if (!auth.isLoggedIn) {
    keepPlan();
    await navigateTo(`/login?redirect=${encodeURIComponent('/budget-planner')}`);
    return;
  }

  saving.value = true;
  saveError.value = '';
  saveMessage.value = '';

  try {
    const trip = await api<{ id: number }>('/trips', {
      method: 'POST',
      body: {
        tripName: tripName.value.trim() || `${recommendation.days}-Day Cambodia Trip`,
        totalBudgetUsd: recommendation.totalBudgetUsd,
        days: recommendation.days,
        includeHotel: recommendation.includeHotel,
      },
    });

    // Save every place and dish from the day-by-day plan on the day it belongs to.
    const seen = new Set<string>();
    const items: { itemType: 'place' | 'food'; itemId: number; dayNumber: number }[] = [];
    for (const day of recommendation.itinerary?.days ?? []) {
      for (const step of day.steps) {
        const entry = step.placeId
          ? { itemType: 'place' as const, itemId: step.placeId, dayNumber: day.day }
          : step.foodId
            ? { itemType: 'food' as const, itemId: step.foodId, dayNumber: day.day }
            : null;
        if (!entry) continue;
        const key = `${entry.itemType}-${entry.itemId}-${entry.dayNumber}`;
        if (seen.has(key)) continue;
        seen.add(key);
        items.push(entry);
      }
    }

    // The API accepts at most 100 items per request.
    for (let start = 0; start < items.length; start += 100) {
      await api(`/trips/${trip.id}/items`, { method: 'POST', body: { items: items.slice(start, start + 100) } });
    }

    saveMessage.value = 'Trip saved with your full day-by-day plan.';
  } catch (error) {
    saveError.value = apiErrorMessage(error);
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  if (!restorePlan() && props.autoRun) void calculate();
});
const { t } = useLocale();
</script>

<template>
  <div>
    <form class="card p-5 sm:p-6" @submit.prevent="calculate">
      <div class="grid grid-cols-1 items-start gap-5 md:grid-cols-12">
        <div class="md:col-span-4">
          <label for="budget-total" class="label">{{ t('Total budget (USD)') }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-forest-700/50">$</span>
            <input id="budget-total" v-model.number="form.totalBudgetUsd" class="input !pl-8" type="number" min="1" step="any" required />
          </div>
          <div class="mt-2 flex flex-wrap gap-1.5">
            <button
              v-for="amount in [300, 600, 1200, 2000]"
              :key="amount"
              type="button"
              class="rounded-full px-3 py-1 text-xs font-semibold"
              :class="form.totalBudgetUsd === amount ? 'bg-forest-900 text-white' : 'bg-forest-50 text-forest-800'"
              :aria-pressed="form.totalBudgetUsd === amount"
              @click="form.totalBudgetUsd = amount"
            >${{ amount.toLocaleString('en-US') }}</button>
          </div>
        </div>
        <div class="md:col-span-4">
          <label for="budget-days" class="label">{{ t('Days') }}</label>
          <input id="budget-days" v-model.number="form.days" class="input" type="number" min="1" max="60" step="1" required />
          <div class="mt-2 flex flex-wrap gap-1.5">
            <button
              v-for="n in [3, 5, 7, 14]"
              :key="n"
              type="button"
              class="rounded-full px-3 py-1 text-xs font-semibold"
              :class="form.days === n ? 'bg-forest-900 text-white' : 'bg-forest-50 text-forest-800'"
              :aria-pressed="form.days === n"
              @click="form.days = n"
            >{{ n }} {{ t('days') }}</button>
          </div>
        </div>
        <div class="md:col-span-4">
          <label for="budget-province" class="label">{{ t('Focus province (optional)') }}</label>
          <select id="budget-province" v-model="form.provinceSlug" class="input">
            <option value="">{{ t('All Cambodia (Best route)') }}</option>
            <option v-for="p in provinces ?? []" :key="p.slug" :value="p.slug">{{ p.name }}</option>
          </select>
          <template v-if="form.provinceSlug && Number(form.days) >= 2">
            <label for="budget-province-2" class="label mt-3">{{ t('Second province (optional)') }}</label>
            <select id="budget-province-2" v-model="form.secondProvinceSlug" class="input">
              <option value="">{{ t('None') }}</option>
              <option v-for="p in (provinces ?? []).filter((x) => x.slug !== form.provinceSlug)" :key="p.slug" :value="p.slug">{{ p.name }}</option>
            </select>
          </template>
        </div>
      </div>
      <div class="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200/80 pt-4">
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
          <label class="flex cursor-pointer items-center gap-3 text-sm font-medium text-forest-700">
            <input v-model="form.includeHotel" type="checkbox" class="h-4 w-4 rounded border-forest-700/30 accent-temple-500" />
            {{ t('Include hotel nights') }}
          </label>
          <p v-if="dailyRate" class="text-sm text-forest-700/60" aria-live="polite">
            Est. ${{ Math.round(dailyRate).toLocaleString('en-US') }} / day · {{ Math.round(dailyRate * 4000).toLocaleString('en-US') }} KHR
          </p>
        </div>
        <button type="submit" class="btn-gold" :disabled="loading">
          {{ loading ? t('Calculating') : t('Calculate trip') }}
        </button>
      </div>
      <p class="mt-3 text-xs leading-5 text-forest-700/50">
        {{ t('1 USD = 4,000 KHR. When hotel nights are included, a tier-based hotel reserve is subtracted first, then the rest is split 40% food, 35% activities and 25% transport.') }}
      </p>
      <p v-if="errorMsg" class="mt-3 rounded-xl bg-clay-50 px-4 py-3 text-sm text-clay-700">
        {{ errorMsg }}
      </p>
    </form>

    <AppLoader v-if="loading" />

    <div v-else-if="result" class="mt-6 space-y-6">
      <section
        v-if="!compact && result.itinerary?.days?.length"
        class="rounded-2xl border border-temple-200 bg-white p-5 shadow-soft sm:p-6"
      >
        <h2 class="section-title mt-1">{{ t('Where you will go') }}</h2>
        <ol class="mt-4 grid gap-4" :class="glance.length > 1 ? 'md:grid-cols-2' : ''">
          <li v-for="(leg, index) in glance" :key="leg.provinceSlug" class="rounded-2xl bg-forest-50/70 p-5">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[11px] font-semibold uppercase tracking-[0.2em] text-forest-700/60">
                  Stop {{ index + 1 }} · {{ leg.firstDay === leg.lastDay ? `Day ${leg.firstDay}` : `Days ${leg.firstDay}-${leg.lastDay}` }}
                </p>
                <h3 class="font-display text-2xl font-bold text-forest-800">{{ leg.provinceName }}</h3>
              </div>
              <span class="badge bg-temple-100 text-temple-800">{{ leg.days }} {{ leg.days === 1 ? 'night' : 'nights' }}</span>
            </div>

            <dl class="mt-4 space-y-3 text-sm">
              <div v-if="leg.stay">
                <dt class="text-xs font-semibold uppercase tracking-wide text-forest-700/60">{{ t('Where to sleep') }}</dt>
                <dd class="mt-0.5 font-semibold text-forest-800">
                  {{ leg.stay.title.replace(/^Sleep (at|in) /, '') }}
                  <span v-if="leg.stay.lodgingType" class="badge ml-1 bg-forest-100 text-forest-800">{{ lodgingLabel(leg.stay.lodgingType) }}</span>
                  <span class="font-normal text-forest-700/70"> · about {{ formatUsd(leg.stay.costUsd) }} a night</span>
                  <span v-if="!leg.stay.lodgingType" class="block text-xs font-normal text-forest-700/60">
                    No listed hotel here yet. Book a room at this price near the centre.
                  </span>
                </dd>
              </div>
              <div v-if="leg.places.length">
                <dt class="text-xs font-semibold uppercase tracking-wide text-forest-700/60">{{ t('Places to go') }}</dt>
                <dd class="mt-0.5 text-forest-800">{{ leg.places.join(' · ') }}</dd>
              </div>
              <div v-if="leg.dishes.length">
                <dt class="text-xs font-semibold uppercase tracking-wide text-forest-700/60">{{ t('Food to try') }}</dt>
                <dd class="mt-0.5 text-forest-800">{{ leg.dishes.join(' · ') }}</dd>
              </div>
            </dl>
          </li>
        </ol>
        <a href="#day-plan" class="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-clay-600 hover:text-clay-700">
          {{ t('See what to do day by day') }}
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <path d="M12 5v14M6 13l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </a>
      </section>

      <div class="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div class="relative overflow-hidden rounded-2xl bg-forest-700 p-6 text-cream shadow-soft">
          <div class="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-temple-500/15" />
          <div class="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-white/5" />
          <span class="badge" :class="tierPanelClass">{{ result.tierLabel }}</span>
          <p class="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/60">{{ t('Daily budget') }}</p>
          <p class="mt-1 font-display text-5xl font-bold">{{ formatUsd(result.dailyBudgetUsd) }}</p>
          <p class="mt-1 text-sm text-cream/70">≈ {{ formatKhr(result.dailyBudgetKhr) }} per day</p>

          <dl class="mt-5 grid grid-cols-2 gap-3 text-xs">
            <div class="rounded-xl bg-white/5 px-3 py-2.5">
              <dt class="text-cream/50">Total for {{ result.days }} days</dt>
              <dd class="mt-0.5 font-semibold">{{ formatUsd(result.totalBudgetUsd) }}</dd>
            </div>
            <div class="rounded-xl bg-white/5 px-3 py-2.5">
              <dt class="text-cream/50">{{ t('Hotel reserve') }}</dt>
              <dd class="mt-0.5 font-semibold">
                {{ result.includeHotel ? `${formatUsd(result.hotelReserveUsd)} / night` : t('Not included') }}
              </dd>
            </div>
          </dl>
          <p class="mt-3 text-[11px] text-cream/50">
            Spendable after hotel: {{ formatUsd(result.spendableDailyUsd) }} per day
          </p>
        </div>

        <div class="card p-6">
          <div class="flex items-baseline justify-between gap-3">
            <h3 class="font-sans text-lg font-semibold text-forest-800">{{ t('Daily spending split') }}</h3>
            <span class="text-xs text-forest-700/50">of {{ formatUsd(result.spendableDailyUsd) }}</span>
          </div>
          <div class="mt-5 space-y-4">
            <div v-for="bar in splitBars" :key="bar.key">
              <div class="flex items-baseline justify-between gap-3 text-sm">
                <span class="font-medium text-forest-800">
                  {{ bar.label }}
                  <span class="text-xs text-forest-700/50">{{ bar.data.percent }}%</span>
                </span>
                <span class="font-semibold text-forest-800">
                  {{ formatUsd(bar.data.usd) }}
                  <span class="text-xs font-normal text-forest-700/50">{{ formatKhr(bar.data.khr) }}</span>
                </span>
              </div>
              <div class="mt-2 h-2.5 overflow-hidden rounded-full bg-forest-50">
                <div class="h-full rounded-full" :class="bar.bar" :style="{ width: `${bar.data.percent}%` }" />
              </div>
            </div>
          </div>
          <div class="mt-5 rounded-xl bg-temple-50 px-4 py-3 text-xs leading-5 text-temple-800">
            Under $35/day: Budget Backpacker · $35–$80/day: Comfort Explorer · Above $80/day: Premium
            Traveler.
          </div>
        </div>
      </div>

      <div v-if="compact" class="grid gap-6 lg:grid-cols-2">
        <section class="card p-6">
          <div class="flex items-baseline justify-between gap-3">
            <h3 class="font-sans text-lg font-semibold text-forest-800">{{ t('Places & activities for you') }}</h3>
            <span class="text-[11px] text-forest-700/50">Within {{ formatUsd(result.spendableDailyUsd) }}/day</span>
          </div>
          <ul class="mt-4 divide-y divide-forest-700/10">
            <li
              v-for="place in result.recommendedPlaces"
              :key="place.id"
              class="flex gap-3 py-3.5 first:pt-0 last:pb-0"
            >
              <span
                class="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full"
                :class="place.category === 'visit' ? 'bg-temple-100 text-temple-700' : 'bg-forest-100 text-forest-700'"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path
                    d="M12 2l1.9 4.8H10L12 2zm-5 6l1.5 4H4.5L7 8zm10 0l1.5 4h-3.5L17 8zM3 14h18v2H3v-2zm2 3h14v5h-3v-3h-2v3h-4v-3H8v3H5v-5z"
                  />
                </svg>
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2">
                  <p class="font-semibold leading-snug text-forest-800">{{ place.name }}</p>
                  <span class="badge shrink-0" :class="tierBadgeClasses(place.budgetTier)">
                    {{ place.entryFeeUsd === 0 ? 'Free' : formatUsd(place.entryFeeUsd) }}
                  </span>
                </div>
                <p class="text-xs text-forest-700/60">
                  {{ place.provinceName }} · {{ place.category === 'visit' ? 'Place to visit' : 'Fun activity' }}
                </p>
                <p class="mt-1 line-clamp-2 text-xs leading-5 text-forest-800/60">{{ place.description }}</p>
              </div>
            </li>
          </ul>
        </section>

        <section class="card p-6">
          <div class="flex items-baseline justify-between gap-3">
            <h3 class="font-sans text-lg font-semibold text-forest-800">{{ t('Local dishes to try') }}</h3>
            <span class="text-[11px] text-forest-700/50">Within {{ formatUsd(result.breakdown.food.usd) }}/day food</span>
          </div>
          <ul class="mt-4 divide-y divide-forest-700/10">
            <li v-for="food in result.recommendedFoods" :key="food.id" class="flex gap-3 py-3.5 first:pt-0 last:pb-0">
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2">
                  <p class="font-semibold leading-snug text-forest-800">{{ food.name }}</p>
                  <span class="badge shrink-0" :class="tierBadgeClasses(food.budgetTier)">
                    {{ formatUsd(food.avgPriceUsd) }}
                  </span>
                </div>
                <p class="font-khmer text-lg leading-snug text-clay-600">{{ food.khmerName }}</p>
                <p class="text-[11px] italic text-forest-700/50">{{ food.pronunciation }}</p>
                <p class="text-xs text-forest-700/60">
                  {{ food.provinceName }} · {{ SPICE_LABELS[food.spiceLevel] }}
                </p>
              </div>
            </li>
          </ul>
        </section>
      </div>

      <section v-if="!compact && result.itinerary?.days?.length" id="day-plan" aria-labelledby="plan-title" class="scroll-mt-24">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="eyebrow">{{ t('Your plan') }}</p>
            <h2 id="plan-title" class="section-title mt-1">{{ t('What to do, day by day') }}</h2>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <template v-for="(leg, index) in result.itinerary.route" :key="leg.provinceSlug">
              <span v-if="index > 0" class="text-forest-700/40" aria-hidden="true">→</span>
              <span class="badge bg-forest-100 text-forest-800">
                {{ leg.provinceName }} · {{ leg.days }} {{ leg.days === 1 ? 'day' : 'days' }}
              </span>
            </template>
          </div>
        </div>

        <dl class="mt-4 grid gap-3 sm:grid-cols-3">
          <div class="card px-5 py-4">
            <dt class="text-xs text-forest-700/60">{{ t('Estimated trip cost') }}</dt>
            <dd class="mt-1 font-display text-2xl font-bold text-forest-800">
              {{ formatUsd(result.itinerary.estimatedTotalUsd) }}
            </dd>
          </div>
          <div class="card px-5 py-4">
            <dt class="text-xs text-forest-700/60">{{ t('Your budget') }}</dt>
            <dd class="mt-1 font-display text-2xl font-bold text-forest-800">{{ formatUsd(result.totalBudgetUsd) }}</dd>
          </div>
          <div class="card px-5 py-4" :class="result.itinerary.overBudget ? 'ring-1 ring-clay-500/40' : ''">
            <dt class="text-xs text-forest-700/60">
              {{ result.itinerary.overBudget ? 'Over budget by' : 'Left as a safety buffer' }}
            </dt>
            <dd
              class="mt-1 font-display text-2xl font-bold"
              :class="result.itinerary.overBudget ? 'text-clay-600' : 'text-forest-800'"
            >
              {{ formatUsd(Math.abs(result.itinerary.bufferUsd)) }}
            </dd>
          </div>
        </dl>

        <ol class="mt-6 space-y-6">
          <li v-for="day in result.itinerary.days" :key="day.day">
            <article class="card overflow-hidden">
              <header class="flex flex-wrap items-center justify-between gap-3 bg-forest-700 px-5 py-4 text-cream sm:px-6">
                <div class="flex items-center gap-3">
                  <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-temple-500 font-display text-lg font-bold text-forest-900">
                    {{ day.day }}
                  </span>
                  <div>
                    <p class="text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/60">Day {{ day.day }}</p>
                    <h3 class="font-sans text-lg font-semibold leading-tight">{{ day.headline }}</h3>
                  </div>
                </div>
                <div class="flex items-center gap-2 text-sm">
                  <span v-if="day.isTravelDay" class="badge bg-temple-100 text-temple-800">{{ t('Travel day') }}</span>
                  <span class="font-semibold">About {{ formatUsd(day.costs.total) }} today</span>
                </div>
              </header>

              <ol class="divide-y divide-forest-700/10 px-5 sm:px-6">
                <li
                  v-for="(step, index) in day.steps"
                  :key="`${day.day}-${index}`"
                  class="grid gap-3 py-4 sm:grid-cols-[6.5rem_1fr]"
                >
                  <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-700/50 sm:pt-1.5">
                    {{ slotLabel(step.slot) }}
                  </p>
                  <div class="flex gap-3">
                    <span class="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full" :class="stepIconClass(step.kind)">
                      <svg v-if="step.kind === 'meal'" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M6 3v8M10 3v8M6 7h4M8 11v10M17 3c-2 2-3 5-3 8h3v10" />
                      </svg>
                      <svg v-else-if="step.kind === 'place'" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" />
                      </svg>
                      <svg v-else-if="step.kind === 'transit'" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M4 12h16M14 6l6 6-6 6" />
                      </svg>
                      <svg v-else-if="step.kind === 'stay'" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
                      </svg>
                      <svg v-else viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 2" />
                      </svg>
                    </span>

                    <div class="min-w-0 flex-1">
                      <div class="flex items-start justify-between gap-3">
                        <p class="font-semibold leading-snug text-forest-800">{{ step.title }}</p>
                        <span
                          v-if="step.kind !== 'free'"
                          class="badge shrink-0 bg-forest-50 text-forest-800"
                        >
                          {{ step.costUsd === 0 ? 'Free' : formatUsd(step.costUsd) }}
                        </span>
                      </div>

                      <span v-if="step.lodgingType" class="badge mt-1 bg-forest-100 text-forest-800">
                        {{ lodgingLabel(step.lodgingType) }}
                      </span>
                      <p v-if="step.khmerName" class="font-khmer text-lg leading-snug text-clay-600">{{ step.khmerName }}</p>
                      <p v-if="step.pronunciation" class="text-[11px] italic text-forest-700/50">Say: {{ step.pronunciation }}</p>

                      <p class="mt-1 text-sm leading-6 text-forest-800/70">{{ step.detail }}</p>

                      <p v-if="step.travel" class="mt-2 text-xs leading-5 text-forest-700/70">
                        <span class="font-semibold text-forest-800">{{ t('How to get there:') }}</span>
                        {{ step.travel.mode }} from {{ step.travel.from }}, about {{ step.travel.km }} km
                        <template v-if="step.travel.usd > 0"> (around {{ formatUsd(step.travel.usd) }}).</template>
                        <template v-else> (no cost).</template>
                      </p>

                      <p v-if="step.alternative" class="mt-2 text-xs leading-5 text-forest-700/70">
                        <span class="font-semibold text-forest-800">Or stay in a {{ lodgingLabel(step.alternative.lodgingType).toLowerCase() }}:</span>
                        <a
                          :href="step.alternative.mapUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="font-semibold text-clay-600 hover:text-clay-700"
                        >{{ step.alternative.name }}</a>
                        (about {{ formatUsd(step.alternative.nightlyUsd) }} a night)
                      </p>

                      <a
                        v-if="step.mapUrl"
                        :href="step.mapUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-clay-600 hover:text-clay-700"
                      >
                        {{ step.kind === 'transit' ? 'See the route in Google Maps' : 'Open in Google Maps' }}
                        <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                          <path d="M7 17 17 7M9 7h8v8" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </li>
              </ol>

              <div v-if="day.tips.length" class="mx-5 mb-4 rounded-xl bg-temple-50 px-4 py-3 sm:mx-6">
                <p class="text-xs font-semibold text-temple-800">Good to know in {{ day.provinceName }}</p>
                <ul class="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-5 text-temple-800/80">
                  <li v-for="tip in day.tips" :key="tip">{{ tip }}</li>
                </ul>
              </div>

              <footer class="flex flex-wrap gap-x-5 gap-y-1 border-t border-forest-700/10 bg-forest-50/60 px-5 py-3 text-xs text-forest-700/70 sm:px-6">
                <span>Activities <strong class="text-forest-800">{{ formatUsd(day.costs.activities) }}</strong></span>
                <span>Food <strong class="text-forest-800">{{ formatUsd(day.costs.food) }}</strong></span>
                <span>Rides &amp; transfers <strong class="text-forest-800">{{ formatUsd(day.costs.transport) }}</strong></span>
                <span v-if="result.includeHotel">Hotel <strong class="text-forest-800">{{ formatUsd(day.costs.stay) }}</strong></span>
              </footer>
            </article>
          </li>
        </ol>

        <ul class="mt-4 space-y-1 text-xs leading-5 text-forest-700/60">
          <li v-for="note in result.itinerary.notes" :key="note">{{ note }}</li>
        </ul>
      </section>

      <section v-if="!compact" class="rounded-2xl border border-temple-200 bg-temple-50/70 p-5 sm:p-6">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div class="flex-1">
            <label for="trip-name" class="label">Name this trip</label>
            <input
              id="trip-name"
              v-model="tripName"
              class="input"
              :placeholder="`${result.days}-Day Cambodia Trip`"
              maxlength="160"
            />
          </div>
          <button type="button" class="btn-primary" :disabled="saving" @click="saveTrip">
            {{ saving ? 'Saving…' : 'Save trip & picks' }}
          </button>
        </div>
        <p class="mt-2 text-xs leading-5 text-forest-700/60">
          Saves your budget and the whole day-by-day plan to My Trips, ready for offline PDF export.
        </p>
        <p v-if="!auth.isLoggedIn" class="mt-2 text-xs font-semibold text-clay-600">
          You will be asked to log in before the trip is saved.
        </p>
        <p v-if="saveError" class="mt-3 rounded-xl bg-clay-50 px-4 py-3 text-sm text-clay-700">{{ saveError }}</p>
        <p v-if="saveMessage" class="mt-3 rounded-xl bg-forest-100 px-4 py-3 text-sm text-forest-800">
          {{ saveMessage }}
          <NuxtLink to="/my-trips" class="font-semibold underline">Go to My Trips</NuxtLink>
        </p>
      </section>

      <NuxtLink
        v-else
        to="/budget-planner"
        class="inline-flex items-center gap-2 text-sm font-semibold text-clay-600 hover:text-clay-700"
      >
        Tune this plan in the full Budget Planner
        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </NuxtLink>
    </div>
  </div>
</template>