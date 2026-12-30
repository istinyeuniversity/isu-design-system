import { labelMatches } from '../js/behaviors/search.js';
import { t } from '../js/config.js';
let uidCounter = 0;
const uid = () => `isu-tree-node-${++uidCounter}`;

/**
 * @typedef {object} TreeItem
 * @property {string | number} id
 * @property {string} label
 * @property {string | Element} [icon] String values are inserted as HTML: pass only trusted markup.
 * @property {string | number} [badge]
 * @property {TreeItem[]} [children]
 * @property {(item: TreeItem) => void} [onClick]
 */

/**
 * @typedef {object} TreeOptions
 * @property {TreeItem[]} [items=[]]
 * @property {Array<string | number>} [defaultExpanded=[]] Ids of initially expanded nodes.
 * @property {boolean} [selectable=true]
 * @property {'single' | 'multiple'} [selectionMode] Checkboxes default to multiple.
 * @property {boolean} [checkboxes]
 * @property {boolean} [cascade] Select descendants and reflect partial selection.
 * @property {Array<string | number>} [defaultSelected]
 * @property {(ids: string[]) => void} [onSelectionChange]
 * @property {string | number | null} [selected=null] Initially selected id.
 * @property {string} [ariaLabel='Tree']
 * @property {(id: string, item: TreeItem | null) => void} [onSelect]
 * @property {(id: string, expanded: boolean, item: TreeItem) => void} [onToggle]
 */

/**
 * @typedef {object} TreeInstance
 * @property {(id: string | number) => void} expand
 * @property {(id: string | number) => void} collapse
 * @property {(id: string | number) => void} toggle
 * @property {(id: string | number) => void} select
 * @property {() => string | null} getSelected
 * @property {() => string[]} getExpanded
 * @property {() => string[]} getSelectedIds
 * @property {() => void} expandAll
 * @property {() => void} collapseAll
 * @property {(query: string) => void} setSearch
 */

/**
 * Hierarchical tree view (WAI-ARIA tree pattern: Arrow keys, Home/End).
 * @param {TreeOptions} [options]
 * @returns {HTMLUListElement & TreeInstance}
 */
