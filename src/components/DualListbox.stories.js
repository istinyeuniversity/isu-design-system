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
