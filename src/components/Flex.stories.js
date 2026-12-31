import { createFlex } from './Card.js';
import { createButton } from './Button.js';

export default {
  title: 'Layout/Structure/Flex',
  id: 'components-layout',
};

export const FlexBetween = () => {
  const button1 = createButton({ label: 'Left Button', variant: 'primary', size: 'sm' });
  const button2 = createButton({ label: 'Right Button', variant: 'outline', size: 'sm' });

  return createFlex({
    justify: 'between',
    align: 'center',
    children: [button1, button2]
  });
};

export const FlexCenter = () => {
  const button = createButton({ label: 'Centered Button', variant: 'success', size: 'md' });

  return createFlex({
    justify: 'center',
    align: 'center',
    children: [button]
  });
};

export const FlexStart = () => {
  const buttons = [
    createButton({ label: 'Button 1', variant: 'primary', size: 'sm' }),
    createButton({ label: 'Button 2', variant: 'secondary', size: 'sm' }),
    createButton({ label: 'Button 3', variant: 'outline', size: 'sm' })
  ];

  return createFlex({
    justify: 'start',
    align: 'center',
    children: buttons
  });
};
FlexBetween.storyName = 'Space Between';
FlexCenter.storyName = 'Center';
FlexStart.storyName = 'Start';
