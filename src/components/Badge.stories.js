import { createBadge } from './Feedback.js';

export default {
  title: 'Data Display/Badge',
  id: 'components-feedback',
};

const BadgeTemplate = ({ text, variant, size }) => {
  return createBadge({ text, variant, size });
};

export const PrimaryBadge = BadgeTemplate.bind({});
PrimaryBadge.storyName = 'Primary';
PrimaryBadge.args = {
  text: 'Primary',
  variant: 'primary',
  size: 'sm',
};

export const SuccessBadge = BadgeTemplate.bind({});
SuccessBadge.storyName = 'Success';
SuccessBadge.args = {
  text: 'Success',
  variant: 'success',
  size: 'sm',
};

export const WarningBadge = BadgeTemplate.bind({});
WarningBadge.storyName = 'Warning';
WarningBadge.args = {
  text: 'Warning',
  variant: 'warning',
  size: 'sm',
};

export const ErrorBadge = BadgeTemplate.bind({});
ErrorBadge.storyName = 'Error';
ErrorBadge.args = {
  text: 'Error',
  variant: 'error',
  size: 'sm',
};

export const SecondaryBadge = BadgeTemplate.bind({});
SecondaryBadge.storyName = 'Secondary';
SecondaryBadge.args = {
  text: 'Secondary',
  variant: 'secondary',
  size: 'sm',
};

export const LargeBadge = BadgeTemplate.bind({});
LargeBadge.storyName = 'Large';
LargeBadge.args = {
  text: 'Large Badge',
  variant: 'primary',
  size: 'lg',
};

export const BadgeGroup = () => {
  const container = document.createElement('div');
  container.className = 'isu-flex gap-2 flex-wrap';

  const badges = [
    createBadge({ text: 'Active', variant: 'success' }),
    createBadge({ text: 'Pending', variant: 'warning' }),
    createBadge({ text: 'Inactive', variant: 'secondary' }),
    createBadge({ text: 'Error', variant: 'error' }),
    createBadge({ text: 'New', variant: 'primary' })
  ];

  badges.forEach(badge => container.appendChild(badge));
  return container;
};
BadgeGroup.storyName = 'Group';
