<script setup lang="ts">
// `inverted` is kept so older callers keep working; the logo artwork
// looks right on both light and dark backgrounds.
withDefaults(defineProps<{ inverted?: boolean; size?: 'md' | 'lg' | 'xl' }>(), {
  inverted: false,
  size: 'md',
});

const sizeClass = {
  md: 'h-[5.25rem]',
  lg: 'h-28',
  xl: 'h-40',
} as const;
</script>

<template>
  <NuxtLink to="/" class="inline-flex shrink-0 items-center" aria-label="Srok Khmer Explorer home">
    <img
      src="/images/logo.png"
      alt="Srok Khmer Explorer"
      width="520"
      height="567"
      class="w-auto drop-shadow-md transition-transform duration-300 hover:scale-105"
      :class="sizeClass[size]"
    />
  </NuxtLink>
</template>
