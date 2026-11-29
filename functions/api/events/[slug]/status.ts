import { getAssignments, getExclusions, getParticipants, requireOrganizer } from '../../../../server/db';
import { crossOrigin, fail, json, readJson, slugFrom } from '../../../../server/http';
import { organizerView } from '../../../../server/views';

/** POST /api/events/:slug/status  { closed: boolean } */
export const onRequestPost: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const auth = await requireOrganizer(env.DB, slugFrom(context), request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');

  const body = await readJson(request);
  if (!body.ok) return body.response;
  if (typeof body.value.closed !== 'boolean') {
    return fail(400, 'Say whether the drawing should be closed or reopened.', 'bad_status');
  }

  const now = Date.now();
  let status: 'open' | 'drawn' | 'closed';
  let drawnAt = auth.event.drawn_at;
  let closedAt: number | null = null;

  if (body.value.closed) {
    status = 'closed';
    closedAt = now;
  } else {
    const assignments = await getAssignments(env.DB, auth.event.id);
    status = assignments.length > 0 ? 'drawn' : 'open';
    drawnAt = assignments.length > 0 ? auth.event.drawn_at : null;
    closedAt = null;
  }

  await env.DB.prepare('UPDATE events SET status = ?, closed_at = ? WHERE id = ?')
    .bind(status, closedAt, auth.event.id)
    .run();

  const [participants, exclusions] = await Promise.all([
    getParticipants(env.DB, auth.event.id),
    getExclusions(env.DB, auth.event.id)
  ]);

  const byId = new Map(participants.map((p) => [p.id, p.name]));
  const assignments = status === 'drawn' ? await getAssignments(env.DB, auth.event.id) : [];
  const pairs = assignments.length
    ? assignments
        .map((assignment) => ({
          giverId: assignment.giver_id,
          giverName: byId.get(assignment.giver_id) ?? 'Unknown',
          receiverId: assignment.receiver_id,
          receiverName: byId.get(assignment.receiver_id) ?? 'Unknown'
        }))
        .sort((a, b) => a.giverName.localeCompare(b.giverName))
    : null;

  return json(
    organizerView(
      { ...auth.event, status, drawn_at: drawnAt, closed_at: closedAt },
      participants,
      exclusions.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id })),
      pairs
    )
  );
};
