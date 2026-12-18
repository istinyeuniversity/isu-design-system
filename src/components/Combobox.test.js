import { afterEach, describe, expect, it, vi } from 'vitest';
import { createCombobox, init } from '../js/index.js';
import { configure, resetConfig } from '../js/config.js';

const options = [
  { value: '1', label: 'İç Mimarlık' },
  { value: '2', label: 'Tıp' },
  { value: '3', label: 'Disabled', disabled: true },
];
function type(input, value) {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}
function press(input, key) {
  input.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
}

afterEach(() => {
  document.body.replaceChildren();
  resetConfig();
  vi.useRealTimers();
});

describe('Combobox', () => {
  it('filters Turkish labels and submits only the selected id', () => {
    const form = document.createElement('form');
    const onChange = vi.fn();
    const field = createCombobox({ options, name: 'id', required: true, onChange });
    form.append(field);
    document.body.append(form);
    const { input } = field;
    type(input, 'iç');
    expect(field.querySelectorAll('[role=option]')).toHaveLength(1);
    expect(form.checkValidity()).toBe(false);
    press(input, 'ArrowDown');
    expect(document.getElementById(input.getAttribute('aria-activedescendant')).textContent).toBe('İç Mimarlık');
    press(input, 'Enter');
    expect(form.checkValidity()).toBe(true);
    expect([...new FormData(form)]).toEqual([['id', '1']]);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('1');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('wraps around enabled options and restores a selection on escape or blur', () => {
    const { input, select } = createCombobox({ options, value: '1' });
    press(input, 'ArrowUp');
    press(input, 'Enter');
    expect(select.value).toBe('2');
    type(input, 'other');
    press(input, 'Escape');
    expect(input.value).toBe('Tıp');
    type(input, 'search');
    input.dispatchEvent(new Event('blur'));
    expect(input.value).toBe('Tıp');
    type(input, '');
    expect(select.value).toBe('');
  });

  it('enhances a labeled select once and supports mouse selection, change and reset', () => {
    const form = document.createElement('form');
    form.innerHTML = '<label for="dept">Department</label><select id="dept" data-isu-combobox name="dept"><option value="a">A</option><option value="b">B</option></select>';
    document.body.append(form);
    const select = form.querySelector('select');
    const changed = vi.fn();
    select.addEventListener('change', changed);
    init(form);
    init(form);
    expect(form.querySelectorAll('input')).toHaveLength(1);
    const input = form.querySelector('input');
    expect(form.querySelector('label').control).toBe(input);
    input.click();
    form.querySelectorAll('[role=option]')[1].click();
    expect(changed).toHaveBeenCalledTimes(1);
    expect(select.value).toBe('b');
    expect(input.value).toBe('B');
    form.reset();
    expect(input.value).toBe('A');
    expect(select.value).toBe('a');
  });

  it('debounces requests, ignores late responses and renders labels as plain text', async () => {
    vi.useFakeTimers();
    const requests = [];
    const loadOptions = (query, signal) => new Promise(resolve => requests.push({ query, signal, resolve }));
    const field = createCombobox({ loadOptions });
    type(field.input, 'a');
    type(field.input, 'ab');
    await vi.advanceTimersByTimeAsync(250);
    expect(requests.map(r => r.query)).toEqual(['ab']);
    type(field.input, 'abc');
    expect(requests[0].signal.aborted).toBe(true);
    await vi.advanceTimersByTimeAsync(250);
    requests[1].resolve([{ value: '42', label: '<b>Name</b>' }]);
    await Promise.resolve();
    requests[0].resolve(options);
    await Promise.resolve();
    expect(field.querySelector('b')).toBeNull();
    expect(field.querySelector('[role=option]').textContent).toBe('<b>Name</b>');
    field.querySelector('[role=option]').click();
    expect(field.select.value).toBe('42');
  });

  it('shows localized empty, loading and error states', async () => {
    vi.useFakeTimers();
    configure({ locale: 'en' });
    const field = createCombobox({ loadOptions: vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue([]) });
    const status = field.querySelector('[role=status]');
    type(field.input, 'abc');
    expect(status.textContent).toBe('Loading');
    await vi.advanceTimersByTimeAsync(250);
    expect(status.textContent).toBe('Could not load results');
    type(field.input, 'def');
    await vi.advanceTimersByTimeAsync(250);
    expect(status.textContent).toBe('No results');
  });
});
