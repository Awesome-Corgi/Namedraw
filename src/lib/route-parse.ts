import { ORGANIZER_PATH } from './organizer-path';

export type Route =
  | { name: 'landing' }
  | { name: 'organizer' }
  | { name: 'receiver' }
  | { name: 'missing' };

const OLD_SLUG = /^[a-z0-9]{4,24}$/;

/**
 * Address table for the whole site.
 *
 *  /                         the landing page
 *  /receiver                 the shared link for every guest
 *  /<ORGANIZER_PATH>         the organizer dashboard, hidden by default
 *  /e/<slug>, /o/<slug>      links shared before the addresses changed
 *
 * `/organizer` deliberately resolves to "missing" so the old, obvious
 * address cannot be used to reach the dashboard.
 */
export function parseRoute(pathname: string): Route {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'landing' };
  if (parts.length === 1) {
    const segment = parts[0];
    if (segment === ORGANIZER_PATH) return { name: 'organizer' };
    if (segment.toLowerCase() === 'receiver') return { name: 'receiver' };
  }
  if (parts.length === 2 && OLD_SLUG.test(parts[1].toLowerCase())) {
    if (parts[0] === 'e' || parts[0] === 'o') return { name: 'receiver' };
  }
  return { name: 'missing' };
}
