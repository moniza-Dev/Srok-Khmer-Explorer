<script setup lang="ts">
import type { BudgetTier, LocalFood, Place, PlaceCategory, Province, SpiceLevel } from '~/types';

definePageMeta({ middleware: 'admin' });

useSeoMeta({ title: 'Admin - Content Management | Srok Khmer Explorer', robots: 'noindex' });

type AdminTab = 'provinces' | 'places' | 'foods';
type EntityKind = 'province' | 'place' | 'food';

const config = useRuntimeConfig();
const api = useApi();
const token = useCookie<string | null>('ske_token', { default: () => null });
const headers = token.value ? { Authorization: `Bearer ${token.value}` } : undefined;

const { data: provinces, pending: provincesPending, error: provincesError, refresh: refreshProvinces } =
  await useFetch<Province[]>(`${config.public.apiBase}/provinces`, { key: 'admin-provinces', headers });
const { data: places, pending: placesPending, error: placesError, refresh: refreshPlaces } =
  await useFetch<Place[]>(`${config.public.apiBase}/admin/places`, { key: 'admin-places', headers });
const { data: foods, pending: foodsPending, error: foodsError, refresh: refreshFoods } =
  await useFetch<LocalFood[]>(`${config.public.apiBase}/admin/foods`, { key: 'admin-foods', headers });

const provinceList = computed(() => provinces.value ?? []);
const placeList = computed(() => places.value ?? []);
const foodList = computed(() => foods.value ?? []);

// Search and filters: one box that works on every tab.
const search = ref('');
const provinceFilter = ref(0);

function normalize(value: string | null | undefined): string {
  return (value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}

const searchTerms = computed(() => normalize(search.value).split(' ').filter(Boolean));

function matchesSearch(fields: (string | null | undefined)[]): boolean {
  const terms = searchTerms.value;
  if (terms.length === 0) return true;
  const haystack = normalize(fields.join(' '));
  return terms.every((term) => haystack.includes(term));
}

const filteredProvinces = computed(() =>
  provinceList.value.filter((p) => matchesSearch([p.name, p.slug, p.region, p.imageUrl])),
);
const filteredPlaces = computed(() =>
  placeList.value.filter(
    (p) =>
      (provinceFilter.value === 0 || p.provinceId === provinceFilter.value) &&
      matchesSearch([p.name, p.provinceName, p.category === 'visit' ? 'visit' : 'play', p.imageUrl]),
  ),
);
const filteredFoods = computed(() =>
  foodList.value.filter(
    (f) =>
      (provinceFilter.value === 0 || f.provinceId === provinceFilter.value) &&
      matchesSearch([f.name, f.khmerName, f.pronunciation, f.provinceName, f.imageUrl]),
  ),
);

const resultSummary = computed(() => {
  if (activeTab.value === 'provinces') return `${filteredProvinces.value.length} of ${provinceList.value.length}`;
  if (activeTab.value === 'places') return `${filteredPlaces.value.length} of ${placeList.value.length}`;
  return `${filteredFoods.value.length} of ${foodList.value.length}`;
});

const searchPlaceholder = computed(() => {
  if (activeTab.value === 'provinces') return 'Search provinces by name, region or image...';
  if (activeTab.value === 'places') return 'Search places by name, province or image...';
  return 'Search dishes by name, Khmer name, province or image...';
});

const isFiltering = computed(() => search.value.trim() !== '' || provinceFilter.value !== 0);

function clearFilters() {
  search.value = '';
  provinceFilter.value = 0;
}

const activeTab = ref<AdminTab>('provinces');
const formKind = ref<EntityKind | null>(null);
const editingId = ref<number | null>(null);
const saving = ref(false);
const deletingId = ref<number | null>(null);
const formError = ref('');
const notice = ref('');
const slugTouched = ref(false);

let noticeTimer: ReturnType<typeof setTimeout> | undefined;

function flash(message: string) {
  notice.value = message;
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    notice.value = '';
  }, 4000);
}

onBeforeUnmount(() => {
  if (noticeTimer) clearTimeout(noticeTimer);
});

const entityLabels: Record<EntityKind, string> = {
  province: 'Province',
  place: 'Place / activity',
  food: 'Local dish',
};

