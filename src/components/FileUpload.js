import { t } from '../js/config.js';
/**
 * @typedef {object} FileUploadInstance
 * @property {() => File[]} getFiles
 * @property {(file: File) => void} removeFile
 * @property {() => void} clear
 * @property {(file: File, percent: number) => void} setProgress
 * @property {(file: File, error: string) => void} setError
 */

/**
 * @typedef {object} FileUploadOptions
 * @property {boolean} [multiple]
 * @property {string} [name] Native form field name.
 * @property {string} [accept] Comma-separated extensions or MIME types.
 * @property {number} [maxSize] Bytes per file.
 * @property {number} [maxFiles]
 * @property {(file: File, accepted: readonly File[]) => string|void} [validateFile] Return an error before the count check.
 * @property {boolean} [disabled]
 * @property {(files: File[]) => void} [onFilesChange]
 * @property {(file: File) => void} [onRemove]
 * @property {(error: {file: File, message: string}) => void} [onError]
 * @property {string} [icon='📄'] Text/emoji icon (inserted as text).
 * @property {string} [text='Dosyanızı seçin']
 * @property {string} [hint='PDF veya DOC, max 20MB']
 * @property {((file: File) => void) | null} [onFileSelect=null] Called with the first chosen or dropped file.
 */

/**
 * Click or drag-and-drop file picker area. Applications own upload and server validation.
 * @param {FileUploadOptions} [options]
 * @returns {HTMLDivElement & FileUploadInstance}
 */
