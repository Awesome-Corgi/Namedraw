const MAX_TITLE = 80;
const MAX_DETAILS = 140;
const MAX_NAME = 40;
const MAX_PARTICIPANTS = 60;

export function cleanTitle(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const title = value.replace(/\s+/g, ' ').trim();
  if (title.length < 2 || title.length > MAX_TITLE) return null;
  return title;
}

/** Strips list numbering, bullets and wrapping quotes from a pasted name. */
/** A single optional line under the event title — date, budget, gift notes. */
export function cleanDetails(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const details = value.replace(/\s+/g, ' ').trim();
  if (!details) return null;
  if (details.length > MAX_DETAILS) return null;
  if (/[\u0000-\u001f\u007f<>]/.test(details)) return null;
  return details;
}

export function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  let name = value.replace(/\s+/g, ' ').trim();
  name = name.replace(/^\s*(?:\d{1,2}\s*[.)\-:]|[-*•·])\s*/, '');
  name = name.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
  if (name.length < 1 || name.length > MAX_NAME) return null;
  if (/[\u0000-\u001f\u007f<>]/.test(name)) return null;
  return name;
}

/** Splits a pasted guest list on new lines, commas and semicolons. */
export function splitNameList(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  return value
    .split(/[\n\r,;]+/)
    .map((entry) => cleanName(entry))
    .filter((entry): entry is string => entry !== null)
    .slice(0, MAX_PARTICIPANTS);
}

export function nameKey(name: string): string {
  return name.toLocaleLowerCase('en-US').replace(/\s+/g, ' ');
}

export { MAX_DETAILS, MAX_PARTICIPANTS, MAX_NAME, MAX_TITLE };
