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

// Opt in with parameters.previewWidth on a component or an individual story.
// Unset stories (pages, layouts, etc.) keep their normal layout.
const previewWidths = {
  date: 'isu-width-sm',
  dateRange: 'isu-width-lg',
  field: 'isu-width-md',
  search: 'isu-width-lg',
  textarea: 'isu-width-xl',
  table: 'isu-width-full',
};

const withPreviewWidth = (storyFn, { parameters }) => {
  const story = storyFn();
  const widthClass = previewWidths[parameters.previewWidth];
  if (!widthClass) return story;

  const frame = document.createElement('div');
  frame.className = widthClass;
  if (parameters.previewWidth === 'table') frame.style.overflowX = 'auto';
  frame.append(story);
  return frame;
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
  decorators: [withLocale, withTheme, withPreviewWidth],
  parameters: {
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Foundations', ['Logo', 'Typography', ['Headings', 'Body & Links', 'Quotes & Captions', 'Examples'], 'Chart Colors', 'Keyboard Shortcuts'],
          'Layout', ['Structure', ['Container', 'Grid', 'Flex', 'Splitter'], 'Forms', 'Hero'],
          'Forms', [
            'Control Sizes', 'Form Group', 'Inputs', ['Text', 'Textarea', 'Number', 'PIN', 'Inline Edit'],
            'Selection', ['Overview', 'Select', 'Combobox', 'Multi Select', 'Dual Listbox', 'Checkbox', 'Radio', 'Switch'],
            'Date', ['Single Date', 'Date Range'], 'Search & Filters', ['Search Bar', 'Filter Toolbar'],
            'File Upload', 'Rating', 'Slider',
          ],
          'Actions', ['Button', ['Basic', 'Icon', 'Floating', 'Toggle Group'], 'Chip', 'Copy Link'],
          'Navigation', ['Site', ['Navbar', 'Breadcrumb', 'Footer'], 'Sidebar', 'Menu', 'Tabs', 'Pagination', 'Step Indicator'],
          'Data Display', [
            'Table', ['Overview', 'Basic', 'Data Table', 'Editable', 'Hierarchical'],
            'Tree', 'Stat', ['Basic', 'Cards', 'Score'], '*',
          ],
          'Feedback', ['Messages', 'Loading', 'Empty State', 'Requirement Check'],
          'Overlays', ['Dialogs', ['Modal', 'Drawer'], 'Contextual'],
          'Pages',
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
