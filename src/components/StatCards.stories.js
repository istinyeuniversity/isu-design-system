import { createCard, createGrid } from './Card.js';

export default {
  title: 'Data Display/Stat/Cards',
  id: 'components-layout',
};

export const StatCard = args => createCard(args);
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
StatCard.storyName = 'Default';
StatCardsGrid.storyName = 'Grid';
