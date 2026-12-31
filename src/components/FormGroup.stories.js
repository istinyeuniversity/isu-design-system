import { createInput, createTextarea, createSelect, createCheckbox, createRadio, createFormGroup } from './Input.js';
import { fieldArgTypes } from './story-helpers/fields.js';

export default {
  title: 'Forms/Form Group',
  id: 'components-form-elements',
  parameters: { previewWidth: 'field' },
  argTypes: fieldArgTypes,
};

const FormGroupTemplate = ({ label, help, error, childrenType }) => {
  let children = [];

  switch (childrenType) {
    case 'input':
      children = [createInput({ placeholder: 'Enter text...' })];
      break;
    case 'textarea':
      children = [createTextarea({ placeholder: 'Enter description...' })];
      break;
    case 'select':
      children = [createSelect({})];
      break;
    case 'checkbox':
      children = [createCheckbox({ label: 'Accept terms', name: 'terms' })];
      break;
    case 'radio':
      children = [
        createRadio({ label: 'Option 1', name: 'radio-group', value: '1' }),
        createRadio({ label: 'Option 2', name: 'radio-group', value: '2' }),
        createRadio({ label: 'Option 3', name: 'radio-group', value: '3' })
      ];
      break;
  }

  return createFormGroup({ label, help, error, children });
};

export const FormGroupInput = FormGroupTemplate.bind({});
FormGroupInput.storyName = 'Input';
FormGroupInput.args = {
  label: 'Full Name',
  help: 'Please enter your full name',
  error: '',
  childrenType: 'input',
};

export const FormGroupWithError = FormGroupTemplate.bind({});
FormGroupWithError.storyName = 'Error';
FormGroupWithError.args = {
  label: 'Email Address',
  help: '',
  error: 'Please enter a valid email address',
  childrenType: 'input',
};

export const FormGroupTextarea = FormGroupTemplate.bind({});
FormGroupTextarea.storyName = 'Textarea';
FormGroupTextarea.parameters = { previewWidth: 'textarea' };
FormGroupTextarea.args = {
  label: 'Message',
  help: 'Maximum 500 characters',
  error: '',
  childrenType: 'textarea',
};

export const FormGroupSelect = FormGroupTemplate.bind({});
FormGroupSelect.storyName = 'Select';
FormGroupSelect.args = {
  label: 'Department',
  help: 'Select your department',
  error: '',
  childrenType: 'select',
};

export const FormGroupCheckbox = FormGroupTemplate.bind({});
FormGroupCheckbox.storyName = 'Checkbox';
FormGroupCheckbox.args = {
  label: 'Preferences',
  help: 'Select your preferences',
  error: '',
  childrenType: 'checkbox',
};

export const FormGroupRadio = FormGroupTemplate.bind({});
FormGroupRadio.storyName = 'Radio';
FormGroupRadio.args = {
  label: 'Account Type',
  help: 'Choose your account type',
  error: '',
  childrenType: 'radio',
};