export function createTree({
  items = [],
  defaultExpanded = [],
  selectable = true,
  checkboxes = false,
  selectionMode = checkboxes ? 'multiple' : 'single',
  cascade = false,
  defaultSelected = [],
  onSelectionChange,
  selected = null,
  ariaLabel = t('tree.label', 'Tree'),
  onSelect,
  onToggle,
} = {}) {
  const root = document.createElement('ul');
  root.className = 'isu-tree';
  root.setAttribute('role', 'tree');
  root.setAttribute('aria-label', ariaLabel);

  const expanded = new Set(defaultExpanded.map(String));
  let selectedId = selected != null ? String(selected) : null;
  const multiple = selectable && selectionMode === 'multiple';
  const checked = new Set(defaultSelected.map(String));
  if (selectedId != null) checked.add(selectedId);
  if (multiple) root.setAttribute('aria-multiselectable', 'true');
  let focusedId = null;
  let beforeSearch = null;

  const nodes = new Map();
  const order = [];

  function isLeaf(item) {
    return !Array.isArray(item.children) || item.children.length === 0;
  }

  const ids = new WeakMap();
  function ensureId(item) {
    if (!ids.has(item)) ids.set(item, item.id != null ? String(item.id) : uid());
    return ids.get(item);
  }

  function buildItem(item, depth, parent) {
    const id = ensureId(item);
    const li = document.createElement('li');
    li.className = 'isu-tree-item';
    li.setAttribute('role', 'treeitem');
    li.dataset.treeId = id;
    li.tabIndex = -1;
    li.setAttribute('aria-label', item.label);
    li.addEventListener('focus', () => setRovingFocus(id));

    const leaf = isLeaf(item);
    if (!leaf) li.setAttribute('aria-expanded', String(expanded.has(id)));
    if (selectable && selectedId === id) li.setAttribute('aria-selected', 'true');

    const row = document.createElement('div');
    row.className = 'isu-tree-row';
    if (selectable && selectedId === id) row.classList.add('isu-tree-row-selected');

    if (leaf) {
      const spacer = document.createElement('span');
      spacer.className = 'isu-tree-toggle-empty';
      spacer.setAttribute('aria-hidden', 'true');
      row.appendChild(spacer);
    } else {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'isu-tree-toggle';
      if (expanded.has(id)) toggle.classList.add('isu-tree-toggle-expanded');
      toggle.setAttribute('aria-label', expanded.has(id) ? t('tree.collapse', 'Daralt') : t('tree.expand', 'Genişlet'));
      toggle.tabIndex = -1;
      toggle.innerHTML = '<span aria-hidden="true">›</span>';
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleExpand(id);
        li.focus();
      });
      row.appendChild(toggle);
    }

    let checkbox;
    if (multiple && checkboxes) {
      checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'isu-checkbox';
      checkbox.tabIndex = -1;
      checkbox.setAttribute('aria-label', item.label);
      row.append(checkbox);
    }

    if (item.icon != null) {
      const icon = document.createElement('span');
      icon.className = 'isu-tree-icon';
      icon.setAttribute('aria-hidden', 'true');
      if (item.icon instanceof Element) icon.appendChild(item.icon.cloneNode(true));
      else icon.innerHTML = String(item.icon);
      row.appendChild(icon);
    }

    const label = document.createElement('span');
    label.className = 'isu-tree-label';
    label.textContent = item.label || '';
    row.appendChild(label);

    if (item.badge != null) {
      const badge = document.createElement('span');
      badge.className = 'isu-tree-badge';
      badge.textContent = String(item.badge);
      row.appendChild(badge);
    }

    row.addEventListener('click', () => {
      if (selectable) select(id);
      li.focus();
      if (typeof item.onClick === 'function') item.onClick(item);
    });

    li.appendChild(row);
    nodes.set(id, { item, parent, depth, element: li, leaf, row, checkbox });
    order.push(id);

    if (!leaf) {
      const childList = document.createElement('ul');
      childList.className = 'isu-tree-children';
      childList.setAttribute('role', 'group');
      if (expanded.has(id)) childList.classList.add('isu-tree-children-show');
      item.children.forEach((child) => {
        childList.appendChild(buildItem(child, depth + 1, item));
      });
      li.appendChild(childList);
    }

    return li;
  }

  items.forEach((item) => root.appendChild(buildItem(item, 0, null)));

  function isAncestorCollapsed(id) {
    let node = nodes.get(id);
    while (node && node.parent) {
      const parentId = ids.get(node.parent);
      if (!expanded.has(parentId)) return true;
      node = nodes.get(parentId);
    }
    return false;
  }

  function getVisibleItems() {
    return order.filter((id) => !nodes.get(id).element.hidden && !isAncestorCollapsed(id));
  }

  function setRovingFocus(id) {
    if (focusedId === id) return;
    if (nodes.has(focusedId)) nodes.get(focusedId).element.tabIndex = -1;
    if (nodes.has(id)) nodes.get(id).element.tabIndex = 0;
    focusedId = id;
  }

  function focusItem(id) {
    setRovingFocus(id);
    const node = nodes.get(id);
    if (node && node.element) node.element.focus();
  }

  function toggleExpand(id, batch = false) {
    const node = nodes.get(id);
    if (!node || node.leaf) return;
    const willOpen = !expanded.has(id);
    if (willOpen) expanded.add(id);
    else expanded.delete(id);

    const li = node.element;
    li.setAttribute('aria-expanded', String(willOpen));
    const toggle = li.querySelector(':scope > .isu-tree-row > .isu-tree-toggle');
    if (toggle) {
      toggle.classList.toggle('isu-tree-toggle-expanded', willOpen);
      toggle.setAttribute('aria-label', willOpen ? t('tree.collapse', 'Daralt') : t('tree.expand', 'Genişlet'));
    }
    const childList = li.querySelector(':scope > .isu-tree-children');
    if (childList) childList.classList.toggle('isu-tree-children-show', willOpen);

    if (!batch && !willOpen && focusedId != null && isAncestorCollapsed(focusedId)) {
      if (root.contains(document.activeElement)) focusItem(id);
      else setRovingFocus(id);
    }
    if (typeof onToggle === 'function') onToggle(id, willOpen, node.item);
  }

  function checkBranch(id, value) {
    if (value) checked.add(id);
    else checked.delete(id);
    if (cascade) nodes.get(id)?.item.children?.forEach(child => checkBranch(ids.get(child), value));
  }

  function syncChecks() {
    const mixed = new Set();
    for (let i = order.length - 1; i >= 0; i--) {
      const id = order[i];
      const { item, leaf, element, row, checkbox } = nodes.get(id);
      if (cascade && !leaf) {
        const children = item.children.map(child => ids.get(child));
        if (children.every(child => checked.has(child))) checked.add(id);
        else {
          checked.delete(id);
          if (children.some(child => checked.has(child) || mixed.has(child))) mixed.add(id);
        }
      }
      const value = checked.has(id);
      row.classList.toggle('isu-tree-row-selected', value);
      if (checkbox) {
        element.removeAttribute('aria-selected');
        checkbox.checked = value;
        checkbox.indeterminate = mixed.has(id);
        element.setAttribute('aria-checked', mixed.has(id) ? 'mixed' : String(value));
      } else element.setAttribute('aria-selected', String(value));
    }
  }

  if (multiple) {
    if (cascade) for (const id of [...checked]) checkBranch(id, true);
    syncChecks();
  }

  function select(id) {
    if (!selectable) return;
    if (multiple) {
      if (!nodes.has(id)) return;
      checkBranch(id, !checked.has(id));
      syncChecks();
      onSelectionChange?.(root.getSelectedIds());
      return;
    }
    const prev = selectedId;
    if (prev === id) return;
    selectedId = id;
    if (prev) {
      const prevNode = nodes.get(prev);
      if (prevNode && prevNode.element) {
        prevNode.element.removeAttribute('aria-selected');
        const row = prevNode.element.querySelector(':scope > .isu-tree-row');
        if (row) row.classList.remove('isu-tree-row-selected');
      }
    }
    const node = nodes.get(id);
    if (node && node.element) {
      node.element.setAttribute('aria-selected', 'true');
      const row = node.element.querySelector(':scope > .isu-tree-row');
      if (row) row.classList.add('isu-tree-row-selected');
    }
    onSelectionChange?.([id]);
    if (typeof onSelect === 'function') onSelect(id, node ? node.item : null);
  }

  root.addEventListener('keydown', (e) => {
    const visible = getVisibleItems();
    if (!visible.length) return;
    let idx = visible.indexOf(focusedId);
    if (idx === -1) idx = 0;
    const currentId = visible[idx];
    const node = nodes.get(currentId);
    if (!node) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusItem(visible[Math.min(idx + 1, visible.length - 1)]);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusItem(visible[Math.max(idx - 1, 0)]);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (!node.leaf) {
        if (!expanded.has(currentId)) toggleExpand(currentId);
        else if (node.item.children.length > 0) {
          const child = node.item.children.find(item => !nodes.get(ids.get(item)).element.hidden);
          if (child) focusItem(ids.get(child));
        }
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (!node.leaf && expanded.has(currentId)) {
        toggleExpand(currentId);
      } else if (node.parent) {
        focusItem(ids.get(node.parent));
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusItem(visible[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusItem(visible[visible.length - 1]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (selectable) select(currentId);
      if (!node.leaf && !multiple) toggleExpand(currentId);
      if (typeof node.item.onClick === 'function') node.item.onClick(node.item);
    }
  });

  function ensureFocus() {
    const visible = getVisibleItems();
    const next = visible.includes(focusedId) ? focusedId : visible[0];
    if (next && root.contains(document.activeElement)) focusItem(next);
    else setRovingFocus(next);
  }

  function applyExpansion(target) {
    for (const [id, node] of nodes) {
      if (!node.leaf && expanded.has(id) !== target.has(id)) toggleExpand(id, true);
    }
    ensureFocus();
  }

  root.expandAll = () => applyExpansion(new Set(order));
  root.collapseAll = () => applyExpansion(new Set());
  root.getSelectedIds = () => multiple ? order.filter(id => checked.has(id)) : selectedId == null ? [] : [selectedId];
  root.setSearch = query => {
    const term = query.trim();
    const matches = labelMatches(term);
    if (term && !beforeSearch) beforeSearch = new Set(expanded);
    const ancestors = new Set();
    for (let i = order.length - 1; i >= 0; i--) {
      const id = order[i];
      const { item, element, parent } = nodes.get(id);
      element.hidden = !!term && !ancestors.has(id) && !matches(item.label);
      if (!element.hidden && parent) ancestors.add(ids.get(parent));
    }
    applyExpansion(term ? ancestors : beforeSearch || expanded);
    if (!term) beforeSearch = null;
  };

  const visible = getVisibleItems();
  setRovingFocus(visible.includes(selectedId) ? selectedId : visible[0]);

  root.expand = (id) => { const s = String(id); if (!expanded.has(s)) toggleExpand(s); };
  root.collapse = (id) => { const s = String(id); if (expanded.has(s)) toggleExpand(s); };
  root.toggle = (id) => toggleExpand(String(id));
  root.select = (id) => select(String(id));
  root.getSelected = () => selectedId;
  root.getExpanded = () => Array.from(expanded);

  return root;
}
