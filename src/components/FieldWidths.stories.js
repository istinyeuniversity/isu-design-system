import { field } from './story-helpers/fields.js';

export default {
  title: 'Layout/Forms/Field Widths',
  id: 'components-layout',
};

export const FieldWidths = () => {
  const stack = document.createElement('div');
  stack.className = 'isu-form-grid';
  for (const size of ['xs', 'sm', 'md', 'lg', 'xl', 'full']) {
    const name = 'isu-width-' + size;
    const row = field(name, 'Örnek metin');
    row.className = name;
    stack.append(row);
  }
  return stack;
};
