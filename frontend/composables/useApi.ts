export function useApi() {
  const config = useRuntimeConfig();
  const auth = useAuthStore();

  return $fetch.create({
    baseURL: config.public.apiBase,
    onRequest({ options }) {
      if (!auth.token) return;
      const headers = new Headers(options.headers as HeadersInit | undefined);
      headers.set('Authorization', `Bearer ${auth.token}`);
      options.headers = headers;
    },
  });
}
