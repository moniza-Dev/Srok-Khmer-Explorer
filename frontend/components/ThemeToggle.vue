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
    role="switch"
    class="theme-switch"
    aria-label="Dark mode"
    :aria-checked="dark"
    @click="toggle"
  >
    <span class="theme-knob">
      <svg v-if="!dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19" />
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M11 3a9 9 0 1 0 10 11 7 7 0 0 1-10-11z" />
      </svg>
    </span>
  </button>
</template>

<style scoped>
/* Own class names, so the global dark-mode rules don't recolor the switch. */
.theme-switch {
  position: relative;
  flex-shrink: 0;
  width: 3.25rem;
  height: 1.75rem;
  border-radius: 9999px;
  background: #323334;
  box-shadow: 0 1px 4px rgb(0 0 0 / 0.3);
  transition: background-color 0.3s ease;
}
.theme-knob {
  position: absolute;
  top: 0.1875rem;
  left: 0.1875rem;
  display: grid;
  place-items: center;
  width: 1.375rem;
  height: 1.375rem;
  border-radius: 9999px;
  background: #fff;
  color: #111;
  transition: transform 0.3s ease, background-color 0.3s ease, color 0.3s ease;
}
.theme-knob svg { width: 0.95rem; height: 0.95rem; }
.theme-switch[aria-checked='true'] { background: #fff; }
.theme-switch[aria-checked='true'] .theme-knob { transform: translateX(1.5rem); background: #000; color: #fff; }
.theme-switch:focus-visible { outline: 2px solid #d4af37; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .theme-switch, .theme-knob { transition: none; }
}
</style>
