import { expect, it, vi } from 'vitest';
import { createFileUpload } from './FileUpload.js';

function drop(upload, ...files) {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { files } });
  upload.querySelector('[role=button]').dispatchEvent(event);
}
const pdf = new File(['data'], '<b>.PDF', { type: 'application/pdf' });
const image = new File(['data'], 'image.jpg', { type: 'image/jpeg' });

it('keeps the single-file callback and supports replacement', () => {
  const onFileSelect = vi.fn();
  const upload = createFileUpload({ onFileSelect });
  drop(upload, pdf, image);
  expect(onFileSelect).toHaveBeenCalledWith(pdf);
  drop(upload, image);
  expect(upload.getFiles()).toEqual([image]);
});

it('validates type, size and count, and keeps status tied to each file', () => {
  const onError = vi.fn();
  const onRemove = vi.fn();
  const upload = createFileUpload({ multiple: true, maxFiles: 2, maxSize: 4, accept: '.pdf,image/*', onError, onRemove });
  drop(upload, new File([], 'x.txt'), new File(['large'], 'x.pdf'), pdf, image, new File([], 'y.pdf'));
  expect(onError).toHaveBeenCalledTimes(3);
  expect(upload.getFiles()).toEqual([pdf, image]);
  expect(upload.querySelector('b')).toBeNull();
  upload.setProgress(pdf, 50);
  expect(upload.querySelector('progress').value).toBe(50);
  upload.setError(pdf, '<i>retry</i>');
  expect(upload.querySelector('i')).toBeNull();
  expect(upload.querySelector('progress').hidden).toBe(true);
  upload.removeFile(pdf);
  expect(onRemove).toHaveBeenCalledWith(pdf);
  expect(upload.getFiles()).toEqual([image]);
  upload.clear();
  expect(upload.getFiles()).toEqual([]);
});

it('ignores dropped files when disabled', () => {
  const upload = createFileUpload({ disabled: true });
  drop(upload, pdf);
  expect(upload.getFiles()).toEqual([]);
});

it('clears the displayed list when the native form is reset', async () => {
  const form = document.createElement('form');
  const upload = createFileUpload({ name: 'attachment' });
  form.append(upload);
  drop(upload, pdf);
  form.reset();
  await Promise.resolve();
  expect(upload.getFiles()).toEqual([]);
  expect(upload.querySelector('li')).toBeNull();
});

it('validates before capacity and retains all batch errors after removal', () => {
  const upload = createFileUpload({
    multiple: true, maxFiles: 5, maxSize: 4, accept: '.pdf',
    validateFile(file, files) {
      if (!file.size) return 'Empty';
      if (files.some(item => item.name === file.name)) return 'Duplicate';
    },
  });
  const valid = Array.from({ length: 5 }, (_, i) => new File(['x'], i + '.pdf'));
  drop(upload, new File([], 'empty.pdf'), valid[0], new File(['x'], '0.pdf'), image,
    new File(['large'], 'big.pdf'), ...valid.slice(1), new File(['x'], '4.pdf'), new File(['x'], 'extra.pdf'));
  expect(upload.getFiles()).toEqual(valid);
  const errors = upload.querySelector(':scope > [role=alert]');
  expect(errors.childElementCount).toBe(6);
  expect(errors.textContent.match(/Duplicate/g)).toHaveLength(2);
  upload.removeFile(valid[0]);
  expect(errors.childElementCount).toBe(6);
  upload.clear();
  expect(errors.childElementCount).toBe(0);
});
