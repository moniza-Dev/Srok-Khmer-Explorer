<script setup lang="ts">
const props = defineProps<{ placeId: number }>();
const { stats, load, myStars, rate } = useEngagement();
onMounted(load);
const stat = computed(() => stats.value[props.placeId]);
const { t } = useLocale();
</script>

<template>
  <div class="mt-3 flex items-center gap-2">
    <div class="flex" role="group" aria-label="Your rating">
      <button
        v-for="n in 5"
        :key="n"
        type="button"
        class="px-0.5 text-xl leading-none transition hover:scale-125"
        :class="n <= myStars(placeId) ? 'text-amber-400' : 'text-forest-800/20'"
        :aria-label="`Rate ${n} of 5`"
        @click="rate(placeId, n)"
      >★</button>
    </div>
    <span class="text-xs text-forest-700/60">{{ stat ? `${stat.average} (${stat.count})` : t('New') }}</span>
  </div>
</template>
