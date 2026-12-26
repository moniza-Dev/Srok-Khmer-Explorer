<script setup lang="ts">
const props = defineProps<{
  items: { name: string; imageUrl: string | null }[];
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
const angle = ref(0);
const playing = ref(true);
const hovered = ref(false);

let frame = 0;
let last = 0;
let observer: ResizeObserver | undefined;

onMounted(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tick = (time: number) => {
    if (last && playing.value && !hovered.value && !reduce.matches) {
      angle.value = (angle.value + ((time - last) / 1000) * SPEED) % 360;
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
  cancelAnimationFrame(frame);
  observer?.disconnect();
});
</script>

<template>
  <div ref="box" class="arc relative mx-auto h-96 w-full max-w-3xl overflow-hidden">
    <div
      class="absolute left-1/2 top-full h-0 w-0"
      :style="{ marginTop: `${RADIUS * 0.15 * scale}px`, transform: `scale(${scale})` }"
    >
      <div
        class="absolute left-0 top-0 h-0 w-0"
        :style="{ transform: `rotate(${angle}deg)` }"
        @pointerenter="hovered = true"
        @pointerleave="hovered = false"
      >
        <div
          v-for="(card, i) in cards"
          :key="i"
          class="absolute left-0 top-0 h-0 w-0"
          :style="{ transform: `rotate(${(i * 360) / cards.length}deg) translateY(-${RADIUS}px)` }"
        >
          <div class="relative -ml-16 -mt-[5.5rem] h-44 w-32 overflow-hidden rounded-2xl border border-forest-700/10 bg-forest-50 transition-transform duration-300 hover:-translate-y-3 hover:scale-105">
            <SafeImage :src="card.imageUrl" :alt="card.name" img-class="h-full w-full object-cover" />
            <span class="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
            <span class="absolute inset-x-3 bottom-2 text-white">
              <span class="block text-xl font-semibold tabular-nums">{{ String(card.number).padStart(2, '0') }}</span>
              <span class="block truncate text-[11px]">{{ card.name }}</span>
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="absolute inset-x-0 bottom-6 flex flex-col items-center gap-3 text-center">
      <p class="text-xl font-semibold text-forest-800">{{ title }}</p>
      <button type="button" class="btn-outline !py-2 text-xs" :aria-pressed="!playing" @click="playing = !playing">
        {{ playing ? 'Pause' : 'Play' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.arc {
  -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
  mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
}
</style>