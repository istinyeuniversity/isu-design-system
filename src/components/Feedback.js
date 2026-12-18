import { t, warnDeprecated, getConfig, toastPositions, DEFAULT_TOAST_DURATION, validToastDuration } from '../js/config.js';

const FEEDBACK_VARIANTS = ['success', 'error', 'warning', 'info'];

/**
 * Resolves `variant` with the deprecated `type` alias (Alert, Toast).
 * @param {string | undefined} variant
 * @param {string | undefined} type
 * @param {string} component
 * @returns {string}
 */
function resolveFeedbackVariant(variant, type, component) {
  if (type !== undefined) {
    warnDeprecated(`${component}.type`, `${component}({ type }) — use { variant } instead.`);
  }
  const value = variant ?? type ?? 'info';
  return FEEDBACK_VARIANTS.includes(value) ? value : 'info';
}

/**
 * @typedef {object} AlertOptions
 * @property {'success' | 'error' | 'warning' | 'info'} [variant='info']
 * @property {'success' | 'error' | 'warning' | 'info'} [type] Deprecated alias of `variant`.
 * @property {string} [title='']
 * @property {string} [description='']
 * @property {boolean} [dismissible=false] Adds a close button that removes the alert.
 */

/**
 * Inline alert message with a variant icon (`role="alert"` for error/warning, `status` otherwise).
 * @param {AlertOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createAlert({ variant, type, title = '', description = '', dismissible = false } = {}) {
  const resolved = resolveFeedbackVariant(variant, type, 'createAlert');
  const alert = document.createElement('div');

  const variantClasses = {
    success: 'isu-alert-success',
    error: 'isu-alert-error',
    warning: 'isu-alert-warning',
    info: 'isu-alert-info'
  };

  alert.className = `isu-alert ${variantClasses[resolved]}`;
  alert.setAttribute('role', resolved === 'error' || resolved === 'warning' ? 'alert' : 'status');

  const content = document.createElement('div');
  content.className = 'isu-alert-body';

  // Icon
  const icon = document.createElement('div');
  icon.className = 'isu-alert-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = getAlertIcon(resolved);
  content.appendChild(icon);

  // Text content
  const textContent = document.createElement('div');
  textContent.className = 'isu-alert-content';

  if (title) {
    const titleEl = document.createElement('h4');
    titleEl.className = 'isu-alert-title';
    titleEl.textContent = title;
    textContent.appendChild(titleEl);
  }

  if (description) {
    const descEl = document.createElement('p');
    descEl.className = 'isu-alert-description';
    descEl.textContent = description;
    textContent.appendChild(descEl);
  }

  content.appendChild(textContent);

  if (dismissible) content.appendChild(dismissButton(() => alert.remove()));

  alert.appendChild(content);
  return alert;
}

function dismissButton(onDismiss) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'isu-alert-dismiss';
  button.setAttribute('aria-label', t('common.close', 'Close'));
  button.innerHTML = '<span aria-hidden="true">×</span>';
  button.onclick = onDismiss;
  return button;
}

function getAlertIcon(type) {
  const icons = {
    success: `<svg class="isu-feedback-icon isu-feedback-icon-success" fill="currentColor" viewBox="0 0 20 20">
      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
    </svg>`,
    error: `<svg class="isu-feedback-icon isu-feedback-icon-error" fill="currentColor" viewBox="0 0 20 20">
      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 00-1.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
    </svg>`,
    warning: `<svg class="isu-feedback-icon isu-feedback-icon-warning" fill="currentColor" viewBox="0 0 20 20">
      <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
    </svg>`,
    info: `<svg class="isu-feedback-icon isu-feedback-icon-info" fill="currentColor" viewBox="0 0 20 20">
      <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
    </svg>`
  };

  return icons[type] || icons.info;
}

/**
 * @typedef {object} BadgeOptions
 * @property {string} [text='']
 * @property {'primary' | 'secondary' | 'success' | 'warning' | 'error'} [variant='primary']
 * @property {'sm' | 'md' | 'lg'} [size='sm']
 */

/**
 * Small status/label pill.
 * @param {BadgeOptions} [options]
 * @returns {HTMLSpanElement}
 */
