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
  const rows = document.createElement('div');
  rows.className = 'grid gap-6';
  for (const size of controlSizes) {
    const row = document.createElement('div');
    row.className = 'grid items-center gap-3 xl:grid-cols-[2rem_repeat(3,minmax(0,1fr))_auto]';
    const search = createSearchbar({ size, placeholder: 'Kullanıcı veya kayıt no' });
    const select = createSelect({ size, options: [{ value: '', label: 'Tüm işlemler' }] });
    select.setAttribute('aria-label', 'İşlem');
    const dates = createDateRangePicker({ size, ariaLabel: 'Tarih aralığı' });
    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap items-center gap-3';
    const label = document.createElement('span');
    label.className = 'w-8';
    label.textContent = size.toUpperCase();
    actions.append(
      createButton({ size, label: 'Sıfırla', variant: 'outline', onClick: () => { search.setValue(''); dates.setValue(null); } }),
      createButton({ size, label: 'Ara' }),
      createIconButton({
        size, variant: 'outline', ariaLabel: 'Ekle',
        icon: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M12 4v16M4 12h16"/></svg>',
      }));
    row.append(label, search, select, dates, actions);
    rows.append(row);
  }
  return rows;
}
