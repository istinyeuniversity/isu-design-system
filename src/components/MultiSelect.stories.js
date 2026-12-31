import { controlSizes } from '../js/control-size.js';
import { createMultiSelect, ISUMultiSelect } from './MultiSelect.js';

export default {
  title: 'Forms/Selection/Multi Select',
  id: 'components-multi-select',
  parameters: { previewWidth: 'field' },
  tags: ['autodocs'],
};

const options = [
  { value: 'a', label: 'Seçenek A' },
  { value: 'b', label: 'Seçenek B' },
  { value: 'c', label: 'Seçenek C' },
  { value: 'd', label: 'Seçenek D' },
  { value: 'e', label: 'Seçenek E' },
];

function mount(config, theme) {
  const wrap = document.createElement('div');
  if (theme) wrap.setAttribute('data-theme', theme);
  const host = document.createElement('div');
  wrap.appendChild(host);
  createMultiSelect(host, { options, ...config });
  return wrap;
}

export const Filter = ({ size }) => mount({ selectedValues: ['a', 'b'], size });
Filter.argTypes = { size: { control: 'select', options: controlSizes } };

export const Empty = () => mount();

export const Disabled = () => mount({ disabled: true, selectedValues: ['a'] });

export const ErrorState = () => mount({ error: true });

export const WithBadges = () => mount({
  showBadges: true,
  selectedValues: ['a', 'b'],
});

export const Searchable = () => mount({ searchable: true });

export const Dark = () => mount({ selectedValues: ['a'] }, 'dark');

export const ConsumerCopy = () => mount({
  selectedValues: ['a', 'b'],
  placeholder: 'Tüm kayıtlar',
  summaryLabel: (count) => `${count} kayıt seçili`,
  selectAllLabel: 'Tümünü seç',
  clearLabel: 'Temizle',
});

ConsumerCopy.storyName = 'Consumer labels (example)';
ConsumerCopy.parameters = {
  docs: {
    description: {
      story: 'Placeholder, summary, and action labels are application copy. The design system only supplies generic defaults (Seçiniz, N seçenek seçili, Tümünü seç, Temizle).',
    },
  },
};

export const NativeSelect = () => {
  const wrap = document.createElement('div');
  const select = document.createElement('select');
  select.id = 'multi-select-demo';
  select.multiple = true;
  options.forEach((option) => {
    const el = document.createElement('option');
    el.value = option.value;
    el.textContent = option.label;
    select.appendChild(el);
  });
  wrap.appendChild(select);
  requestAnimationFrame(() => {
    new ISUMultiSelect('#multi-select-demo');
  });
  return wrap;
};
