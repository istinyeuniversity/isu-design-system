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
  },
  initialGlobals: { locale: 'tr' },
  decorators: [withLocale],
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
