import { afterEach, describe, expect, it } from 'vitest';
import { configure, getConfig, getMessages, resetConfig, t } from './config.js';
import ISU from './index.js';

afterEach(() => {
  resetConfig();
  document.body.replaceChildren();
});

const sources = import.meta.glob(['../components/*.js', '!../components/*.stories.js', '!../components/*.test.js'], {
  eager: true,
  query: '?raw',
  import: 'default',
});

describe('message catalog', () => {
  it('has the same keys in every locale', () => {
    expect(Object.keys(getMessages('en')).sort()).toEqual(Object.keys(getMessages('tr')).sort());
  });

  it('defines every key the components use', () => {
    const known = new Set(Object.keys(getMessages('tr')));
    const used = new Set();
    for (const source of Object.values(sources)) {
      for (const match of source.matchAll(/\b(?:t|message)\('([\w.]+)'/g)) used.add(match[1]);
    }
    expect(used.size).toBeGreaterThan(40);
    expect([...used].filter((key) => !known.has(key))).toEqual([]);
  });
});

describe('configure', () => {
  it('keeps the historical default texts when no locale is set', () => {
    expect(ISU.createSearchbar().querySelector('input').placeholder).toBe('Search…');
    expect(ISU.createPinInput().getAttribute('aria-label')).toBe('Doğrulama kodu');
    expect(ISU.createFileUpload().querySelector('[role="button"]').getAttribute('aria-label')).toBe('Dosya yükleme alanı');
  });

  it('makes every default text follow the chosen locale', () => {
    configure({ locale: 'en' });
    expect(ISU.createPinInput().getAttribute('aria-label')).toBe('Verification code');
    expect(ISU.createFileUpload().querySelector('[role="button"]').getAttribute('aria-label')).toBe('File upload area');

    configure({ locale: 'tr' });
    expect(ISU.createSearchbar().querySelector('input').placeholder).toBe('Ara…');
    expect(ISU.createTabs({ tabs: [{ label: 'A', content: 'a' }] }).querySelector('[role="tablist"]').getAttribute('aria-label')).toBe('Sekmeler');
  });

  it('lets single labels be overridden and factory options still win', () => {
    configure({ locale: 'tr', labels: { 'searchbar.placeholder': 'Öğrenci ara…' } });
    expect(ISU.createSearchbar().querySelector('input').placeholder).toBe('Öğrenci ara…');
    expect(ISU.createSearchbar({ placeholder: 'Ders ara…' }).querySelector('input').placeholder).toBe('Ders ara…');
  });

  it('localizes DataTable and MultiSelect texts', () => {
    configure({ locale: 'en' });
    const table = ISU.createDataTable({ columns: [{ key: 'a', label: 'A' }], rows: [] });
    expect(table.textContent).toContain('No data');

    const host = document.createElement('div');
    document.body.appendChild(host);
    const select = ISU.createMultiSelect(host, { options: [{ value: '1', label: 'One' }] });
    expect(host.textContent).toContain('Select');
    select.destroy();
  });

  it('defaults DatePicker to the configured locale', () => {
    configure({ locale: 'en' });
    const picker = ISU.createDatePicker();
    expect(picker.querySelector('input').placeholder).toBe('DD/MM/YYYY');
    picker.destroy();
  });

  it('rejects unknown locales and resets with null', () => {
    expect(() => configure({ locale: 'de' })).toThrow(TypeError);
    configure({ locale: 'en' });
    configure({ locale: null });
    expect(getConfig().locale).toBeNull();
    expect(t('searchbar.placeholder', 'fallback')).toBe('fallback');
  });

  it('normalizes the assets path', () => {
    configure({ assetsPath: '/static/logos///' });
    expect(getConfig().assetsPath).toBe('/static/logos');
    configure({ assetsPath: '' });
    expect(getConfig().assetsPath).toBe('/assets/logos');
  });
});
