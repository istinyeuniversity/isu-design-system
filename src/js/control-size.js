/** @typedef {'xs' | 'sm' | 'md' | 'lg' | 'xl'} ControlSize */

export const controlSizes = ['xs', 'sm', 'md', 'lg', 'xl'];

/**
 * Preserve the existing component modifiers for CSS-only consumers.
 * @param {ControlSize} [size]
 * @param {string} [prefix]
 */
export function controlSize(size, prefix = 'isu-control') {
  return prefix + '-' + (controlSizes.includes(size) ? size : 'md');
}
