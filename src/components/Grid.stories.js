import { createCard, createGrid } from './Card.js';

export default {
  title: 'Layout/Structure/Grid',
  id: 'components-layout',
};

const GridTemplate = ({ columns, cards }) => {
  const cardElements = cards.map(cardData =>
    createCard({
      title: cardData.title,
      content: cardData.content,
      footer: cardData.footer
    })
  );

  return createGrid({ columns, children: cardElements });
};

// Grid Stories
export const Grid2Columns = GridTemplate.bind({});
Grid2Columns.storyName = 'Two Columns';
Grid2Columns.args = {
  columns: 2,
  cards: [
    {
      title: 'Card 1',
      content: 'Content for the first card in a 2-column grid layout.',
      footer: '<button class="isu-btn-primary isu-button-sm">View</button>'
    },
    {
      title: 'Card 2',
      content: 'Content for the second card in a 2-column grid layout.',
      footer: '<button class="isu-btn-secondary isu-button-sm">Edit</button>'
    }
  ],
};

export const Grid3Columns = GridTemplate.bind({});
Grid3Columns.storyName = 'Three Columns';
Grid3Columns.args = {
  columns: 3,
  cards: [
    {
      title: 'Feature 1',
      content: 'Description of the first feature in our platform.',
      footer: '<button class="isu-btn-primary isu-button-sm">Learn More</button>'
    },
    {
      title: 'Feature 2',
      content: 'Description of the second feature in our platform.',
      footer: '<button class="isu-btn-success isu-button-sm">Try Now</button>'
    },
    {
      title: 'Feature 3',
      content: 'Description of the third feature in our platform.',
      footer: '<button class="isu-btn-outline isu-button-sm">Contact Us</button>'
    }
  ],
};

export const Grid4Columns = () => {
  const cards = [];
  for (let i = 1; i <= 4; i++) {
    cards.push(createCard({
      title: `Item ${i}`,
      content: `This is item number ${i} in a 4-column grid layout.`,
      footer: `<button class="isu-btn-ghost isu-button-sm">Action ${i}</button>`
    }));
  }

  return createGrid({ columns: 4, children: cards });
};
Grid4Columns.storyName = 'Four Columns';
