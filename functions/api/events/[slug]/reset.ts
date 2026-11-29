import { getExclusions, getParticipants, requireOrganizer } from '../../../../server/db';
import { crossOrigin, fail, json, slugFrom } from '../../../../server/http';
import { organizerView } from '../../../../server/views';

/** POST /api/events/:slug/reset — clears the assignments and reopens the drawing. */
export const onRequestPost: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const auth = await requireOrganizer(env.DB, slugFrom(context), request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');

  await env.DB.batch([
    env.DB.prepare('DELETE FROM assignments WHERE event_id = ?').bind(auth.event.id),
    env.DB.prepare(
      `UPDATE events SET status = 'open', drawn_at = NULL, closed_at = NULL WHERE id = ?`
    ).bind(auth.event.id)
  ]);

  const [participants, exclusions] = await Promise.all([
    getParticipants(env.DB, auth.event.id),
    getExclusions(env.DB, auth.event.id)
  ]);

  return json(
    organizerView(
      { ...auth.event, status: 'open', drawn_at: null, closed_at: null },
      participants,
      exclusions.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id })),
      null
    )
  );
};
