<script setup lang="ts">
interface Phrase {
  en: string;
  km: string;
  phonetic: string;
  group: 'Food' | 'Essentials';
}

const phrases: Phrase[] = [
  { en: 'Delicious!', km: 'ឆ្ងាញ់ណាស់', phonetic: 'chhnganh nas', group: 'Food' },
  { en: 'Not spicy, please.', km: 'សុំមិនហឹរ', phonetic: 'som min herl', group: 'Food' },
  { en: 'One more, please.', km: 'សុំមួយទៀត', phonetic: 'som muoy tiet', group: 'Food' },
  { en: 'No MSG, please.', km: 'សុំមិនដាក់ម្សៅស៊ុប', phonetic: 'som min dak msav soup', group: 'Food' },
  { en: 'I do not eat meat.', km: 'ខ្ញុំមិនហូបសាច់ទេ', phonetic: 'khnyom min houp sach te', group: 'Food' },
  { en: 'Can I have this one?', km: 'សុំមួយនេះ', phonetic: 'som muoy nih', group: 'Food' },
  { en: 'Hello', km: 'សួស្តី', phonetic: 'sur sdei', group: 'Essentials' },
  { en: 'Thank you', km: 'អរគុណ', phonetic: 'aw-kun', group: 'Essentials' },
  { en: 'How much?', km: 'ថ្លៃប៉ុន្មាន?', phonetic: 'thlai ponman?', group: 'Essentials' },
  { en: 'The bill, please.', km: 'សូមគិតលុយ', phonetic: 'som kit luy', group: 'Essentials' },
  { en: 'Where is the toilet?', km: 'បង្គន់នៅឯណា?', phonetic: 'bongkon nov ae na?', group: 'Essentials' },
  { en: 'No ice, please.', km: 'សុំមិនដាក់ទឹកកក', phonetic: 'som min dak teuk kork', group: 'Essentials' },
];

const { open, closePhrasebook } = usePhrasebook();
const groups: Array<'Food' | 'Essentials'> = ['Food', 'Essentials'];

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closePhrasebook();
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));

watch(open, (isOpen) => {
  if (import.meta.client) {
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }
});
</script>

<template>
  <Teleport to="body">
    <Transition name="phrase-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[100] flex items-end justify-center bg-forest-900/60 backdrop-blur-sm sm:items-center sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="phrasebook-title"
        @click.self="closePhrasebook"
      >
        <div class="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-cream shadow-2xl sm:rounded-3xl">
          <header class="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-forest-700/10 bg-cream/95 px-5 py-4 backdrop-blur sm:px-7">
            <div>
              <p class="eyebrow">Show to vendor</p>
              <h2 id="phrasebook-title" class="mt-1 text-xl font-bold text-forest-800">Khmer Food Phrasebook</h2>
              <p class="mt-1 text-xs text-forest-700/60">Point at the Khmer line, smile, and you are understood.</p>
            </div>
            <button
              type="button"
              class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest-700/5 text-forest-700 transition hover:bg-forest-700/10"
              aria-label="Close phrasebook"
              @click="closePhrasebook"
            >
              <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
              </svg>
            </button>
          </header>

          <div class="px-5 pb-8 pt-5 sm:px-7">
            <section v-for="group in groups" :key="group" class="mt-4 first:mt-0">
              <h3 class="text-xs font-semibold uppercase tracking-[0.18em] text-forest-700/50">{{ group }}</h3>
              <div class="mt-3 grid gap-3 sm:grid-cols-2">
                <article
                  v-for="phrase in phrases.filter((item) => item.group === group)"
                  :key="phrase.en"
                  class="rounded-2xl border border-forest-700/10 bg-white p-4"
                >
                  <p class="text-[11px] font-semibold uppercase tracking-wide text-forest-700/50">{{ phrase.en }}</p>
                  <p class="mt-2 font-khmer text-2xl leading-snug text-clay-600">{{ phrase.km }}</p>
                  <p class="mt-1 text-xs italic text-forest-700/60">{{ phrase.phonetic }}</p>
                </article>
              </div>
            </section>

            <p class="mt-6 rounded-xl bg-temple-50 px-4 py-3 text-center text-xs text-temple-800">
              Cambodians appreciate any effort with their language. A smile and "aw-kun" (thank you) go a long way.
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.phrase-fade-enter-active,
.phrase-fade-leave-active {
  transition: opacity 0.2s ease;
}
.phrase-fade-enter-from,
.phrase-fade-leave-to {
  opacity: 0;
}
</style>
