<script setup lang="ts">
const props = defineProps<{ placeId: number }>();
const { load, isFavorite, toggleFavorite } = useEngagement();
onMounted(load);
const saved = computed(() => isFavorite(props.placeId));
</script>

<template>
  <button
    type="button"
    class="grid h-10 w-10 place-items-center rounded-full bg-white text-xl shadow transition active:scale-90"
    :class="saved ? 'text-rose-500' : 'text-forest-800/40'"
    :aria-pressed="saved"
    :aria-label="saved ? 'Remove from saved places' : 'Save this place'"
    @click="toggleFavorite(placeId)"
  >
    {{ saved ? '♥' : '♡' }}
  </button>
</template>
