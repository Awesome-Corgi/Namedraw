import type { ExclusionView, OrganizerParticipant, OrganizerView, PairView } from '../shared/types';
import type { EventRow, ParticipantRow } from './db';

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
    status: event.status,
    createdAt: event.created_at,
    drawnAt: event.drawn_at,
    participants: list,
    exclusions,
    pairs
  };
}
