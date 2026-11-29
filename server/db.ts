import { safeEqual, sha256 } from './crypto';

export interface EventRow {
  id: string;
  title: string;
  details: string | null;
  organizer_token: string;
  status: 'open' | 'drawn' | 'closed';
  created_at: number;
  drawn_at: number | null;
  closed_at: number | null;
}

export interface ParticipantRow {
  id: string;
  event_id: string;
  name: string;
  name_key: string;
  access_token: string | null;
  claimed_at: number | null;
  created_at: number;
}

export interface ExclusionRow {
  event_id: string;
  giver_id: string;
  receiver_id: string;
  created_at: number;
}

export interface AssignmentRow {
  event_id: string;
  giver_id: string;
  receiver_id: string;
}

export const COOKIE_PREFIX = 'nd_ev_';

export function cookieName(slug: string): string {
  return `${COOKIE_PREFIX}${slug}`;
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) {
      try {
        return decodeURIComponent(part.slice(index + 1).trim());
      } catch {
        return part.slice(index + 1).trim();
      }
    }
  }
  return null;
}

export async function getEvent(db: D1Database, slug: string): Promise<EventRow | null> {
  if (!slug) return null;
  return db.prepare('SELECT * FROM events WHERE id = ?').bind(slug).first<EventRow>();
}

export async function getParticipants(db: D1Database, eventId: string): Promise<ParticipantRow[]> {
  const { results } = await db
    .prepare('SELECT * FROM participants WHERE event_id = ? ORDER BY created_at ASC, name ASC')
    .bind(eventId)
    .all<ParticipantRow>();
  return results;
}

export async function getExclusions(db: D1Database, eventId: string): Promise<ExclusionRow[]> {
  const { results } = await db
    .prepare('SELECT * FROM exclusions WHERE event_id = ? ORDER BY created_at ASC')
    .bind(eventId)
    .all<ExclusionRow>();
  return results;
}

export async function getAssignments(db: D1Database, eventId: string): Promise<AssignmentRow[]> {
  const { results } = await db
    .prepare('SELECT * FROM assignments WHERE event_id = ?')
    .bind(eventId)
    .all<AssignmentRow>();
  return results;
}

/** Resolves the participant bound to this browser's private key, if any. */
export async function currentParticipant(
  db: D1Database,
  eventId: string,
  request: Request,
  slug: string
): Promise<ParticipantRow | null> {
  const token = readCookie(request, cookieName(slug));
  if (!token || token.length > 200) return null;
  const hash = await sha256(token);
  return db
    .prepare('SELECT * FROM participants WHERE event_id = ? AND access_token = ?')
    .bind(eventId, hash)
    .first<ParticipantRow>();
}

export function accessCookie(slug: string, token: string, request: Request): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${cookieName(slug)}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`;
}

export type OrganizerAuth = { ok: true; event: EventRow } | { ok: false; status: number; message: string };

export async function requireOrganizer(
  db: D1Database,
  slug: string,
  request: Request
): Promise<OrganizerAuth> {
  const event = await getEvent(db, slug);
  if (!event) return { ok: false, status: 404, message: 'That drawing could not be found.' };
  const token = request.headers.get('x-organizer-token') ?? '';
  if (!token) return { ok: false, status: 401, message: 'Organizer key required.' };
  const hash = await sha256(token);
  if (!safeEqual(hash, event.organizer_token)) {
    return { ok: false, status: 403, message: 'That organizer key is not valid for this drawing.' };
  }
  return { ok: true, event };
}
