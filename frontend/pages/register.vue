<script setup lang="ts">
const auth = useAuthStore();
const route = useRoute();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const loading = ref(false);
const errorMsg = ref('');

const redirect = computed(() => {
  const target = route.query.redirect;
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')
    ? target
    : '/my-trips';
});

onMounted(() => {
  if (auth.isLoggedIn) void navigateTo(redirect.value);
});

async function submit() {
  if (loading.value) return;
  errorMsg.value = '';

  if (name.value.trim().length < 2) {
    errorMsg.value = 'Please enter your name (at least 2 characters).';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    errorMsg.value = 'Please enter a valid email address.';
    return;
  }
  if (password.value.length < 8) {
    errorMsg.value = 'Your password needs at least 8 characters.';
    return;
  }
  if (password.value !== confirmPassword.value) {
    errorMsg.value = 'The two passwords do not match.';
    return;
  }

  loading.value = true;
  try {
    await auth.register(name.value.trim(), email.value.trim(), password.value);
    await navigateTo(redirect.value);
  } catch (error) {
    errorMsg.value = apiErrorMessage(error);
  } finally {
    loading.value = false;
  }
}

useSeoMeta({
  title: 'Create an Account | Srok Khmer Explorer',
  description: 'Create a free account to save Cambodia itineraries and download PDF trip plans.',
  robots: 'noindex',
});
const { t } = useLocale();
</script>

<template>
  <div class="container-page py-12 sm:py-16">
    <div class="mx-auto grid max-w-5xl overflow-hidden rounded-3xl shadow-soft lg:grid-cols-2">
      <section class="bg-white p-6 sm:p-10">
        <p class="eyebrow">{{ t('Join the journey') }}</p>
        <h1 class="mt-2 font-display text-3xl font-bold text-forest-800">{{ t('Create your account') }}</h1>
        <p class="mt-2 text-sm leading-6 text-forest-700/60">
          {{ t('Already have one?') }}
          <NuxtLink :to="`/login?redirect=${encodeURIComponent(redirect)}`" class="font-semibold text-clay-600 hover:text-clay-700">
            {{ t('Log in') }}
          </NuxtLink>
        </p>

        <form class="mt-8 space-y-4" @submit.prevent="submit">
          <div>
            <label for="register-name" class="label">{{ t('Full name') }}</label>
            <input
              id="register-name"
              v-model="name"
              class="input"
              type="text"
              autocomplete="name"
              placeholder="Sokha Chan"
              maxlength="120"
              required
            />
          </div>

          <div>
            <label for="register-email" class="label">{{ t('Email') }}</label>
            <input
              id="register-email"
              v-model="email"
              class="input"
              type="email"
              autocomplete="email"
              placeholder="you@example.com"
              maxlength="255"
              required
            />
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label for="register-password" class="label">{{ t('Password') }}</label>
              <input
                id="register-password"
                v-model="password"
                class="input"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                :placeholder="t('At least 8 characters')"
                minlength="8"
                maxlength="72"
                required
              />
            </div>
            <div>
              <label for="register-confirm" class="label">{{ t('Confirm password') }}</label>
              <input
                id="register-confirm"
                v-model="confirmPassword"
                class="input"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                :placeholder="t('Repeat password')"
                minlength="8"
                maxlength="72"
                required
              />
            </div>
          </div>

          <label class="flex cursor-pointer items-center gap-2 text-xs text-forest-700/60">
            <input
              v-model="showPassword"
              type="checkbox"
              class="h-3.5 w-3.5 rounded border-forest-700/30 accent-temple-500"
            />
            {{ t('Show passwords') }}
          </label>

          <p v-if="errorMsg" class="rounded-xl bg-clay-50 px-4 py-3 text-sm text-clay-700">
            {{ t(errorMsg) }}
          </p>

          <button type="submit" class="btn-gold w-full" :disabled="loading">
            {{ loading ? t('Creating account…') : t('Create account') }}
          </button>

          <p class="text-center text-[11px] leading-5 text-forest-700/40">
            {{ t('Free forever. We only store your name, email and a hashed password - no payment details.') }}
          </p>
        </form>
      </section>

      <section class="relative hidden min-h-[560px] overflow-hidden bg-forest-900 text-cream lg:block">
        <SafeImage
          src="/images/provinces/siem-reap.jpg"
          alt="Angkor temples in Siem Reap"
          img-class="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/60 to-forest-900/10" />
        <div class="relative flex h-full flex-col justify-between p-10">
          <AppLogo size="lg" />
          <div>
            <p class="font-khmer text-2xl text-temple-300">{{ t('Journey') }}</p>
            <h2 class="mt-3 font-display text-3xl font-bold leading-tight">
              {{ t('Build a Cambodia plan you can actually afford') }}
            </h2>
            <ul class="mt-5 space-y-2.5 text-sm text-cream/70">
              <li class="flex items-center gap-2">
                <span class="h-1.5 w-1.5 rounded-full bg-temple-400" /> {{ t('Three places and three dishes per plan') }}
              </li>
              <li class="flex items-center gap-2">
                <span class="h-1.5 w-1.5 rounded-full bg-temple-400" /> {{ t('40/35/25 food, activities and transport split') }}
              </li>
              <li class="flex items-center gap-2">
                <span class="h-1.5 w-1.5 rounded-full bg-temple-400" /> {{ t('USD and KHR side by side') }}
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
