<script setup lang="ts">
import type { LocalFood, Place } from '~/types';

// reverse: curve and rotate the other way (used for food, to complete the circle)
const props = defineProps<{
  items: (Place | LocalFood)[];
  reverse?: boolean;
  title: string;
}>();

const RADIUS = 280;
const RING_WIDTH = 760; // width of the full arc before it scales down
const SPEED = 9; // degrees per second
const SLOTS = 10;

// Repeat the photos so a province with only a few places still fills the ring.
const cards = computed(() => {
  const n = props.items.length;
  if (!n) return [];
  const total = n * Math.ceil(SLOTS / n);
  return Array.from({ length: total }, (_, i) => ({ ...props.items[i % n]!, number: (i % n) + 1 }));
});

const box = ref<HTMLElement | null>(null);
const scale = ref(1);
const ring = ref<HTMLElement | null>(null);
let angle = 0;
const playing = ref(true);
const hovered = ref(false);
const selected = ref<Place | LocalFood | null>(null);

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') selected.value = null;
};

let frame = 0;
let last = 0;
let observer: ResizeObserver | undefined;

onMounted(() => {
  window.addEventListener('keydown', onKey);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tick = (time: number) => {
    if (last && playing.value && !hovered.value && !selected.value && !reduce.matches) {
      angle = (angle + ((time - last) / 1000) * SPEED * (props.reverse ? -1 : 1)) % 360;
      // Set the style directly so Vue doesn't re-render every card on each frame.
      if (ring.value) ring.value.style.transform = `rotate(${angle}deg)`;
    }
    last = time;
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  observer = new ResizeObserver(([entry]) => {
    if (entry) scale.value = Math.min(1, entry.contentRect.width / RING_WIDTH);
  });
  if (box.value) observer.observe(box.value);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey);
  cancelAnimationFrame(frame);
  observer?.disconnect();
});
</script>

<template>
  <div class="flex" :class="reverse ? 'flex-col-reverse' : 'flex-col'">
  <div class="flex flex-col items-center gap-3 text-center">
    <p class="text-xl font-semibold text-forest-800">{{ title }}</p>
    <p class="text-sm text-forest-700/60">Click a photo to see its details.</p>
    <button type="button" class="btn-outline !py-2 text-xs" :aria-pressed="!playing" @click="playing = !playing">
      {{ playing ? 'Pause' : 'Play' }}
    </button>
    <slot />
  </div>

  <div
    ref="box"
    class="arc relative mx-auto h-96 w-full max-w-3xl overflow-hidden"
    :style="reverse ? { marginTop: `${RADIUS * 0.3 * scale}px` } : undefined"
  >
    <div
      class="absolute left-1/2 h-0 w-0"
      :class="reverse ? 'top-0' : 'top-full'"
      :style="{ marginTop: `${(reverse ? -1 : 1) * RADIUS * 0.15 * scale}px`, transform: `scale(${scale})` }"
    >
      <div
        ref="ring"
        class="absolute left-0 top-0 h-0 w-0 will-change-transform"
        @pointerenter="hovered = true"
        @pointerleave="hovered = false"
      >
        <div
          v-for="(card, i) in cards"
          :key="i"
          class="absolute left-0 top-0 h-0 w-0"
          :style="{ transform: `rotate(${(i * 360) / cards.length + (reverse ? 180 : 0)}deg) translateY(-${RADIUS}px)` }"
        >
          <div class="h-0 w-0" :class="reverse && 'rotate-180'">
          <button type="button" :aria-label="`Details for ${card.name}`" @click="selected = items[card.number - 1] ?? null" class="absolute -left-16 -top-[5.5rem] block cursor-pointer text-left h-44 w-32 overflow-hidden rounded-2xl bg-forest-50 transition-transform duration-300 hover:-translate-y-3 hover:scale-105">
            <SafeImage :src="card.imageUrl" :alt="card.name" img-class="h-full w-full object-cover" />
            <span class="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
            <span class="absolute inset-x-3 bottom-2 text-white">
              <span class="block text-xl font-semibold tabular-nums">{{ String(card.number).padStart(2, '0') }}</span>
              <span class="block truncate text-[11px]">{{ card.name }}</span>
            </span>
          </button>
          </div>
        </div>
      </div>
    </div>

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
      <div class="max-h-full w-full max-w-md overflow-y-auto " :class="reverse ? '' : 'md:max-w-5xl'">
        <button type="button" class="mb-2 ml-auto block rounded-full bg-white px-4 py-2 text-xs font-semibold text-forest-800" @click="selected = null">
          Close
        </button>
        <FoodCard v-if="reverse" :key="`food-${selected.id}`" :food="(selected as LocalFood)" />
        <PlaceCard v-else :key="`place-${selected.id}`" :place="(selected as Place)" horizontal />
      </div>
    </div>
  </Teleport>
  </div>
</template>

<style scoped>
.arc {
  -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
  mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
}
</style>  