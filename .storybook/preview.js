import '../dist/isu.css';
import { configure } from '../src/js/config.js';

// Storybook serves the logos from `/logos` (see staticDirs in main.js).
configure({ assetsPath: '/logos' });

// Language of the built-in texts, chosen in the toolbar. "default" shows what
// an app gets without calling configure() (the historical mixed defaults).
const withLocale = (storyFn, context) => {
  const { locale } = context.globals;
  configure({ locale: locale === 'default' ? null : locale });
  return storyFn();
};

// Light / dark for every story, chosen in the toolbar (CLAUDE.md rule 12).
// Sets the attribute directly so the choice does not leak into localStorage.
const withTheme = (storyFn, context) => {
  document.documentElement.setAttribute('data-theme', context.globals.theme || 'light');
  return storyFn();
};

/** @type { import('@storybook/html-vite').Preview } */
const preview = {
  globalTypes: {
    locale: {
      description: 'Language of built-in texts (configure({ locale }))',
      toolbar: {
        title: 'Dil',
        icon: 'globe',
        items: [
          { value: 'tr', title: 'Türkçe' },
          { value: 'en', title: 'English' },
          { value: 'default', title: 'configure() yok' },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: 'Light / dark theme (data-theme on <html>)',
      toolbar: {
        title: 'Tema',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Açık', icon: 'sun' },
          { value: 'dark', title: 'Koyu', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: 'tr', theme: 'light' },
  decorators: [withLocale, withTheme],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
