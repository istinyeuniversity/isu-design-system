import { createFilterToolbar } from './FilterToolbar.js';

export default {
  title: 'Forms/FilterToolbar',
  id: 'components-filtertoolbar',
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
export const CustomControls = {
  render() {
    const control = document.createElement('input');
    control.type = 'checkbox';
    control.className = 'isu-checkbox';
    const link = document.createElement('a');
    link.className = 'isu-button isu-button-outline';
    link.href = '#reports';
    link.textContent = 'Raporlar';
    return createFilterToolbar({ filters: [{ key: 'mine', label: 'Sadece benim', control }], actions: [link] });
  },
};
