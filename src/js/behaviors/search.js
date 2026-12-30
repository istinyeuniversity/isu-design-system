import { currentLocale } from '../config.js';

// Keep option matching consistent across flat lists and hierarchical pickers.
export function labelMatches(query) {
  const locale = currentLocale('tr');
  const term = query.trim().toLocaleLowerCase(locale);
  return label => String(label).toLocaleLowerCase(locale).includes(term);
}
