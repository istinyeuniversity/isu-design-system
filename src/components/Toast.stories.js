import { createToast } from './Feedback.js';

export default {
  title: 'Feedback/Toast',
  id: 'components-feedback',
};

const ToastTemplate = ({ variant, title, message }) => {
  return createToast({ variant, title, message, duration: 0 }); // Don't auto-remove for demo
};

export const SuccessToast = ToastTemplate.bind({});
SuccessToast.args = {
  variant: 'success',
  title: 'Success!',
  message: 'Your profile has been updated successfully.',
};

export const ErrorToast = ToastTemplate.bind({});
ErrorToast.args = {
  variant: 'error',
  title: 'Error!',
  message: 'Failed to save changes. Please try again.',
};

export const WarningToast = ToastTemplate.bind({});
WarningToast.args = {
  variant: 'warning',
  title: 'Warning',
  message: 'Your session will expire in 5 minutes.',
};

export const InfoToast = ToastTemplate.bind({});
InfoToast.args = {
  variant: 'info',
  title: 'Information',
  message: 'New features are available. Check them out!',
};