export function createBadge({ text = '', variant = 'primary', size = 'sm' } = {}) {
  const badge = document.createElement('span');

  const variantClasses = {
    primary: 'isu-badge-primary',
    secondary: 'isu-badge-secondary',
    success: 'isu-badge-success',
    warning: 'isu-badge-warning',
    error: 'isu-badge-error'
  };

  const sizeClasses = {
    sm: 'isu-badge-sm',
    md: 'isu-badge-md',
    lg: 'isu-badge-lg'
  };

  badge.className = `isu-badge ${variantClasses[variant] || 'isu-badge-primary'} ${sizeClasses[size] || sizeClasses.sm}`;
  badge.textContent = text;

  return badge;
}

/**
 * @typedef {object} SpinnerOptions
 * @property {'sm' | 'md' | 'lg'} [size='md']
 */

/**
 * Loading spinner.
 * @param {SpinnerOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createSpinner({ size = 'md' } = {}) {
  const spinner = document.createElement('div');

  const sizeClasses = {
    sm: 'isu-spinner-sm',
    md: 'isu-spinner-md',
    lg: 'isu-spinner-lg'
  };

  spinner.className = `isu-spinner ${sizeClasses[size] || 'isu-spinner-md'}`;

  return spinner;
}

/**
 * @typedef {object} ProgressBarOptions
 * @property {number} [value=0]
 * @property {number} [max=100]
 * @property {boolean} [showLabel=true] Shows the percentage.
 * @property {string} [label='Progress'] Accessible name (and visible label text).
 */

/**
 * Determinate progress bar.
 * @param {ProgressBarOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createProgressBar({ value = 0, max = 100, showLabel = true, label = t('progress.label', 'Progress') } = {}) {
  const container = document.createElement('div');
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;

  if (showLabel) {
    const header = document.createElement('div');
    header.className = 'isu-flex isu-progress-header';
    const labelEl = document.createElement('span');
    labelEl.className = 'isu-body-sm';
    labelEl.textContent = label;
    const valueEl = document.createElement('span');
    valueEl.className = 'isu-body-sm isu-progress-value';
    valueEl.textContent = `${percent}%`;
    header.append(labelEl, valueEl);
    container.appendChild(header);
  }

  const progressContainer = document.createElement('div');
  progressContainer.className = 'isu-progress';
  progressContainer.setAttribute('role', 'progressbar');
  progressContainer.setAttribute('aria-valuemin', '0');
  progressContainer.setAttribute('aria-valuemax', String(max));
  progressContainer.setAttribute('aria-valuenow', String(value));
  if (showLabel) progressContainer.setAttribute('aria-label', label);

  const progressBar = document.createElement('div');
  progressBar.className = 'isu-progress-bar';
  progressBar.style.width = `${max > 0 ? (value / max) * 100 : 0}%`;

  progressContainer.appendChild(progressBar);
  container.appendChild(progressContainer);

  return container;
}

/**
 * @typedef {object} ToastOptions
 * @property {'success' | 'error' | 'warning' | 'info'} [variant='info']
 * @property {'success' | 'error' | 'warning' | 'info'} [type] Deprecated alias of `variant`.
 * @property {string} [title='']
 * @property {string} [message='']
 * @property {number} [duration=5000] Milliseconds before the toast removes itself; 0 keeps it.
 */