export function createFileUpload({
  icon = '📄',
  text = t('fileUpload.text', 'Dosyanızı seçin'),
  multiple = false,
  name = '',
  accept = '',
  maxSize = Infinity,
  maxFiles = Infinity,
  validateFile,
  disabled = false,
  hint = accept || (Number.isFinite(maxSize) ? '' : t('fileUpload.hint', 'PDF veya DOC, max 20MB')),
  onFileSelect = null,
  onFilesChange,
  onRemove,
  onError,
} = {}) {
  const container = document.createElement('div');
  container.className = 'isu-file-upload';

  const area = document.createElement('div');
  area.className = 'isu-file-upload-area';
  area.tabIndex = disabled ? -1 : 0;
  area.setAttribute('aria-disabled', String(disabled));
  area.setAttribute('role', 'button');
  area.setAttribute('aria-label', t('fileUpload.label', 'Dosya yükleme alanı'));

  const iconEl = document.createElement('div');
  iconEl.className = 'isu-file-upload-icon';
  iconEl.textContent = icon;
  area.appendChild(iconEl);

  const textEl = document.createElement('div');
  textEl.className = 'isu-file-upload-text';
  textEl.textContent = text;
  area.appendChild(textEl);

  const hintEl = document.createElement('div');
  hintEl.className = 'isu-file-upload-hint';
  hintEl.textContent = hint;
  area.appendChild(hintEl);

  // Hidden file input
  const input = document.createElement('input');
  input.type = 'file';
  input.style.display = 'none';
  input.multiple = multiple;
  input.disabled = disabled;
  input.accept = accept;
  input.setAttribute('aria-label', area.getAttribute('aria-label'));
  if (name) input.name = name;

  const list = document.createElement('ul');
  list.className = 'isu-file-upload-list';
  const errors = document.createElement('div');
  errors.className = 'isu-file-upload-error';
  errors.setAttribute('role', 'alert');
  const entries = new Map();
  const types = accept.toLowerCase().split(',').map(type => type.trim()).filter(Boolean);
  function accepts(file) {
    return !types.length || types.some(type => {
      if (type.startsWith('.')) return file.name.toLowerCase().endsWith(type);
      if (type.endsWith('/*')) return file.type.startsWith(type.slice(0, -1));
      return file.type === type;
    });
  }

  container.getFiles = () => Array.from(entries.keys());
  let owner;
  function reset(event) {
    queueMicrotask(() => {
      if (!event.defaultPrevented && input.form === event.target) container.clear();
    });
  }

  function sync(changed) {
    const form = entries.size || errors.hasChildNodes() ? input.form : null;
    if (form !== owner) {
      owner?.removeEventListener('reset', reset);
      form?.addEventListener('reset', reset);
      owner = form;
    }
    if (typeof DataTransfer === 'function') {
      const data = new DataTransfer();
      for (const file of entries.keys()) data.items.add(file);
      input.files = data.files;
    } else if (!entries.size || Array.from(input.files).some(file => !entries.has(file))) {
      input.value = '';
    }
    if (changed) onFilesChange?.(container.getFiles());
  }

  container.clear = () => {
    const changed = entries.size > 0;
    entries.clear();
    list.replaceChildren();
    errors.replaceChildren();
    sync(changed);
  };
  container.removeFile = file => {
    const entry = entries.get(file);
    if (!entry) return;
    if (entry.row.contains(document.activeElement)) area.focus();
    entry.row.remove();
    entries.delete(file);
    sync(true);
    onRemove?.(file);
  };
  container.setProgress = (file, percent) => {
    const entry = entries.get(file);
    if (!entry) return;
    entry.error.textContent = '';
    entry.progress.hidden = false;
    entry.progress.value = Math.min(100, Math.max(0, percent));
  };
  container.setError = (file, message) => {
    const entry = entries.get(file);
    if (!entry) return;
    entry.progress.hidden = true;
    entry.error.textContent = message;
  };

  function add(file) {
    const row = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = file.name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'isu-icon-button isu-icon-button-sm isu-icon-button-ghost';
    remove.disabled = disabled;
    remove.setAttribute('aria-label', t('fileUpload.remove', 'Dosyayı kaldır') + ' ' + file.name);
    remove.textContent = '×';
    remove.addEventListener('click', () => container.removeFile(file));
    const progress = document.createElement('progress');
    progress.max = 100;
    progress.hidden = true;
    progress.setAttribute('aria-label', file.name);
    const error = document.createElement('span');
    error.className = 'isu-file-upload-error';
    error.setAttribute('role', 'alert');
    row.append(label, remove, progress, error);
    list.append(row);
    entries.set(file, { row, progress, error });
  }

  function choose(files) {
    if (disabled || !files?.length) return;
    errors.replaceChildren();
    let first;
    for (const file of Array.from(files)) {
      let message;
      if (!accepts(file)) message = t('fileUpload.type', 'Dosya türü desteklenmiyor');
      else if (file.size > maxSize) message = t('fileUpload.size', 'Dosya çok büyük');
      else message = validateFile?.(file, multiple ? container.getFiles() : []);
      if (!message && (multiple ? entries.size : 0) >= maxFiles) message = t('fileUpload.count', 'Dosya sayısı sınırı aşıldı');
      if (message) {
        const line = document.createElement('div');
        line.textContent = file.name + ' — ' + message;
        errors.append(line);
        onError?.({ file, message });
      } else {
        if (!multiple) {
          entries.clear();
          list.replaceChildren();
        }
        if (!entries.has(file)) add(file);
        first ??= file;
      }
      if (!multiple) break;
    }
    sync(!!first);
    if (first) onFileSelect?.(first);
  }

  area.addEventListener('click', () => {
    if (!disabled) input.click();
  });
  input.addEventListener('change', () => choose(input.files));

  // Drag and drop handlers
  area.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (!disabled) container.classList.add('dragover');
  });

  area.addEventListener('dragleave', () => {
    container.classList.remove('dragover');
  });

  area.addEventListener('drop', (e) => {
    e.preventDefault();
    container.classList.remove('dragover');
    choose(e.dataTransfer?.files);
  });

  // Keyboard support
  area.addEventListener('keydown', (e) => {
    if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      input.click();
    }
  });

  container.appendChild(area);
  container.append(input, list, errors);

  return container;
}

