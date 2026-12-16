<script setup lang="ts">
const auth = useAuthStore();
const route = useRoute();

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const errorMsg = ref('');

const redirect = computed(() => {
  const target = route.query.redirect;
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//') ? target : '/';
});

onMounted(() => {
  if (auth.isLoggedIn) void navigateTo(redirect.value);
});

async function submit() {
  if (loading.value) return;
  errorMsg.value = '';

  if (!email.value.trim() || !password.value) {
    errorMsg.value = 'Enter your email and password.';
    return;
  }

  loading.value = true;
  try {
    await auth.login(email.value.trim(), password.value);
    await navigateTo(redirect.value);
  } catch (error) {
    errorMsg.value = apiErrorMessage(error);
  } finally {
    loading.value = false;
  }
}

useSeoMeta({
  title: 'Log In | Srok Khmer Explorer',
  description: 'Log in to save Cambodia itineraries and export them as PDF.',
  robots: 'noindex',
});
</script>

<template>
  <div class="container-page py-12 sm:py-16">
    <div class="mx-auto grid max-w-5xl overflow-hidden rounded-3xl shadow-soft lg:grid-cols-2">
      <section class="relative hidden min-h-[560px] overflow-hidden bg-forest-900 text-cream lg:block">
        <SafeImage
          src="/images/hero-cambodia.jpg"
          alt="Cambodian temple at dawn"
          img-class="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/60 to-forest-900/10" />
        <div class="relative flex h-full flex-col justify-between p-10">
          <AppLogo size="lg" />
          <div>
            <p class="font-khmer text-2xl text-temple-300">សូមស្វាគមន៍</p>
            <h2 class="mt-3 font-display text-3xl font-bold leading-tight">
              Pick up your trip where you left off
            </h2>
            <ul class="mt-5 space-y-2.5 text-sm text-cream/70">
              <li class="flex items-center gap-2">
                <span class="h-1.5 w-1.5 rounded-full bg-temple-400" /> Save budget plans in USD and riel
              </li>
              <li class="flex items-center gap-2">
                <span class="h-1.5 w-1.5 rounded-full bg-temple-400" /> Keep your place and food picks together
              </li>
              <li class="flex items-center gap-2">
                <span class="h-1.5 w-1.5 rounded-full bg-temple-400" /> Export offline-ready PDF itineraries
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section class="bg-white p-6 sm:p-10">
        <p class="eyebrow">Welcome back</p>
        <h1 class="mt-2 font-display text-3xl font-bold text-forest-800">Log in</h1>
        <p class="mt-2 text-sm leading-6 text-forest-700/60">
          New here?
          <NuxtLink :to="`/register?redirect=${encodeURIComponent(redirect)}`" class="font-semibold text-clay-600 hover:text-clay-700">
            Create a free account
          </NuxtLink>
        </p>

        <form class="mt-8 space-y-5" @submit.prevent="submit">
          <div>
            <label for="login-email" class="label">Email</label>
            <input
              id="login-email"
              v-model="email"
              class="input"
              type="email"
              autocomplete="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <div class="flex items-baseline justify-between">
              <label for="login-password" class="label">Password</label>
              <button
                type="button"
                class="text-xs font-medium text-forest-700/60 hover:text-forest-800"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
            <input
              id="login-password"
              v-model="password"
              class="input"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="••••••••"
              required
            />
          </div>

          <p v-if="errorMsg" class="rounded-xl bg-clay-50 px-4 py-3 text-sm text-clay-700">
            {{ errorMsg }}
          </p>

          <button type="submit" class="btn-gold w-full" :disabled="loading">
            {{ loading ? 'Logging in…' : 'Log in' }}
          </button>
        </form>

        <div class="mt-8 rounded-xl bg-forest-50 px-4 py-4 text-xs leading-5 text-forest-700/70">
          <p class="font-semibold text-forest-800">Demo admin account</p>
          <p class="mt-1">
            <span class="font-mono">admin@srokkhmer.com</span> ·
            <span class="font-mono">Admin123!</span>
          </p>
          <p class="mt-1 text-forest-700/50">
            Created with <span class="font-mono">npm run seed:admin</span> in the backend.
          </p>
        </div>

        <p class="mt-6 text-center text-xs text-forest-700/40">
          <NuxtLink to="/" class="hover:text-forest-700">Back to exploring</NuxtLink>
        </p>
      </section>
    </div>
  </div>
</template>
