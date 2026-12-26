<script setup lang="ts">
import type { LocalFood } from '~/types';

defineProps<{ foods: LocalFood[] }>();
const selected = ref<LocalFood | null>(null);

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') selected.value = null;
};
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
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
        <h3 class="text-lg font-semibold text-forest-800">{{ food.name }}</h3>
        <p class="font-khmer text-base text-temple-800" lang="km">{{ food.khmerName }}</p>
        <p class="mt-2 line-clamp-2 text-sm leading-6 text-forest-800/70">{{ food.description }}</p>
        <button type="button" class="mt-auto self-start pt-4 text-sm font-semibold text-temple-800 hover:underline" @click="selected = food">
          View details →
        </button>
      </div>
    </article>

    <Teleport to="body">
      <div
        v-if="selected"
        class="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="selected.name"
        @click.self="selected = null"
      >
        <div class="max-h-full w-full max-w-md overflow-y-auto">
          <button type="button" class="mb-2 ml-auto block rounded-full bg-white px-4 py-2 text-xs font-semibold text-forest-800" @click="selected = null">
            Close
          </button>
          <FoodCard :key="selected.id" :food="selected" />
        </div>
      </div>
    </Teleport>
  </div>
</template>