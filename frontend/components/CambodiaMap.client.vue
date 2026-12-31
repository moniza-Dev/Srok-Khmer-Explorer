<script setup lang="ts">
import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import type { MapMarker } from '~/types';

const emit = defineEmits<{ (e: 'select', id: number): void }>();
const props = withDefaults(
  defineProps<{
    noPopup?: boolean;
    googleMaps?: boolean;
    markers: MapMarker[];
    center?: [number, number];
    zoom?: number;
    heightClass?: string;
  }>(),
  {
    center: () => [12.5657, 104.991] as [number, number],
    zoom: 7,
    heightClass: 'h-[460px]',
  },
);

const mapEl = ref<HTMLDivElement | null>(null);
let leaflet: typeof import('leaflet') | null = null;
let map: LeafletMap | null = null;
let markersLayer: LayerGroup | null = null;
const { t } = useLocale();

// Asks first, then opens the point in Google Maps in a new tab.
function askGoogleMaps(lat: number, lng: number, name?: string) {
  const question = t('Open this location in Google Maps?');
  if (!window.confirm(name ? `${question}\n${name}` : question)) return;
  window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank', 'noopener');
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

function colorFor(kind: MapMarker['kind']): string {
  if (kind === 'food') return '#C85A32';
  if (kind === 'place') return '#2D6A4F';
  return '#D4AF37';
}

function renderMarkers() {
  if (!map || !leaflet) return;

  if (markersLayer) {
    markersLayer.remove();
    markersLayer = null;
  }
  markersLayer = leaflet.layerGroup().addTo(map);

  for (const marker of props.markers) {
    const color = colorFor(marker.kind);
    const icon = leaflet.divIcon({
      className: 'ske-map-pin',
      html: `<svg width="30" height="38" viewBox="0 0 30 38" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 0C6.7 0 0 6.6 0 14.8 0 25.9 15 38 15 38s15-12.1 15-23.2C30 6.6 23.3 0 15 0z" fill="${color}" stroke="#FAF8F5" stroke-width="1.5"/>
        <circle cx="15" cy="15" r="5.5" fill="#FAF8F5"/>
      </svg>`,
      iconSize: [30, 38],
      iconAnchor: [15, 37],
      popupAnchor: [0, -32],
    });

    const sublabel = marker.sublabel
      ? `<div style="font-size:11px;color:#6B7A72;margin-top:2px">${escapeHtml(marker.sublabel)}</div>`
      : '';
    const link = marker.href
      ? `<a href="${escapeHtml(marker.href)}" style="display:inline-block;margin-top:6px;font-size:11px;font-weight:600;color:#C85A32;text-decoration:none">View details</a>`
      : '';

    leaflet
      .marker([marker.lat, marker.lng], { icon })
      .addTo(markersLayer)
      .bindPopup(
        `<div style="font-family:Inter,system-ui,sans-serif;min-width:150px">
          <strong style="color:#1B4332;font-size:13px">${escapeHtml(marker.name)}</strong>
          ${sublabel}
          ${link}
        </div>`,
      )
      .on('click', (event) => {
        emit('select', Number(marker.id));
        if (props.noPopup || props.googleMaps) event.target.closePopup();
        if (props.googleMaps) askGoogleMaps(marker.lat, marker.lng, marker.name);
      });
  }

  if (props.markers.length > 1) {
    const bounds = leaflet.latLngBounds(
      props.markers.map((marker) => [marker.lat, marker.lng] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: props.zoom + 2 });
  }
}

onMounted(async () => {
  const mod = await import('leaflet');
  leaflet = mod.default;
  if (!mapEl.value) return;

  map = leaflet.map(mapEl.value, { scrollWheelZoom: false }).setView(props.center, props.zoom);
  leaflet
    .tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    })
    .addTo(map);

  if (props.googleMaps) {
    map.on('click', (event) => askGoogleMaps(event.latlng.lat, event.latlng.lng));
  }

  renderMarkers();
});

watch(
  () => props.markers,
  () => renderMarkers(),
  { deep: true },
);

onBeforeUnmount(() => {
  map?.remove();
  map = null;
  markersLayer = null;
});
</script>

<template>
  <div
    ref="mapEl"
    :class="heightClass"
    class="z-0 w-full overflow-hidden rounded-2xl bg-forest-50"
    role="region"
    aria-label="Interactive Cambodia map"
  />
</template>

<style scoped>
:deep(.leaflet-popup-content-wrapper) {
  border-radius: 12px;
}

:deep(.ske-map-pin) {
  background: transparent;
  border: none;
}
</style>
