import { createToast, toast } from './Feedback.js';
import { createButton } from './Button.js';
import { createFlex } from './Card.js';

export default {
  title: 'Feedback/Messages/Toast',
  id: 'components-feedback',
};

const ToastTemplate = ({ variant, title, message }) => {
  return createToast({ variant, title, message, duration: 0 }); // Don't auto-remove for demo
};

export const SuccessToast = ToastTemplate.bind({});
SuccessToast.storyName = 'Success';
SuccessToast.args = {
  variant: 'success',
  title: 'Success!',
  message: 'Your profile has been updated successfully.',
};

export const ErrorToast = ToastTemplate.bind({});
ErrorToast.storyName = 'Error';
ErrorToast.args = {
  variant: 'error',
  title: 'Error!',
  message: 'Failed to save changes. Please try again.',
};

export const WarningToast = ToastTemplate.bind({});
WarningToast.storyName = 'Warning';
WarningToast.args = {
  variant: 'warning',
  title: 'Warning',
  message: 'Your session will expire in 5 minutes.',
};

export const InfoToast = ToastTemplate.bind({});
InfoToast.storyName = 'Info';
InfoToast.args = {
  variant: 'info',
  title: 'Information',
  message: 'New features are available. Check them out!',
};

export const Manager = {
  beforeEach: () => () => toast.clear(),
  render() {
    const actions = [
      ['Success', 'success', () => toast.success(SuccessToast.args.message)],
      ['Error', 'error', () => toast.error(ErrorToast.args.message)],
      ['Warning', 'warning', () => toast.warning(WarningToast.args.message)],
      ['Info', 'primary', () => toast.info(InfoToast.args.message)],
      ['Queue 5', 'outline', () => {
        for (let i = 1; i <= 5; i++) toast.info(`Notification ${i} of 5`);
      }],
      ['Clear all', 'secondary', () => toast.clear()],
    ];
    const row = createFlex({
      children: actions.map(([label, variant, onClick]) => createButton({ label, variant, onClick })),
    });
    row.classList.add('flex-wrap', 'gap-2');
    return row;
  },
};
