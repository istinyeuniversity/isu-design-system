import { createMultiSelect } from './MultiSelect.js';

export default {
  title: 'Components/Multi Select',
  tags: ['autodocs'],
};

const options = [
  { value: 'submitted', label: 'Başvuru Alındı' },
  { value: 'hr_review', label: 'İK Sonlandırma Aşamasında' },
  { value: 'approved', label: 'Onaylandı' },
  { value: 'rejected', label: 'Reddedildi' },
];

export const Filter = () => {
  const host = document.createElement('div');
  host.style.maxWidth = '24rem';
  const filter = createMultiSelect(host, {
    options,
    selectedValues: ['submitted', 'hr_review'],
    placeholder: 'Tüm Durumlar',
    summaryLabel: (count) => `${count} durum seçili`,
  });
  host.addEventListener('change', (event) => console.log(event.detail.values));
  return host;
};

export const Searchable = () => {
  const host = document.createElement('div');
  host.style.maxWidth = '24rem';
  createMultiSelect(host, { options, searchable: true });
  return host;
};
