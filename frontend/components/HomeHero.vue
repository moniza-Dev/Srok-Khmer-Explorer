<script setup lang="ts">
import type { Province } from '~/types';
import { CAMBODIA_PROVINCES, isCambodiaProvince, provinceSearchTerm } from '~/utils/cambodiaProvinces';

const props = defineProps<{ provinces: Province[] }>();
const emit = defineEmits<{ (e: 'search'): void }>();

const query = defineModel<string>('query', { default: '' });
const category = defineModel<string>('category', { default: '' });
const budgetTier = defineModel<string>('budgetTier', { default: '' });

const ORDER = [
  'siem-reap',
  'phnom-penh',
  'kampot-kep',
  'koh-rong',
  'battambang',
  'mondulkiri',
  'kampong-cham',
  'tboung-khmum',
  'kratie',
  'stung-treng',
  'ratanakiri',
  'kampong-thom',
  'preah-vihear',
  'oddar-meanchey',
  'banteay-meanchey',
  'pursat',
  'pailin',
  'kampong-chhnang',
  'kampong-speu',
  'koh-kong',
  'kandal',
  'takeo',
  'prey-veng',
  'svay-rieng',
];

const HEADLINES: Record<string, [string, string]> = {
  'siem-reap': ['Into the', 'temple kingdom'],
  'phnom-penh': ['Where rivers', 'meet the city'],
  'kampot-kep': ['Pepper, crab &', 'river sunsets'],
  'koh-rong': ['Island time,', 'turquoise water'],
  battambang: ['Slow rides &', 'bamboo trains'],
  mondulkiri: ['Into the', 'misty highlands'],
  'banteay-meanchey': ['Lost temples &', 'quiet villages'],
  'kampong-cham': ['Bamboo bridges &', 'Mekong days'],
  'kampong-chhnang': ['Land of potters,', 'floating villages'],
  'kampong-speu': ['Pine hills &', 'palm sugar'],
  'kampong-thom': ['Before Angkor,', 'there was Sambor'],
  kandal: ['Silk, stupas &', 'river islands'],
  'koh-kong': ['Wild coast,', 'Cardamom jungle'],
  kratie: ['River dolphins &', 'Mekong sunsets'],
  'oddar-meanchey': ['History along the', 'Dangrek hills'],
  pailin: ['Gem town in', 'the green hills'],
  'preah-vihear': ['Mountain temples,', 'forgotten cities'],
  'prey-veng': ['Rice country on', 'the Mekong'],
  pursat: ['Floating villages &', 'marble hands'],
  ratanakiri: ['Crater lakes &', 'highland tribes'],
  'stung-treng': ['Silk, islands &', 'quiet Mekong'],
  'svay-rieng': ['Rice fields &', 'border towns'],
  takeo: ['Hilltop shrines &', 'ancient Funan'],
  'tboung-khmum': ['Rubber trees &', 'river roads'],
};

// Picking a province from the "Where to?" list runs the search straight away,
// which loads that province's places, activities and food.
function onWhereInput(event: Event) {
  const type = (event as InputEvent).inputType;
  // Typing has an inputType like "insertText"; choosing from a datalist does not.
  if (type && type !== 'insertReplacementText') return;
  const value = query.value.trim().toLowerCase();
  if (isCambodiaProvince(value)) {
    nextTick(() => emit('search'));
  }
}

// Provinces we have no guide content for yet are tagged in the list.
function hasGuide(name: string): boolean {
  const term = provinceSearchTerm(name).toLowerCase();
  return slides.value.some((province) => province.name.toLowerCase().includes(term));
}

function rank(slug: string): number {
  const index = ORDER.indexOf(slug);
  return index === -1 ? ORDER.length : index;
}

const slides = computed(() => [...props.provinces].sort((a, b) => rank(a.slug) - rank(b.slug)));
const total = computed(() => slides.value.length);

