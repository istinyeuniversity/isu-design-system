import { createInput } from '../Input.js';

export const fieldArgTypes = {
  disabled: { control: 'boolean' },
  required: { control: 'boolean' },
  error: { control: 'boolean' },
};

export function field(label, placeholder) {
  const wrapper = document.createElement('label');
  wrapper.append(label, createInput({ placeholder }));
  return wrapper;
}

export const wrapField = (label, el) => {
  const box = document.createElement('div');
  box.style.cssText = 'margin: 0.5rem 0; display: flex; flex-wrap: wrap; align-items: center; gap: 1rem;';
  const lbl = document.createElement('span');
  lbl.textContent = label;
  lbl.style.cssText = 'font-size: 0.875rem; color: #525252; min-width: 12rem;';
  box.appendChild(lbl);
  box.appendChild(el);
  return box;
};
