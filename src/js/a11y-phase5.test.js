import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAccordion } from '../components/Accordion.js';
import { createCombobox } from '../components/Combobox.js';
import { createDatePicker } from '../components/DatePicker.js';
import { createDrawer, openDrawer } from '../components/Drawer.js';
import { createImageSlider } from '../components/ImageSlider.js';
import { createMenu } from '../components/Menu.js';
import { createModal, openModal } from '../components/Modal.js';
import { createMultiSelect } from '../components/MultiSelect.js';
import { createRating } from '../components/Rating.js';
import { createSidebar } from '../components/Sidebar.js';
import { attachTooltip } from '../components/Tooltip.js';
import { configure, resetConfig } from './config.js';

afterEach(() => {
  resetConfig();
  document.body.replaceChildren();
});

const pressEscape = (target) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));

describe('Phase 5 accessibility and keyboard audit', () => {
  it('closes only the innermost popup or overlay when Escape is pressed inside a Drawer or Modal', () => {
    const combo = createCombobox({ options: [{ value: '1', label: 'Bilgisayar Mühendisliği' }] });
    const datePicker = createDatePicker({ value: '2026-12-30' });
    const msHost = document.createElement('div');
    const menu = createMenu({ trigger: 'İşlemler', items: [{ label: 'Düzenle' }] });
    const content = document.createElement('div');
    content.append(combo, datePicker, msHost, menu);

    const drawer = createDrawer({ title: 'Kayıt düzenle', content });
    document.body.append(drawer);
    const ms = createMultiSelect(msHost, { options: [{ value: 'a', label: 'A' }] });
    openDrawer(drawer);

    // 1. Combobox Escape closes dropdown, keeps Drawer open
    combo.input.click();
    expect(combo.input.getAttribute('aria-expanded')).toBe('true');
    pressEscape(combo.input);
    expect(combo.input.getAttribute('aria-expanded')).toBe('false');
    expect(drawer.__isuClosing).toBeFalsy();

    // 2. DatePicker Escape from header button (prevBtn) closes calendar, keeps Drawer open
    datePicker.open();
    const prevBtn = datePicker.querySelector('.isu-date-picker-prev');
    prevBtn.focus();
    pressEscape(prevBtn);
    expect(datePicker.querySelector('.isu-date-picker-popover').hidden).toBe(true);
    expect(document.activeElement).toBe(datePicker.querySelector('.isu-date-picker-input'));
    expect(drawer.__isuClosing).toBeFalsy();

    // 3. MultiSelect Escape closes listbox, keeps Drawer open
    ms.open();
    expect(ms.isOpen).toBe(true);
    pressEscape(document.activeElement || ms.panel);
    expect(ms.isOpen).toBe(false);
    expect(drawer.__isuClosing).toBeFalsy();

    // 4. Stacked Modal over Drawer: Escape closes only the top Modal, keeping Drawer open and body scroll locked
    const confirm = createModal({ title: 'Kaydı sil?' });
    openModal(confirm);
    expect(document.body.classList.contains('isu-no-scroll')).toBe(true);
    pressEscape(confirm.querySelector('.isu-modal-dialog'));
    expect(confirm.__isuClosing).toBe(true);
    expect(drawer.__isuClosing).toBeFalsy();
    expect(document.body.classList.contains('isu-no-scroll')).toBe(true);

    // 5. Next Escape closes the Drawer itself and unlocks body scroll
    pressEscape(drawer.querySelector('.isu-drawer'));
    expect(drawer.__isuClosing).toBe(true);
    expect(document.body.classList.contains('isu-no-scroll')).toBe(false);
  });

  it('marks collapsed Accordion panels and inactive ImageSlider slides inert and follows tab indicator focus', () => {
    const acc = createAccordion({
      items: [
        { title: 'Bölüm 1', content: '<a href="#1">Bağlantı 1</a>', value: '1' },
        { title: 'Bölüm 2', content: '<a href="#2">Bağlantı 2</a>', value: '2' },
      ],
      defaultValue: '1',
    });
    const panels = acc.querySelectorAll('.isu-accordion-content');
    expect(panels[0].inert).toBe(false);
    expect(panels[1].inert).toBe(true);
    acc.setValue('2');
    expect(panels[0].inert).toBe(true);
    expect(panels[1].inert).toBe(false);

    const slider = createImageSlider({
      slides: [{ src: 'a.jpg', alt: 'A' }, { src: 'b.jpg', alt: 'B' }],
    });
    document.body.append(slider);
    const slides = slider.querySelectorAll('.isu-image-slider-slide');
    expect(slides[0].inert).toBe(false);
    expect(slides[1].inert).toBe(true);

    const dots = slider.querySelectorAll('.isu-image-slider-dot');
    dots[0].focus();
    dots[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(dots[1]);
    expect(slides[0].inert).toBe(true);
    expect(slides[1].inert).toBe(false);
  });

  it('wires Sidebar group aria-controls, prevents disabled link navigation, dismisses Tooltip on Escape and localizes Rating aria-valuetext', () => {
    const onNavigate = vi.fn();
    const sidebar = createSidebar({
      onNavigate,
      items: [
        { label: 'Pasif', disabled: true, href: '#disabled' },
        { label: 'Ayarlar', children: [{ label: 'Genel', href: '#general' }] },
      ],
    });
    const disabledLink = sidebar.querySelector('.isu-sidebar-link.is-disabled');
    expect(disabledLink.tabIndex).toBe(-1);
    disabledLink.click();
    expect(onNavigate).not.toHaveBeenCalled();

    const groupTrigger = sidebar.querySelector('.isu-sidebar-group-trigger');
    const groupBody = sidebar.querySelector('.isu-sidebar-group-items');
    expect(groupTrigger.getAttribute('aria-controls')).toBe(groupBody.id);

    const tipBtn = document.createElement('button');
    attachTooltip(tipBtn, 'Yardım');
    const modal = createModal({ title: 'Form', content: tipBtn });
    openModal(modal);
    tipBtn.focus();
    pressEscape(tipBtn);
    expect(tipBtn.hasAttribute('data-tooltip-dismissed')).toBe(true);
    expect(modal.__isuClosing).toBeFalsy();
    tipBtn.dispatchEvent(new FocusEvent('blur'));
    expect(tipBtn.hasAttribute('data-tooltip-dismissed')).toBe(false);

    configure({ locale: 'tr' });
    const rating = createRating({ value: 4, max: 5 });
    expect(rating.getAttribute('aria-valuetext')).toBe('4 / 5');
  });
});
