import { createLink, createParagraph } from './Typography.js';

export default {
  title: 'Foundations/Typography/Body & Links',
  id: 'components-typography',
};

const ParagraphTemplate = ({ text, variant }) => {
  return createParagraph({ text, variant });
};

const LinkTemplate = ({ text, href, variant }) => {
  return createLink({ text, href, variant });
};

// Paragraph Stories
export const BodyText = ParagraphTemplate.bind({});
BodyText.args = {
  text: 'This is regular body text. It provides the main content for your website or application. Body text should be easy to read and understand, using appropriate line spacing and contrast.',
  variant: 'body',
};

export const SmallBodyText = ParagraphTemplate.bind({});
SmallBodyText.args = {
  text: 'This is small body text. It is used for secondary information, captions, or supporting details that don\'t need as much emphasis as regular body text.',
  variant: 'body-sm',
};

export const LargeBodyText = ParagraphTemplate.bind({});
LargeBodyText.args = {
  text: 'This is large body text. It can be used for important information that needs more visual weight, or for improving readability in certain contexts.',
  variant: 'body-lg',
};

export const LeadText = ParagraphTemplate.bind({});
LeadText.args = {
  text: 'This is lead text. It is typically used for introductory paragraphs or important information that needs to stand out from regular body text.',
  variant: 'lead',
};

// Link Stories
export const PrimaryLink = LinkTemplate.bind({});
PrimaryLink.args = {
  text: 'Primary Link',
  href: '#',
  variant: 'link',
};

export const SubtleLink = LinkTemplate.bind({});
SubtleLink.args = {
  text: 'Subtle Link',
  href: '#',
  variant: 'link-subtle',
};

export const LinkExamples = () => {
  const container = document.createElement('div');
  container.className = 'space-y-4';

  const examples = [
    createParagraph({
      text: `This paragraph contains a ${createLink({ text: 'primary link', href: '#', variant: 'link' }).outerHTML} and a ${createLink({ text: 'subtle link', href: '#', variant: 'link-subtle' }).outerHTML}.`,
      variant: 'body'
    })
  ];

  examples.forEach(example => container.appendChild(example));
  return container;
};
