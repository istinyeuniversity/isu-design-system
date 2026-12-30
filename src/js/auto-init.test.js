import { afterEach, describe, expect, it, vi } from 'vitest';
import { initAuto } from './auto-init.js';
import { createModal, openModal } from '../components/Modal.js';

const mount = (html) => {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.appendChild(host);
  initAuto(host);
  return host;
};
const click = (el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('declarative behaviors (data-isu-*)', () => {
  it('keeps the requested control size when enhancing native fields', () => {
    const host = mount(`
      <input data-isu-date-picker data-size="sm">
      <div data-isu-date-range-picker data-size="lg"><input type="date"><input type="date"></div>
      <select data-isu-combobox data-size="xs"></select>
      <select multiple data-isu-multi-select data-size="xl"></select>
      <div data-isu-copy-link data-size="unknown"></div>`);
    expect(host.querySelector('.isu-date-picker-input-wrap.isu-control-sm')).toBeTruthy();
    expect(host.querySelector('.isu-date-range-picker .isu-control-lg')).toBeTruthy();
    expect(host.querySelector('.isu-combobox input.isu-control-xs')).toBeTruthy();
    expect(host.querySelector('.isu-multi-select-trigger.isu-control-xl')).toBeTruthy();
    expect(host.querySelector('.isu-copy-link-md')).toBeTruthy();
  });

  it('data-isu-dismiss removes the closest alert, banner or toast', () => {
    const host = mount(`
      <div class="isu-alert isu-alert-info"><div class="isu-alert-body">
        <div class="isu-alert-content">Bilgi</div>
        <button type="button" class="isu-alert-dismiss" data-isu-dismiss aria-label="Kapat">×</button>
      </div></div>
      <div class="isu-banner isu-banner-info"><button data-isu-dismiss>×</button></div>`);
    click(host.querySelector('.isu-alert [data-isu-dismiss]'));
    click(host.querySelector('.isu-banner [data-isu-dismiss]'));
    expect(host.querySelector('.isu-alert')).toBeNull();
    expect(host.querySelector('.isu-banner')).toBeNull();
  });

  it('data-isu-close closes the modal it is in', async () => {
    const content = document.createElement('div');
    content.innerHTML = '<button type="button" data-isu-close>İptal</button>';
    const modal = createModal({ title: 'Sil', content });
    openModal(modal);
    initAuto(document);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(modal.classList.contains('is-open')).toBe(true);
    click(modal.querySelector('[data-isu-close]'));
    expect(modal.classList.contains('is-open')).toBe(false);
  });

  it('initializes the sidebar once on every drawer template opening', async () => {
    const host = mount(`
      <button data-isu-drawer-target="#menu">Menü</button>
      <template id="menu">
        <aside class="isu-sidebar" data-isu-sidebar>
          <div class="isu-sidebar-group" data-open="false">
            <button class="isu-sidebar-group-trigger">Ayarlar</button>
            <div class="isu-sidebar-group-items">Profil</div>
          </div>
        </aside>
        <button data-isu-close>Kapat</button>
      </template>`);
    const opener = host.querySelector('button');
    opener.focus();
    for (let i = 0; i < 2; i++) {
      click(opener);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const drawer = document.querySelector('.isu-drawer-root.is-open');
      const trigger = drawer.querySelector('.isu-sidebar-group-trigger');
      const items = drawer.querySelector('.isu-sidebar-group-items');
      expect(items.hidden).toBe(true);
      initAuto(document);
      click(trigger);
      expect(items.hidden).toBe(false);
      click(trigger);
      expect(items.hidden).toBe(true);
      click(drawer.querySelector('[data-isu-close]'));
      await vi.waitFor(() => expect(drawer.isConnected).toBe(false));
      expect(document.activeElement).toBe(opener);
    }
  });

  it('initializes the date picker in a modal template and closes on Escape', async () => {
    const host = mount(`
      <button data-isu-modal-target="#dates">Tarih</button>
      <template id="dates" data-closable="false">
        <form><input data-isu-date-picker name="date" value="2026-12-01"></form>
      </template>`);
    click(host.querySelector('button'));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const form = document.querySelector('.isu-modal form');
    const picker = form.querySelector('.isu-date-picker');
    expect(picker).not.toBeNull();
    expect(form.closest('.isu-modal-dialog').contains(document.activeElement)).toBe(true);
    initAuto(document);
    expect(form.querySelectorAll('.isu-date-picker')).toHaveLength(1);
    picker.setValue(new Date(2026, 11, 24));
    expect(new FormData(form).get('date')).toBe('2026-12-24');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.querySelector('.isu-modal.is-open')).toBeNull();
  });

  it('opens a modal from a trigger inside a drawer template', async () => {
    const host = mount(`
      <button data-isu-drawer-target="#outer">Menü</button>
      <template id="outer">
        <button data-isu-modal-target="#inner">Detay</button>
        <button data-isu-close>Kapat</button>
      </template>
      <template id="inner"><button data-isu-close>Tamam</button></template>`);
    click(host.querySelector('button'));
    click(document.querySelector('.isu-drawer [data-isu-modal-target]'));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(document.querySelectorAll('.isu-modal.is-open')).toHaveLength(1);
    click(document.querySelector('.isu-modal [data-isu-close]'));
    click(document.querySelector('.isu-drawer [data-isu-close]'));
  });

  it('data-isu-nav-toggle opens and closes the mobile menu', () => {
    const host = mount(`
      <nav class="isu-nav">
        <button class="isu-nav-mobile-btn" data-isu-nav-toggle aria-controls="m" aria-expanded="false">≡</button>
        <div class="isu-nav-mobile" id="m"></div>
      </nav>`);
    const btn = host.querySelector('[data-isu-nav-toggle]');
    click(btn);
    expect(host.querySelector('#m').classList.contains('is-open')).toBe(true);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    click(btn);
    expect(host.querySelector('#m').classList.contains('is-open')).toBe(false);
  });

  it('data-isu-menu wires a server-rendered menu and keeps the app items', async () => {
    const onDelete = vi.fn();
    const host = mount(`
      <div class="isu-menu-root" data-isu-menu>
        <button type="button" class="isu-button isu-button-outline">İşlemler</button>
        <div class="isu-menu isu-menu-bottom-start">
          <a class="isu-menu-item" href="#edit">Düzenle</a>
          <button type="button" class="isu-menu-item isu-menu-item-danger" id="del">Sil</button>
        </div>
      </div>`);
    host.querySelector('#del').addEventListener('click', onDelete);
    const trigger = host.querySelector('.isu-button');
    const menu = host.querySelector('.isu-menu');
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id);
    expect(menu.querySelectorAll('[role="menuitem"]')).toHaveLength(2);

    click(trigger);
    expect(menu.classList.contains('is-open')).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(menu.classList.contains('is-open')).toBe(false);

    click(trigger);
    click(host.querySelector('#del'));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(menu.classList.contains('is-open')).toBe(false);

    initAuto(host); // idempotent: a second init must not double-toggle
    click(trigger);
    expect(menu.classList.contains('is-open')).toBe(true);
  });

  it('data-isu-sidebar opens collapsible groups', () => {
    const host = mount(`
      <aside class="isu-sidebar" data-isu-sidebar>
        <div class="isu-sidebar-group" data-open="false">
          <button type="button" class="isu-sidebar-group-trigger">Ayarlar</button>
          <div class="isu-sidebar-group-items"><a class="isu-sidebar-child-link" href="/p">Profil</a></div>
        </div>
      </aside>`);
    const trigger = host.querySelector('.isu-sidebar-group-trigger');
    expect(host.querySelector('.isu-sidebar-group-items').hidden).toBe(true);
    click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('.isu-sidebar-group-items').hidden).toBe(false);
  });

  it('data-isu-date-picker shows the ISU calendar and submits YYYY-MM-DD', () => {
    const host = mount(`
      <form><input data-isu-date-picker name="birth_date" id="bd" value="2026-12-01" required></form>`);
    const form = host.querySelector('form');
    const picker = form.querySelector('.isu-date-picker');
    expect(picker).not.toBeNull();
    const hidden = form.querySelector('input[name="birth_date"]');
    expect(hidden.type).toBe('hidden');
    expect(new FormData(form).get('birth_date')).toBe('2026-12-01');
    expect(picker.querySelector('.isu-date-picker-input').value).toBe('01.12.2026');
    expect(picker.querySelector('.isu-date-picker-input').id).toBe('bd');

    const onChange = vi.fn();
    hidden.addEventListener('change', onChange);
    picker.setValue(new Date(2026, 11, 24));
    click(picker.querySelector('.isu-date-picker-today-btn'));
    expect(onChange).toHaveBeenCalled();
    expect(hidden.value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('data-isu-copy-link builds the copy field', () => {
    const host = mount('<div data-isu-copy-link data-url="https://istinye.edu.tr"></div>');
    expect(host.querySelector('.isu-copy-link-input').value).toBe('https://istinye.edu.tr');
  });
});
