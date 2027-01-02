<script setup lang="ts">
import type { LocalFood } from '~/types';

withDefaults(defineProps<{ food: LocalFood; showProvince?: boolean }>(), { showProvince: false });
const { t, lang } = useLocale();
</script>

<template>
  <article class="card flex flex-col overflow-hidden">
    <img
      v-if="food.imageUrl"
      :src="food.imageUrl"
      :alt="food.name"
      class="h-44 w-full object-cover"
      loading="lazy"
    />
    <div
      v-if="food.imageUrl"
      class="flex items-center justify-between gap-3 bg-gradient-to-br from-clay-500 via-clay-600 to-forest-800 px-5 py-2 text-cream"
    >
      <div>
        <p class="font-khmer text-lg leading-snug">{{ food.khmerName }}</p>
        <p class="text-xs italic text-cream/75">{{ food.pronunciation }}</p>
      </div>
      <span class="badge bg-white/15 text-cream">{{ t(SPICE_LABELS[food.spiceLevel]) }}</span>
    </div>
    <div v-else class="relative overflow-hidden bg-gradient-to-br from-clay-500 via-clay-600 to-forest-800 px-5 text-cream py-6">
      <span class="badge bg-white/15 text-cream">{{ t(SPICE_LABELS[food.spiceLevel]) }}</span>
      <p class="mt-3 font-khmer text-3xl leading-snug">{{ food.khmerName }}</p>
      <p class="text-xs italic text-cream/75">{{ food.pronunciation }}</p>
    </div>

    <div class="flex flex-1 flex-col p-5">
      <div class="flex items-start justify-between gap-3">
        <h3 class="font-sans text-lg font-semibold leading-snug text-forest-800">{{ lang === 'km' ? food.khmerName : food.name }}</h3>
        <span class="badge shrink-0" :class="tierBadgeClasses(food.budgetTier)">
          {{ t(budgetTierLabel(food.budgetTier)) }}
        </span>
      </div>

      <p v-if="showProvince && food.provinceName" class="mt-1 text-xs font-semibold text-clay-500">
        {{ food.provinceName }}
      </p>

      <p class="mt-2 line-clamp-3 text-sm leading-6 text-forest-800/70">{{ t(food.description) }}</p>

      <p class="mt-3 text-xs leading-5 text-forest-700/60">
        <span class="font-semibold text-forest-700/80">{{ t('Ingredients:') }}</span> {{ food.ingredients?.split(', ').map(t).join(', ') }}
      </p>

      <div class="mt-auto flex items-center justify-between gap-3 pt-4 text-sm">
        <span class="font-semibold text-forest-700">{{ formatUsd(food.avgPriceUsd) }} {{ t('average') }}</span>
        <span class="text-xs text-forest-700/50">Spice: {{ t(SPICE_LABELS[food.spiceLevel]) }}</span>
      </div>
    </div>
  </article>
</template>