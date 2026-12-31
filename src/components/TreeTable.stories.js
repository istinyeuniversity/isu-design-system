import { createTreeTable } from './TreeTable.js';

export default {
  title: 'Data Display/Table/Hierarchical',
  id: 'components-treetable',
  argTypes: {
    density: {
      control: { type: 'inline-radio' },
      options: ['comfortable', 'compact'],
    },
    bordered: { control: 'boolean' },
    showFolderIcons: { control: 'boolean' },
    ariaLabel: { control: 'text' },
    onToggle: { action: 'toggle' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Hierarchical data table with keyboard disclosure controls (Arrow keys, Home/End, Enter/Space), bulk expand/collapse and custom cell renderers.',
      },
    },
  },
  render: args => createTreeTable(args),
};

const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });
const columns = [
  { key: 'name', label: 'Birim' },
  { key: 'budget', label: 'Bütçe', align: 'right', render: row => currency.format(row.budget) },
  { key: 'spent', label: 'Harcama', align: 'right', render: row => currency.format(row.spent) },
];
const rows = [
  { id: 'it', name: 'Bilgi İşlem', budget: 750000, spent: 415000, children: [
    { id: 'infra', name: 'Altyapı', budget: 500000, spent: 310000, children: [
      { id: 'servers', name: 'Sunucular', budget: 400000, spent: 270000 },
      { id: 'network', name: 'Ağ donanımı', budget: 100000, spent: 40000 },
    ] },
    { id: 'licences', name: 'Yazılım lisansları', budget: 250000, spent: 105000 },
  ] },
  { id: 'library', name: 'Kütüphane', budget: 250000, spent: 190000, children: [
    { id: 'subscriptions', name: 'Elektronik yayın abonelikleri', budget: 250000, spent: 190000 },
  ] },
];

export const Default = {
  args: { columns, rows, defaultExpanded: ['it'], density: 'comfortable', bordered: false, showFolderIcons: false, ariaLabel: 'Yıllık bütçe' },
};
export const BudgetDetails = {
  args: {
    ...Default.args, defaultExpanded: ['it', 'infra', 'library'], density: 'compact', bordered: true, showFolderIcons: true,
  },
};
export const LongContent = {
  args: {
    columns,
    defaultExpanded: ['fac', 'dept'],
    showFolderIcons: true,
    ariaLabel: 'Akademik birim bütçeleri',
    rows: [
      {
        id: 'fac',
        name: 'Mühendislik ve Doğa Bilimleri Fakültesi — Araştırma Altyapısı',
        budget: 1450000,
        spent: 980000,
        children: [
          {
            id: 'dept',
            name: 'Bilgisayar Mühendisliği Bölümü (BAP_2026_Laboratuvar_Altyapi_Grubu)',
            budget: 950000,
            spent: 640000,
            children: [
              { id: 'lab', name: 'Yapay Zekâ ve Yüksek Başarımlı Hesaplama Araştırma Laboratuvarı', budget: 950000, spent: 640000 },
            ],
          },
        ],
      },
    ],
  },
};
export const Empty = { args: { columns } };
