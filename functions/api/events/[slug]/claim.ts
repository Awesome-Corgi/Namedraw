import { accessCookie, getEvent } from '../../../../server/db';
import { randomToken, sha256 } from '../../../../server/crypto';
import { crossOrigin, fail, json, readJson, slugFrom } from '../../../../server/http';

/**
 * POST /api/events/:slug/claim  { participantId }
 * Binds this browser to one participant row with an unguessable private key.
 * Selecting a name alone never grants access again — the key in an HttpOnly
 * cookie is what proves identity on every later visit.
 */
export const onRequestPost: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const slug = slugFrom(context);
  const event = await getEvent(env.DB, slug);
  if (!event) return fail(404, 'That drawing could not be found.', 'not_found');
  if (event.status === 'closed') {
    return fail(409, 'This drawing is closed, so names can no longer be claimed.', 'closed');
  }

  const body = await readJson(request);
  if (!body.ok) return body.response;

  const participantId = body.value.participantId;
  if (typeof participantId !== 'string' || participantId.length > 64) {
    return fail(400, 'Pick your name from the list.', 'bad_participant');
  }

  const participant = await env.DB.prepare(
    'SELECT id, access_token FROM participants WHERE id = ? AND event_id = ?'
  )
    .bind(participantId, event.id)
    .first<{ id: string; access_token: string | null }>();

  if (!participant) return fail(404, 'That name is no longer on the list.', 'not_found');
  if (participant.access_token) {
    return fail(
      409,
      'That name has already been claimed on another device. Ask the organizer to release it if it is yours.',
      'claimed'
    );
  }

  const token = randomToken(32);
  const hash = await sha256(token);
  const now = Date.now();
  const update = await env.DB.prepare(
    `UPDATE participants SET access_token = ?, claimed_at = ?
     WHERE id = ? AND event_id = ? AND access_token IS NULL`
  )
    .bind(hash, now, participant.id, event.id)
    .run();

  if (update.meta.changes !== 1) {
    return fail(409, 'Someone claimed that name just now. Pick your name again.', 'claimed');
  }

  return json(
    { ok: true, participantId: participant.id },
    200,
    { 'set-cookie': accessCookie(slug, token, request) }
  );
};
