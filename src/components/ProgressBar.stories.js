import { createProgressBar } from './Feedback.js';

export default {
  title: 'Feedback/Loading/Progress Bar',
  id: 'components-feedback',
  argTypes: { showLabel: { control: 'boolean' } },
};

const ProgressTemplate = ({ value, max, showLabel }) => {
  return createProgressBar({ value, max, showLabel });
};

export const Progress25 = ProgressTemplate.bind({});
Progress25.storyName = '25%';
Progress25.args = {
  value: 25,
  max: 100,
  showLabel: true,
};

export const Progress50 = ProgressTemplate.bind({});
Progress50.storyName = '50%';
Progress50.args = {
  value: 50,
  max: 100,
  showLabel: true,
};

export const Progress75 = ProgressTemplate.bind({});
Progress75.storyName = '75%';
Progress75.args = {
  value: 75,
  max: 100,
  showLabel: true,
};

export const Progress100 = ProgressTemplate.bind({});
Progress100.storyName = '100%';
Progress100.args = {
  value: 100,
  max: 100,
  showLabel: true,
};

export const ProgressWithoutLabel = ProgressTemplate.bind({});
ProgressWithoutLabel.storyName = 'Without Label';
ProgressWithoutLabel.args = {
  value: 60,
  max: 100,
  showLabel: false,
};
