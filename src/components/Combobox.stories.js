import { controlSizes } from '../js/control-size.js';
import { createCombobox } from './Combobox.js';

export default {
  title: 'Forms/Selection/Combobox',
  id: 'components-combobox',
  parameters: { previewWidth: 'field' },
};

const departments = [
  { value: 'cs', label: 'Bilgisayar Mühendisliği' },
  { value: 'ee', label: 'Elektrik-Elektronik Mühendisliği' },
  { value: 'arch', label: 'İç Mimarlık' },
  { value: 'med', label: 'Tıp' },
];

function example(config) {
  const form = document.createElement('form');
  const label = document.createElement('label');
  label.textContent = 'Bölüm';
  const field = createCombobox({ name: 'department', ariaLabel: 'Bölüm', placeholder: 'Bölüm ara…', ...config });
  label.htmlFor = field.input.id;
  form.append(label, field);
  return form;
}

export const Local = ({ size }) => example({ options: departments, size });
Local.argTypes = { size: { control: 'select', options: controlSizes } };
export const Selected = () => example({ options: departments, value: 'cs' });
export const Disabled = () => example({ options: departments, value: 'med', disabled: true });
export const Remote = () => example({
  async loadOptions(query) {
    await new Promise(resolve => setTimeout(resolve, 400));
    return departments.filter(item => item.label.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')));
  },
});
