<script setup lang="ts">
import type { BudgetTier } from '~/types';

const route = useRoute();

const queryBudget = Number(route.query.budget);
const queryDays = Number(route.query.days);

const initialBudget = Number.isFinite(queryBudget) && queryBudget > 0 ? queryBudget : 600;
const initialDays =
  Number.isFinite(queryDays) && queryDays >= 1 ? Math.min(Math.floor(queryDays), 60) : 5;
const initialHotel = !(route.query.hotel === '0' || route.query.hotel === 'false');
const autoRun = Boolean(route.query.budget || route.query.days);

const initialProvince = typeof route.query.province === 'string' ? route.query.province : '';

const dailyRate = ref(initialBudget / initialDays);
const matchedTier = computed<BudgetTier | ''>(() => {
  const rate = dailyRate.value;
  if (!rate) return '';
  return rate < 35 ? 'budget' : rate <= 80 ? 'comfort' : 'premium';
});

const tierCards: { tier: BudgetTier; label: string; range: string; example: string; copy: string }[] = [
  {
    tier: 'budget',
    label: 'Budget Backpacker',
    range: 'Under $35 / day',
    example: 'Total $250 for 10 days',
    copy: 'Guesthouse rooms, street food and free temples. The engine deliberately picks the cheapest qualifying places and dishes.',
  },
  {
    tier: 'comfort',
    label: 'Comfort Explorer',
    range: '$35 – $80 / day',
    example: 'Total $320 for 5 days',
    copy: 'Air-conditioned rooms, a mix of paid attractions and sit-down Khmer restaurants with the occasional splurge.',
  },
  {
    tier: 'premium',
    label: 'Premium Traveler',
    range: 'Above $80 / day',
    example: 'Total $900 for 7 days',
    copy: 'Boutique hotels, private guides and premium experiences such as the Angkor archaeological park pass and wildlife sanctuaries.',
  },
];

const steps = [
  {
    title: 'We read your daily rate',
    copy: 'Your total budget is divided by the number of days, then matched to a travel tier.',
  },
  {
    title: 'Hotel reserve is set aside',
    copy: 'If hotel nights are included, a tier nightly rate is reserved first - capped at half your daily rate.',
  },
  {
    title: 'The rest is split',
    copy: 'What remains is split 40% food, 35% activities and 25% transport, then a day-by-day plan is built for you.',
  },
];

useSeoMeta({
  title: 'Budget Planner - Plan a Cambodia Trip in USD & KHR | Srok Khmer Explorer',
  description:
    'Enter your total budget and trip length to get a tier-based daily allowance in USD and riel, a 40/35/25 spending split, plus a day-by-day plan with places to go, meals to eat and what each costs.',
  ogTitle: 'Cambodia Budget Planner | Srok Khmer Explorer',
  ogDescription:
    'Tier-based Cambodia trip budgeting with a 40/35/25 split and a day-by-day plan you can follow.',
});
</script>

