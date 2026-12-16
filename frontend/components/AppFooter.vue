<script setup lang="ts">
const { openPhrasebook } = usePhrasebook();
const year = new Date().getFullYear();
</script>

<template>
  <footer class="mt-20 bg-forest-900 text-cream">
    <div class="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
      <div class="sm:col-span-2 lg:col-span-1">
        <AppLogo size="lg" />
        <p class="mt-4 max-w-xs text-sm leading-6 text-cream/65">
          Your guide to places to visit, fun activities and local food across Cambodia - planned around
          the budget you actually have.
        </p>
        <div class="mt-5">
          <CurrencyConverter variant="dark" />
        </div>
        <p class="mt-2 text-[11px] text-cream/40">Indicative rate: 1 USD = 4,000 KHR</p>
      </div>

      <div>
        <h3 class="text-xs font-semibold uppercase tracking-[0.18em] text-temple-400">Explore</h3>
        <ul class="mt-4 space-y-2.5 text-sm text-cream/70">
          <li><NuxtLink to="/" class="transition hover:text-cream">Home</NuxtLink></li>
          <li><NuxtLink to="/#map" class="transition hover:text-cream">Interactive map</NuxtLink></li>
          <li><NuxtLink to="/#provinces" class="transition hover:text-cream">Featured provinces</NuxtLink></li>
          <li><NuxtLink to="/#budget" class="transition hover:text-cream">Trip budget calculator</NuxtLink></li>
        </ul>
      </div>

      <div>
        <h3 class="text-xs font-semibold uppercase tracking-[0.18em] text-temple-400">Plan</h3>
        <ul class="mt-4 space-y-2.5 text-sm text-cream/70">
          <li><NuxtLink to="/budget-planner" class="transition hover:text-cream">Budget planner</NuxtLink></li>
          <li><NuxtLink to="/my-trips" class="transition hover:text-cream">My trips & offline PDF</NuxtLink></li>
          <li><NuxtLink to="/login" class="transition hover:text-cream">Log in</NuxtLink></li>
          <li><NuxtLink to="/register" class="transition hover:text-cream">Create an account</NuxtLink></li>
        </ul>
      </div>

      <div>
        <h3 class="text-xs font-semibold uppercase tracking-[0.18em] text-temple-400">Eat like a local</h3>
        <p class="mt-4 text-sm leading-6 text-cream/65">
          Fish amok, kuy teav, Kep crab and more - with Khmer script and pronunciation you can show at
          the table.
        </p>
        <button
          type="button"
          class="mt-4 inline-flex items-center gap-2 rounded-full bg-temple-500 px-4 py-2 text-xs font-semibold text-forest-900 transition hover:bg-temple-400"
          @click="openPhrasebook"
        >
          Open Khmer phrasebook
        </button>
      </div>
    </div>

    <div class="border-t border-white/10">
      <div class="container-page flex flex-col gap-2 py-5 text-xs text-cream/45 sm:flex-row sm:items-center sm:justify-between">
        <p>© {{ year }} Srok Khmer Explorer. Crafted for slow travel in the Kingdom of Wonder.</p>
        <p>Prices are indicative. Always confirm locally.</p>
      </div>
    </div>
  </footer>
</template>
