import {
  getExclusions,
  getParticipants,
  requireOrganizer
} from '../../../../server/db';
import { runDraw } from '../../../../server/draw';
import { crossOrigin, fail, json, slugFrom } from '../../../../server/http';
import { organizerView } from '../../../../server/views';
import type { PairView } from '../../../../shared/types';

/**
 * POST /api/events/:slug/draw
 * Computes the assignment on the server and stores it atomically.
 * The organizer never receives anyone else's pairing, only the full list they own.
 */
export const onRequestPost: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const slug = slugFrom(context);
  const auth = await requireOrganizer(env.DB, slug, request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');

  if (auth.event.status === 'drawn') {
    return fail(409, 'This drawing has already been made. Reset it to draw again.', 'already_drawn');
  }
  if (auth.event.status === 'closed') {
    return fail(409, 'This drawing is closed. Reopen it before drawing.', 'closed');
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

  const byId = new Map(participants.map((p) => [p.id, p.name]));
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

  const pairs: PairView[] = outcome.pairs
    .map((pair) => ({
      giverId: pair.giverId,
      giverName: byId.get(pair.giverId) ?? 'Unknown',
      receiverId: pair.receiverId,
      receiverName: byId.get(pair.receiverId) ?? 'Unknown'
    }))
    .sort((a, b) => a.giverName.localeCompare(b.giverName));

  const view = organizerView(
    { ...auth.event, status: 'drawn', drawn_at: now, closed_at: null },
    participants,
    exclusions.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id })),
    pairs
  );

  return json(view);
};