/**
 * Toast notification item (`.isu-toast-item`). It is not positioned: append it
 * to your own fixed-position stack (e.g. bottom-right of the viewport).
 * @param {ToastOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createToast({ variant, type, title = '', message = '', duration = DEFAULT_TOAST_DURATION } = {}) {
  const resolved = resolveFeedbackVariant(variant, type, 'createToast');
  const toast = document.createElement('div');

  const variantClasses = {
    success: 'isu-toast-success',
    error: 'isu-toast-error',
    warning: 'isu-toast-warning',
    info: 'isu-toast-info'
  };

  toast.className = `isu-toast-item ${variantClasses[resolved]}`;
  toast.setAttribute('role', resolved === 'error' || resolved === 'warning' ? 'alert' : 'status');

  const content = document.createElement('div');
  content.className = 'isu-flex isu-toast-content';

  // Icon
  const iconDiv = document.createElement('div');
  iconDiv.setAttribute('aria-hidden', 'true');
  iconDiv.innerHTML = getAlertIcon(resolved);
  content.appendChild(iconDiv);

  // Text
  const textDiv = document.createElement('div');
  textDiv.className = 'isu-toast-text';

  if (title) {
    const titleEl = document.createElement('h4');
    titleEl.className = 'isu-toast-title';
    titleEl.textContent = title;
    textDiv.appendChild(titleEl);
  }

  if (message) {
    const messageEl = document.createElement('p');
    messageEl.className = 'isu-toast-message';
    messageEl.textContent = message;
    textDiv.appendChild(messageEl);
  }

  content.appendChild(textDiv);
  toast.appendChild(content);

  if (duration > 0) startTimer(toast, duration, () => toast.remove());
  return toast;
}

/** @typedef {Pick<ToastOptions, 'title' | 'duration'>} NotificationOptions */

function startTimer(item, duration, dismiss, pauseOnInteraction = false) {
  if (!duration) return () => {};
  let remaining = duration;
  let started;
  let timeout;
  let hovered = false;
  let focused = false;

  function update() {
    if (hovered || focused) {
      if (timeout !== undefined) {
        clearTimeout(timeout);
        timeout = undefined;
        remaining -= Date.now() - started;
      }
    } else if (timeout === undefined) {
      started = Date.now();
      timeout = setTimeout(dismiss, Math.max(0, remaining));
    }
  }

  if (pauseOnInteraction) {
    item.onmouseenter = () => { hovered = true; update(); };
    item.onmouseleave = () => { hovered = false; update(); };
    item.addEventListener('focusin', () => { focused = true; update(); });
    item.addEventListener('focusout', () => { focused = false; update(); });
  }
  update();
  return () => clearTimeout(timeout);
}

const notifications = [];
let stack;

function fillStack() {
  if (!notifications.length) {
    stack?.remove();
    stack = undefined;
    return;
  }

  if (!stack) {
    stack = document.createElement('div');
    document.body.appendChild(stack);
  }
  const { position, maxVisible } = getConfig().toast;
  stack.className = `fixed z-[80] w-[calc(100%-2rem)] max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto [overflow-wrap:anywhere] ${toastPositions[position]}`;

  for (const entry of notifications.slice(0, maxVisible)) {
    if (entry.item) continue;
    const { variant, title, message } = entry;
    const item = createToast({ variant, title, message, duration: 0 });
    item.querySelector('.isu-toast-content').appendChild(dismissButton(entry.dismiss));
    stack.appendChild(item);
    entry.item = item;
    entry.cancel = startTimer(item, entry.duration, entry.dismiss, true);
  }
}

/** @param {ToastOptions['variant']} variant */
function notifier(variant) {
  /**
   * @param {string} message
   * @param {NotificationOptions} [options]
   * @returns {() => void} Dismiss this visible or queued notification.
   */
  return (message, options = {}) => {
    const defaults = getConfig().toast;
    const { title = '', duration = defaults.duration } = options;
    if (!validToastDuration(duration)) throw new TypeError('Invalid toast duration.');
    if (defaults.deduplicate) {
      const match = notifications.find(n => n.variant === variant && n.title === title && n.message === message);
      if (match) return match.dismiss;
    }
    const entry = { variant, title, message, duration, dismiss };
    function dismiss() {
      const index = notifications.indexOf(entry);
      if (index < 0) return;
      notifications.splice(index, 1);
      entry.cancel?.();
      entry.item?.remove();
      fillStack();
    }
    notifications.push(entry);
    fillStack();
    return dismiss;
  };
}

/** Shared notification queue. Configure defaults with ISU.configure({ toast }). */
export const toast = {
  success: notifier('success'),
  error: notifier('error'),
  warning: notifier('warning'),
  info: notifier('info'),
  clear() {
    for (const entry of notifications) entry.cancel?.();
    notifications.length = 0;
    fillStack();
  },
};

/**
 * @typedef {object} LoadingOverlayOptions
 * @property {string} [text='Loading...']
 */

