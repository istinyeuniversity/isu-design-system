import { currentLocale, t } from '../config.js';

/** Keep keyboard focus on the text field and commit only explicit selections. */
export function wireCombobox({ select, input, panel, list, status }, { loadOptions, debounce = 250, onChange }) {
  let active = -1;
  let timer;
  let request;
  let remoteOption;
  const selectedLabel = () => select.value ? select.selectedOptions[0].label : '';
  const original = Array.from(select.options).find(option => option.defaultSelected) || select.options[0];
  input.defaultValue = original?.value ? original.label : '';
  input.value = selectedLabel();

  function cancel() {
    clearTimeout(timer);
    request?.abort();
  }

  function close() {
    cancel();
    input.form?.removeEventListener('reset', close);
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    input.value = selectedLabel();
  }

  function choose(item) {
    const previous = select.value;
    remoteOption?.remove();
    if (item && !Array.from(select.options).some(option => option.value === item.value)) {
      remoteOption = new Option(item.label, item.value);
      select.add(remoteOption);
    }
    select.value = item?.value || '';
    if (previous !== select.value) {
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      close();
    }
  }

  function render(items, message = '') {
    list.replaceChildren();
    active = -1;
    input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded', 'true');
    input.form?.addEventListener('reset', close);
    panel.hidden = false;
    for (const item of items) {
      if (!item.value || item.disabled) continue;
      const row = document.createElement('div');
      row.id = list.id + '-' + list.childElementCount;
      row.className = 'isu-menu-item';
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(item.value === select.value));
      row.textContent = item.label;
      row.addEventListener('click', () => choose(item));
      list.append(row);
    }
    status.hidden = list.childElementCount > 0;
    list.hidden = !status.hidden;
    status.textContent = status.hidden ? '' : message || t('combobox.empty', 'Sonuç bulunamadı');
  }

  function search(query) {
    cancel();
    if (!loadOptions) {
      const lower = text => text.toLocaleLowerCase(currentLocale('tr'));
      const term = lower(query.trim());
      render(Array.from(select.options).filter(option =>
        !option.matches(':disabled') && !option.parentElement.disabled && lower(option.label).includes(term)));
      return;
    }
    render([], t('common.loading', 'Yükleniyor'));
    request = new AbortController();
    const { signal } = request;
    timer = setTimeout(async () => {
      try {
        const items = await loadOptions(query, signal);
        if (!signal.aborted) render(items);
      } catch {
        if (!signal.aborted) render([], t('combobox.error', 'Sonuçlar yüklenemedi'));
      }
    }, debounce);
  }

  select.addEventListener('change', () => {
    close();
    onChange?.(select.value);
  });
  select.addEventListener('invalid', event => {
    event.preventDefault();
    input.focus();
  });
  panel.addEventListener('mousedown', event => event.preventDefault());
  input.addEventListener('blur', close);
  input.addEventListener('click', () => {
    if (panel.hidden) {
      input.select();
      search('');
    }
  });
  input.addEventListener('input', () => {
    if (!input.value) choose(null);
    search(input.value);
  });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    const { key } = event;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (panel.hidden) search('');
      const rows = list.children;
      if (!rows.length) return;
      if (active >= 0) rows[active].removeAttribute('data-active');
      const step = key === 'ArrowDown' ? 1 : -1;
      active = active < 0 ? (step > 0 ? 0 : rows.length - 1) : (active + step + rows.length) % rows.length;
      rows[active].dataset.active = 'true';
      input.setAttribute('aria-activedescendant', rows[active].id);
      rows[active].scrollIntoView?.({ block: 'nearest' });
    } else if (!panel.hidden && (key === 'Escape' || key === 'Enter')) {
      event.preventDefault();
      if (key === 'Enter' && active >= 0) list.children[active].click();
      else close();
    }
  });
}
