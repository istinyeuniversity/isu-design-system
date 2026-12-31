import maintenanceHtml from '../../dist/503.html?raw';
import notFoundHtml from '../../dist/404.html?raw';
import forbiddenHtml from '../../dist/403.html?raw';
import serverErrorHtml from '../../dist/500.html?raw';

export default {
  title: 'Pages/Status Pages',
  id: 'pages',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Self-contained pages in `isu-design-system/dist/`: `503.html` (maintenance: shown while an app is down or deploying; reloads itself every 30 seconds), `404.html`, `403.html` and `500.html`. See docs/agents/pages.md for serving them.',
      },
    },
  },
};

/** Applies the toolbar language and theme to a built page. */
function preparePage(html, { lang, theme }) {
  let out = html;
  if (theme === 'light' || theme === 'dark') {
    out = out.replace(/<script data-page-theme>[^]*?<\/script>/, '')
      .replace('data-theme="system"', `data-theme="${theme}"`);
  }
  if (lang === 'tr' || lang === 'en') {
    out = out.replace(/var preferred = [^;]+;/, `var preferred = ${JSON.stringify(lang)};`);
  }
  return out;
}

const pageStory = (html, title) => {
  const story = (_, { globals }) => {
    const iframe = document.createElement('iframe');
    iframe.title = title;
    iframe.style.cssText = 'display:block;width:100%;height:100vh;border:0;';
    iframe.srcdoc = preparePage(html, { lang: globals.locale, theme: globals.theme });
    return iframe;
  };
  return story;
};

export const Maintenance = pageStory(maintenanceHtml, 'Maintenance page');
Maintenance.storyName = '503 · Maintenance';

export const NotFound = pageStory(notFoundHtml, 'Not found page');
NotFound.storyName = '404 · Not Found';

export const Forbidden = pageStory(forbiddenHtml, 'Forbidden page');
Forbidden.storyName = '403 · Forbidden';

export const ServerError = pageStory(serverErrorHtml, 'Server error page');
ServerError.storyName = '500 · Server Error';
