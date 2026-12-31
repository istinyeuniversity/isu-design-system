import { linkTo } from '@storybook/addon-links';
import { createButton } from '../src/components/Button.js';
import { createCard } from '../src/components/Card.js';

export function overview(heading, examples) {
  const root = document.createElement('section');
  const title = document.createElement('h2');
  title.className = 'isu-heading-3';
  title.textContent = heading;
  const grid = document.createElement('div');
  grid.className = 'isu-grid-2';
  for (const { name, hint, demo, story } of examples) {
    const card = createCard({ title: name, content: hint });
    card.classList.add('isu-grid');
    card.style.gridTemplateRows = 'auto auto 1fr auto';
    demo.style.alignSelf = 'start';
    const footer = document.createElement('div');
    footer.className = 'isu-card-footer';
    footer.append(createButton({
      label: name + ' →', variant: 'outline', size: 'sm', onClick: linkTo(story),
    }));
    card.append(demo, footer);
    grid.append(card);
  }
  root.append(title, grid);
  return root;
}
