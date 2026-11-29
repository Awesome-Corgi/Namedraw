import {
  getAssignments,
  getExclusions,
  getParticipants,
  requireEvent
} from '../../../../server/db';
import { fail, json, slugFrom } from '../../../../server/http';
import { organizerView } from '../../../../server/views';
import type { PairView } from '../../../../shared/types';

/** GET /api/events/:slug/organizer — the dashboard state, pairings included. */
export const onRequestGet: PagesFunction = async (context) => {
  const { env } = context;

  const auth = await requireEvent(env.DB, slugFrom(context));
  if (!auth.ok) return fail(auth.status, auth.message, 'not_found');

  const [participants, exclusions, assignments] = await Promise.all([
    getParticipants(env.DB, auth.event.id),
    getExclusions(env.DB, auth.event.id),
    getAssignments(env.DB, auth.event.id)
  ]);

  let pairs: PairView[] | null = null;
  if (auth.event.status !== 'open' && assignments.length > 0) {
    const byId = new Map(participants.map((p) => [p.id, p.name]));
    pairs = assignments.map((assignment) => ({
      giverId: assignment.giver_id,
      giverName: byId.get(assignment.giver_id) ?? 'Unknown',
      receiverId: assignment.receiver_id,
      receiverName: byId.get(assignment.receiver_id) ?? 'Unknown'
    }));
    pairs.sort((a, b) => a.giverName.localeCompare(b.giverName));
  }

  return json(
    organizerView(
      auth.event,
      participants,
      exclusions.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id })),
      pairs
    )
  );
};
