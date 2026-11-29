import {
  getExclusions,
  getParticipants,
  requireEvent
} from '../../../../server/db';
import { runDraw } from '../../../../server/draw';
import { crossOrigin, fail, json, slugFrom } from '../../../../server/http';
import { loadOrganizerView } from '../../../../server/views';

/**
 * POST /api/events/:slug/draw
 * Computes the assignment on the server and stores it atomically.
 * The organizer never receives anyone else's pairing, only the full list they own.
 */
export const onRequestPost: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const auth = await requireEvent(env.DB, slugFrom(context));
  if (!auth.ok) return fail(auth.status, auth.message, 'not_found');

  if (auth.event.status === 'drawn') {
    return fail(409, 'The names are already drawn. Reset first to draw again.', 'already_drawn');
  }
  if (auth.event.status === 'closed') {
    return fail(409, 'The exchange is closed. Reopen it before drawing.', 'closed');
  }

  const [participants, exclusions] = await Promise.all([
    getParticipants(env.DB, auth.event.id),
    getExclusions(env.DB, auth.event.id)
  ]);

  const outcome = runDraw(
    participants.map((p) => ({ id: p.id, name: p.name })),
    exclusions.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id }))
  );

  if (!outcome.ok) {
    return fail(409, outcome.message, outcome.code);
  }

  const now = Date.now();
  const guard = await env.DB.prepare(
    `UPDATE events SET status = 'drawn', drawn_at = ?, closed_at = NULL
     WHERE id = ? AND status = 'open'`
  )
    .bind(now, auth.event.id)
    .run();

  if (guard.meta.changes !== 1) {
    return fail(409, 'This drawing was started a moment ago. Reload to see it.', 'already_drawn');
  }

  try {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM assignments WHERE event_id = ?').bind(auth.event.id),
      ...outcome.pairs.map((pair) =>
        env.DB.prepare(
          'INSERT INTO assignments (event_id, giver_id, receiver_id) VALUES (?, ?, ?)'
        ).bind(auth.event.id, pair.giverId, pair.receiverId)
      )
    ]);
  } catch {
    // Put the event back so no one can see a half-saved draw.
    await env.DB.prepare(`UPDATE events SET status = 'open', drawn_at = NULL WHERE id = ?`)
      .bind(auth.event.id)
      .run();
    return fail(500, 'The draw could not be saved. Nothing was changed — please try again.', 'draw_failed');
  }

  // The pairings are deliberately not returned here: the organizer has to ask
  // for them, since they may be taking part in the draw themselves.
  return json(
    await loadOrganizerView(env.DB, {
      ...auth.event,
      status: 'drawn',
      drawn_at: now,
      closed_at: null
    })
  );
};
