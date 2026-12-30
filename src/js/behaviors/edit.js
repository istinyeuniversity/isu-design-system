// IME confirmation must not commit a partially composed value.
export function editKey(event, multiline = false) {
  if (event.isComposing) return;
  if (event.key === 'Escape') return 'cancel';
  if (event.key === 'Enter' && (!multiline || event.ctrlKey || event.metaKey)) return 'commit';
}
