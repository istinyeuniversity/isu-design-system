import { createSpinner } from './Feedback.js';

export default {
  title: 'Feedback/Spinner',
  id: 'components-feedback',
};

const SpinnerTemplate = ({ size }) => {
  return createSpinner({ size });
};

export const SmallSpinner = SpinnerTemplate.bind({});
SmallSpinner.args = {
  size: 'sm',
};

export const MediumSpinner = SpinnerTemplate.bind({});
MediumSpinner.args = {
  size: 'md',
};

export const LargeSpinner = SpinnerTemplate.bind({});
LargeSpinner.args = {
  size: 'lg',
};

export const SpinnerWithText = () => {
  const container = document.createElement('div');
  container.className = 'isu-flex items-center';

  const spinner = createSpinner({ size: 'md' });
  const text = document.createElement('span');
  text.className = 'isu-loading-text';
  text.textContent = 'Loading...';

  container.appendChild(spinner);
  container.appendChild(text);

  return container;
};
