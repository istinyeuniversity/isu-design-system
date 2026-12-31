import { createSpinner } from './Feedback.js';

export default {
  title: 'Feedback/Loading/Spinner',
  id: 'components-feedback',
};

const SpinnerTemplate = ({ size }) => {
  return createSpinner({ size });
};

export const SmallSpinner = SpinnerTemplate.bind({});
SmallSpinner.storyName = 'Small';
SmallSpinner.args = {
  size: 'sm',
};

export const MediumSpinner = SpinnerTemplate.bind({});
MediumSpinner.storyName = 'Medium';
MediumSpinner.args = {
  size: 'md',
};

export const LargeSpinner = SpinnerTemplate.bind({});
LargeSpinner.storyName = 'Large';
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
SpinnerWithText.storyName = 'With Text';
