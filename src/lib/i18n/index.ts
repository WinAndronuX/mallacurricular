import { register, init, getLocaleFromNavigator } from 'svelte-i18n';

register('en', () => import('./locales/en.json'));
register('es', () => import('./locales/es.json'));

const SUPPORTED_LOCALES = ['en', 'es'];

function detectInitialLocale(): string {
  const browserLocale = getLocaleFromNavigator() ?? 'en';
  const shortLocale = browserLocale.split('-')[0];
  return SUPPORTED_LOCALES.includes(shortLocale) ? shortLocale : 'en';
}

init({
  fallbackLocale: 'en',
  initialLocale: detectInitialLocale(),
});
