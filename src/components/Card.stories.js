import { createCard, createGrid } from './Card.js';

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
BasicCard.args = {
  title: 'Basic Card',
  content: 'This is a basic card component with simple content and styling.',
  footer: '',
  hover: false,
};

export const CardWithFooter = CardTemplate.bind({});
CardWithFooter.args = {
  title: 'Card with Footer',
  content: 'This card includes a footer section with additional actions.',
  footer: '<button class="isu-btn-primary isu-button-sm">Action</button>',
  hover: false,
};

export const HoverCard = CardTemplate.bind({});
HoverCard.args = {
  title: 'Hover Card',
  content: 'This card has hover effects - try hovering over it!',
  footer: '<button class="isu-btn-outline isu-button-sm">Learn More</button>',
  hover: true,
};

export const EmptyCard = CardTemplate.bind({});
EmptyCard.args = {
  title: '',
  content: 'This card has no title, just content.',
  footer: '',
  hover: false,
};

export const HoverLiftCard = CardTemplate.bind({});
HoverLiftCard.args = {
  title: 'Hover Lift Card',
  content: 'This card lifts up on hover - try hovering over it!',
  footer: '<button class="isu-btn-primary isu-button-sm">Learn More</button>',
  hover: false,
  variant: 'hover-lift',
};

export const StatCard = CardTemplate.bind({});
StatCard.args = {
  title: '125',
  content: 'Toplam Başvuru',
  footer: '',
  hover: false,
  variant: 'stat-card',
};

export const StatCardsGrid = () => {
  const stats = [
    { title: '125', content: 'Toplam Başvuru' },
    { title: '89', content: 'Onay Bekleyen' },
    { title: '36', content: 'Tamamlanan' },
  ];

  const cards = stats.map(stat => 
    createCard({
      title: stat.title,
      content: stat.content,
      variant: 'stat-card'
    })
  );

  return createGrid({ columns: 3, children: cards });
};
