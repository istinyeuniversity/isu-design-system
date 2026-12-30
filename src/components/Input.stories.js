import { controlSizes } from '../js/control-size.js';
import { createInput } from './Input.js';
import { fieldArgTypes } from './story-helpers/fields.js';

export default {
  title: 'Forms/Input',
  id: 'components-form-elements',
  parameters: { previewWidth: 'field' },
  argTypes: { ...fieldArgTypes, size: { control: 'select', options: controlSizes } },
};

const InputTemplate = (args) => createInput(args);

export const TextInput = InputTemplate.bind({});
TextInput.args = {
  type: 'text',
  placeholder: 'Enter your name',
  value: '',
  disabled: false,
  error: false,
};

export const EmailInput = InputTemplate.bind({});
EmailInput.args = {
  type: 'email',
  placeholder: 'your@email.com',
  value: '',
  disabled: false,
  error: false,
};

export const PasswordInput = InputTemplate.bind({});
PasswordInput.args = {
  type: 'password',
  placeholder: 'Enter password',
  value: '',
  disabled: false,
  error: false,
};

export const DisabledInput = InputTemplate.bind({});
DisabledInput.args = {
  type: 'text',
  placeholder: 'Disabled input',
  value: 'This is disabled',
  disabled: true,
  error: false,
};

export const ErrorInput = InputTemplate.bind({});
ErrorInput.args = {
  type: 'text',
  placeholder: 'Error input',
  value: 'Invalid value',
  disabled: false,
  error: true,
};
