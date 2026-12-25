import type { Place } from '~/types';

interface Stat { placeId: number; average: number; count: number }
interface Mine { favorites: Place[]; ratings: { placeId: number; stars: number }[] }

export function useEngagement() {
  const api = useApi();
  const auth = useAuthStore();
  const stats = useState<Record<number, Stat>>('place-stats', () => ({}));
  const mine = useState<Mine>('place-mine', () => ({ favorites: [], ratings: [] }));
  const loadedFor = useState<string | null>('place-loaded', () => null);

  async function loadStats() {
    const rows = await api<Stat[]>('/engagement/ratings');
    stats.value = Object.fromEntries(rows.map((row) => [row.placeId, row]));
  }

  async function loadMine() {
    mine.value = auth.token ? await api<Mine>('/engagement/mine') : { favorites: [], ratings: [] };
  }

  // Loads once per visitor, and again after logging in or out.
  async function load() {
    const key = auth.token ?? 'guest';
    if (loadedFor.value === key) return;
    loadedFor.value = key;
    try {
      await Promise.all([loadStats(), loadMine()]);
    } catch {
      loadedFor.value = null;
    }
  }

  const isFavorite = (id: number) => mine.value.favorites.some((place) => place.id === id);
  const myStars = (id: number) => mine.value.ratings.find((r) => r.placeId === id)?.stars ?? 0;

  async function toggleFavorite(id: number) {
    if (!auth.isLoggedIn) return navigateTo('/login');
    await api(`/engagement/favorites/${id}`, { method: isFavorite(id) ? 'DELETE' : 'PUT' });
    await loadMine();
  }

  async function rate(id: number, stars: number) {
    if (!auth.isLoggedIn) return navigateTo('/login');
    await api(`/engagement/ratings/${id}`, { method: 'PUT', body: { stars } });
    await Promise.all([loadStats(), loadMine()]);
  }

  return { stats, mine, load, isFavorite, myStars, toggleFavorite, rate };
}