// `cursor` only ever counts up/down (it never wraps), so each lap around the list gives the
// strip cards a fresh identity. That is what lets the old card slide out to the left and a new
// one slide in from the right, instead of one card flying across the others.
const cursor = ref(0);
const active = computed(() => {
  const count = total.value;
  return count === 0 ? 0 : ((cursor.value % count) + count) % count;
});
const current = computed(() => slides.value[active.value] ?? null);

const headline = computed<[string, string]>(() => {
  if (!current.value) return ['Your guide to', 'Cambodia'];
  return HEADLINES[current.value.slug] ?? ['Discover', current.value.name];
});

// Card strip: starts with the active province (matches the background), then the ones coming
// next. Provinces you've already passed rotate to the end, out of view.
const upcoming = computed(() => {
  const list = slides.value;
  const count = list.length;
  if (count === 0) return [];
  return Array.from({ length: count }, (_, i) => {
    const position = cursor.value + i;
    const province = list[((position % count) + count) % count]!;
    return { province, key: `${province.id}-${Math.floor(position / count)}` };
  });
});

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

const MONTHS: Record<string, string> = {
  January: 'Jan',
  February: 'Feb',
  March: 'Mar',
  April: 'Apr',
  May: 'May',
  June: 'Jun',
  July: 'Jul',
  August: 'Aug',
  September: 'Sep',
  October: 'Oct',
  November: 'Nov',
  December: 'Dec',
};

function bestTime(province: Province): string {
  const first = (province.bestSeason ?? '').split(' - ')[0] ?? '';
  let text = first;
  for (const [full, short] of Object.entries(MONTHS)) text = text.replaceAll(full, short);
  return text.replace(' to ', '–').trim();
}

/* ---------- autoplay ---------- */
const DURATION = 6500;
const autoplay = ref(false);
const paused = ref(false);
const progressKey = ref(0);
let timer: ReturnType<typeof setInterval> | null = null;
let reduceMotion = false;

function stop() {
  if (timer) clearInterval(timer);
  timer = null;
}

function step(delta: number) {
  if (total.value === 0) return;
  cursor.value += delta;
  progressKey.value += 1;
}

function start() {
  stop();
  if (reduceMotion || total.value < 2) return;
  autoplay.value = true;
  progressKey.value += 1;
  timer = setInterval(() => step(1), DURATION);
}

function goBy(delta: number) {
  step(delta);
  start();
}

function pause() {
  paused.value = true;
  stop();
}

function resume() {
  paused.value = false;
  start();
}

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  start();
});

onBeforeUnmount(stop);
</script>