const defaultProvinceForm = () => ({
  name: '',
  slug: '',
  region: '',
  description: '',
  bestSeason: '',
  travelTips: '',
  latitude: 12.5657,
  longitude: 104.991,
  imageUrl: '',
});

const provinceForm = reactive(defaultProvinceForm());

const placeForm = reactive({
  provinceId: 0,
  name: '',
  category: 'visit' as PlaceCategory,
  description: '',
  entryFeeUsd: 0,
  budgetTier: 'budget' as BudgetTier,
  latitude: 12.5657,
  longitude: 104.991,
  imageUrl: '',
});

const foodForm = reactive({
  provinceId: 0,
  name: '',
  khmerName: '',
  pronunciation: '',
  description: '',
  ingredients: '',
  spiceLevel: 'mild' as SpiceLevel,
  avgPriceUsd: 3,
  budgetTier: 'budget' as BudgetTier,
  imageUrl: '',
});

watch(
  () => provinceForm.name,
  (value) => {
    if (!slugTouched.value && editingId.value === null) {
      provinceForm.slug = slugify(value);
    }
  },
);

function scrollToForm() {
  void nextTick(() => {
    document.getElementById('admin-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function startCreate(kind: EntityKind) {
  formError.value = '';
  editingId.value = null;
  formKind.value = kind;

  if (kind === 'province') {
    Object.assign(provinceForm, defaultProvinceForm());
    slugTouched.value = false;
  } else if (kind === 'place') {
    Object.assign(placeForm, {
      provinceId: provinceList.value[0]?.id ?? 0,
      name: '',
      category: 'visit',
      description: '',
      entryFeeUsd: 0,
      budgetTier: 'budget',
      latitude: provinceList.value[0]?.latitude ?? 12.5657,
      longitude: provinceList.value[0]?.longitude ?? 104.991,
      imageUrl: '',
    });
  } else {
    Object.assign(foodForm, {
      provinceId: provinceList.value[0]?.id ?? 0,
      name: '',
      khmerName: '',
      pronunciation: '',
      description: '',
      ingredients: '',
      spiceLevel: 'mild',
      avgPriceUsd: 3,
      budgetTier: 'budget',
      imageUrl: '',
    });
  }

  scrollToForm();
}

function startEditProvince(province: Province) {
  Object.assign(provinceForm, {
    name: province.name,
    slug: province.slug,
    region: province.region,
    description: province.description,
    bestSeason: province.bestSeason,
    travelTips: province.travelTips,
    latitude: province.latitude,
    longitude: province.longitude,
    imageUrl: province.imageUrl ?? '',
  });
  slugTouched.value = true;
  editingId.value = province.id;
  formKind.value = 'province';
  formError.value = '';
  scrollToForm();
}

function startEditPlace(place: Place) {
  Object.assign(placeForm, {
    provinceId: place.provinceId,
    name: place.name,
    category: place.category,
    description: place.description,
    entryFeeUsd: place.entryFeeUsd,
    budgetTier: place.budgetTier,
    latitude: place.latitude,
    longitude: place.longitude,
    imageUrl: place.imageUrl ?? '',
  });
  editingId.value = place.id;
  formKind.value = 'place';
  formError.value = '';
  scrollToForm();
}

function startEditFood(food: LocalFood) {
  Object.assign(foodForm, {
    provinceId: food.provinceId,
    name: food.name,
    khmerName: food.khmerName,
    pronunciation: food.pronunciation,
    description: food.description,
    ingredients: food.ingredients,
    spiceLevel: food.spiceLevel,
    avgPriceUsd: food.avgPriceUsd,
    budgetTier: food.budgetTier,
    imageUrl: food.imageUrl ?? '',
  });
  editingId.value = food.id;
  formKind.value = 'food';
  formError.value = '';
  scrollToForm();
}

function cancelForm() {
  formKind.value = null;
  editingId.value = null;
  formError.value = '';
}

async function refreshAll() {
  await Promise.all([refreshProvinces(), refreshPlaces(), refreshFoods()]);
}

async function submitForm() {
  if (!formKind.value || saving.value) return;

  const kind = formKind.value;
  const id = editingId.value;
  const suffix = id === null ? '' : `/${id}`;
  const method = id === null ? 'POST' : 'PUT';

  saving.value = true;
  formError.value = '';

  try {
    if (kind === 'province') {
      await api(`/admin/provinces${suffix}`, { method, body: { ...provinceForm } });
    } else if (kind === 'place') {
      await api(`/admin/places${suffix}`, { method, body: { ...placeForm } });
    } else {
      await api(`/admin/foods${suffix}`, { method, body: { ...foodForm } });
    }

    await refreshAll();
    flash(`${entityLabels[kind]} ${id === null ? 'created' : 'updated'}.`);
    cancelForm();
  } catch (error) {
    formError.value = apiErrorMessage(error);
  } finally {
    saving.value = false;
  }
}

async function removeEntity(kind: EntityKind, id: number, name: string) {
  if (deletingId.value !== null) return;

  const extra =
    kind === 'province'
      ? ' All of its places, dishes and saved itinerary items will be removed too.'
      : ' Any references in saved trips will be cleaned up.';

  if (!window.confirm(`Delete "${name}"?${extra}`)) return;

  deletingId.value = id;
  formError.value = '';

  try {
    const base = kind === 'province' ? 'provinces' : kind === 'place' ? 'places' : 'foods';
    await api(`/admin/${base}/${id}`, { method: 'DELETE' });
    if (editingId.value === id) cancelForm();
    await refreshAll();
    flash(`${entityLabels[kind]} deleted.`);
  } catch (error) {
    formError.value = apiErrorMessage(error);
  } finally {
    deletingId.value = null;
  }
}
</script>

<template>
  <div class="container-page py-10 sm:py-14">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="eyebrow">Admin console</p>
        <h1 class="section-title mt-2">Content management</h1>
        <p class="mt-3 max-w-2xl text-sm leading-7 text-forest-700/70">
          Curate the provinces, attractions and local dishes that power the explorer, the budget
          engine and the phrasebook.
        </p>
      </div>
      <NuxtLink to="/" class="btn-outline">View public site</NuxtLink>
    </header>

    <div
      v-if="notice"
      class="mt-6 rounded-xl bg-forest-100 px-4 py-3 text-sm font-medium text-forest-800"
      role="status"
    >
      {{ notice }}
    </div>

    <nav class="mt-6 flex flex-wrap gap-2 border-b border-forest-700/10 pb-3" aria-label="Admin sections">
      <button
        v-for="tab in [
          { key: 'provinces' as AdminTab, label: 'Provinces', count: provinceList.length },
          { key: 'places' as AdminTab, label: 'Places & activities', count: placeList.length },
          { key: 'foods' as AdminTab, label: 'Local food', count: foodList.length },
        ]"
        :key="tab.key"
        type="button"
        class="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition"
        :class="
          activeTab === tab.key
            ? 'bg-forest-700 text-cream shadow-soft'
            : 'bg-white text-forest-700/70 hover:bg-forest-50 hover:text-forest-800'
        "
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
        <span
          class="rounded-full px-1.5 py-0.5 text-[10px]"
          :class="activeTab === tab.key ? 'bg-white/15 text-cream' : 'bg-forest-700/5 text-forest-700/60'"
        >
          {{ tab.count }}
        </span>
      </button>
    </nav>

    <div class="mt-5 flex flex-wrap items-center gap-3">
      <div class="relative min-w-[16rem] flex-1">
        <svg
          viewBox="0 0 24 24"
          class="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-700/50"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" stroke-linecap="round" />
        </svg>
        <input
          id="admin-search"
          v-model="search"
          type="search"
          class="input !pl-11"
          :placeholder="searchPlaceholder"
          aria-label="Search admin content"
          autocomplete="off"
          @keydown.esc="clearFilters"
        />
      </div>
      <select
        v-if="activeTab !== 'provinces'"
        v-model.number="provinceFilter"
        class="input !w-auto min-w-[12rem]"
        aria-label="Filter by province"
      >
        <option :value="0">All provinces</option>
        <option v-for="province in provinceList" :key="province.id" :value="province.id">
          {{ province.name }}
        </option>
      </select>
      <button v-if="isFiltering" type="button" class="btn-outline !py-2.5 text-xs" @click="clearFilters">
        Clear
      </button>
    </div>
    <p class="mt-2 text-xs text-forest-700/55" role="status">Showing {{ resultSummary }}</p>

    <p v-if="formError" class="mt-5 rounded-xl bg-clay-50 px-4 py-3 text-sm text-clay-700">
      {{ formError }}
    </p>

    <div class="mt-6 space-y-6">
      <!-- PROVINCES -->
      <section v-if="activeTab === 'provinces'">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-sans text-lg font-semibold text-forest-800">All provinces</h2>
          <button type="button" class="btn-gold !py-2.5 text-xs" @click="startCreate('province')">
            + New province
          </button>
        </div>

        <form
          v-if="formKind === 'province'"
          id="admin-form"
          class="card mt-4 border border-temple-200 p-5 sm:p-6"
          @submit.prevent="submitForm"
        >
          <div class="flex items-center justify-between">
            <h3 class="font-sans text-base font-semibold text-forest-800">
              {{ editingId === null ? 'Create province' : 'Edit province' }}
            </h3>
            <button type="button" class="text-xs font-medium text-forest-700/50 hover:text-forest-800" @click="cancelForm">
              Close
            </button>
          </div>

          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label for="province-name" class="label">Name</label>
              <input id="province-name" v-model="provinceForm.name" class="input" required minlength="2" maxlength="120" />
            </div>
            <div>
              <label for="province-slug" class="label">Slug</label>
              <input
                id="province-slug"
                v-model="provinceForm.slug"
                class="input"
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                placeholder="siem-reap"
                @input="slugTouched = true"
              />
              <p class="mt-1 text-[11px] text-forest-700/40">Lowercase words joined by hyphens.</p>
            </div>
            <div>
              <label for="province-region" class="label">Region</label>
              <input
                id="province-region"
                v-model="provinceForm.region"
                class="input"
                list="region-options"
                required
                placeholder="Northwest"
              />
              <datalist id="region-options">
                <option value="Northwest" />
                <option value="Central" />
                <option value="South Coast" />
                <option value="Islands" />
                <option value="East" />
                <option value="Northeast" />
              </datalist>
            </div>
            <div>
              <label for="province-season" class="label">Best season</label>
              <input
                id="province-season"
                v-model="provinceForm.bestSeason"
                class="input"
                required
                placeholder="November to March"
              />
            </div>
            <div class="sm:col-span-2">
              <label for="province-description" class="label">Description</label>
              <textarea id="province-description" v-model="provinceForm.description" class="input" rows="3" required minlength="10" />
            </div>
            <div class="sm:col-span-2">
              <label for="province-tips" class="label">Travel tips</label>
              <textarea id="province-tips" v-model="provinceForm.travelTips" class="input" rows="4" required />
              <p class="mt-1 text-[11px] text-forest-700/40">Line breaks are preserved on the province page.</p>
            </div>
            <div class="grid grid-cols-2 gap-4 sm:col-span-2">
              <div>
                <label for="province-lat" class="label">Latitude</label>
                <input id="province-lat" v-model.number="provinceForm.latitude" class="input" type="number" step="0.0000001" min="-90" max="90" required />
              </div>
              <div>
                <label for="province-lng" class="label">Longitude</label>
                <input id="province-lng" v-model.number="provinceForm.longitude" class="input" type="number" step="0.0000001" min="-180" max="180" required />
              </div>
            </div>
            <div class="sm:col-span-2">
              <label for="province-image" class="label">Image URL</label>
              <input id="province-image" v-model="provinceForm.imageUrl" class="input" placeholder="/images/provinces/siem-reap.jpg" maxlength="1000" />
            </div>
          </div>

          <div class="mt-5 flex justify-end gap-3">
            <button type="button" class="btn-outline !py-2.5 text-xs" @click="cancelForm">Cancel</button>
            <button type="submit" class="btn-primary !py-2.5 text-xs" :disabled="saving">
              {{ saving ? 'Saving…' : editingId === null ? 'Create province' : 'Save changes' }}
            </button>
          </div>
        </form>

        <div v-if="provincesPending" class="card mt-4 h-32 animate-pulse bg-forest-50/60" />
        <div v-else-if="provincesError" class="card mt-4 px-5 py-8 text-center text-sm text-clay-700">
          {{ apiErrorMessage(provincesError) }}
          <button type="button" class="ml-2 font-semibold underline" @click="refreshProvinces()">Retry</button>
        </div>
        <ul v-else class="card mt-4 divide-y divide-forest-700/10">
          <li v-if="filteredProvinces.length === 0" class="px-5 py-10 text-center text-sm text-forest-700/60">
            No provinces match your search.
            <button type="button" class="ml-1 font-semibold underline" @click="clearFilters">Clear search</button>
          </li>
          <li
            v-for="province in filteredProvinces"
            :key="province.id"
            class="flex flex-wrap items-center gap-3 px-5 py-4"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-semibold text-forest-800">{{ province.name }}</p>
                <span class="badge bg-forest-100 text-forest-700/80">/{{ province.slug }}</span>
              </div>
              <p class="mt-0.5 text-xs text-forest-700/50">
                {{ province.region }} · {{ province.bestSeason }} ·
                {{ province.visitCount ?? 0 }} sights · {{ province.playCount ?? 0 }} activities ·
                {{ province.foodCount ?? 0 }} dishes
              </p>
            </div>
            <div class="flex items-center gap-2">
              <NuxtLink :to="`/provinces/${province.slug}`" target="_blank" class="btn-outline !px-3 !py-2 text-xs">
                View
              </NuxtLink>
              <button type="button" class="btn-outline !px-3 !py-2 text-xs" @click="startEditProvince(province)">
                Edit
              </button>
              <button
                type="button"
                class="btn !px-3 !py-2 text-xs text-clay-700 hover:bg-clay-50"
                :disabled="deletingId === province.id"
                @click="removeEntity('province', province.id, province.name)"
              >
                Delete
              </button>
            </div>
          </li>
        </ul>
      </section>

      <!-- PLACES -->
      <section v-else-if="activeTab === 'places'">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-sans text-lg font-semibold text-forest-800">Places &amp; activities</h2>
          <button type="button" class="btn-gold !py-2.5 text-xs" @click="startCreate('place')">
            + New place
          </button>
        </div>

        <form
          v-if="formKind === 'place'"
          id="admin-form"
          class="card mt-4 border border-temple-200 p-5 sm:p-6"
          @submit.prevent="submitForm"
        >
          <div class="flex items-center justify-between">
            <h3 class="font-sans text-base font-semibold text-forest-800">
              {{ editingId === null ? 'Create place' : 'Edit place' }}
            </h3>
            <button type="button" class="text-xs font-medium text-forest-700/50 hover:text-forest-800" @click="cancelForm">
              Close
            </button>
          </div>

          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label for="place-province" class="label">Province</label>
              <select id="place-province" v-model.number="placeForm.provinceId" class="input" required>
                <option v-for="province in provinceList" :key="province.id" :value="province.id">
                  {{ province.name }}
                </option>
              </select>
            </div>
            <div>
              <label for="place-name" class="label">Name</label>
              <input id="place-name" v-model="placeForm.name" class="input" required minlength="2" maxlength="160" />
            </div>
            <div>
              <label for="place-category" class="label">Category</label>
              <select id="place-category" v-model="placeForm.category" class="input">
                <option value="visit">Place to visit</option>
                <option value="play">Fun activity</option>
              </select>
            </div>
            <div>
              <label for="place-tier" class="label">Budget tier</label>
              <select id="place-tier" v-model="placeForm.budgetTier" class="input">
                <option value="budget">Budget</option>
                <option value="comfort">Comfort</option>
                <option value="premium">Premium</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label for="place-description" class="label">Description</label>
              <textarea id="place-description" v-model="placeForm.description" class="input" rows="3" required minlength="10" />
            </div>
            <div>
              <label for="place-fee" class="label">Entry fee (USD)</label>
              <input id="place-fee" v-model.number="placeForm.entryFeeUsd" class="input" type="number" step="0.5" min="0" required />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="place-lat" class="label">Latitude</label>
                <input id="place-lat" v-model.number="placeForm.latitude" class="input" type="number" step="0.0000001" min="-90" max="90" required />
              </div>
              <div>
                <label for="place-lng" class="label">Longitude</label>
                <input id="place-lng" v-model.number="placeForm.longitude" class="input" type="number" step="0.0000001" min="-180" max="180" required />
              </div>
            </div>
            <div class="sm:col-span-2">
              <label for="place-image" class="label">Image URL</label>
              <input id="place-image" v-model="placeForm.imageUrl" class="input" placeholder="/images/places/angkor-wat.jpg" maxlength="1000" />
            </div>
          </div>

          <div class="mt-5 flex justify-end gap-3">
            <button type="button" class="btn-outline !py-2.5 text-xs" @click="cancelForm">Cancel</button>
            <button type="submit" class="btn-primary !py-2.5 text-xs" :disabled="saving">
              {{ saving ? 'Saving…' : editingId === null ? 'Create place' : 'Save changes' }}
            </button>
          </div>
        </form>

        <div v-if="placesPending" class="card mt-4 h-32 animate-pulse bg-forest-50/60" />
        <div v-else-if="placesError" class="card mt-4 px-5 py-8 text-center text-sm text-clay-700">
          {{ apiErrorMessage(placesError) }}
          <button type="button" class="ml-2 font-semibold underline" @click="refreshPlaces()">Retry</button>
        </div>
        <ul v-else class="card mt-4 divide-y divide-forest-700/10">
          <li v-if="filteredPlaces.length === 0" class="px-5 py-10 text-center text-sm text-forest-700/60">
            No places match your search.
            <button type="button" class="ml-1 font-semibold underline" @click="clearFilters">Clear search</button>
          </li>
          <li v-for="place in filteredPlaces" :key="place.id" class="flex flex-wrap items-center gap-3 px-5 py-4">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-semibold text-forest-800">{{ place.name }}</p>
                <span class="badge" :class="place.category === 'visit' ? 'bg-forest-100 text-forest-700' : 'bg-temple-100 text-temple-800'">
                  {{ place.category === 'visit' ? 'Visit' : 'Play' }}
                </span>
                <span class="badge" :class="tierBadgeClasses(place.budgetTier)">
                  {{ budgetTierLabel(place.budgetTier) }}
                </span>
              </div>
              <p class="mt-0.5 text-xs text-forest-700/50">
                {{ place.provinceName }} · {{ place.entryFeeUsd === 0 ? 'Free entry' : `${formatUsd(place.entryFeeUsd)} entry` }}
                · {{ place.latitude.toFixed(4) }}, {{ place.longitude.toFixed(4) }}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" class="btn-outline !px-3 !py-2 text-xs" @click="startEditPlace(place)">Edit</button>
              <button
                type="button"
                class="btn !px-3 !py-2 text-xs text-clay-700 hover:bg-clay-50"
                :disabled="deletingId === place.id"
                @click="removeEntity('place', place.id, place.name)"
              >
                Delete
              </button>
            </div>
          </li>
        </ul>
      </section>

      <!-- FOODS -->
      <section v-else>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-sans text-lg font-semibold text-forest-800">Local food</h2>
          <button type="button" class="btn-gold !py-2.5 text-xs" @click="startCreate('food')">
            + New dish
          </button>
        </div>

        <form
          v-if="formKind === 'food'"
          id="admin-form"
          class="card mt-4 border border-temple-200 p-5 sm:p-6"
          @submit.prevent="submitForm"
        >
          <div class="flex items-center justify-between">
            <h3 class="font-sans text-base font-semibold text-forest-800">
              {{ editingId === null ? 'Create dish' : 'Edit dish' }}
            </h3>
            <button type="button" class="text-xs font-medium text-forest-700/50 hover:text-forest-800" @click="cancelForm">
              Close
            </button>
          </div>

          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label for="food-province" class="label">Province</label>
              <select id="food-province" v-model.number="foodForm.provinceId" class="input" required>
                <option v-for="province in provinceList" :key="province.id" :value="province.id">
                  {{ province.name }}
                </option>
              </select>
            </div>
            <div>
              <label for="food-name" class="label">Name</label>
              <input id="food-name" v-model="foodForm.name" class="input" required minlength="2" maxlength="160" />
            </div>
            <div>
              <label for="food-khmer" class="label">Khmer name</label>
              <input id="food-khmer" v-model="foodForm.khmerName" class="input font-khmer text-lg" required maxlength="120" placeholder="អាម៉ុកត្រី" />
            </div>
            <div>
              <label for="food-pronunciation" class="label">Pronunciation</label>
              <input id="food-pronunciation" v-model="foodForm.pronunciation" class="input" required maxlength="160" placeholder="ah-mok trey" />
            </div>
            <div class="sm:col-span-2">
              <label for="food-description" class="label">Description</label>
              <textarea id="food-description" v-model="foodForm.description" class="input" rows="3" required minlength="10" />
            </div>
            <div class="sm:col-span-2">
              <label for="food-ingredients" class="label">Ingredients</label>
              <input id="food-ingredients" v-model="foodForm.ingredients" class="input" required minlength="3" maxlength="500" placeholder="Lemongrass, kaffir lime, coconut milk…" />
            </div>
            <div>
              <label for="food-spice" class="label">Spice level</label>
              <select id="food-spice" v-model="foodForm.spiceLevel" class="input">
                <option value="mild">Mild</option>
                <option value="medium">Medium</option>
                <option value="spicy">Spicy</option>
              </select>
            </div>
            <div>
              <label for="food-tier" class="label">Budget tier</label>
              <select id="food-tier" v-model="foodForm.budgetTier" class="input">
                <option value="budget">Budget</option>
                <option value="comfort">Comfort</option>
                <option value="premium">Premium</option>
              </select>
            </div>
            <div>
              <label for="food-price" class="label">Average price (USD)</label>
              <input id="food-price" v-model.number="foodForm.avgPriceUsd" class="input" type="number" step="0.5" min="0" required />
            </div>
            <div>
              <label for="food-image" class="label">Image URL</label>
              <input id="food-image" v-model="foodForm.imageUrl" class="input" placeholder="/images/foods/fish-amok.jpg" maxlength="1000" />
            </div>
          </div>

          <div class="mt-5 flex justify-end gap-3">
            <button type="button" class="btn-outline !py-2.5 text-xs" @click="cancelForm">Cancel</button>
            <button type="submit" class="btn-primary !py-2.5 text-xs" :disabled="saving">
              {{ saving ? 'Saving…' : editingId === null ? 'Create dish' : 'Save changes' }}
            </button>
          </div>
        </form>

        <div v-if="foodsPending" class="card mt-4 h-32 animate-pulse bg-forest-50/60" />
        <div v-else-if="foodsError" class="card mt-4 px-5 py-8 text-center text-sm text-clay-700">
          {{ apiErrorMessage(foodsError) }}
          <button type="button" class="ml-2 font-semibold underline" @click="refreshFoods()">Retry</button>
        </div>
        <ul v-else class="card mt-4 divide-y divide-forest-700/10">
          <li v-if="filteredFoods.length === 0" class="px-5 py-10 text-center text-sm text-forest-700/60">
            No dishes match your search.
            <button type="button" class="ml-1 font-semibold underline" @click="clearFilters">Clear search</button>
          </li>
          <li v-for="food in filteredFoods" :key="food.id" class="flex flex-wrap items-center gap-3 px-5 py-4">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-semibold text-forest-800">{{ food.name }}</p>
                <span class="font-khmer text-base text-clay-600">{{ food.khmerName }}</span>
                <span class="badge" :class="spiceBadgeClasses(food.spiceLevel)">{{ SPICE_LABELS[food.spiceLevel] }}</span>
                <span class="badge" :class="tierBadgeClasses(food.budgetTier)">{{ budgetTierLabel(food.budgetTier) }}</span>
              </div>
              <p class="mt-0.5 text-xs text-forest-700/50">
                {{ food.provinceName }} · {{ food.pronunciation }} · {{ formatUsd(food.avgPriceUsd) }}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" class="btn-outline !px-3 !py-2 text-xs" @click="startEditFood(food)">Edit</button>
              <button
                type="button"
                class="btn !px-3 !py-2 text-xs text-clay-700 hover:bg-clay-50"
                :disabled="deletingId === food.id"
                @click="removeEntity('food', food.id, food.name)"
              >
                Delete
              </button>
            </div>
          </li>
        </ul>
      </section>
    </div>
    <ReportedReviews />
  </div>
</template>