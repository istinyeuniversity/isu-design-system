/**
 * @typedef {object} HeadingOptions
 * @property {1 | 2 | 3 | 4 | 5 | 6} [level=1]
 * @property {string} [text='']
 * @property {string} [className='']
 */

/**
 * Heading (`<h1>`–`<h6>`) with the matching `isu-heading-*` style.
 * @param {HeadingOptions} [options]
 * @returns {HTMLHeadingElement}
 */
export function createHeading({ level = 1, text = '', className = '' } = {}) {
  const heading = document.createElement(`h${level}`);
  heading.className = `isu-heading-${level} ${className}`.trim();
  heading.textContent = text;
  return heading;
}

/**
 * @typedef {object} ParagraphOptions
 * @property {string} [text='']
 * @property {'body' | 'body-sm' | 'body-lg' | 'lead'} [variant='body']
 * @property {string} [className='']
 */

/**
 * Paragraph with a body text style.
 * @param {ParagraphOptions} [options]
 * @returns {HTMLParagraphElement}
 */
export function createParagraph({ text = '', variant = 'body', className = '' } = {}) {
  const p = document.createElement('p');

  const variantClasses = {
    body: 'isu-body',
    'body-sm': 'isu-body-sm',
    'body-lg': 'isu-body-lg',
    lead: 'isu-lead'
  };

  p.className = `${variantClasses[variant] || 'isu-body'} ${className}`.trim();
  p.textContent = text;
  return p;
}

/**
 * @typedef {object} LinkOptions
 * @property {string} [text='']
 * @property {string} [href='#']
 * @property {'link' | 'link-subtle'} [variant='link']
 * @property {string} [className='']
 */

/**
 * Styled text link.
 * @param {LinkOptions} [options]
 * @returns {HTMLAnchorElement}
 */
export function createLink({ text = '', href = '#', variant = 'link', className = '' } = {}) {
  const link = document.createElement('a');
  link.href = href;

  const variantClasses = {
    link: 'isu-link',
    'link-subtle': 'isu-link-subtle'
  };

  link.className = `${variantClasses[variant] || 'isu-link'} ${className}`.trim();
  link.textContent = text;
  return link;
}

/**
 * @typedef {object} QuoteOptions
 * @property {string} [text='']
 * @property {string} [author='']
 * @property {string} [className='']
 */

/**
 * Block quote with optional author (`<blockquote>` + `<cite>` inside a div).
 * @param {QuoteOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createQuote({ text = '', author = '', className = '' } = {}) {
  const container = document.createElement('div');

  const quote = document.createElement('blockquote');
  quote.className = `isu-quote ${className}`.trim();
  quote.textContent = text;

  container.appendChild(quote);

  if (author) {
    const authorEl = document.createElement('cite');
    authorEl.className = 'isu-quote-author';
    authorEl.textContent = author;
    container.appendChild(authorEl);
  }

  return container;
}

/**
 * @typedef {object} CaptionOptions
 * @property {string} [text='']
 * @property {'normal' | 'small'} [size='normal']
 * @property {string} [className='']
 */

/**
 * Small caption text.
 * @param {CaptionOptions} [options]
 * @returns {HTMLParagraphElement}
 */
export function createCaption({ text = '', size = 'normal', className = '' } = {}) {
  const caption = document.createElement('p');

  const sizeClasses = {
    normal: 'isu-caption',
    small: 'isu-caption-sm'
  };

  caption.className = `${sizeClasses[size] || 'isu-caption'} ${className}`.trim();
  caption.textContent = text;
  return caption;
}

/**
 * @typedef {object} TextBlockOptions
 * @property {string} [content=''] Rich text. String values are inserted as HTML: pass only trusted markup.
 * @property {string} [className='']
 */

/**
 * Container for trusted rich-text HTML.
 * @param {TextBlockOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createTextBlock({ content = '', className = '' } = {}) {
  const div = document.createElement('div');
  div.className = className;
  div.innerHTML = content;
  return div;
}
