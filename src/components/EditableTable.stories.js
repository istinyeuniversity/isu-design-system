import { createQuoteExample } from '../examples/quote-items.js';
import { createCheckbox } from './Input.js';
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
          'Inline or click-to-edit grid with sortable columns, paging, exact decimal strings and asynchronous save. Enter or F2 edits a cell, Escape restores it. Use the theme toolbar to inspect both themes.',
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

const cellArgs = { ...Default.args, editMode: 'cell', showAdd: false, showRemove: false };
const many = Array.from({ length: 60 }, (_, i) => ({ ...rows[i % 2], name: rows[i % 2].name + ' ' + (i + 1), count: i + 1 }));
const paged = { ...cellArgs, columns: columns.map(col => ({ ...col, sortable: !!col.editor })), rows: many, pagination: true };
const delay = () => new Promise(resolve => setTimeout(resolve, 900));

export const CellEditing = { args: cellArgs };
export const SortingAndPaging = { args: paged };
export const ChangeTracking = () => {
  const table = createEditableTable(cellArgs);
  const field = table.querySelector('td');
  field.click();
  const input = field.querySelector('input');
  input.value = 'Steril numune tüpü';
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  return table;
};
export const AsyncSave = { args: { ...cellArgs, onSave: delay } };
export const Retry = () => {
  let first = true;
  return createEditableTable({ ...cellArgs, onSave: async () => {
    await delay();
    if (first) {
      first = false;
      throw new Error('Simulated failure');
    }
  } });
};
export const ReadOnly = { args: { ...paged, readOnly: true } };
export const StickyHeader = { args: { ...paged, stickyHeader: true, maxHeight: '24rem', striped: true, pageSize: 50 } };
export const KeyboardNavigation = () => {
  const toolbar = document.createElement('p');
  toolbar.className = 'isu-body-sm';
  toolbar.textContent = 'Oklar, Home, End ve Tab ile ilerleyin. Enter veya F2 ile düzenleyin. Esc ile vazgeçin.';
  return createEditableTable({ ...cellArgs, toolbar });
};
export const Loading = { args: { ...cellArgs, loading: true } };
export const ErrorState = { args: { ...cellArgs, error: 'Kalemler yüklenemedi.' } };

const quoteRows = many.map((row, i) => ({
  id: i + 1, description: row.name, product_code: 'LAB-' + (100 + i), brand: 'Seri ' + (i % 4 + 1),
  quantity: String(row.count), unit: i % 2 ? 'Adet' : 'Kutu', currency: 'TRY',
  unit_price: (i % 2 ? '40.00' : '1250.50'), total_price: ((i % 2 ? 4000 : 125050) * row.count / 100).toFixed(2),
  vat_included: [false, true, null][i % 3], vat_rate: i % 3 ? '10' : null,
  source_text: 'Örnek satır ' + (i + 1) + ' · ' + row.name + ' / ' + row.count + ' birim',
}));

function quoteTable(readOnly = false) {
  const toolbar = document.createElement('div');
  toolbar.className = 'isu-flex-between flex-wrap gap-3 mb-3';
  const title = document.createElement('h2');
  title.className = 'isu-flex gap-2 text-lg font-semibold text-(--text-primary)';
  const count = document.createElement('span');
  count.className = 'isu-badge isu-badge-secondary';
  count.textContent = String(quoteRows.length);
  title.append('Teklif kalemleri', count);
  const fail = createCheckbox({ label: 'Sonraki kaydı reddet' });
  toolbar.append(title);
  if (!readOnly) toolbar.append(fail);
  return createQuoteExample({
    items: quoteRows, quoteVatRate: '20', readOnly, toolbar,
    onSave: async () => {
      await delay();
      const checkbox = fail.querySelector('input');
      if (checkbox.checked) {
        checkbox.checked = false;
        return false;
      }
    },
  });
}
export const QuoteItems = () => quoteTable();
export const MailItems = () => quoteTable(true);
export const Mobile = { render: QuoteItems, globals: { viewport: { value: 'mobile1' } } };
export const Light = { render: QuoteItems, globals: { theme: 'light' } };
export const Dark = { render: QuoteItems, globals: { theme: 'dark' } };
