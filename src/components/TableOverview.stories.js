import { overview } from '../../.storybook/overview.js';
import { currentLocale } from '../js/config.js';
import { createTable, createDataTable } from './Table.js';
import { createEditableTable } from './EditableTable.js';
import { createTreeTable } from './TreeTable.js';

export default {
  title: 'Data Display/Table/Overview',
  parameters: { controls: { disable: true } },
};

export const Overview = () => {
  const en = currentLocale('tr') === 'en';
  const columns = [
    { key: 'unit', label: en ? 'Unit' : 'Birim' },
    { key: 'count', label: en ? 'Requests' : 'Talepler', align: 'right' },
  ];
  const rows = [
    { id: 1, unit: en ? 'Library' : 'Kütüphane', count: 8 },
    { id: 2, unit: en ? 'Purchasing' : 'Satın Alma', count: 4 },
  ];
  const basic = document.createElement('div');
  basic.className = 'isu-table-scroll';
  basic.append(createTable({
    ariaLabel: 'Basic', headers: columns.map(col => col.label),
    rows: rows.map(row => [row.unit, row.count]), align: ['left', 'right'],
  }));

  return overview(en ? 'Which table fits your data?' : 'Hangi tabloyu kullanmalıyım?', [
    {
      name: 'Basic', story: 'components-table--default', demo: basic,
      hint: en ? 'Display a short report with createTable.' : 'Kısa bir raporu createTable ile gösterin.',
    },
    {
      name: 'Data Table', story: 'components-table--data-table-all-features',
      hint: en ? 'Search or sort records with createDataTable.' : 'createDataTable ile kayıtları arayın veya sıralayın.',
      demo: createDataTable({
        ariaLabel: 'Data Table', rows, searchable: true,
        columns: columns.map(col => ({ ...col, sortable: true })),
      }),
    },
    {
      name: 'Editable', story: 'components-editabletable--default',
      hint: en ? 'Edit counts and add rows with createEditableTable.' : 'createEditableTable ile sayıları düzenleyin ve satır ekleyin.',
      demo: createEditableTable({
        ariaLabel: 'Editable', rows,
        columns: [{ ...columns[0], editor: 'text', required: true }, { ...columns[1], editor: 'number', min: 0 }],
      }),
    },
    {
      name: 'Hierarchical', story: 'components-treetable--default',
      hint: en ? 'Expand totals by unit with createTreeTable.' : 'createTreeTable ile toplamın birimlere dağılımını inceleyin.',
      demo: createTreeTable({
        ariaLabel: 'Hierarchical', columns, defaultExpanded: [0],
        rows: [{ id: 0, unit: en ? 'Total' : 'Toplam', count: 12, children: rows }],
      }),
    },
  ]);
};
