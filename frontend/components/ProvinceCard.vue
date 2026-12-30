<script setup lang="ts">
import type { Province } from '~/types';

defineProps<{ province: Province }>();
const { t } = useLocale();
</script>

<template>
  <NuxtLink
    :to="`/provinces/${province.slug}`"
    class="group card overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl"
  >
    <div class="relative h-44 overflow-hidden bg-forest-700">
      <SafeImage
        :src="province.imageUrl"
        :alt="`${province.name} landscape`"
        img-class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/10 to-transparent" />
      <span class="badge absolute left-4 top-4 bg-cream/90 text-forest-700">{{ province.region }}</span>
      <div class="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
        <h3 class="font-display text-xl font-bold text-cream">{{ province.name }}</h3>
        <span class="text-[11px] font-semibold text-temple-300">{{ province.visitCount ?? 0 }} {{ t('sights') }}</span>
      </div>
    </div>

    <div class="p-5">
      <p class="line-clamp-3 text-sm leading-6 text-forest-800/70">{{ province.description }}</p>
      <div class="mt-4 flex items-center justify-between text-xs font-semibold text-forest-700/60">
        <span>{{ province.playCount ?? 0 }} {{ t('activities') }} · {{ province.foodCount ?? 0 }} {{ t('dishes') }}</span>
        <span class="inline-flex items-center gap-1 text-clay-600">
          {{ t('Explore') }}
          <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  </NuxtLink>
</template>
