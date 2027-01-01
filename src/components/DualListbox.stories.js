import { createButton } from './Button.js';
import { currentLocale } from '../js/config.js';
import { createDualListbox } from './DualListbox.js';

export default {
  title: 'Forms/Selection/Dual Listbox',
  id: 'components-duallistbox',
  argTypes: {
    sourceLabel: { control: 'text' },
    targetLabel: { control: 'text' },
    searchable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    name: { control: 'text' },
    onChange: { action: 'change' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Two-column transfer control with independent search inputs, live item counts, single/bulk moves (scoped to active search results) and form submission support.',
      },
    },
  },
  render: args => createDualListbox(args),
};

const items = [
  { id: 1, label: 'Ayşe Yılmaz', description: 'Bilgi İşlem' },
  { id: 2, label: 'Deniz Örnek', description: 'Mali İşler' },
  { id: 3, label: 'Ece Demir', description: 'Satın Alma' },
  { id: 4, label: 'Cem Şahin', description: 'Proje koordinatörü', disabled: true },
];

export const Default = {
  args: { items, value: [2, 4], name: 'team', sourceLabel: 'Personel', targetLabel: 'Proje ekibi', searchable: true, disabled: false },
};
export const LongContent = {
  args: {
    sourceLabel: 'Akademik personel havuzu',
    targetLabel: 'Komisyon üyeleri',
    value: [102],
    items: [
      { id: 101, label: 'Prof. Dr. Ahmet Yılmaz', description: 'Mühendislik ve Doğa Bilimleri Fakültesi · Bilgisayar Mühendisliği Bölümü' },
      { id: 102, label: 'Doç. Dr. Zeynep Kaya', description: 'Tıp Fakültesi · Temel Tıp Bilimleri Bölümü (BAP_2026_Komisyon_Uyesi)' },
      { id: 103, label: 'Dr. Öğr. Üyesi Mehmet Demir', description: 'İktisadi, İdari ve Sosyal Bilimler Fakültesi · Yönetim Bilişim Sistemleri' },
    ],
  },
};
export const Empty = { args: { items: [] } };
export const Disabled = { args: { ...Default.args, disabled: true } };

export const TeamAssignment = () => {
  const en = currentLocale('tr') === 'en';
  const host = document.createElement('div');
  const unit = document.createElement('select');
  unit.className = 'isu-select';
  unit.setAttribute('aria-label', en ? 'Department' : 'Birim');
  const units = en ? ['All departments', 'Library', 'IT'] : ['Tüm birimler', 'Kütüphane', 'Bilgi İşlem'];
  units.forEach(label => unit.add(new Option(label)));
  let count = 1;
  const picker = createDualListbox({
    items: ['Ada', 'Deniz', 'Can', 'Ece'].map((label, id) => ({ id, label, description: units[1 + id % 2] })),
    value: [1],
    onChange(ids) {
      const removed = ids.length < count;
      count = ids.length;
      picker.clearSearch(removed ? 'source' : 'target');
      if (removed && unit.selectedIndex) {
        unit.selectedIndex = 0;
        picker.setSourceFilter(null);
        picker.focusSearch('target');
      }
    },
  });
  unit.onchange = () => picker.setSourceFilter(unit.selectedIndex ? item => item.description === unit.value : null);
  host.append(unit, picker);
  return host;
};

export const StateManagement = () => {
  const en = currentLocale('tr') === 'en';
  const host = document.createElement('div');
  const candidates = [{ id: 1, label: 'Ada' }, { id: 2, label: 'Deniz' }];
  const picker = createDualListbox({
    items: [...candidates, { id: 3, label: 'Ece' }],
    value: [3],
  });
  const refresh = createButton({
    label: en ? 'Add Can to candidates' : 'Can’ı adaylara ekle',
    onClick() {
      picker.setSourceItems([...candidates, { id: 4, label: 'Can' }]);
      refresh.disabled = true;
    },
  });
  const search = createButton({
    variant: 'outline', label: en ? 'Swap searches' : 'Aramaları değiştir',
    onClick() {
      const left = picker.getSearch('source');
      picker.setSearch('source', picker.getSearch('target'));
      picker.setSearch('target', left);
    },
  });
  host.append(picker, refresh, search);
  return host;
};
