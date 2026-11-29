import type { ExclusionView, OrganizerParticipant, OrganizerView, PairView } from '../shared/types';
import {
  getAssignments,
  getExclusions,
  getParticipants,
  type EventRow,
  type ParticipantRow
} from './db';

/** Loads the complete organizer payload, including pairings only the organizer may see. */
export async function loadOrganizerView(db: D1Database, event: EventRow): Promise<OrganizerView> {
  const [participants, exclusions, assignments] = await Promise.all([
    getParticipants(db, event.id),
    getExclusions(db, event.id),
    getAssignments(db, event.id)
  ]);

  let pairs: PairView[] | null = null;
  if (event.status !== 'open' && assignments.length > 0) {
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
