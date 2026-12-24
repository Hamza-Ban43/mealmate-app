export function reportError(error: unknown): void {
  console.error(error);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mm-error', { detail: 'Could not save or load your data. Please try again.' }));
  }
}
