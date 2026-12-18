import { createAlert } from './Feedback.js';

export default {
  title: 'Feedback/Alert',
  id: 'components-feedback',
  argTypes: { dismissible: { control: 'boolean' } },
};

const AlertTemplate = ({ variant, title, description, dismissible }) => {
  return createAlert({ variant, title, description, dismissible });
};

export const SuccessAlert = AlertTemplate.bind({});
SuccessAlert.args = {
  variant: 'success',
  title: 'Success!',
  description: 'Your changes have been saved successfully.',
  dismissible: false,
};

export const ErrorAlert = AlertTemplate.bind({});
ErrorAlert.args = {
  variant: 'error',
  title: 'Error!',
  description: 'There was a problem processing your request.',
  dismissible: false,
};

export const WarningAlert = AlertTemplate.bind({});
WarningAlert.args = {
  variant: 'warning',
  title: 'Warning!',
  description: 'Please review your information before continuing.',
  dismissible: false,
};

export const InfoAlert = AlertTemplate.bind({});
InfoAlert.args = {
  variant: 'info',
  title: 'Information',
  description: 'Here is some important information you should know.',
  dismissible: false,
};

export const DismissibleAlert = AlertTemplate.bind({});
DismissibleAlert.args = {
  variant: 'info',
  title: 'Dismissible Alert',
  description: 'You can dismiss this alert by clicking the × button.',
  dismissible: true,
};
