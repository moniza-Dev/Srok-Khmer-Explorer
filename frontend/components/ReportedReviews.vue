<script setup lang="ts">
interface Reported { id: number; author: string; province: string; body: string; photo: string | null; reports: number }

const api = useApi();
const items = ref<Reported[]>([]);
const message = ref('');

async function run(action?: () => Promise<unknown>) {
  message.value = '';
  try {
    await action?.();
    items.value = await api<Reported[]>('/reviews/reported');
  } catch {
    message.value = 'Could not update reported reviews. Please try again.';
  }
}
onMounted(() => run());
const keep = (id: number) => run(() => api(`/reviews/${id}/reports`, { method: 'DELETE' }));
const remove = (id: number) => run(() => api(`/reviews/${id}`, { method: 'DELETE' }));
</script>

<template>
  <section class="mt-10 space-y-3">
    <h2 class="text-xl font-bold">Reported reviews ({{ items.length }})</h2>
    <p v-if="message" role="alert" class="text-sm text-clay-500">{{ message }}</p>
    <article v-for="item in items" :key="item.id" class="card space-y-2 p-4">
      <p class="text-sm font-semibold">{{ item.author }} · {{ item.province }} · {{ item.reports }} report(s)</p>
      <p class="whitespace-pre-line break-words">{{ item.body }}</p>
      <img v-if="item.photo" :src="item.photo" alt="" class="max-h-48 rounded-xl" />
      <div class="flex gap-3">
        <button type="button" class="btn-outline" @click="keep(item.id)">Keep</button>
        <button type="button" class="btn-primary" @click="remove(item.id)">Delete</button>
      </div>
    </article>
  </section>
</template>
