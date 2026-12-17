/**
 * @typedef {object} CardOptions
 * @property {string} [title='']
 * @property {string} [content=''] Body text (inserted as text).
 * @property {string} [footer=''] Footer. String values are inserted as HTML: pass only trusted markup.
 * @property {boolean} [hover=false] Hover elevation.
 * @property {'hover-lift' | 'stat-card' | null} [variant=null]
 */

/**
 * Content card with optional title and footer.
 * @param {CardOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createCard({ title = '', content = '', footer = '', hover = false, variant = null } = {}) {
  const card = document.createElement('div');
  let className = hover ? 'isu-card-hover' : 'isu-card';
  
  if (variant === 'hover-lift') {
    className = 'isu-card isu-card-hover-lift';
  } else if (variant === 'stat-card') {
    className = 'isu-card isu-card-stat';
  }
  
  card.className = className;

  if (title) {
    const titleEl = document.createElement('h3');
    titleEl.className = 'isu-heading-4 isu-card-title';
    titleEl.textContent = title;
    card.appendChild(titleEl);
  }

  if (content) {
    const contentEl = document.createElement('p');
    contentEl.className = 'isu-body';
    contentEl.textContent = content;
    card.appendChild(contentEl);
  }

  if (footer) {
    const footerEl = document.createElement('div');
    footerEl.className = 'isu-card-footer';
    footerEl.innerHTML = footer;
    card.appendChild(footerEl);
  }

  return card;
}

/**
 * @typedef {object} GridOptions
 * @property {2 | 3 | 4} [columns=3] Responsive column count on large screens.
 * @property {Element[]} [children=[]]
 */

/**
 * Responsive grid layout (`isu-grid-*`).
 * @param {GridOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createGrid({ columns = 3, children = [] } = {}) {
  const grid = document.createElement('div');

  const gridClasses = {
    2: 'isu-grid-2',
    3: 'isu-grid-3',
    4: 'isu-grid-4'
  };

  grid.className = gridClasses[columns] || 'isu-grid-3';

  children.forEach(child => {
    if (child instanceof Element) {
      grid.appendChild(child);
    }
  });

  return grid;
}

/**
 * @typedef {object} ContainerOptions
 * @property {Element[]} [children=[]]
 */

/**
 * Centered, max-width page container (`isu-container`).
 * @param {ContainerOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createContainer({ children = [] } = {}) {
  const container = document.createElement('div');
  container.className = 'isu-container';

  children.forEach(child => {
    if (child instanceof Element) {
      container.appendChild(child);
    }
  });

  return container;
}

/**
 * @typedef {object} FlexOptions
 * @property {'start' | 'end' | 'center' | 'between' | 'around'} [justify='start']
 * @property {'start' | 'end' | 'center' | 'stretch'} [align='center']
 * @property {Element[]} [children=[]]
 */

/**
 * Flex row layout.
 * @param {FlexOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createFlex({ justify = 'start', align = 'center', children = [] } = {}) {
  const flex = document.createElement('div');

  const justifyClasses = {
    start: 'isu-flex-justify-start',
    end: 'isu-flex-justify-end',
    center: 'isu-flex-justify-center',
    between: 'isu-flex-justify-between',
    around: 'isu-flex-justify-around'
  };

  const alignClasses = {
    start: 'isu-flex-align-start',
    end: 'isu-flex-align-end',
    center: 'isu-flex-align-center',
    stretch: 'isu-flex-align-stretch'
  };

  flex.className = `isu-flex ${justifyClasses[justify] || justifyClasses.start} ${alignClasses[align] || alignClasses.center}`;

  children.forEach(child => {
    if (child instanceof Element) {
      flex.appendChild(child);
    }
  });

  return flex;
}
