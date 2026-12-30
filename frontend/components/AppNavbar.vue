<script setup lang="ts">
const auth = useAuthStore();
const { openPhrasebook } = usePhrasebook();
const route = useRoute();
const { lang, t, toggleLang } = useLocale();
const mobileOpen = ref(false);

// On the homepage the navbar floats over the hero photo.
const overlay = computed(() => route.path === '/');
const scrolled = ref(false);

function onScroll() {
  scrolled.value = window.scrollY > 40;
}

onMounted(() => {
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
});

function isActive(path: string): boolean {
  if (path === '/') return route.path === '/';
  return route.path === path || route.path.startsWith(`${path}/`);
}

const transparent = computed(() => overlay.value && !scrolled.value);

function linkClass(active: boolean): string {
  const base =
    'border-b py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition whitespace-nowrap';
  if (transparent.value) {
    return `${base} ${active ? 'border-white text-white' : 'border-transparent text-white/70 hover:text-white'}`;
  }
  return `${base} ${
    active
      ? 'border-forest-800 text-forest-900'
      : 'border-transparent text-forest-700/70 hover:text-forest-900'
  }`;
}

const headerClass = computed(() => {
  if (transparent.value) return 'bg-gradient-to-b from-black/70 to-transparent';
  const solid = 'border-b border-slate-200 bg-white';
  return overlay.value ? `${solid} shadow-sm` : `sticky top-0 ${solid}`;
});

const topBarClass = computed(() =>
  overlay.value ? 'bg-black/30 text-white/80 backdrop-blur-sm' : 'bg-forest-900 text-cream',
);

const logInClass = computed(() =>
  transparent.value
    ? 'border border-white/40 text-white hover:bg-white/10'
    : 'border border-forest-700/20 bg-white/80 text-forest-700 hover:bg-white',
);
const signUpClass = computed(() =>
  transparent.value
    ? 'bg-white text-forest-900 hover:bg-temple-400'
    : 'bg-forest-700 text-cream hover:bg-forest-600',
);

function logout() {
  auth.logout();
  mobileOpen.value = false;
  navigateTo('/');
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  },
);
</script>

