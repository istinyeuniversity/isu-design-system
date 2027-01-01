import { createInput } from './Input.js';
import { createButton } from './Button.js';
import { labelMatches } from '../js/behaviors/search.js';
import { t } from '../js/config.js';

/**
 * @typedef {{id: string|number, label: string, description?: string, disabled?: boolean}} DualListItem
 * @typedef {object} DualListboxOptions
 * @property {DualListItem[]} [items]
 * @property {(string|number)[]} [value]
 * @property {string} [sourceLabel]
 * @property {string} [targetLabel]
 * @property {boolean} [searchable]
 * @property {boolean} [disabled]
 * @property {string} [name]
 * @property {(ids: string[]) => void} [onChange]
 */

/**
 * @typedef {'source'|'target'} ListSide
 * @typedef {object} DualListboxInstance
 * @property {(predicate: ((item: DualListItem) => boolean) | null) => void} setSourceFilter
 * @property {(side: ListSide) => void} clearSearch
 * @property {(side: ListSide) => void} focusSearch
 * @property {() => string[]} getValue
 * @property {(ids: (string|number)[]) => void} setValue
 */

/**
 * @param {DualListboxOptions} [options]
 * @returns {HTMLDivElement & DualListboxInstance}
 */
export function createDualListbox({
  items = [], value = [], sourceLabel = t('dual.source', 'Kullanılabilir'), targetLabel = t('dual.target', 'Seçilenler'),
  searchable = true, disabled = false, name = '', onChange,
} = {}) {
  const root = document.createElement('div');
  root.className = 'isu-dual-listbox';
  let sourceFilter = null;
  let selected = new Set(value.map(String));
  const getValue = () => items.map(item => String(item.id)).filter(id => selected.has(id));
  const status = document.createElement('div');
  status.className = 'isu-sr-only';
  status.setAttribute('role', 'status');
  const fields = document.createElement('div');
  fields.hidden = true;

  function side(target, label) {
    const group = document.createElement('fieldset');
    const title = document.createElement('legend');
    const search = createInput({ type: 'search', size: 'sm', placeholder: t('common.search', 'Ara'), disabled });
    search.setAttribute('aria-label', label + ' — ' + search.placeholder);
    const list = document.createElement('div');
    list.className = 'isu-dual-listbox-items';
    const controls = document.createElement('div');
    controls.className = 'isu-dual-listbox-actions';
    const move = createButton({
      size: 'sm', label: target ? t('dual.back', 'Geri al') : t('dual.move', 'Aktar'),
      onClick: () => transfer(false),
    });
    const all = createButton({
      size: 'sm', variant: 'outline',
      label: target ? t('dual.backAll', 'Tümünü geri al') : t('dual.moveAll', 'Tümünü aktar'),
      onClick: () => transfer(true),
    });
    controls.append(move, all);
    group.append(title);
    if (searchable) group.append(search);
    group.append(list, controls);
    root.append(group);
    function transfer(every) {
      const checked = list.querySelectorAll(every ? 'input:enabled' : 'input:enabled:checked');
      if (!checked.length) return;
      for (const box of checked) {
        if (target) selected.delete(box.value);
        else selected.add(box.value);
      }
      render();
      status.textContent = targetLabel + ': ' + getValue().length;
      (list.querySelector('input:enabled') || (searchable ? search : title)).focus();
      onChange?.(getValue());
    }
    title.tabIndex = -1;
    list.addEventListener('change', () => { move.disabled = !list.querySelector('input:enabled:checked'); });
    function refresh() {
      const matches = labelMatches(search.value);
      const members = items.filter(item => selected.has(String(item.id)) === target &&
        (target || !sourceFilter || sourceFilter(item)));
      const visible = members.filter(item => matches(item.label + ' ' + (item.description || '')));
      title.textContent = label + ' (' + (search.value ? visible.length + '/' : '') + members.length + ')';
      list.replaceChildren();
      for (const item of visible) {
        const row = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.className = 'isu-checkbox';
        box.value = String(item.id);
        box.disabled = disabled || !!item.disabled;
        const text = document.createElement('span');
        text.textContent = item.label;
        if (item.description) {
          const detail = document.createElement('small');
          detail.className = 'isu-caption';
          detail.textContent = item.description;
          text.append(detail);
        }
        row.append(box, text);
        list.append(row);
      }
      if (!visible.length) list.textContent = t('combobox.empty', 'Sonuç bulunamadı');
      move.disabled = true;
      all.disabled = !list.querySelector('input:enabled');
    }
    search.addEventListener('input', refresh);
    return { refresh, search };
  }

  const source = side(false, sourceLabel);
  const target = side(true, targetLabel);
  const sides = { source, target };
  root.append(status, fields);
  function render() {
    source.refresh();
    target.refresh();
    fields.replaceChildren();
    if (name) for (const id of getValue()) {
      const field = document.createElement('input');
      field.type = 'hidden';
      field.name = name;
      field.disabled = disabled;
      field.value = id;
      fields.append(field);
    }
  }
  render();
  return Object.assign(root, {
    getValue,
    setValue(ids) {
      selected = new Set(ids.map(String));
      render();
    },
    setSourceFilter(predicate) {
      sourceFilter = predicate;
      source.refresh();
    },
    clearSearch(side) {
      const { search, refresh } = sides[side];
      if (!search.value) return;
      search.value = '';
      refresh();
    },
    focusSearch(side) {
      if (searchable) sides[side].search.focus();
    },
  });
}