<template>
  <div>
    <section class="cute bg-[whitesmoke] text-forest-900">
      <div class="container-page grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <h1 class="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            Know what your Cambodia trip really costs
          </h1>
          <p class="mt-4 max-w-xl text-sm leading-7 text-forest-700/80 sm:text-base">
            Tell us your total budget and how many days you have. Srok Khmer Explorer turns it into
            a daily allowance in dollars and riel, splits it across food, activities and transport,
            then builds a day-by-day plan: where to sleep, where to go, what to eat at every meal, how to get there and what each step costs.
          </p>
          <div class="mt-6 flex flex-wrap items-center gap-2 text-xs">
            <span class="badge bg-white text-forest-800"><AppIcon name="cash" /> 1 USD = 4,000 KHR</span>
            <span class="badge bg-white text-forest-800"><AppIcon name="calendar" /> Day-by-day plan</span>
            <span class="badge bg-white text-forest-800"><AppIcon name="file" /> PDF-ready trips</span>
          </div>
        </div>

        <ol class="space-y-3">
          <li
            v-for="(step, index) in steps"
            :key="step.title"
            class="flex gap-4 rounded-3xl bg-white px-4 py-4"
          >
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rose-100 text-lg text-[#9a3412]">
              <AppIcon :name="['calculator', 'bed', 'bowl'][index]!" />
            </span>
            <div>
              <p class="text-sm font-semibold text-forest-900">{{ step.title }}</p>
              <p class="mt-1 text-xs leading-5 text-forest-700/70">{{ step.copy }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <section class="cute container-page -mt-8 pb-14 sm:pb-18">
      <BudgetCalculator
        :initial-budget="initialBudget"
        :initial-days="initialDays"
        :initial-hotel="initialHotel"
        :auto-run="autoRun"
        :initial-province="initialProvince"
        @daily="dailyRate = $event"
      />
    </section>

    <section class="cute bg-[whitesmoke]">
      <div class="container-page py-14 sm:py-18">
        <div class="max-w-2xl">
          <h2 class="section-title mt-2">Tier-based, hotel-aware, honest</h2>
          <p class="mt-3 text-sm leading-7 text-forest-700/70">
            Every step is calculated from your daily rate. Entry fees come out of your activity
            allowance, rides and transfers out of your transport allowance, and the plan is built
            so the total never goes above your budget.
          </p>
        </div>

        <div class="mt-8 grid gap-6 md:grid-cols-3">
          <article
            v-for="tier in tierCards"
            :key="tier.tier"
            class="card relative flex flex-col p-6"
            :class="matchedTier === tier.tier && 'bg-amber-50/30 ring-2 ring-[#D97706]'"
          >
            <span v-if="matchedTier === tier.tier" class="badge absolute right-4 top-4 bg-[#D97706] text-white">Matches your budget</span>
            <span class="badge self-start" :class="tierBadgeClasses(tier.tier)">{{ tier.range }}</span>
            <h3 class="mt-4 font-display text-2xl font-bold text-forest-800"><AppIcon :name="{ budget: 'backpack', comfort: 'car', premium: 'diamond' }[tier.tier]!" /> {{ tier.label }}</h3>
            <p class="mt-1 text-xs font-medium uppercase tracking-wide text-forest-700/40">
              e.g. {{ tier.example }}
            </p>
            <p class="mt-3 flex-1 text-sm leading-6 text-forest-700/70">{{ tier.copy }}</p>
          </article>
        </div>

        <div class="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div class="card p-6">
            <h3 class="font-sans text-lg font-semibold text-forest-800"><AppIcon name="chart" /> The 40 / 35 / 25 split</h3>
            <div class="mt-4 space-y-3">
              <div>
                <div class="flex justify-between text-sm font-medium text-forest-800">
                  <span>Food &amp; drinks</span><span>40%</span>
                </div>
                <div class="mt-1.5 h-2.5 rounded-full bg-forest-50">
                  <div class="h-full w-[40%] rounded-full bg-temple-500" />
                </div>
              </div>
              <div>
                <div class="flex justify-between text-sm font-medium text-forest-800">
                  <span>Activities &amp; entry fees</span><span>35%</span>
                </div>
                <div class="mt-1.5 h-2.5 rounded-full bg-forest-50">
                  <div class="h-full w-[35%] rounded-full bg-forest-500" />
                </div>
              </div>
              <div>
                <div class="flex justify-between text-sm font-medium text-forest-800">
                  <span>Transport</span><span>25%</span>
                </div>
                <div class="mt-1.5 h-2.5 rounded-full bg-forest-50">
                  <div class="h-full w-[25%] rounded-full bg-clay-500" />
                </div>
              </div>
            </div>
            <p class="mt-4 text-xs leading-5 text-forest-700/60">
              Hotel nights are handled separately: nightly estimates of $12 (budget), $35 (comfort)
              or $90 (premium) are reserved before the split, capped at 50% of your daily rate.
            </p>
          </div>

          <div class="rounded-2xl bg-temple-50 p-6 ring-1 ring-temple-200">
            <h3 class="font-sans text-lg font-semibold text-temple-900"><AppIcon name="wallet" /> Carry the right cash</h3>
            <p class="mt-3 text-sm leading-6 text-temple-900/70">
              Cambodia runs on US dollars, with riel used for change below a dollar. Vendors accept
              both at 4,000 KHR to the dollar, so a $12.50 meal is 50,000 riel.
            </p>
            <div class="mt-4 space-y-2 text-sm text-temple-900/80">
              <div class="flex justify-between rounded-lg bg-white/70 px-3 py-2">
                <span>$5</span><span class="font-semibold">20,000 KHR</span>
              </div>
              <div class="flex justify-between rounded-lg bg-white/70 px-3 py-2">
                <span>$20</span><span class="font-semibold">80,000 KHR</span>
              </div>
              <div class="flex justify-between rounded-lg bg-white/70 px-3 py-2">
                <span>$100</span><span class="font-semibold">400,000 KHR</span>
              </div>
            </div>
            <p class="mt-4 text-xs leading-5 text-temple-900/60">
              Notes with small tears may be refused - keep your bills crisp.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cute :deep(.card) {
  box-shadow: none;
}
.cute :deep(.card) {
  border-radius: 2rem;
}
.cute :deep(.input),
.cute :deep(.btn-gold) {
  border-radius: 9999px;
}
</style>