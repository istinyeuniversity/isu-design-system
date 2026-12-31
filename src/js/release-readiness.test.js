import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import ISU, {
  closeDrawer,
  configure,
  createDataTable,
  createDrawer,
  createDualListbox,
  createEditableTable,
  createFileUpload,
  createFilterToolbar,
  createMenu,
  createNotificationMenu,
  createRating,
  createTimeline,
  createTree,
  createTreeTable,
  init,
  openDrawer,
} from './index.js';
import { resetConfig } from './config.js';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');

afterEach(() => {
  resetConfig();
  document.body.className = '';
  document.body.replaceChildren();
});

describe('Package and cross-component regressions', () => {
  it('keeps package.json, build banners and ISU.version synchronized without runtime dependencies', () => {
    const pkg = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8'));
    expect(ISU.version).toBe(pkg.version);
    expect(pkg.scripts['build:js']).toContain(`v${pkg.version}`);
    expect(pkg.scripts['build:esm']).toContain(`v${pkg.version}`);
    expect(Object.keys(pkg.dependencies ?? {})).toHaveLength(0);
  });

  it('localizes built-in labels across Turkish and English for all enterprise components', () => {
    for (const [locale, expected] of [
      ['tr', { available: 'Kullanılabilir', expand: 'Tümünü aç', dirty: 'Kaydedilmemiş değişiklikler var', clear: 'Tümünü temizle', unread: '1 okunmamış', actor: 'İşlemi yapan', rating: '3 / 5' }],
      ['en', { available: 'Available', expand: 'Expand all', dirty: 'Unsaved changes', clear: 'Clear all', unread: '1 unread', actor: 'Performed by', rating: '3 of 5' }],
    ]) {
      configure({ locale });

      const lists = createDualListbox({ items: [{ id: '1', label: 'Ada' }] });
      expect(lists.querySelector('legend').textContent).toContain(expected.available);

      const treeTable = createTreeTable({
        columns: [{ key: 'name', label: 'Unit' }],
        rows: [{ id: '1', name: 'IT', children: [{ id: '2', name: 'Net' }] }],
      });
      expect(treeTable.querySelector('.isu-tree-table-actions button').textContent).toBe(expected.expand);

      const editable = createEditableTable({
        columns: [{ key: 'name', label: 'Item', editor: 'text' }],
        rows: [{ name: 'Desk' }],
      });
      editable.addRow({ name: 'Chair' });
      expect(editable.querySelector('[role="status"]').textContent).toBe(expected.dirty);

      const toolbar = createFilterToolbar({
        filters: [{ key: 'state', label: 'State', type: 'select', options: [{ value: 'open', label: 'Open' }] }],
        values: { state: 'open' },
      });
      expect(toolbar.querySelector('.isu-filter-toolbar-tags .isu-button').textContent).toBe(expected.clear);

      const notifications = createNotificationMenu({ items: [{ id: 1, title: 'Request' }] });
      expect(notifications.firstElementChild.getAttribute('aria-label')).toContain(expected.unread);

      const timeline = createTimeline({ items: [{ title: 'Created', person: 'Ada' }] });
      expect(timeline.textContent).toContain(expected.actor);

      const rating = createRating({ value: 3, max: 5 });
      expect(rating.getAttribute('aria-valuetext')).toBe(expected.rating);
    }
  });

  it('composes enterprise workspace components and runs idempotent declarative init without duplication', () => {
    const host = document.createElement('div');
    host.innerHTML = `
      <div data-isu-notification-menu data-options='{"items":[{"id":1,"title":"Yeni talep"}]}'></div>
      <div data-isu-filter-toolbar data-options='{"filters":[{"key":"state","label":"Durum","type":"select","options":[{"value":"open","label":"Açık"}]}]}'></div>
      <div data-isu-tree-table data-options='{"columns":[{"key":"name","label":"Birim"}],"rows":[{"id":1,"name":"Bilgi İşlem","children":[{"id":2,"name":"Ağ"}]}]}'></div>
      <div data-isu-editable-table data-options='{"columns":[{"key":"qty","label":"Adet","editor":"number","min":1}]}'></div>
      <div data-isu-dual-listbox data-options='{"items":[{"id":1,"label":"Ada"}],"name":"team"}'></div>
    `;
    document.body.append(host);

    init(host);
    const childCounts = Array.from(host.children, el => el.childElementCount);
    expect(childCounts).toEqual([1, 1, 1, 1, 1]);

    // Second init (e.g. after HTMX partial swap) must be strictly idempotent
    init(host);
    expect(Array.from(host.children, el => el.childElementCount)).toEqual(childCounts);

    // Programmatic composition: DataTable with row Menu + Drawer form + Tree + FileUpload
    const table = createDataTable({
      selectable: 'multiple',
      columns: [
        { key: 'name', label: 'Talep' },
        { key: 'actions', label: 'İşlemler', render: () => createMenu({ trigger: 'İşlem', items: [{ label: 'İncele' }] }) },
      ],
      rows: [{ id: 'r1', name: 'Laboratuvar' }, { id: 'r2', name: 'Kütüphane' }],
    });
    host.append(table);
    table.setSearch('Laboratuvar');
    expect(table.querySelectorAll('tbody tr')).toHaveLength(1);
    table.querySelector('thead input[type="checkbox"]').click();
    expect(table.getSelectedRows().map(r => r.id)).toEqual(['r1']);

    const tree = createTree({
      checkboxes: true,
      cascade: true,
      items: [{ id: 'root', label: 'Birimler', children: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] }],
    });
    tree.select('a');
    expect(tree.getSelectedIds()).toEqual(['a']);

    const upload = createFileUpload({ multiple: true, accept: '.pdf', maxSize: 1024 });
    const form = document.createElement('form');
    form.append(tree, upload);
    const drawer = createDrawer({ title: 'Yeni kayıt', content: form, formActions: true });
    openDrawer(drawer);
    try {
      expect(drawer.querySelectorAll('.isu-drawer-footer button')).toHaveLength(2);
      expect(drawer.querySelector('button[type="submit"]').form).toBe(form);
    } finally {
      closeDrawer(drawer);
    }
  });
});
