import { currentLocale } from '../js/config.js';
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

export const CustomFolderIcons = () => {
  const en = currentLocale('tr') === 'en';
  return createTreeTable({
    columns: [{ key: 'name', label: en ? 'Department' : 'Birim' }],
    rows: [{ id: 1, name: en ? 'Library' : 'Kütüphane', children: [{ id: 2, name: en ? 'Archives' : 'Arşiv' }] }],
    showFolderIcons: true, toggleOnLabel: true,
    folderIcon(row, { expanded }) {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('width', '16');
      svg.setAttribute('height', '16');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', expanded
        ? 'M2 18V6a2 2 0 0 1 2-2h5l3 3h7a2 2 0 0 1 2 2v1M2 19l3-9h18l-3 9Z'
        : 'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '2');
      svg.append(path);
      return svg;
    },
  });
};
