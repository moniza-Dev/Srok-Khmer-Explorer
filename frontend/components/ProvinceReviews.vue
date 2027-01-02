<script setup lang="ts">
interface Review { id: number; author: string; stars: number; body: string; photo: string | null; date: string; likes: number; liked: number; mine: number }
interface Page { total: number; average: number | null; pages: number; items: Review[] }

const { slug } = defineProps<{ slug: string }>();
const api = useApi();
const auth = useAuthStore();
const { t } = useLocale();

const page = ref(1);
const data = ref<Page | null>(null);
const stars = ref(0);
const body = ref('');
const photo = ref('');
const message = ref('');
const busy = ref(false);

async function run(action: () => Promise<unknown>) {
  message.value = '';
  try {
    await action();
  } catch (error: any) {
    message.value = error?.data?.error?.message ?? error?.data?.message ?? error?.data?.error ?? t('Something went wrong. Please try again.');
  }
}
const load = () => run(async () => { data.value = await api<Page>(`/reviews/${slug}?page=${page.value}`); });
onMounted(load);
watch(page, load);

// Shrinks the photo in the browser before upload.
async function pickPhoto(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  photo.value = '';
  if (!file) return;
  await run(async () => {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    photo.value = canvas.toDataURL('image/jpeg', 0.75);
  });
}

async function submit() {
  busy.value = true;
  await run(async () => {
    await api(`/reviews/${slug}`, { method: 'POST', body: { stars: stars.value, body: body.value, photo: photo.value || null } });
    stars.value = 0;
    body.value = '';
    photo.value = '';
    await load();
  });
  busy.value = false;
}

const like = (review: Review) => run(async () => {
  if (!auth.token) return navigateTo('/login');
  await api(`/reviews/${review.id}/like`, { method: 'PUT' });
  await load();
});
const reported = ref<number[]>([]);
const report = (review: Review) => run(async () => {
  if (!auth.token) return navigateTo('/login');
  await api(`/reviews/${review.id}/report`, { method: 'POST' });
  reported.value.push(review.id);
});
const remove = (review: Review) => run(async () => {
  await api(`/reviews/${review.id}`, { method: 'DELETE' });
  await load();
});
</script>

<template>
  <section id="reviews" class="container-page max-w-3xl scroll-mt-28 space-y-6 py-12">
    <header>
      <h2 class="section-title">{{ t('Traveller experiences') }}</h2>
      <p v-if="data?.total" class="mt-1 text-forest-700/70">★ {{ data.average }} ({{ data.total }})</p>
    </header>

    <div v-if="auth.token" class="card space-y-3 p-5">
      <div role="group" :aria-label="t('Your rating')">
        <button v-for="n in 5" :key="n" type="button" class="px-1 text-3xl" :class="n <= stars ? 'text-temple-500' : 'text-stone-400'" :aria-label="`${n} / 5`" :aria-pressed="n === stars" @click="stars = n">★</button>
      </div>
      <textarea v-model="body" lang="en" spellcheck="true" class="input" rows="4" maxlength="1000" :placeholder="t('Tell others about your experience...')" />
      <label class="block text-sm">
        {{ t('Add a photo (optional)') }}
        <input :key="photo ? 'set' : 'empty'" type="file" accept="image/*" class="mt-1 block text-sm" @change="pickPhoto" />
      </label>
      <div v-if="photo">
        <img :src="photo" alt="" class="h-32 rounded-xl object-cover" />
        <button type="button" class="mt-1 text-sm font-semibold text-clay-500" @click="photo = ''">✕ {{ t('Remove photo') }}</button>
      </div>
      <p v-if="!stars || !body.trim()" class="text-sm text-clay-500" aria-live="polite">
        {{ !stars ? t('Choose a star rating to post.') : t('Write a comment to post.') }}
      </p>
      <button type="button" class="btn-primary" :disabled="busy || !stars || !body.trim()" @click="submit">{{ t('Post') }}</button>
    </div>
    <NuxtLink v-else to="/login" class="btn-primary">{{ t('Log in to share your experience') }}</NuxtLink>

    <p v-if="message" role="alert" class="text-sm text-clay-500">{{ message }}</p>
    <p v-if="data && !data.total" class="text-forest-700/70">{{ t('No experiences yet. Be the first.') }}</p>

    <article v-for="review in data?.items" :key="review.id" class="card space-y-2 p-5">
      <div class="flex justify-between gap-3">
        <p class="font-semibold">{{ review.author }}</p>
        <p class="text-xs text-forest-700/60">{{ review.date }}</p>
      </div>
      <p class="text-temple-500" :aria-label="`${review.stars} / 5`">{{ '★'.repeat(review.stars) }}{{ '☆'.repeat(5 - review.stars) }}</p>
      <p class="whitespace-pre-line break-words">{{ review.body }}</p>
      <img v-if="review.photo" :src="review.photo" alt="" loading="lazy" class="max-h-80 rounded-xl" />
      <div class="flex gap-4 text-sm font-semibold">
        <button type="button" :aria-pressed="!!review.liked" :class="review.liked ? 'text-clay-500' : 'text-forest-700'" @click="like(review)">
          {{ review.liked ? '♥' : '♡' }} {{ t('Helpful') }} ({{ review.likes }})
        </button>
        <button v-if="!review.mine" type="button" class="text-forest-700/60" :disabled="reported.includes(review.id)" @click="report(review)">
          {{ reported.includes(review.id) ? t('Reported') : t('Report') }}
        </button>
        <button v-if="review.mine || auth.user?.role === 'admin'" type="button" class="text-forest-700/60" @click="remove(review)">{{ t('Delete') }}</button>
      </div>
    </article>

    <nav v-if="data && data.pages > 1" class="flex items-center justify-center gap-4">
      <button type="button" class="btn-outline" :disabled="page === 1" @click="page--">{{ t('Previous') }}</button>
      <span class="text-sm">{{ page }} / {{ data.pages }}</span>
      <button type="button" class="btn-outline" :disabled="page >= data.pages" @click="page++">{{ t('Next') }}</button>
    </nav>
  </section>
</template>
