import { controlSizes } from '../js/control-size.js';
import { createSelect } from './Input.js';
import { fieldArgTypes } from './story-helpers/fields.js';

export default {
  title: 'Forms/Selection/Select',
  id: 'components-form-elements',
  parameters: { previewWidth: 'field' },
  argTypes: { ...fieldArgTypes, size: { control: 'select', options: controlSizes } },
};

const SelectTemplate = (args) => createSelect(args);

export const Select = SelectTemplate.bind({});
Select.storyName = 'Default';
Select.args = {
  disabled: false,
  value: '',
};

export const DisabledSelect = SelectTemplate.bind({});
DisabledSelect.storyName = 'Disabled';
DisabledSelect.args = {
  disabled: true,
  value: 'option1',
};

// A list box does not open, so it has no dropdown arrow.
export const MultipleSelect = () => {
  const select = createSelect({});
  select.multiple = true;
  select.setAttribute('aria-label', 'Departments');
  return select;
};
MultipleSelect.storyName = 'Multiple';