<template>
  <div :class="overlay ? 'fixed inset-x-0 top-0 z-50' : ''">
    <div v-show="!(overlay && scrolled)" class="hidden sm:block" :class="topBarClass">
      <div class="container-page flex h-9 items-center justify-between gap-4">
        <p class="text-[11px] opacity-80">
          {{ t('Your guide to places to visit, fun activities and local food across Cambodia.') }}
        </p>
        <div class="flex items-center gap-5">
          <CurrencyConverter variant="dark" />
          <button
            type="button"
            class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-temple-300 transition hover:text-temple-200"
            @click="openPhrasebook"
          >
            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 5h16v11H8l-4 3V5z" stroke-linejoin="round" />
            </svg>
            {{ t('Khmer phrasebook') }}
          </button>
        </div>
      </div>
    </div>

    <header class="z-50 transition-colors duration-300" :class="headerClass">
      <div class="container-page flex h-24 items-center justify-between gap-3">
        <AppLogo />

        <nav class="hidden items-center gap-7 xl:flex" aria-label="Primary">
          <NuxtLink to="/#map" :class="linkClass(false)">{{ t('Map') }}</NuxtLink>
          <NuxtLink to="/budget-planner" :class="linkClass(isActive('/budget-planner'))">{{ t('Planner') }}</NuxtLink>
          <NuxtLink to="/safety" :class="linkClass(isActive('/safety'))">{{ t('Safety') }}</NuxtLink>
          <NuxtLink to="/favorites" :class="linkClass(isActive('/favorites'))">{{ t('Saved') }}</NuxtLink>
          <NuxtLink to="/my-trips" :class="linkClass(isActive('/my-trips'))">{{ t('Trips') }}</NuxtLink>
          <NuxtLink v-if="auth.isAdmin" to="/admin" :class="linkClass(isActive('/admin'))">{{ t('Admin') }}</NuxtLink>
        </nav>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded-full border px-3 py-1 text-xs font-semibold transition"
            :class="logInClass"
            :lang="lang === 'km' ? 'en' : 'km'"
            :aria-label="lang === 'km' ? 'Switch to English' : 'ប្ដូរទៅភាសាខ្មែរ'"
            @click="toggleLang"
          >
            {{ lang === 'km' ? 'EN' : 'ខ្មែរ' }}
          </button>
          <ThemeToggle />
          <div class="hidden items-center gap-2 sm:flex">
            <template v-if="auth.isLoggedIn">
              <span
                class="max-w-[9rem] truncate text-xs font-semibold"
                :class="transparent ? 'text-white/80' : 'text-forest-700/70'"
              >
                {{ auth.user?.name }}
              </span>
              <button
                type="button"
                class="hidden rounded-full px-4 py-1.5 text-xs font-semibold transition xl:block"
                :class="logInClass"
                @click="logout"
              >
                {{ t('Log out') }}
              </button>
            </template>
            <template v-else>
              <NuxtLink to="/login" class="rounded-full px-4 py-1.5 text-xs font-semibold transition" :class="logInClass">
                {{ t('Log in') }}
              </NuxtLink>
              <NuxtLink to="/register" class="rounded-full px-4 py-1.5 text-xs font-semibold transition" :class="signUpClass">
                {{ t('Sign up') }}
              </NuxtLink>
            </template>
          </div>

          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full transition xl:hidden"
            :class="transparent ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-forest-700/5 text-forest-700 hover:bg-forest-700/10'"
            :aria-expanded="mobileOpen"
            aria-label="Toggle navigation menu"
            @click="mobileOpen = !mobileOpen"
          >
            <svg v-if="!mobileOpen" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round" />
            </svg>
            <svg v-else viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <Transition name="menu-slide">
        <div v-if="mobileOpen" class="border-t border-forest-700/10 bg-cream xl:hidden">
          <div class="container-page space-y-1 py-4">
            <NuxtLink to="/" class="block rounded-xl px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-700/5">{{ t('Home') }}</NuxtLink>
            <NuxtLink to="/#map" class="block rounded-xl px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-700/5">{{ t('Interactive Map') }}</NuxtLink>
            <NuxtLink to="/budget-planner" class="block rounded-xl px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-700/5">{{ t('Budget Planner') }}</NuxtLink>
            <button type="button" class="block w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-forest-800 hover:bg-forest-700/5" @click="openPhrasebook">
              {{ t('Khmer Phrasebook') }}
            </button>
            <NuxtLink to="/safety" class="block rounded-xl px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-700/5">{{ t('Safety') }}</NuxtLink>
            <NuxtLink to="/favorites" class="block rounded-xl px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-700/5">{{ t('Saved ♥') }}</NuxtLink>
            <NuxtLink to="/my-trips" class="block rounded-xl px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-700/5">{{ t('My Trips') }}</NuxtLink>
            <NuxtLink v-if="auth.isAdmin" to="/admin" class="block rounded-xl px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-700/5">{{ t('Admin') }}</NuxtLink>

            <div class="mt-3 border-t border-forest-700/10 pt-3">
              <CurrencyConverter />
              <div class="mt-3 flex gap-2">
                <template v-if="auth.isLoggedIn">
                  <button type="button" class="btn-outline flex-1 !py-2 text-xs" @click="logout">{{ t('Log out') }}</button>
                </template>
                <template v-else>
                  <NuxtLink to="/login" class="btn-outline flex-1 !py-2 text-xs">{{ t('Log in') }}</NuxtLink>
                  <NuxtLink to="/register" class="btn-primary flex-1 !py-2 text-xs">{{ t('Sign up') }}</NuxtLink>
                </template>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </header>
  </div>
</template>

<style scoped>
.menu-slide-enter-active,
.menu-slide-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.menu-slide-enter-from,
.menu-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>