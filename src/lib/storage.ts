const PREFIX = 'namedraw.organizer.';

export function readOrganizerKey(slug: string): string {
  try {
    return localStorage.getItem(PREFIX + slug) ?? '';
  } catch {
    return '';
  }
}

export function saveOrganizerKey(slug: string, key: string): void {
  try {
    localStorage.setItem(PREFIX + slug, key);
  } catch {
    // Private browsing modes can reject storage; the key can still be pasted back in.
  }
}

export function forgetOrganizerKey(slug: string): void {
  try {
    localStorage.removeItem(PREFIX + slug);
  } catch {
    // Nothing to clean up.
  }
}
