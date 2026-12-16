import type { AuthResponse, AuthUser } from '~/types';

export const useAuthStore = defineStore('auth', () => {
  const config = useRuntimeConfig();

  const token = useCookie<string | null>('ske_token', {
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
  });

  const user = useCookie<AuthUser | null>('ske_user', {
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
  });

  const isLoggedIn = computed(() => Boolean(token.value));
  const isAdmin = computed(() => user.value?.role === 'admin');

  async function login(email: string, password: string): Promise<void> {
    const res = await $fetch<AuthResponse>(`${config.public.apiBase}/auth/login`, {
      method: 'POST',
      body: { email, password },
    });
    token.value = res.token;
    user.value = res.user;
  }

  async function register(name: string, email: string, password: string): Promise<void> {
    const res = await $fetch<AuthResponse>(`${config.public.apiBase}/auth/register`, {
      method: 'POST',
      body: { name, email, password },
    });
    token.value = res.token;
    user.value = res.user;
  }

  function logout(): void {
    token.value = null;
    user.value = null;
  }

  return { token, user, isLoggedIn, isAdmin, login, register, logout };
});
