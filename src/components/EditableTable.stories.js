import { currentLocale } from '../js/config.js';
import { createEditableTable } from './EditableTable.js';

export default {
  title: 'Data Display/Table/Editable',
  id: 'components-editabletable',
  argTypes: {
    disabled: { control: 'boolean' },
    ariaLabel: { control: 'text' },
    onChange: { action: 'change' },
    onSave: { action: 'save' },
    onCancel: { action: 'cancel' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Inline row and cell editor with local draft state, native and custom validation, Enter/Escape cell keyboard support and computed read-only columns.',
      },
    },
  },
  render: args => createEditableTable(args),
};

const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });
const columns = [
  { key: 'name', label: 'Malzeme', editor: 'text', required: true, validate: value => value?.trim() ? true : 'Malzeme adı gerekli' },
  { key: 'unit', label: 'Birim', editor: 'select', required: true, options: [
    { value: 'piece', label: 'Adet' }, { value: 'box', label: 'Kutu' },
  ] },
  { key: 'count', label: 'Miktar', editor: 'number', min: 1, required: true },
  { key: 'price', label: 'Birim fiyat (₺)', editor: 'number', min: 0.01, step: 0.01, required: true, align: 'right' },
  { key: 'date', label: 'Teslim tarihi', editor: 'date', required: true },
  { key: 'total', label: 'Tutar', align: 'right', render: row =>
    Number.isInteger(row.count) && row.count > 0 && row.price >= 0.01
      ? currency.format(row.count * Math.round(row.price * 100) / 100) : '—' },
];
const rows = [
  { name: 'Numune tüpü', unit: 'box', count: 12, price: 250, date: '2027-02-04' },
  { name: 'Pipet', unit: 'piece', count: 3, price: 250, date: '2027-02-07' },
];

export const Default = { args: { columns, rows, disabled: false, ariaLabel: 'Malzeme talebi', newRow: () => ({ count: 1, unit: 'piece' }) } };
export const Disabled = { args: { ...Default.args, disabled: true } };
export const Validation = { args: { columns, rows: [{ ...rows[0], count: -2 }] } };
export const Empty = { args: { columns } };

function materialTable(feedback) {
  const en = currentLocale('tr') === 'en';
  return createEditableTable({
    columns: [{ key: 'name', editor: 'text', required: true, maxLength: 80,
      label: en ? 'Material (80 characters)' : 'Malzeme (80 karakter)' }],
    rows: [{ name: en ? 'Sample tube' : 'Numune tüpü' }],
    savedMessage: feedback ? count => en ? 'Rows saved: ' + count : count + ' kalem kaydedildi.' : undefined,
  });
}

export const TextLimits = () => materialTable(false);
export const SaveFeedback = () => materialTable(true);
