<script setup lang="ts">
interface Row { id: number; author: string; province: string; stars: number; body: string; photo: string | null; date: string; reports: number }

const api = useApi();
const tabs = [{ key: 'all', label: 'All reviews' }, { key: 'reported', label: 'Reported' }] as const;
const tab = ref<'all' | 'reported'>('all');
const items = ref<Row[]>([]);
const message = ref('');

async function run(action?: () => Promise<unknown>) {
  message.value = '';
  try {
    await action?.();
    const asked = tab.value;
    const rows = await api<Row[]>(`/reviews/${asked}`);
    if (asked === tab.value) items.value = rows;
  } catch {
    message.value = 'Could not load or update reviews. Please try again.';
  }
}
onMounted(() => run());
watch(tab, () => {
  items.value = [];
  run();
});
const keep = (id: number) => run(() => api(`/reviews/${id}/reports`, { method: 'DELETE' }));
const remove = (id: number) => {
  if (window.confirm('Delete this review? This cannot be undone.')) run(() => api(`/reviews/${id}`, { method: 'DELETE' }));
};
</script>

<template>
  <section class="mt-10 space-y-3">
    <h2 class="text-xl font-bold">Reviews</h2>
    <div class="flex gap-2">
      <button v-for="option in tabs" :key="option.key" type="button" :class="tab === option.key ? 'btn-primary' : 'btn-outline'" :aria-pressed="tab === option.key" @click="tab = option.key">
        {{ option.label }}
      </button>
    </div>
    <p v-if="message" role="alert" class="text-sm text-clay-500">{{ message }}</p>
    <p v-else-if="!items.length" class="text-sm text-forest-700/70">No reviews to show.</p>
    <article v-for="item in items" :key="item.id" class="card space-y-2 p-4">
      <p class="text-sm font-semibold">{{ item.author }} · {{ item.province }} · {{ item.date }} · ★ {{ item.stars }}</p>
      <p v-if="item.reports" class="text-sm font-semibold text-clay-500">{{ item.reports }} report(s)</p>
      <p class="whitespace-pre-line break-words">{{ item.body }}</p>
      <img v-if="item.photo" :src="item.photo" alt="" class="max-h-48 rounded-xl" />
      <div class="flex gap-3">
        <button v-if="item.reports" type="button" class="btn-outline" @click="keep(item.id)">Keep</button>
        <button type="button" class="btn-primary" @click="remove(item.id)">Delete</button>
      </div>
    </article>
  </section>
</template>
