// Entry of dist/isu-theme.js: load it in <head>, before the stylesheet, so the
// saved theme is applied before the first paint.
import { applyStoredTheme } from './theme.js';

applyStoredTheme();
