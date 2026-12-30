<script setup lang="ts">
const dark = ref(false);

onMounted(() => {
  dark.value = document.documentElement.classList.contains('dark');
});

const toggle = () => {
  dark.value = !dark.value;
  document.documentElement.classList.toggle('dark', dark.value);
  try {
    localStorage.setItem('theme', dark.value ? 'dark' : 'light');
  } catch {
    // Storage can be blocked; the switch still works for this visit.
  }
};
</script>

<template>
  <button
    type="button"
    class="fixed bottom-4 left-4 z-[80] flex h-12 w-12 items-center justify-center rounded-full bg-temple-500 text-xl text-forest-900 shadow-lg hover:bg-temple-400"
    :aria-label="dark ? 'Switch to light mode' : 'Switch to dark mode'"
    @click="toggle"
  >
    <span aria-hidden="true">{{ dark ? '☀' : '☾' }}</span>
  </button>
</template>