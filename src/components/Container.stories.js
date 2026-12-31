import { createCard, createContainer, createGrid } from './Card.js';

export default {
  title: 'Layout/Structure/Container',
  id: 'components-layout',
};

export const ContainerExample = () => {
  const card1 = createCard({
    title: 'Container Example',
    content: 'This card is inside a container with responsive padding and max-width.',
    footer: '<button class="isu-btn-primary">Contained Button</button>'
  });

  const card2 = createCard({
    title: 'Another Card',
    content: 'Multiple cards can be placed inside the same container.',
    footer: '<button class="isu-btn-secondary">Another Action</button>'
  });

  return createContainer({
    children: [createGrid({ columns: 2, children: [card1, card2] })]
  });
};
ContainerExample.storyName = 'Container';
