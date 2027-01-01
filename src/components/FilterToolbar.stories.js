import { createButton } from './Button.js';
import { currentLocale } from '../js/config.js';
import { createFilterToolbar } from './FilterToolbar.js';

export default {
  title: 'Forms/Search & Filters/Filter Toolbar',
  id: 'components-filtertoolbar',
  argTypes: {
    onChange: { action: 'change' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Application-configured search, quick filters, collapsible advanced criteria, removable filter chips and custom action slots. Applications own queries and persistence.',
      },
    },
  },
  render: args => createFilterToolbar(args),
};

const filters = [
  { key: 'state', label: 'Durum', type: 'select', placeholder: 'Tümü', options: [
    { value: 'open', label: 'Açık' }, { value: 'closed', label: 'Kapalı' },
  ] },
  { key: 'unit', label: 'Birim', advanced: true },
  { key: 'from', type: 'date', label: 'Başlangıç', advanced: true },
  { key: 'to', type: 'date', label: 'Bitiş', advanced: true },
];

export const Default = { args: { filters, search: { placeholder: 'Talep ara' }, values: { state: 'open' } } };
export const ActiveCriteria = {
  args: {
    filters,
    search: { placeholder: 'Belge veya talep ara' },
    values: {
      query: 'BAP_2026_Laboratuvar_Malzemeleri_Teslim_Tutanagi',
      state: 'open',
      unit: 'Mühendislik ve Doğa Bilimleri Fakültesi',
      from: '2026-09-01',
    },
  },
};
export const CustomControls = {
  render() {
    const control = document.createElement('input');
    control.type = 'checkbox';
    control.className = 'isu-checkbox';
    const link = document.createElement('a');
    link.className = 'isu-button isu-button-outline isu-button-md';
    link.href = '#reports';
    link.textContent = 'Raporlar';
    return createFilterToolbar({ filters: [{ key: 'mine', label: 'Sadece benim', control }], actions: [link] });
  },
};

export const DateRange = () => {
  const en = currentLocale('tr') === 'en';
  const end = document.createElement('input');
  end.type = 'date';
  end.className = 'isu-input';
  const formatter = new Intl.DateTimeFormat(en ? 'en-GB' : 'tr-TR', { dateStyle: 'medium', timeZone: 'UTC' });
  const formatValue = value => formatter.format(new Date(value));
  return createFilterToolbar({
    filters: [
      { key: 'from', type: 'date', label: en ? 'Start' : 'Başlangıç', advanced: true, formatValue },
      { key: 'to', control: end, label: en ? 'End' : 'Bitiş', advanced: true, formatValue },
    ],
    values: { from: '2027-01-01', to: '2027-01-31' },
    onChange({ from, to }) {
      const message = en ? 'End must not precede start.' : 'Bitiş başlangıçtan önce olamaz.';
      end.setCustomValidity(to && to < from ? message : '');
    },
    beforeClose: () => end.reportValidity(),
  });
};

export const SilentUpdates = () => {
  const en = currentLocale('tr') === 'en';
  const host = document.createElement('div');
  const count = document.createElement('output');
  let changes = 0;
  const report = () => { count.textContent = (en ? 'Queries sent: ' : 'Gönderilen sorgu: ') + changes; };
  const toolbar = createFilterToolbar({
    onChange() {
      changes++;
      report();
    },
    actions: [
      createButton({
        label: en ? 'Restore without querying' : 'Sorgulamadan geri yükle',
        onClick: () => toolbar.setValues({ query: en ? 'Library' : 'Kütüphane' }, { notify: false }),
      }),
      createButton({
        variant: 'outline', label: en ? 'Clear without querying' : 'Sorgulamadan temizle',
        onClick: () => toolbar.clear({ notify: false }),
      }),
    ],
  });
  report();
  host.append(toolbar, count);
  return host;
};
