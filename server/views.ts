import type {
  EventView,
  ExclusionView,
  OrganizerParticipant,
  OrganizerView,
  PairView,
  PublicParticipant
} from '../shared/types';
import {
  currentParticipant,
  getAssignments,
  getExclusions,
  getParticipants,
  type AssignmentRow,
  type EventRow,
  type ParticipantRow
} from './db';

/** Public state of an exchange, with this browser's own result when it holds a claim. */
export async function loadEventView(
  db: D1Database,
  event: EventRow,
  request: Request
): Promise<EventView> {
  const [rows, me] = await Promise.all([
    getParticipants(db, event.id),
    currentParticipant(db, event.id, request, event.id)
  ]);

  const participants: PublicParticipant[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    claimed: row.access_token !== null
  }));

  let result: string | null = null;
  // A drawn result stays visible after the organizer closes the event.
  if (me && event.drawn_at !== null) {
    const assignments = await getAssignments(db, event.id);
    const mine = assignments.find((assignment) => assignment.giver_id === me.id);
    if (mine) result = rows.find((row) => row.id === mine.receiver_id)?.name ?? null;
  }

  return {
    slug: event.id,
    title: event.title,
    details: event.details ?? null,
    status: event.status,
    participantCount: rows.length,
    drawnAt: event.drawn_at,
    participants,
    me: me ? { participantId: me.id, name: me.name, result } : null
  };
}

/**
 * Organizer payload. Pairings stay out of the response unless the organizer
 * explicitly asks for them, because the organizer may be taking part too.
 */
export async function loadOrganizerView(
  db: D1Database,
  event: EventRow,
  options: { includePairs?: boolean } = {}
): Promise<OrganizerView> {
  const includePairs = options.includePairs === true;
  const [participants, exclusions, assignments] = await Promise.all([
    getParticipants(db, event.id),
    getExclusions(db, event.id),
    includePairs ? getAssignments(db, event.id) : Promise.resolve([] as AssignmentRow[])
  ]);

  let pairs: PairView[] | null = null;
  if (includePairs && event.status !== 'open' && assignments.length > 0) {
    const byId = new Map(participants.map((person) => [person.id, person.name]));
    pairs = assignments
      .map((assignment) => ({
        giverId: assignment.giver_id,
        giverName: byId.get(assignment.giver_id) ?? 'Unknown',
        receiverId: assignment.receiver_id,
        receiverName: byId.get(assignment.receiver_id) ?? 'Unknown'
      }))
      .sort((a, b) => a.giverName.localeCompare(b.giverName));
  }

  return organizerView(
    event,
    participants,
    exclusions.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id })),
    pairs
  );
}

export function organizerView(
  event: EventRow,
  participants: ParticipantRow[],
  exclusions: ExclusionView[],
  pairs: PairView[] | null
): OrganizerView {
  const list: OrganizerParticipant[] = participants.map((p) => ({
    id: p.id,
    name: p.name,
    claimed: p.access_token !== null,
    claimedAt: p.claimed_at
  }));
  return {
    slug: event.id,
    title: event.title,
    details: event.details ?? null,
    status: event.status,
    createdAt: event.created_at,
    drawnAt: event.drawn_at,
    participants: list,
    exclusions,
    pairs
  };
}
