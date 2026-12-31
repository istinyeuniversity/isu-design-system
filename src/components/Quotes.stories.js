import { createCaption, createQuote } from './Typography.js';

export default {
  title: 'Foundations/Typography/Quotes & Captions',
  id: 'components-typography',
};

const QuoteTemplate = ({ text, author }) => {
  return createQuote({ text, author });
};

const CaptionTemplate = ({ text, size }) => {
  return createCaption({ text, size });
};

// Quote Stories
export const BasicQuote = QuoteTemplate.bind({});
BasicQuote.args = {
  text: '"Education is not the filling of a pail, but the lighting of a fire."',
  author: 'William Butler Yeats',
};

export const QuoteWithoutAuthor = QuoteTemplate.bind({});
QuoteWithoutAuthor.args = {
  text: '"The beautiful thing about learning is that no one can take it away from you."',
  author: '',
};

// Caption Stories
export const NormalCaption = CaptionTemplate.bind({});
NormalCaption.args = {
  text: 'This is a normal caption used for additional information.',
  size: 'normal',
};

export const SmallCaption = CaptionTemplate.bind({});
SmallCaption.args = {
  text: 'This is a small caption for fine details.',
  size: 'small',
};
