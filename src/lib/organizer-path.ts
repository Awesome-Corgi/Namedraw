/**
 * The organizer lives at this path instead of /organizer.
 *
 * It is a hidden address, not a password: it keeps family and friends from
 * stumbling into the dashboard (or resetting the draw), but anyone who reads
 * the site's JavaScript can find it. Change the string here to rotate it —
 * every old link stops working, so send the new one out afterwards.
 */
export const ORGANIZER_PATH = 'k9feg3xq7m2v8t4z1n6r5w';

/** The address to bookmark, e.g. https://example.com/k9feg3xq7m2v8t4z1n6r5w */
export function organizerUrl(origin: string = location.origin): string {
  return `${origin}/${ORGANIZER_PATH}`;
}