/**
 * Overlay with a spinner and text, for blocking a region while loading.
 * @param {LoadingOverlayOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createLoadingOverlay({ text = t('loadingOverlay.text', 'Loading...') } = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'isu-loading-overlay';
  overlay.setAttribute('role', 'status');

  const content = document.createElement('div');
  content.className = 'isu-flex isu-loading-overlay-content';

  const spinner = createSpinner({ size: 'lg' });
  const textEl = document.createElement('span');
  textEl.className = 'isu-loading-text';
  textEl.textContent = text;

  content.appendChild(spinner);
  content.appendChild(textEl);
  overlay.appendChild(content);

  return overlay;
}

/**
 * @typedef {object} BannerAction
 * @property {string} label
 * @property {(event: MouseEvent) => void} [onClick]
 */

/**
 * @typedef {object} BannerOptions
 * @property {'info' | 'success' | 'warning' | 'error'} [variant='info'] `warning`/`error` use `role="alert"`, others `role="status"`.
 * @property {string} [title='']
 * @property {string | Element} [description=''] Inserted as text when a string.
 * @property {string | Element} [icon] Overrides the variant icon. String values are inserted as HTML: pass only trusted markup.
 * @property {Element | BannerAction} [action] Call-to-action button.
 * @property {boolean} [dismissible=true]
 * @property {boolean} [sticky=false] Sticks to the top of the viewport.
 * @property {() => void} [onDismiss]
 */

/**
 * Full-width announcement banner (system notices, maintenance warnings).
 * @param {BannerOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createBanner({
  variant = 'info',
  title = '',
  description = '',
  icon,
  action,
  dismissible = true,
  sticky = false,
  onDismiss,
} = {}) {
  const variantClasses = {
    info: 'isu-banner-info',
    success: 'isu-banner-success',
    warning: 'isu-banner-warning',
    error: 'isu-banner-error',
  };
  const banner = document.createElement('div');
  banner.className = [
    'isu-banner',
    variantClasses[variant] || variantClasses.info,
    sticky ? 'isu-banner-sticky' : '',
  ].filter(Boolean).join(' ');
  banner.setAttribute(
    'role',
    variant === 'error' || variant === 'warning' ? 'alert' : 'status'
  );

  const iconEl = document.createElement('div');
  iconEl.className = 'isu-banner-icon';
  iconEl.setAttribute('aria-hidden', 'true');
  if (icon instanceof Element) iconEl.appendChild(icon.cloneNode(true));
  else if (typeof icon === 'string' && icon) iconEl.innerHTML = icon;
  else iconEl.innerHTML = getAlertIcon(variant);
  banner.appendChild(iconEl);

  const content = document.createElement('div');
  content.className = 'isu-banner-content';
  if (title) {
    const titleEl = document.createElement('div');
    titleEl.className = 'isu-banner-title';
    titleEl.textContent = title;
    content.appendChild(titleEl);
  }
  if (description) {
    const d = document.createElement('div');
    d.className = 'isu-banner-description';
    if (description instanceof Element) d.appendChild(description.cloneNode(true));
    else d.textContent = description;
    content.appendChild(d);
  }
  banner.appendChild(content);

  if (action) {
    const actionWrap = document.createElement('div');
    actionWrap.className = 'isu-banner-action';
    if (action instanceof Element) {
      actionWrap.appendChild(action);
    } else if (action && typeof action === 'object' && action.label) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'isu-banner-action-btn';
      btn.textContent = action.label;
      if (typeof action.onClick === 'function') {
        btn.addEventListener('click', action.onClick);
      }
      actionWrap.appendChild(btn);
    }
    banner.appendChild(actionWrap);
  }

  if (dismissible) {
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'isu-banner-close';
    closeBtn.setAttribute('aria-label', t('banner.dismiss', 'Kapat'));
    closeBtn.innerHTML = '<span aria-hidden="true">×</span>';
    closeBtn.addEventListener('click', () => {
      banner.remove();
      if (typeof onDismiss === 'function') onDismiss();
    });
    banner.appendChild(closeBtn);
  }

  return banner;
}
