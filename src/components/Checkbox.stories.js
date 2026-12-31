import { createCheckbox } from './Input.js';
import { fieldArgTypes } from './story-helpers/fields.js';

export default {
  title: 'Forms/Selection/Checkbox',
  id: 'components-form-elements',
  parameters: { previewWidth: 'field' },
  argTypes: fieldArgTypes,
};

const CheckboxTemplate = ({ label, checked, disabled, name }) => {
  return createCheckbox({ label, checked, disabled, name });
};

export const Checkbox = CheckboxTemplate.bind({});
Checkbox.storyName = 'Default';
Checkbox.args = {
  label: 'Accept terms and conditions',
  checked: false,
  disabled: false,
  name: 'terms',
};

export const CheckedCheckbox = CheckboxTemplate.bind({});
CheckedCheckbox.storyName = 'Checked';
CheckedCheckbox.args = {
  label: 'I agree to the terms',
  checked: true,
  disabled: false,
  name: 'agreement',
};

export const DisabledCheckbox = CheckboxTemplate.bind({});
DisabledCheckbox.storyName = 'Disabled';
DisabledCheckbox.args = {
  label: 'Disabled checkbox',
  checked: true,
  disabled: true,
  name: 'disabled',
};
