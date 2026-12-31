import { createCaption, createHeading, createLink, createParagraph, createQuote } from './Typography.js';

export default {
  title: 'Foundations/Typography/Examples',
  id: 'components-typography',
};

// Combined Typography Examples
export const TypographyShowcase = () => {
  const container = document.createElement('div');
  container.className = 'space-y-6';

  // Title
  container.appendChild(createHeading({ level: 2, text: 'Typography Showcase' }));

  // Lead paragraph
  container.appendChild(createParagraph({
    text: 'This showcase demonstrates all typography components working together in a cohesive design system.',
    variant: 'lead'
  }));

  // Section with heading and content
  container.appendChild(createHeading({ level: 3, text: 'Section Example' }));

  container.appendChild(createParagraph({
    text: 'This is regular body text that forms the main content of your application. It uses appropriate line spacing and font sizing for optimal readability.',
    variant: 'body'
  }));

  // Links example
  const linksPara = createParagraph({
    text: 'Learn more about our ',
    variant: 'body'
  });
  linksPara.appendChild(createLink({ text: 'design principles', href: '#', variant: 'link' }));
  linksPara.appendChild(document.createTextNode(' or explore our '));
  linksPara.appendChild(createLink({ text: 'component library', href: '#', variant: 'link-subtle' }));
  linksPara.appendChild(document.createTextNode('.'));
  container.appendChild(linksPara);

  // Quote
  container.appendChild(createQuote({
    text: '"Good design is obvious. Great design is transparent."',
    author: 'Joe Sparano'
  }));

  // Caption
  container.appendChild(createCaption({
    text: 'Typography components provide consistent styling across all platforms.',
    size: 'normal'
  }));

  return container;
};

export const ArticleExample = () => {
  const article = document.createElement('article');
  article.className = 'space-y-6';

  // Article title
  article.appendChild(createHeading({ level: 1, text: 'Design System Best Practices' }));

  // Article lead
  article.appendChild(createParagraph({
    text: 'Learn how to create and maintain effective design systems that scale with your organization.',
    variant: 'lead'
  }));

  // Section 1
  article.appendChild(createHeading({ level: 2, text: 'Consistency is Key' }));
  article.appendChild(createParagraph({
    text: 'A design system ensures consistency across all products and platforms. This means using the same colors, typography, spacing, and components everywhere.',
    variant: 'body'
  }));

  // Section 2
  article.appendChild(createHeading({ level: 2, text: 'Component-Based Architecture' }));
  article.appendChild(createParagraph({
    text: 'Building with reusable components reduces development time and ensures consistent user experiences.',
    variant: 'body'
  }));

  // Quote
  article.appendChild(createQuote({
    text: '"A user interface is like a joke. If you have to explain it, it\'s not that good."',
    author: 'Martin LeBlanc'
  }));

  // Section 3
  article.appendChild(createHeading({ level: 2, text: 'Documentation Matters' }));
  article.appendChild(createParagraph({
    text: 'Clear documentation ensures that everyone on your team can use the design system effectively.',
    variant: 'body'
  }));

  // Caption
  article.appendChild(createCaption({
    text: 'This article demonstrates proper use of typography hierarchy.',
    size: 'normal'
  }));

  return article;
};
