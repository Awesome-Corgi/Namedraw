import { requireOrganizer } from '../../../../server/db';
import { crossOrigin, fail, json, readJson, slugFrom } from '../../../../server/http';
import { loadOrganizerView } from '../../../../server/views';

/**
 * POST /api/events/:slug/release  { participantId }
 * Clears a participant's private key so the name can be claimed again —
 * the recovery path when someone claims the wrong name or changes device.
 */
export const onRequestPost: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const auth = await requireOrganizer(env.DB, slugFrom(context), request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');

  const body = await readJson(request);
  if (!body.ok) return body.response;

  const participantId = body.value.participantId;
  if (typeof participantId !== 'string' || !participantId) {
    return fail(400, 'Choose whose claim should be released.', 'bad_participant');
  }

  const update = await env.DB.prepare(
    `UPDATE participants SET access_token = NULL, claimed_at = NULL
     WHERE id = ? AND event_id = ?`
  )
    .bind(participantId, auth.event.id)
    .run();

  if (update.meta.changes !== 1) {
    return fail(404, 'That participant is no longer on the list.', 'not_found');
  }

  return json(await loadOrganizerView(env.DB, auth.event));
};
