import { createCard } from './Card.js';

export default {
  title: 'Data Display/Card',
  id: 'components-layout',
  argTypes: { hover: { control: 'boolean' } },
};

const CardTemplate = ({ title, content, footer, hover, variant }) => {
  return createCard({ title, content, footer, hover, variant });
};

// Card Stories
export const BasicCard = CardTemplate.bind({});
BasicCard.storyName = 'Default';
BasicCard.args = {
  title: 'Basic Card',
  content: 'This is a basic card component with simple content and styling.',
  footer: '',
  hover: false,
};

export const CardWithFooter = CardTemplate.bind({});
CardWithFooter.storyName = 'With Footer';
CardWithFooter.args = {
  title: 'Card with Footer',
  content: 'This card includes a footer section with additional actions.',
  footer: '<button class="isu-btn-primary isu-button-sm">Action</button>',
  hover: false,
};

export const HoverCard = CardTemplate.bind({});
HoverCard.storyName = 'Hover';
HoverCard.args = {
  title: 'Hover Card',
  content: 'This card has hover effects - try hovering over it!',
  footer: '<button class="isu-btn-outline isu-button-sm">Learn More</button>',
  hover: true,
};

export const EmptyCard = CardTemplate.bind({});
EmptyCard.storyName = 'Empty';
EmptyCard.args = {
  title: '',
  content: 'This card has no title, just content.',
  footer: '',
  hover: false,
};

export const HoverLiftCard = CardTemplate.bind({});
HoverLiftCard.storyName = 'Hover Lift';
HoverLiftCard.args = {
  title: 'Hover Lift Card',
  content: 'This card lifts up on hover - try hovering over it!',
  footer: '<button class="isu-btn-primary isu-button-sm">Learn More</button>',
  hover: false,
  variant: 'hover-lift',
};
