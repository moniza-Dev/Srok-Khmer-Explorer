<script setup lang="ts">
defineProps<{ name: string }>();

// 24x24 line icons, drawn with the current text color.
const PATHS: Record<string, string> = {
  shield: 'M12 3 4 6v5c0 5 3.5 8 8 10 4.500-2 8-5 8-10V6l-8-3Zm-3 9 2 2 4-4',
  police: 'M12 3l7 3v5c0 4.500-3 7.500-7 10-4-2.500-7-5.500-7-10V6l7-3Zm0 5 1 2.500h2.500l-2 1.700.8 2.600-2.300-1.500-2.300 1.500.8-2.600-2-1.700H11L12 8Z',
  fire: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-9Z',
  ambulance: 'M2 16V7h12v9M14 10h4l4 4v2h-2M2 16h2M9 16h6M8 9v5M5.500 11.500h5M6.500 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  luggage: 'M6 8h12v11H6zM9 8V4h6v4M10 11v5M14 11v5M8 19v2M16 19v2',
  phone: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.5.5.8 1 .8 2h5.400c0-1 .3-1.500.8-2A6 6 0 0 0 12 3Z',
  hotel: 'M4 21V4h16v17M2 21h20M8 8h2M14 8h2M8 12h2M14 12h2M10 21v-4h4v4',
  beach: 'M3 20h18M12 9v11M4 11a8 8 0 0 1 16-3L4 11Z',
  pin: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12Zm0-9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  car: 'M4 16v-5l2-5h12l2 5v5H4Zm0-5h16M7 16v3M17 16v3',
  cash: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 9v.01M18 15v.01',
  temple: 'M3 21h18M5 21v-6h14v6M7 15v-4h10v4M9 11V8h6v3M12 8V3',
  mobile: 'M7 3h10v18H7zM11 18h2',
  calendar: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6',
  calculator: 'M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
  bed: 'M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6M7 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  bowl: 'M3 11h18a9 9 0 0 1-18 0ZM8 21h8M9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4',
  backpack: 'M6 21V10a6 6 0 0 1 12 0v11H6ZM9 4.500V3h6v1.500M9 13h6v4H9z',
  diamond: 'M7 4h10l4 6-9 11L3 10l4-6ZM3 10h18M9 10l3 11 3-11',
  chart: 'M12 3a9 9 0 1 0 9 9h-9V3ZM16 3.500V8h4.500A9 9 0 0 0 16 3.500Z',
  wallet: 'M4 7h15v13H4zM4 7l12-4v4M15 13h4',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15M15 6v15',
  sparkle: 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7Z',
  boat: 'M3 15h18l-3 5H6l-3-5ZM12 15V3l6 9h-6',
};
</script>

<template>
  <svg viewBox="0 0 24 24" class="inline-block h-[1em] w-[1em] shrink-0 align-[-0.125em]" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="PATHS[name]" />
  </svg>
</template>