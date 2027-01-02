<script setup lang="ts">
import type { LocalFood } from '~/types';

defineProps<{ foods: LocalFood[] }>();
const selected = ref<LocalFood | null>(null);
const { t, lang } = useLocale();
</script>

<template>
  <div class="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    <article v-for="(food, i) in foods" :key="food.id" class="card flex flex-col overflow-hidden">
      <div class="relative h-52 overflow-hidden bg-forest-50">
        <SafeImage :src="food.imageUrl" :alt="food.name" img-class="h-full w-full object-cover" />
        <span class="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold tabular-nums text-forest-800">
          {{ String(i + 1).padStart(2, '0') }}
        </span>
      </div>
      <div class="flex flex-1 flex-col p-5">
        <h3 class="text-lg font-semibold text-forest-800">{{ lang === 'km' ? food.khmerName : food.name }}</h3>
        <p class="font-khmer text-base text-temple-800" lang="km">{{ food.khmerName }}</p>
        <p class="mt-2 line-clamp-2 text-sm leading-6 text-forest-800/70">{{ t(food.description) }}</p>
        <button type="button" class="mt-auto self-start pt-4 text-sm font-semibold text-temple-800 hover:underline" @click="selected = food">
          {{ t('View details') }} →
        </button>
      </div>
    </article>

    <FoodModal :food="selected" @close="selected = null" />
  </div>
</template>