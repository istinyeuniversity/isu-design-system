import { createPopover } from './Popover.js';
import { createButton } from './Button.js';
import { createInput } from './Input.js';
import { placements } from '../js/behaviors/popup.js';
import { initAuto } from '../js/auto-init.js';

export default {
  title: 'Overlays/Contextual/Popover',
  id: 'overlays-popover',
  parameters: { layout: 'centered' },
  argTypes: {
    placement: { control: 'select', options: Object.keys(placements) },
    onOpenChange: { action: 'openChange' },
  },
  args: { placement: 'bottom-start' },
  render: args => createPopover(args),
};

export const Default = {
  args: { trigger: 'Submission details', content: 'Applications close on 15 December at 17:00. You can edit your draft until then.' },
};

export const QuickEdit = {
  render(args) {
    const trigger = createButton({ label: 'Edit name', variant: 'outline' });
    const form = document.createElement('form');
    form.className = 'grid gap-3';
    const label = document.createElement('label');
    label.className = 'isu-form-label';
    label.textContent = 'Display name';
    const input = createInput({ value: 'Ada', required: true });
    label.append(input);
    form.append(label, createButton({ label: 'Save', type: 'submit', size: 'sm' }));
    const popover = createPopover({ ...args, trigger, content: form, ariaLabel: 'Edit name' });
    form.addEventListener('submit', event => {
      event.preventDefault();
      trigger.querySelector('.isu-button-label').textContent = `Edit name · ${input.value}`;
      popover.close();
    });
    return popover;
  },
};

export const Declarative = {
  render({ placement }) {
    const host = document.createElement('div');
    host.innerHTML = `
      <div data-isu-popover>
        <button type="button" class="isu-button isu-button-outline">Notifications</button>
        <div hidden class="p-3">
          <label><input type="checkbox" class="isu-checkbox"> Email me about new applications</label>
        </div>
      </div>`;
    host.firstElementChild.dataset.placement = placement;
    initAuto(host);
    return host;
  },
};

export const LongContentInScrollArea = () => {
  const host = document.createElement('div');
  host.className = 'isu-table-scroll';
  host.append(createPopover({
    trigger: 'Açıklamalar',
    content: 'Ders kaydınızı tamamlamadan önce seçtiğiniz dersleri kontrol edin. '.repeat(30),
  }));
  return host;
};
