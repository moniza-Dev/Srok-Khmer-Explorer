<script setup lang="ts">
export interface HeroOption {
  value: string;
  label: string;
  icon: string;
  note?: string;
}

const props = defineProps<{
  options: HeroOption[];
  placeholder: string;
  label: string;
  searchable?: boolean;
}>();
const emit = defineEmits<{ (e: 'pick'): void }>();
const model = defineModel<string>({ default: '' });

const id = useId();
const root = ref<HTMLElement | null>(null);
const list = ref<HTMLElement | null>(null);
const open = ref(false);
const typed = ref(false);
const highlighted = ref(-1);

const shown = computed(() => {
  const term = props.searchable && typed.value ? model.value.trim().toLowerCase() : '';
  return props.options.filter((option) => option.label.toLowerCase().includes(term));
});
const selected = computed(() => props.options.find((option) => option.value === model.value));

function show() {
  if (open.value) return;
  open.value = true;
  typed.value = false;
  highlighted.value = -1;
}

function close() {
  open.value = false;
}

function toggle() {
  if (open.value) close();
  else show();
}

function onType() {
  open.value = true;
  typed.value = true;
  highlighted.value = -1;
}

function choose(value: string) {
  model.value = value;
  close();
  nextTick(() => emit('pick'));
}

function move(delta: number) {
  if (!open.value) return show();
  const count = shown.value.length;
  if (!count) return;
  const next = highlighted.value < 0 && delta < 0 ? count - 1 : highlighted.value + delta;
  highlighted.value = (next + count) % count;
  nextTick(() => list.value?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' }));
}

function onEnter(event: KeyboardEvent) {
  const option = open.value ? shown.value[highlighted.value] : undefined;
  if (option) {
    event.preventDefault();
    choose(option.value);
  } else if (!props.searchable) {
    event.preventDefault();
    toggle();
  } else {
    close();
  }
}

function onOutside(event: PointerEvent) {
  if (!root.value?.contains(event.target as Node)) close();
}

onMounted(() => document.addEventListener('pointerdown', onOutside));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside));
</script>

<template>
  <div
    ref="root"
    class="relative flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 sm:px-4"
    @keydown.down.prevent="move(1)"
    @keydown.up.prevent="move(-1)"
    @keydown.enter="onEnter"
    @keydown.esc="close"
    @keydown.tab="close"
  >
    <slot />
    <input
      v-if="searchable"
      v-model="model"
      type="text"
      autocomplete="off"
      role="combobox"
      :aria-label="label"
      :aria-expanded="open"
      :aria-controls="id"
      :placeholder="placeholder"
      class="w-full min-w-0 bg-transparent text-sm text-forest-900 placeholder:text-forest-800/55 focus:outline-none"
      @focus="show"
      @click="show"
      @input="onType"
    />
    <button
      v-else
      type="button"
      :aria-label="label"
      :aria-expanded="open"
      :aria-controls="id"
      class="w-full min-w-0 truncate text-left text-sm focus:outline-none focus-visible:underline"
      :class="model ? 'text-forest-900' : 'text-forest-800/55'"
      @click="toggle"
    >
      {{ model && selected ? selected.label : placeholder }}
    </button>
    <svg
      viewBox="0 0 24 24"
      class="pointer-events-none h-4 w-4 shrink-0 text-forest-700/50 transition-transform"
      :class="open ? 'rotate-180' : ''"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
    >
      <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
    </svg>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-2 scale-95 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="translate-y-2 scale-95 opacity-0"
    >
      <div
        v-show="open && shown.length"
        class="absolute bottom-full left-0 z-30 mb-4 w-full min-w-[15rem] origin-bottom rounded-3xl bg-white p-2 text-forest-900 shadow-2xl ring-1 ring-forest-800/10"
        @mousedown.prevent
      >
        <ul :id="id" ref="list" role="listbox" class="max-h-72 space-y-1 overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin]">
          <li
            v-for="(option, index) in shown"
            :key="option.value"
            role="option"
            :aria-selected="option.value === model"
            :data-active="index === highlighted"
            class="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium transition"
            :class="[option.value === model ? 'bg-temple-300/40' : '', index === highlighted ? 'bg-forest-50' : '']"
            @mouseenter="highlighted = index"
            @click="choose(option.value)"
          >
            <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-50 text-base" aria-hidden="true"><AppIcon :name="option.icon" /></span>
            <span class="min-w-0 flex-1 truncate">{{ option.label }}</span>
            <span v-if="option.note" class="shrink-0 rounded-full bg-forest-50 px-2 py-0.5 text-[10px] text-forest-700/70">{{ option.note }}</span>
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>