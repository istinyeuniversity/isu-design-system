import { createMultiSelect, ISUMultiSelect } from './MultiSelect.js';

export default {
  title: 'Components/Multi Select',
  tags: ['autodocs'],
};

const options = [
  { value: 'submitted', label: 'Başvuru Alındı' },
  { value: 'hr_review', label: 'İK Sonlandırma Aşamasında' },
  { value: 'approved', label: 'Onaylandı' },
  { value: 'closed', label: 'Kapandı' },
  { value: 'withdrawn', label: 'Aday Geri Çekti' },
];

function mount(config, theme) {
  const wrap = document.createElement('div');
  wrap.style.maxWidth = '24rem';
  wrap.style.padding = '1rem';
  if (theme) wrap.setAttribute('data-theme', theme);
  const host = document.createElement('div');
  wrap.appendChild(host);
  createMultiSelect(host, {
    options,
    placeholder: 'Tüm Durumlar',
    summaryLabel: (count) => `${count} durum seçili`,
    selectAllLabel: 'Tüm Durumlar',
    clearLabel: 'Temizle',
    ...config,
  });
  return wrap;
}

export const Filter = () => mount({ selectedValues: ['submitted', 'hr_review'] });

export const Empty = () => mount();

export const Disabled = () => mount({ disabled: true, selectedValues: ['submitted'] });

export const ErrorState = () => mount({ error: true });

export const WithBadges = () => mount({
  showBadges: true,
  selectedValues: ['submitted', 'hr_review'],
});

export const Searchable = () => mount({ searchable: true });

export const Dark = () => mount({ selectedValues: ['submitted'] }, 'dark');

export const NativeSelect = () => {
  const wrap = document.createElement('div');
  wrap.style.maxWidth = '24rem';
  wrap.style.padding = '1rem';
  const select = document.createElement('select');
  select.id = 'status-filter';
  select.multiple = true;
  options.forEach((option) => {
    const el = document.createElement('option');
    el.value = option.value;
    el.textContent = option.label;
    select.appendChild(el);
  });
  wrap.appendChild(select);
  requestAnimationFrame(() => {
    new ISUMultiSelect('#status-filter', {
      placeholder: 'Tüm Durumlar',
      summaryLabel: (count) => `${count} durum seçili`,
      selectAllLabel: 'Tüm Durumlar',
      clearLabel: 'Temizle',
    });
  });
  return wrap;
};
