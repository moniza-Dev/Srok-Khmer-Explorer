<script setup lang="ts">
import type { LocalFood } from '~/types';

const props = defineProps<{ food: (LocalFood) | null }>();
const emit = defineEmits<{ close: [] }>();

const closeButton = ref<HTMLButtonElement | null>(null);

// Cooking vessels are listed with some ingredients but aren't eaten.
const ingredients = computed(() =>
  (props.food?.ingredients ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item && !/bamboo tube|skewer|clay pot/i.test(item)),
);


const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') emit('close');
};
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));

watch(
  () => props.food,
  async (food) => {
    if (!food) return;
    await nextTick();
    closeButton.value?.focus();
  },
);
const { t, lang } = useLocale();
</script>

<template>
  <Teleport to="body">
    <Transition name="food">
      <div
        v-if="food"
        class="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        :aria-label="food.name"
        @click.self="emit('close')"
      >
        <article class="food-panel max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-[#FAF9F6] shadow-2xl">
          <header class="relative h-72 bg-[#1B4332]">
            <SafeImage :src="food.imageUrl" :alt="food.name" img-class="h-full w-full object-cover" />
            <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <button
              ref="closeButton"
              type="button"
              aria-label="Close"
              class="absolute right-3 top-3 rounded-full bg-black/40 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
              @click="emit('close')"
            >
              <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
            <div class="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
              <div>
                <p class="font-khmer text-3xl leading-snug" lang="km">{{ food.khmerName }}</p>
                <p class="text-sm italic text-white/80">{{ food.pronunciation }}</p>
              </div>
              <span class="shrink-0 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                {{ t(SPICE_LABELS[food.spiceLevel]) }}
              </span>
            </div>
          </header>

          <div class="p-6">
            <h3 class="text-2xl font-bold text-[#1B4332]">{{ lang === 'km' ? food.khmerName : food.name }}</h3>
            <p class="mt-2 text-sm leading-6 text-stone-600">{{ t(food.description) }}</p>

            <template v-if="ingredients.length">
              <h4 class="mt-5 text-xs font-semibold uppercase tracking-wider text-stone-500">{{ t('Key ingredients') }}</h4>
              <ul class="mt-2 flex flex-wrap gap-2">
                <li v-for="item in ingredients" :key="item" class="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs text-[#1B4332]">
                  {{ t(item) }}
                </li>
              </ul>
            </template>


            <div class="mt-5 flex items-center justify-between gap-3 border-t border-stone-200/80 pt-4">
              <p class="text-sm font-bold text-[#1B4332]">{{ formatUsd(food.avgPriceUsd) }} {{ t('average') }}</p>
              <span class="rounded-full bg-[#1B4332]/10 px-3 py-1 text-xs font-semibold text-[#1B4332]">
                {{ t(budgetTierLabel(food.budgetTier)) }}
              </span>
            </div>
          </div>
        </article>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.food-enter-active,
.food-leave-active {
  transition: opacity 0.25s ease;
}
.food-enter-from,
.food-leave-to {
  opacity: 0;
}
.food-enter-active .food-panel,
.food-leave-active .food-panel {
  transition: transform 0.25s ease;
}
.food-enter-from .food-panel,
.food-leave-to .food-panel {
  transform: translateY(16px) scale(0.97);
}
@media (prefers-reduced-motion: reduce) {
  .food-enter-active,
  .food-leave-active,
  .food-enter-active .food-panel,
  .food-leave-active .food-panel {
    transition: none;
  }
}
</style>