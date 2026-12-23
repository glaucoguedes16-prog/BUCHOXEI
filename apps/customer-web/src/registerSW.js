export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .catch((err) => {
        if (import.meta.env.DEV) {
          console.warn('Falha ao registrar Service Worker:', err);
        }
      });
  });
}
