<script setup lang="ts">
import type { Place } from '~/types';
import { getPlaceGuide } from '~/utils/placeGuides';

const props = withDefaults(defineProps<{ place: Place; showProvince?: boolean; horizontal?: boolean }>(), {
  showProvince: false,
  horizontal: false,
});

const guide = computed(() => (props.horizontal ? getPlaceGuide(props.place) : undefined));
const { t } = useLocale();
</script>

<template>
  <article class="card flex flex-col overflow-hidden" :class="horizontal && 'border-0'">
    <div class="relative overflow-hidden" :class="!horizontal ? 'h-36 bg-forest-700' : 'min-h-40 w-full shrink-0'">
      <SafeImage
        :src="place.imageUrl"
        :alt="`${place.name} in Cambodia`"
        :img-class="horizontal ? 'block h-auto w-full' : 'h-full w-full object-cover'"
      />
      <FavoriteButton :place-id="place.id" class="absolute bottom-3 right-3" />
      <span class="badge absolute left-3 top-3 bg-forest-900/80 text-cream">
        {{ place.category === 'visit' ? t('Place to visit') : t('Fun activity') }}
      </span>
      <span
        class="badge absolute right-3 top-3"
        :class="place.popularity === 'famous' ? 'bg-amber-300 text-forest-900' : 'bg-cream text-forest-800'"
      >
        {{ place.popularity === 'famous' ? t('★ Famous') : t('Hidden gem') }}
      </span>
    </div>

    <div class="flex flex-1 flex-col p-5" :class="horizontal && 'md:p-8'">
      <div class="flex items-start justify-between gap-3">
        <h3 class="font-sans text-lg font-semibold leading-snug text-forest-800">{{ place.name }}</h3>
        <span class="badge shrink-0" :class="tierBadgeClasses(place.budgetTier)">
          {{ t(budgetTierLabel(place.budgetTier)) }}
        </span>
      </div>

      <p v-if="showProvince && place.provinceName" class="mt-1 text-xs font-semibold text-clay-500">
        {{ place.provinceName }}
      </p>

      <h4 v-if="horizontal" class="mt-4 text-sm font-semibold text-forest-800">{{ t('About this place') }}</h4>
      <p class="mt-2 text-sm leading-6 text-forest-800/70" :class="!horizontal && 'line-clamp-3'">{{ t(place.description) }}</p>

      <template v-if="guide">
        <h4 class="mt-5 text-sm font-semibold text-forest-800">{{ t('Why go') }}</h4>
        <p class="mt-1 text-sm leading-6 text-forest-800/70">{{ t(guide.why) }}</p>
        <h4 class="mt-4 text-sm font-semibold text-forest-800">{{ t('Things to do') }}</h4>
        <ul class="mt-1 list-disc space-y-1 pl-5 text-sm leading-6 text-forest-800/70">
          <li v-for="item in guide.todo" :key="item">{{ t(item) }}</li>
        </ul>
      </template>

      <StarRating :place-id="place.id" />

      <div class="mt-auto flex items-center justify-between gap-3 pt-4 text-sm">
        <span class="font-semibold text-forest-700">
          {{ place.entryFeeUsd === 0 ? t('Free entry') : `${formatUsd(place.entryFeeUsd)} ${t('entry')}` }}
        </span>
        <NuxtLink
          v-if="showProvince && place.provinceSlug"
          :to="`/provinces/${place.provinceSlug}`"
          class="text-xs font-semibold text-clay-500 hover:text-clay-600"
        >
          {{ t('View province') }}
        </NuxtLink>
      </div>
    </div>
  </article>
</template>