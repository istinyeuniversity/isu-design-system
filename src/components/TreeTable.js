import { createTable } from './Table.js';
import { createButton } from './Button.js';
import { renderCell } from '../js/behaviors/table.js';
import { t } from '../js/config.js';

/**
 * @template {object} [Row=Record<string, unknown>]
 * @typedef {object} TreeTableOptions
 * @property {Pick<import('./Table.js').DataTableColumn<Row>, 'key'|'label'|'align'|'render'>[]} [columns]
 * @property {Row[]} [rows]
 * @property {string} [rowKey] Unique across the tree.
 * @property {string} [childrenKey]
 * @property {(string|number)[]} [defaultExpanded]
 * @property {boolean} [showFolderIcons]
 * @property {(row: Row, state: {expanded: boolean}) => Element} [folderIcon] Returns a fresh decorative icon.
 * @property {boolean} [toggleOnLabel]
 * @property {string} [ariaLabel]
 * @property {'compact'|'comfortable'} [density]
 * @property {boolean} [bordered]
 * @property {(id: string, expanded: boolean) => void} [onToggle]
 */

/**
 * @typedef {object} TreeTableInstance
 * @property {() => void} expandAll
 * @property {() => void} collapseAll
 * @property {() => string[]} getExpanded
 * @property {(id: string | number) => void} toggle
 */

/**
 * @template {object} [Row=Record<string, unknown>]
 * @param {TreeTableOptions<Row>} [options]
 * @returns {HTMLDivElement & TreeTableInstance}
 */
export function createTreeTable({
  columns = [], rows = [], rowKey = 'id', childrenKey = 'children', defaultExpanded = [],
  showFolderIcons = false, folderIcon, toggleOnLabel = false, ariaLabel = t('treeTable.label', 'Hiyerarşik tablo'),
  density = 'comfortable', bordered = false, onToggle,
} = {}) {
  const root = document.createElement('div');
  root.className = 'isu-tree-table';
  const scroll = document.createElement('div');
  scroll.className = 'isu-table-scroll';
  const table = createTable({
    headers: columns.map(col => col.label), align: columns.map(col => col.align),
    ariaLabel, density, bordered, emptyText: rows.length ? '' : t('table.noDataTitle', 'Veri yok'),
  });
  scroll.append(table);
  const body = table.tBodies[0] || table.createTBody();
  const nodes = [];
  const byId = new Map();
  const initial = new Set(defaultExpanded.map(String));

  function insert(row, parent, level, path) {
    const id = String(row[rowKey] ?? path);
    const children = Array.isArray(row[childrenKey]) ? row[childrenKey] : [];
    const tr = body.insertRow();
    const node = { id, tr, parent, open: initial.has(id), branch: !!children.length };
    nodes.push(node);
    byId.set(id, node);
    columns.forEach((col, index) => {
      const cell = tr.insertCell();
      if (index) return renderCell(cell, col, row);
      const line = document.createElement('div');
      line.className = 'isu-tree-table-line';
      line.style.setProperty('--isu-tree-table-level', String(level));
      const value = document.createElement('span');
      renderCell(value, col, row);
      const marker = document.createElement(node.branch ? 'button' : 'span');
      marker.className = 'isu-tree-table-toggle';
      if (node.branch) {
        marker.type = 'button';
        marker.textContent = '›';
        marker.setAttribute('aria-label', value.textContent || col.label);
        marker.addEventListener('click', () => toggle(id));
        node.button = marker;
      }
      line.append(marker);
      if (showFolderIcons && node.branch) {
        const folder = document.createElement('span');
        folder.setAttribute('aria-hidden', 'true');
        if (folderIcon) node.updateIcon = () => folder.replaceChildren(folderIcon(row, { expanded: node.open }));
        else folder.textContent = '📁';
        line.append(folder);
      }
      if (toggleOnLabel && node.branch) {
        line.style.cursor = 'pointer';
        line.addEventListener('click', event => {
          if (event.target.closest('button, a, input, select, textarea, [tabindex], [role=button], [contenteditable]')) return;
          marker.focus();
          toggle(id);
        });
      }
      line.append(value);
      cell.append(line);
    });
    children.forEach((child, i) => insert(child, node, level + 1, path + '.' + i));
  }
  rows.forEach((row, i) => insert(row, null, 0, String(i)));

  function refresh() {
    const focused = document.activeElement;
    const active = focused && body.contains(focused) ? nodes.find(node => node.tr.contains(focused)) : null;
    for (const node of nodes) {
      node.tr.hidden = !!node.parent && (node.parent.tr.hidden || !node.parent.open);
      if (node.button && node.button.getAttribute('aria-expanded') !== String(node.open)) {
        node.button.setAttribute('aria-expanded', String(node.open));
        node.updateIcon?.();
      }
    }
    if (active?.tr.hidden) {
      let ancestor = active.parent;
      while (ancestor?.tr.hidden) ancestor = ancestor.parent;
      ancestor?.button?.focus();
    }
  }

  function toggle(id) {
    const node = byId.get(String(id));
    if (!node?.branch) return;
    node.open = !node.open;
    refresh();
    onToggle?.(node.id, node.open);
  }

  function setAll(open) {
    for (const node of nodes) {
      if (!node.branch || node.open === open) continue;
      node.open = open;
      onToggle?.(node.id, open);
    }
    refresh();
  }

  // Native table semantics and disclosure buttons retain Tab access to custom cells.
  body.addEventListener('keydown', event => {
    const visible = nodes.filter(node => !node.tr.hidden);
    const index = visible.findIndex(node => node.button === event.target || node.tr === event.target);
    if (index < 0) return;
    const node = visible[index];
    let target;
    switch (event.key) {
      case 'Home': target = visible[0]; break;
      case 'End': target = visible.at(-1); break;
      case 'ArrowDown': target = visible[index + 1]; break;
      case 'ArrowUp': target = visible[index - 1]; break;
      case 'ArrowRight':
        if (node.branch && !node.open) toggle(node.id);
        else if (node.branch) target = visible[index + 1];
        break;
      case 'ArrowLeft':
        if (node.branch && node.open) toggle(node.id);
        else target = node.parent;
        break;
      default: return;
    }
    event.preventDefault();
    if (target) {
      if (!target.button) target.tr.tabIndex = -1;
      (target.button || target.tr).focus();
    }
  });
  const expandAll = () => setAll(true);
  const collapseAll = () => setAll(false);
  if (nodes.some(node => node.branch)) {
    const controls = document.createElement('div');
    controls.className = 'isu-tree-table-actions';
    controls.append(
      createButton({ variant: 'outline', size: 'sm', label: t('treeTable.expand', 'Tümünü aç'), onClick: expandAll }),
      createButton({ variant: 'outline', size: 'sm', label: t('treeTable.collapse', 'Tümünü kapat'), onClick: collapseAll }),
    );
    root.append(controls);
  }
  root.append(scroll);
  refresh();
  return Object.assign(root, {
    toggle, expandAll, collapseAll,
    getExpanded: () => nodes.filter(node => node.branch && node.open).map(node => node.id),
  });
}
