import {
  getAssignments,
  getExclusions,
  getParticipants,
  requireOrganizer
} from '../../../../server/db';
import { fail, json, slugFrom } from '../../../../server/http';
import { organizerView } from '../../../../server/views';
import type { PairView } from '../../../../shared/types';

/** GET /api/events/:slug/organizer — full organizer dashboard state. */
export const onRequestGet: PagesFunction = async (context) => {
  const { request, env } = context;
  const slug = slugFrom(context);

  const auth = await requireOrganizer(env.DB, slug, request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');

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
