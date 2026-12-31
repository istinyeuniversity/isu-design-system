import { createHeading } from './Typography.js';

export default {
  title: 'Foundations/Typography/Headings',
  id: 'components-typography',
};

const HeadingTemplate = ({ level, text }) => {
  return createHeading({ level, text });
};

// Heading Stories
export const Heading1 = HeadingTemplate.bind({});
Heading1.args = {
  level: 1,
  text: 'Main Page Title - Heading 1',
};

export const Heading2 = HeadingTemplate.bind({});
Heading2.args = {
  level: 2,
  text: 'Section Title - Heading 2',
};

export const Heading3 = HeadingTemplate.bind({});
Heading3.args = {
  level: 3,
  text: 'Subsection Title - Heading 3',
};

export const Heading4 = HeadingTemplate.bind({});
Heading4.args = {
  level: 4,
  text: 'Component Title - Heading 4',
};

export const Heading5 = HeadingTemplate.bind({});
Heading5.args = {
  level: 5,
  text: 'Small Component Title - Heading 5',
};

export const Heading6 = HeadingTemplate.bind({});
Heading6.args = {
  level: 6,
  text: 'Tiny Component Title - Heading 6',
};

export const HeadingScale = () => {
  const container = document.createElement('div');
  container.className = 'space-y-4';

  const headings = [
    createHeading({ level: 1, text: 'Heading 1 - Main Title' }),
    createHeading({ level: 2, text: 'Heading 2 - Section Title' }),
    createHeading({ level: 3, text: 'Heading 3 - Subsection Title' }),
    createHeading({ level: 4, text: 'Heading 4 - Component Title' }),
    createHeading({ level: 5, text: 'Heading 5 - Small Component Title' }),
    createHeading({ level: 6, text: 'Heading 6 - Tiny Component Title' })
  ];

  headings.forEach(heading => container.appendChild(heading));
  return container;
};
