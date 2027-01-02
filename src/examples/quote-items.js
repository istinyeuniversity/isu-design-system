// Storybook application code. The package entry points do not import this file.
import { createButton } from '../components/Button.js';
import { createEditableTable } from '../components/EditableTable.js';

const priceFormat = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const format = value => value == null ? '—' : /^-?\d+(\.\d+)?$/.test(value) ? priceFormat.format(value) : value;
const vat = value => value == null ? '—' : value ? 'KDV dahil' : 'KDV hariç';
export function createQuoteExample({ items, quoteVatRate, onSave, readOnly = false, toolbar }) {
  const expanded = new Set();
  function description(row, id) {
    const wrapper = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = row.description;
    wrapper.append(name);
    if (!row.source_text) return wrapper;
    const source = document.createElement('p');
    source.className = 'isu-body-sm whitespace-pre-wrap break-words';
    source.textContent = row.source_text;
    const toggle = createButton({ variant: 'ghost', size: 'xs', onClick: () => {
      if (expanded.has(id)) expanded.delete(id);
      else expanded.add(id);
      update();
    } });
    function update() {
      source.hidden = !expanded.has(id);
      toggle.setAttribute('aria-expanded', String(!source.hidden));
      toggle.textContent = source.hidden ? 'Kaynak Metni Gör' : 'Kaynak Metni Gizle';
    }
    update();
    wrapper.append(document.createElement('br'), toggle, source);
    return wrapper;
  }
  const number = (key, label) => ({ key, label, editor: 'decimal', align: 'right',
    render: row => format(row[key]), formatOriginal: format, minWidth: 120 });
  const text = (key, label) => ({ key, label, editor: 'text', minWidth: 110,
    parse: raw => raw.trim() || null, render: row => row[key] || '—' });
  const fields = [
    { ...text('description', 'Açıklama'), required: true, minWidth: 260, render: description },
    text('product_code', 'Ürün Kodu'), text('brand', 'Marka'), number('quantity', 'Miktar'),
    text('unit', 'Birim'), number('unit_price', 'Birim Fiyat'), number('total_price', 'Toplam fiyat'),
    { key: 'currency', label: 'Para birimi', minWidth: 120 },
    { key: 'vat_included', label: 'KDV dahil', editor: 'select', minWidth: 120,
      options: [{ value: '', label: 'Belirtilmemiş' }, { value: 'true', label: vat(true) }, { value: 'false', label: vat(false) }],
      parse: raw => raw === '' ? null : raw === 'true', render: row => vat(row.vat_included), formatOriginal: vat,
      sortFn: (a,b,dir) => (Number(a.vat_included ?? -1) - Number(b.vat_included ?? -1)) * (dir === 'asc' ? 1 : -1) },
    { ...number('vat_rate', 'KDV oranı'), render: row => {
      if (row.vat_rate != null) return '%' + row.vat_rate.replace('.', ',');
      const fallback = document.createElement('span');
      fallback.title = 'Teklif genelindeki KDV oranı';
      fallback.textContent = quoteVatRate ? '%' + quoteVatRate : '—';
      return fallback;
    } },
  ];
  return createEditableTable({
    ariaLabel: 'Teklif kalemleri', toolbar, readOnly, editMode: 'cell',
    columns: fields.map(col => ({ ...col, sortable: true, nulls: 'low' })), rows: items,
    showAdd: false, showRemove: false, pagination: true, stickyHeader: true, maxHeight: 760, striped: true, animateRows: true,
    emptyText: 'Çıkarılan teklif kalemi bulunamadı.',
    savedMessage: () => 'Değişiklikler kaydedildi.',
    onSave,
  });
}
