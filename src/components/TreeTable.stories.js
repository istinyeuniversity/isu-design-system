import { createTreeTable } from './TreeTable.js';

export default {
  title: 'Data Display/TreeTable',
  id: 'components-treetable',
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

export const Default = { args: { columns, rows, defaultExpanded: ['it'], ariaLabel: 'Yıllık bütçe' } };
export const BudgetDetails = { args: {
  ...Default.args, defaultExpanded: ['it', 'infra', 'library'], density: 'compact', bordered: true, showFolderIcons: true,
} };
export const Empty = { args: { columns } };
