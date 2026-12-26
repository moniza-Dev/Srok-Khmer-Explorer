<script setup lang="ts">
import type { Place } from '~/types';

const props = defineProps<{ items: Place[]; title: string }>();
const emit = defineEmits<{ phrasebook: [] }>();

const active = ref(0);
const paused = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;
let startX = 0;

const go = (index: number) => {
  active.value = (index + props.items.length) % props.items.length;
};

// Position of a card relative to the centre one, wrapping around both sides.
const offset = (i: number) => {
  const n = props.items.length;
  const half = Math.floor(n / 2);
  return ((i - active.value + n + half) % n) - half;
};

const cardStyle = (i: number) => {
  const d = offset(i);
  const far = Math.abs(d);
  return {
    transform: `translateX(${-50 + d * 34}%) perspective(900px) rotateY(${-d * 6}deg) scale(${1 - far * 0.13})`,
    zIndex: 10 - far,
    opacity: far > 2 ? 0 : 1,
    pointerEvents: far > 2 ? ('none' as const) : ('auto' as const),
    filter: d === 0 ? 'none' : `grayscale(1) brightness(${1 - far * 0.15})`,
  };
};

const onCard = (i: number) => {
  if (i === active.value) selected.value = props.items[i] ?? null;
  else go(i);
};

const onSwipe = (event: PointerEvent) => {
  const moved = event.clientX - startX;
  if (Math.abs(moved) > 40) go(active.value + (moved < 0 ? 1 : -1));
};

const selected = ref<Place | null>(null);

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') selected.value = null;
};

onMounted(() => {
  window.addEventListener('keydown', onKey);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  timer = setInterval(() => {
    if (!paused.value && !selected.value && !reduce.matches) go(active.value + 1);
  }, 4000);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey);
  clearInterval(timer);
});
</script>

<template>
  <div>
    <div class="text-center">
      <h2 class="text-2xl font-semibold text-forest-800">{{ title }}</h2>
      <p class="mt-1 text-sm text-forest-700/60">Tap the centre photo to see its details.</p>
    </div>

    <div
      class="mt-8"
      @mouseenter="paused = true"
      @mouseleave="paused = false"
      @focusin="paused = true"
      @focusout="paused = false"
    >
      <div
        class="relative mx-auto h-[52vw] max-w-7xl touch-pan-y select-none overflow-hidden sm:h-96"
        @pointerdown="startX = $event.clientX"
        @pointerup="onSwipe"
      >
        <button
          v-for="(place, i) in items"
          :key="place.id"
          type="button"
          class="absolute left-1/2 top-0 aspect-[3/2] h-full overflow-hidden rounded-2xl bg-forest-50 transition-all duration-500 motion-reduce:transition-none"
          :style="cardStyle(i)"
          :aria-label="i === active ? `View details for ${place.name}` : `Show ${place.name}`"
          :aria-hidden="Math.abs(offset(i)) > 2"
          :tabindex="Math.abs(offset(i)) > 2 ? -1 : 0"
          @click="onCard(i)"
        >
          <SafeImage :src="place.imageUrl" :alt="place.name" img-class="pointer-events-none h-full w-full object-cover" />
        </button>
      </div>

      <div class="mt-6 text-center">
        <p class="text-xl font-semibold text-forest-800">{{ items[active]?.name }}</p>
        <button type="button" class="mt-1 text-sm font-semibold text-temple-800 hover:underline" @click="onCard(active)">
          View details →
        </button>
      </div>

      <div class="mt-4 flex items-center justify-center gap-4">
        <button type="button" class="flex h-11 w-11 items-center justify-center rounded-full border border-forest-700/15 bg-white text-forest-800 transition-colors hover:bg-forest-50" aria-label="Previous place" @click="go(active - 1)">‹</button>
        <div class="flex flex-wrap items-center justify-center gap-2">
          <button
            v-for="(place, i) in items"
            :key="place.id"
            type="button"
            class="h-2 rounded-full transition-all"
            :class="i === active ? 'w-7 bg-temple-500' : 'w-2 bg-forest-700/15'"
            :aria-label="`Show ${place.name}`"
            :aria-current="i === active"
            @click="go(i)"
          />
        </div>
        <button type="button" class="flex h-11 w-11 items-center justify-center rounded-full border border-forest-700/15 bg-white text-forest-800 transition-colors hover:bg-forest-50" aria-label="Next place" @click="go(active + 1)">›</button>
      </div>
    </div>

    <div class="mx-auto mt-12 w-64 text-center">
      <p class="eyebrow">Discover</p>
      <slot />
      <button type="button" class="btn-gold mt-3 !py-2 text-xs" @click="emit('phrasebook')">Open phrasebook</button>
    </div>

    <Teleport to="body">
      <div
        v-if="selected"
        class="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="selected.name"
        @click.self="selected = null"
      >
        <div class="max-h-full w-full max-w-md overflow-y-auto md:max-w-3xl">
          <button type="button" class="mb-2 ml-auto block rounded-full bg-white px-4 py-2 text-xs font-semibold text-forest-800" @click="selected = null">
            Close
          </button>
          <PlaceCard :key="selected.id" :place="selected" horizontal />
        </div>
      </div>
    </Teleport>
  </div>
</template>