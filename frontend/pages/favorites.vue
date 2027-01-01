<script setup lang="ts">
const auth = useAuthStore();
const { mine, load } = useEngagement();
onMounted(load);
useSeoMeta({ title: 'Saved places - Srok Khmer Explorer' });
const { t } = useLocale();
</script>

<template>
  <div class="min-h-screen bg-[whitesmoke] py-12">
    <div class="container-page">
      <h1 class="text-center text-3xl font-bold text-forest-900">{{ t('Saved places ♥') }}</h1>

      <p v-if="!auth.isLoggedIn" class="mt-6 text-center text-sm">
        <NuxtLink to="/login" class="font-semibold underline">{{ t('Log in') }}</NuxtLink> {{ t('to see your saved places.') }}
      </p>
      <p v-else-if="!mine.favorites.length" class="mt-6 text-center text-sm text-forest-700/70">
        {{ t('Nothing saved yet. Tap ♡ on any place to keep it here.') }}
      </p>
      <div v-else class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <PlaceCard v-for="place in mine.favorites" :key="place.id" :place="place" show-province />
      </div>
    </div>
  </div>
</template>