<template>
  <section
    class="relative flex h-[100svh] min-h-[720px] flex-col justify-end overflow-hidden bg-forest-900 text-white"
    @mouseenter="pause"
    @mouseleave="resume"
    @focusin="pause"
    @focusout="resume"
  >
    <!-- Background slides -->
    <div class="absolute inset-0" aria-hidden="true">
      <template v-if="slides.length">
        <img
          v-for="(province, index) in slides"
          :key="province.id"
          :src="province.imageUrl || '/images/hero-cambodia.jpg'"
          alt=""
          class="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[700ms] ease-out"
          :class="index === active ? 'scale-100 opacity-100' : 'scale-110 opacity-0'"
        />
      </template>
      <img
        v-else
        src="/images/hero-cambodia.jpg"
        alt=""
        class="absolute inset-0 h-full w-full object-cover"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/55" />
      <div class="absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-transparent" />
    </div>

    <!-- Province cards -->
    <TransitionGroup
      tag="div"
      name="stack"
      class="absolute bottom-[8.5rem] left-[46%] right-0 z-10 hidden h-[15.5rem] gap-4 overflow-hidden md:flex lg:left-[52%]"
    >
      <button
        v-for="({ province, key }, index) in upcoming"
        :key="key"
        type="button"
        class="group relative h-full w-[11rem] shrink-0 overflow-hidden rounded-2xl text-left shadow-xl ring-1 ring-white/10"
        :aria-label="`Show ${province.name}`"
        @click="goBy(index)"
      >
        <img
          :src="province.imageUrl || '/images/hero-cambodia.jpg'"
          :alt="province.name"
          class="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <span
          class="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider backdrop-blur"
          :class="index === 0 ? 'bg-temple-300 text-forest-900' : 'bg-white/20'"
        >
          {{ index === 0 ? 'Now showing' : province.region }}
        </span>
        <div class="absolute inset-x-3 bottom-3">
          <p class="text-[13px] font-semibold leading-tight">{{ province.name }}</p>
          <p class="mt-1 text-[11px] text-white/80">
            Best time <span class="font-semibold text-temple-300">{{ bestTime(province) }}</span>
          </p>
          <div class="mt-2 flex gap-1.5">
            <span class="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur">
              ★ {{ (province.visitCount ?? 0) + (province.playCount ?? 0) }} sights
            </span>
            <span class="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur">
              {{ province.foodCount ?? 0 }} dishes
            </span>
          </div>
        </div>
      </button>
    </TransitionGroup>

    <div class="container-page relative z-10 pb-6 pt-40 sm:pb-8">
      <!-- Headline -->
      <Transition name="hero-text" mode="out-in">
        <div :key="current?.slug ?? 'default'" class="max-w-xl md:max-w-[44%] lg:max-w-[48%]">
          <h1
            class="font-hero text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl xl:text-[5.5rem]"
          >
            <span class="block">{{ headline[0] }}</span>
            <span class="block">{{ headline[1] }}</span>
          </h1>

          <div v-if="current" class="mt-6 flex items-center gap-4">
            <span class="h-px w-8 bg-white/70" />
            <p class="text-sm font-medium text-white/90">{{ current.name }}, Cambodia</p>
          </div>

          <NuxtLink
            v-if="current"
            :to="`/provinces/${current.slug}`"
            class="mt-6 grid h-11 w-11 place-items-center rounded-full border border-white/50 text-white transition hover:border-white hover:bg-white hover:text-forest-900"
            :aria-label="`Explore ${current.name}`"
          >
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </NuxtLink>
        </div>
      </Transition>

      <!-- Search pill + counter -->
      <div class="mt-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <form
          class="flex w-full max-w-[54rem] flex-col gap-1 rounded-3xl bg-white p-3 text-forest-900 shadow-2xl sm:flex-row sm:items-center sm:gap-0 sm:rounded-full sm:p-2 sm:pl-3"
          @submit.prevent="emit('search')"
        >
          <label class="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 sm:px-4">
            <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-forest-700/60" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" stroke-linejoin="round" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <input
              v-model="query"
              type="text"
              list="hero-where"
              autocomplete="off"
              placeholder="Where to?"
              class="w-full min-w-0 bg-transparent text-sm text-forest-900 placeholder:text-forest-800/55 focus:outline-none"
              aria-label="Where to? Choose a province"
              @input="onWhereInput"
            />
            <datalist id="hero-where">
              <option
                v-for="name in CAMBODIA_PROVINCES"
                :key="name"
                :value="name"
                :label="hasGuide(name) ? '' : 'Coming soon'"
              />
            </datalist>
          </label>

          <span class="hidden h-7 w-px bg-forest-800/15 sm:block" />

          <label class="relative flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 sm:px-4">
            <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-forest-700/60" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 3l2.3 5.2L20 9l-4.2 3.9L17 18.5 12 15.6 7 18.5l1.2-5.6L4 9l5.7-.8L12 3z" stroke-linejoin="round" />
            </svg>
            <select
              v-model="category"
              class="w-full min-w-0 appearance-none bg-transparent pr-5 text-sm focus:outline-none"
              :class="category ? 'text-forest-900' : 'text-forest-800/55'"
              aria-label="What are you looking for?"
            >
              <option value="" class="text-forest-900">Anything</option>
              <option value="visit" class="text-forest-900">Places to visit</option>
              <option value="play" class="text-forest-900">Things to do</option>
              <option value="food" class="text-forest-900">Local food</option>
            </select>
            <svg viewBox="0 0 24 24" class="pointer-events-none absolute right-3 h-4 w-4 text-forest-700/50 sm:right-4" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </label>

          <span class="hidden h-7 w-px bg-forest-800/15 sm:block" />

          <label class="relative flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 sm:px-4">
            <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-forest-700/60" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M14.5 9.5c-.4-.9-1.4-1.5-2.6-1.5-1.5 0-2.4.8-2.4 1.9 0 2.6 5 1.2 5 3.9 0 1.1-1 1.9-2.6 1.9-1.3 0-2.4-.6-2.8-1.6M12 6.5V8m0 8v1.5" stroke-linecap="round" />
            </svg>
            <select
              v-model="budgetTier"
              class="w-full min-w-0 appearance-none bg-transparent pr-5 text-sm focus:outline-none"
              :class="budgetTier ? 'text-forest-900' : 'text-forest-800/55'"
              aria-label="Budget"
            >
              <option value="" class="text-forest-900">Any budget</option>
              <option value="budget" class="text-forest-900">Budget</option>
              <option value="comfort" class="text-forest-900">Comfort</option>
              <option value="premium" class="text-forest-900">Premium</option>
            </select>
            <svg viewBox="0 0 24 24" class="pointer-events-none absolute right-3 h-4 w-4 text-forest-700/50 sm:right-4" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </label>

          <button
            type="submit"
            class="mt-1 flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-forest-900 text-sm font-semibold text-white transition hover:bg-temple-500 hover:text-forest-900 sm:mt-0 sm:h-12 sm:w-12"
            aria-label="Search"
          >
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" stroke-linecap="round" />
            </svg>
            <span class="sm:hidden">Search</span>
          </button>
        </form>

        <!-- Counter -->
        <div v-if="total > 1" class="flex items-center gap-6">
          <div>
            <p class="font-hero text-3xl font-medium leading-none">
              {{ pad(active + 1) }}<span class="ml-1 text-sm text-white/60">/ {{ pad(total) }}</span>
            </p>
            <div class="mt-2 h-[2px] w-24 bg-white/25">
              <div
                v-if="autoplay"
                :key="progressKey"
                class="hero-progress h-full bg-white"
                :style="{ animationDuration: `${DURATION}ms`, animationPlayState: paused ? 'paused' : 'running' }"
              />
            </div>
          </div>
          <div class="flex gap-2">
            <button
              type="button"
              class="grid h-10 w-10 place-items-center rounded-full border border-white/40 transition hover:bg-white hover:text-forest-900"
              aria-label="Previous province"
              @click="goBy(-1)"
            >
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M15 6l-6 6 6 6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              class="grid h-10 w-10 place-items-center rounded-full border border-white/40 transition hover:bg-white hover:text-forest-900"
              aria-label="Next province"
              @click="goBy(1)"
            >
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-progress {
  width: 100%;
  transform-origin: left;
  animation-name: hero-progress;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

@keyframes hero-progress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

.stack-move,
.stack-enter-active,
.stack-leave-active {
  transition: all 0.6s cubic-bezier(0.22, 0.8, 0.3, 1);
}
.stack-enter-from {
  opacity: 0;
  transform: translateX(60px);
}
.stack-leave-to {
  opacity: 0;
  transform: translateX(-80px);
}
.stack-leave-active {
  position: absolute;
}

.hero-text-enter-active,
.hero-text-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.hero-text-enter-from {
  opacity: 0;
  transform: translateY(18px);
}
.hero-text-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (prefers-reduced-motion: reduce) {
  .stack-move,
  .stack-enter-active,
  .stack-leave-active,
  .hero-text-enter-active,
  .hero-text-leave-active {
    transition: none;
  }
}
</style>