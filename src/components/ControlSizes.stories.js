import { control } from '../../tokens/layout.json';
import { initAuto } from '../js/auto-init.js';
import { currentLocale } from '../js/config.js';
import { createFilterToolbar } from './FilterToolbar.js';
import { createEditableTable } from './EditableTable.js';
import { createDualListbox } from './DualListbox.js';
import { controlSizes } from '../js/control-size.js';
import { createDateRangePicker } from './DatePicker.js';
import { createButton } from './Button.js';
import { createIconButton } from './IconButton.js';
import { createSelect } from './Input.js';
import { createSearchbar } from './Searchbar.js';

export default {
  title: 'Forms/Control Sizes',
};

export function Toolbar() {
  const en = currentLocale('tr') === 'en';
  const rows = document.createElement('div');
  rows.className = 'grid gap-6';
  for (const size of controlSizes) {
    const row = document.createElement('div');
    row.className = 'grid items-center gap-3 xl:grid-cols-[10rem_repeat(3,minmax(0,1fr))_auto]';
    const name = 'isu-control-' + size;
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', name);
    const search = createSearchbar({
      size, placeholder: en ? 'User or record ID' : 'Kullanıcı veya kayıt no',
      ariaLabel: en ? 'Search' : 'Ara',
    });
    const select = createSelect({ size, options: [{ value: '', label: en ? 'All actions' : 'Tüm işlemler' }] });
    select.setAttribute('aria-label', en ? 'Action' : 'İşlem');
    const dates = createDateRangePicker({ size, ariaLabel: en ? 'Date range' : 'Tarih aralığı' });
    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap items-center gap-3';
    const label = document.createElement('code');
    label.className = 'text-sm';
    label.textContent = name + ' · ' + parseFloat(control[size].height.value) * 16 + ' px';
    actions.append(
      createButton({ size, label: en ? 'Reset' : 'Sıfırla', variant: 'outline', onClick: () => { search.setValue(''); dates.setValue(null); } }),
      createButton({ size, label: en ? 'Search' : 'Ara' }),
      createIconButton({
        size, variant: 'outline', ariaLabel: en ? 'Add' : 'Ekle',
        icon: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M12 4v16M4 12h16"/></svg>',
      }));
    row.append(label, search, select, dates, actions);
    rows.append(row);
  }
  return rows;
}

export function ResponsiveControls() {
  const en = currentLocale('tr') === 'en';
  const host = document.createElement('div');
  host.className = 'grid gap-6';
  const note = document.createElement('p');
  note.className = 'isu-body-sm';
  note.textContent = en
    ? 'Resize the preview. Controls use MD by default and XS on large screens with a mouse or trackpad.'
    : 'Önizlemeyi daraltıp genişletin. Kontroller varsayılan olarak MD, fare veya izleme dörtgeni kullanılan geniş ekranlarda XS boyutundadır.';
  const example = document.createElement('code');
  example.className = 'text-sm break-words';
  example.textContent = 'isu-control-md lg:pointer-fine:isu-control-xs';
  host.append(note, example);
  const options = [{ value: 'it', label: en ? 'IT' : 'Bilgi İşlem' }];
  const unit = en ? 'Department' : 'Birim';
  const toolbar = createFilterToolbar({
    filters: [
      { key: 'unit', type: 'select', label: unit, options },
      { key: 'date', type: 'date', label: en ? 'Start date' : 'Başlangıç', advanced: true },
    ],
    values: { unit: 'it' },
    actions: [createButton({
      label: en ? 'Add row' : 'Satır ekle',
      iconLeft: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M12 4v16M4 12h16"/></svg>',
      onClick: () => table.addRow(),
    })],
  });
  const table = createEditableTable({
    columns: [
      { key: 'name', label: en ? 'Name' : 'Ad', editor: 'text' },
      { key: 'unit', label: unit, editor: 'select', options },
    ],
    rows: [{ name: 'Ada', unit: 'it' }],
  });
  const picker = createDualListbox({
    items: [{ id: 1, label: 'Deniz' }, { id: 2, label: 'Ece' }], value: [2],
  });
  for (const component of [toolbar, table, picker]) {
    component.classList.add('isu-control-md', 'lg:pointer-fine:isu-control-xs');
    host.append(component);
  }
  return host;
}

export function DeclarativeControls() {
  const en = currentLocale('tr') === 'en';
  const host = document.createElement('div');
  host.className = 'grid gap-6';
  const label = document.createElement('label');
  label.textContent = en ? 'Control size' : 'Kontrol boyutu';
  const select = createSelect({
    options: controlSizes.map(value => ({ value, label: value.toUpperCase() })),
    value: 'xs',
  });
  label.append(select);
  host.append(label);
  const group = document.createElement('div');
  group.className = 'grid gap-6';
  host.append(group);
  for (const [name, options] of [
    ['filter-toolbar', { values: { query: 'Ada' } }],
    ['editable-table', { columns: [{ key: 'name', label: en ? 'Name' : 'Ad', editor: 'text' }], rows: [{ name: 'Ada' }] }],
    ['dual-listbox', { items: [{ id: 1, label: 'Ada' }] }],
  ]) {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('data-isu-' + name, '');
    wrapper.dataset.options = JSON.stringify(options);
    group.append(wrapper);
  }
  function applySize() {
    for (const wrapper of group.children) wrapper.className = 'isu-control-' + select.value;
  }
  applySize();
  initAuto(group);
  select.addEventListener('change', applySize);
  return host;
}
