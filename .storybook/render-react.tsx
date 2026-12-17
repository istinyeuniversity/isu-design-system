import React from 'react';
import { createRoot } from 'react-dom/client';

// The Storybook framework is @storybook/html-vite: a story returns a DOM node.
// React stories mount a real component into a container, so hooks run inside
// a component render (calling them in the story function itself throws
// "Invalid hook call").
export function renderReact(Story: React.ComponentType): HTMLElement {
  const container = document.createElement('div');
  createRoot(container).render(
    <React.StrictMode>
      <Story />
    </React.StrictMode>
  );
  return container;
}

export const stack = (gap: string): React.CSSProperties => ({
  display: 'flex',
  flexDirection: 'column',
  gap,
});
