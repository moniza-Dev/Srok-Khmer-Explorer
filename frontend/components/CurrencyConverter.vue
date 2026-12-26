<script setup lang="ts">
const props = withDefaults(defineProps<{ variant?: 'light' | 'dark' }>(), { variant: 'light' });

const config = useRuntimeConfig();
const rate = Number(config.public.khrRate);
const usd = ref<number | null>(10);

const isDark = computed(() => props.variant === 'dark');
const khrLabel = computed(() => Math.round((usd.value ?? 0) * rate).toLocaleString('en-US'));
</script>

<template>
  <div class="flex items-center gap-2.5" aria-label="Quick USD to KHR converter">
    <label class="text-[10px] font-semibold uppercase tracking-wider" :class="isDark ? 'text-cream/60' : 'text-forest-700/60'">
      USD
    </label>
    <input
      v-model.number="usd"
      type="number"
      min="0"
      step="1"
      inputmode="decimal"
      class="w-20 appearance-none rounded-md border px-2 shadow-none [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none py-1 text-center text-xs font-semibold tabular-nums focus:outline-none"
      :class="
        isDark
          ? 'border-white/15 bg-white/10 font-medium text-white focus:border-amber-400'
          : 'border-forest-700/15 bg-white text-forest-800 focus:border-amber-500'
      "
    />
    <span class="text-xs" :class="isDark ? 'text-cream/40' : 'text-forest-700/40'">=</span>
    <span class="min-w-[5.5rem] text-right text-xs font-bold tabular-nums" :class="isDark ? 'text-temple-300' : 'text-forest-800'">
      {{ khrLabel }} KHR
    </span>
  </div>
</template>