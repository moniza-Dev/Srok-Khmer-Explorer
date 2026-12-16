<script setup lang="ts">
const props = defineProps<{
  src?: string | null;
  alt: string;
  imgClass?: string;
}>();

const failed = ref(false);

watch(
  () => props.src,
  () => {
    failed.value = false;
  },
);
</script>

<template>
  <img
    v-if="src && !failed"
    :src="src"
    :alt="alt"
    :class="imgClass"
    loading="lazy"
    @error="failed = true"
  />
  <div
    v-else
    class="flex h-full w-full items-center justify-center bg-gradient-to-br from-forest-700 via-forest-600 to-forest-500"
  >
    <svg viewBox="0 0 24 24" class="h-10 w-10 text-temple-300/80" fill="currentColor" aria-hidden="true">
      <path
        d="M12 2l1.9 4.8H10L12 2zm-5 6l1.5 4H4.5L7 8zm10 0l1.5 4h-3.5L17 8zM3 14h18v2H3v-2zm2 3h14v5h-3v-3h-2v3h-4v-3H8v3H5v-5z"
      />
    </svg>
  </div>
</template>
