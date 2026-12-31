import { controlSizes } from '../js/control-size.js';
import { createInput } from './Input.js';
import { fieldArgTypes } from './story-helpers/fields.js';

export default {
  title: 'Forms/Inputs/Text',
  id: 'components-form-elements',
  parameters: { previewWidth: 'field' },
  argTypes: { ...fieldArgTypes, size: { control: 'select', options: controlSizes } },
};

const InputTemplate = (args) => createInput(args);

export const TextInput = InputTemplate.bind({});
TextInput.storyName = 'Default';
TextInput.args = {
  type: 'text',
  placeholder: 'Enter your name',
  value: '',
  disabled: false,
  error: false,
};

export const EmailInput = InputTemplate.bind({});
EmailInput.storyName = 'Email';
EmailInput.args = {
  type: 'email',
  placeholder: 'your@email.com',
  value: '',
  disabled: false,
  error: false,
};

export const PasswordInput = InputTemplate.bind({});
PasswordInput.storyName = 'Password';
PasswordInput.args = {
  type: 'password',
  placeholder: 'Enter password',
  value: '',
  disabled: false,
  error: false,
};

export const DisabledInput = InputTemplate.bind({});
DisabledInput.storyName = 'Disabled';
DisabledInput.args = {
  type: 'text',
  placeholder: 'Disabled input',
  value: 'This is disabled',
  disabled: true,
  error: false,
};

export const ErrorInput = InputTemplate.bind({});
ErrorInput.storyName = 'Error';
ErrorInput.args = {
  type: 'text',
  placeholder: 'Error input',
  value: 'Invalid value',
  disabled: false,
  error: true,
};
