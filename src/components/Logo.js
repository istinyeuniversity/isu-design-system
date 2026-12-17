import { getConfig, t } from '../js/config.js';

/**
 * @typedef {'blue' | 'white' | 'blue-tr' | 'white-tr'} LogoVariant
 * `white*` variants are for dark backgrounds; `*-tr` are the Turkish logos.
 */

const LOGO_FILES = {
  blue: 'en/logo-blue.svg',
  white: 'en/logo-white.svg',
  'blue-tr': 'tr/logo-blue.svg',
  'white-tr': 'tr/logo-white.svg',
};

const SIZE_CLASSES = {
  sm: 'isu-logo-sm',
  md: 'isu-logo',
  lg: 'isu-logo-lg',
  xl: 'isu-logo-xl',
};

/**
 * @typedef {object} LogoOptions
 * @property {LogoVariant} [variant='blue']
 * @property {'sm' | 'md' | 'lg' | 'xl'} [size='md']
 * @property {string} [className=''] Extra classes for the `<img>`.
 */

/**
 * University logo image. Loads `<assetsPath>/<en|tr>/logo-<blue|white>.svg`;
 * `assetsPath` defaults to `/assets/logos` (see `configure({ assetsPath })`),
 * so the app must serve the package's `src/assets/logos` folder there.
 * @param {LogoOptions} [options]
 * @returns {HTMLImageElement}
 */
export function createLogo({ variant = 'blue', size = 'md', className = '' } = {}) {
  const logo = document.createElement('img');
  const file = LOGO_FILES[variant] || LOGO_FILES.blue;

  logo.src = `${getConfig().assetsPath}/${file}`;
  logo.alt = t('logo.alt', 'Istinye University Logo');
  logo.className = `${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`.trim();

  logo.onerror = function onLogoError() {
    console.warn(`[ISU] Logo not found: ${logo.src}. Serve src/assets/logos at that path or call configure({ assetsPath }).`);
  };

  return logo;
}

/**
 * @typedef {object} LogoLinkOptions
 * @property {LogoVariant} [variant='blue']
 * @property {'sm' | 'md' | 'lg' | 'xl'} [size='md']
 * @property {string} [href='/']
 * @property {string} [className='']
 */

/**
 * Logo wrapped in a link (usually to the home page).
 * @param {LogoLinkOptions} [options]
 * @returns {HTMLAnchorElement}
 */
export function createLogoLink({ variant = 'blue', size = 'md', href = '/', className = '' } = {}) {
  const link = document.createElement('a');
  link.href = href;
  link.className = 'isu-logo-link';

  const logo = createLogo({ variant, size, className });
  link.appendChild(logo);

  return link;
}

/**
 * @typedef {object} LogoWithTextOptions
 * @property {LogoVariant} [variant='blue']
 * @property {'sm' | 'md' | 'lg' | 'xl'} [size='md']
 * @property {string} [text='Istinye University']
 * @property {string} [className='']
 */

/**
 * Logo followed by a text label.
 * @param {LogoWithTextOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createLogoWithText({ variant = 'blue', size = 'md', text = 'Istinye University', className = '' } = {}) {
  const container = document.createElement('div');
  container.className = `isu-flex isu-logo-with-text ${className}`.trim();

  const logo = createLogo({ variant, size });
  const textSpan = document.createElement('span');
  textSpan.className = 'isu-heading-4 isu-logo-text';
  textSpan.textContent = text;

  container.appendChild(logo);
  container.appendChild(textSpan);

  return container;
}
