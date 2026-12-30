<script setup lang="ts">
const booting = ref(true);
const { lang } = useLocale();
useHead({ htmlAttrs: { lang: () => lang.value } });

onMounted(() => {
  // Keep the logo on screen long enough to be seen.
  setTimeout(() => (booting.value = false), 1200);
});
</script>

<template>
  <div>
    <Transition leave-active-class="transition-opacity duration-500" leave-to-class="opacity-0">
      <div v-if="booting" class="boot-screen fixed inset-0 z-[100] flex items-center justify-center bg-cream">
        <AppLoader />
      </div>
    </Transition>

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style scoped>
/* If JavaScript never loads, hide the screen anyway. */
.boot-screen {
  animation: boot-failsafe 0s 8s forwards;
}

@keyframes boot-failsafe {
  to {
    visibility: hidden;
  }
}
</style>