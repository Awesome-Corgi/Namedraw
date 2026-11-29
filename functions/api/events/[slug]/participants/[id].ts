import { getExclusions, getParticipants, requireOrganizer } from '../../../../../server/db';
import { crossOrigin, fail, idFrom, json, readJson, slugFrom } from '../../../../../server/http';
import { organizerView } from '../../../../../server/views';
import { cleanName, nameKey } from '../../../../../server/validate';

async function finish(env: Env, event: Parameters<typeof organizerView>[0]) {
  const [participants, exclusions] = await Promise.all([
    getParticipants(env.DB, event.id),
    getExclusions(env.DB, event.id)
  ]);
  return json(
    organizerView(
      event,
      participants,
      exclusions.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id })),
      null
    )
  );
}

/** PATCH /api/events/:slug/participants/:id — rename a participant. */
export const onRequestPatch: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const auth = await requireOrganizer(env.DB, slugFrom(context), request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');
  if (auth.event.status !== 'open') {
    return fail(409, 'Names are locked once the drawing has started. Reset it first.', 'locked');
  }

  const body = await readJson(request);
  if (!body.ok) return body.response;

  const name = cleanName(body.value.name);
  if (!name) return fail(400, 'Names need between 1 and 40 characters.', 'bad_name');

  const participantId = idFrom(context);
  const clash = await env.DB.prepare(
    'SELECT id FROM participants WHERE event_id = ? AND name_key = ? AND id != ?'
  )
    .bind(auth.event.id, nameKey(name), participantId)
    .first<{ id: string }>();
  if (clash) return fail(409, 'Another participant already uses that name.', 'duplicate');

  const update = await env.DB.prepare(
    'UPDATE participants SET name = ?, name_key = ? WHERE id = ? AND event_id = ?'
  )
    .bind(name, nameKey(name), participantId, auth.event.id)
    .run();
  if (update.meta.changes !== 1) return fail(404, 'That participant is no longer on the list.', 'not_found');

  return finish(env, auth.event);
};

/** DELETE /api/events/:slug/participants/:id — remove a participant and their rules. */
export const onRequestDelete: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const auth = await requireOrganizer(env.DB, slugFrom(context), request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');
  if (auth.event.status !== 'open') {
    return fail(409, 'Participants are locked once the drawing has started. Reset it first.', 'locked');
  }

  const participantId = idFrom(context);
  const existing = await env.DB.prepare(
    'SELECT id FROM participants WHERE id = ? AND event_id = ?'
  )
    .bind(participantId, auth.event.id)
    .first<{ id: string }>();
  if (!existing) return fail(404, 'That participant is no longer on the list.', 'not_found');

  await env.DB.batch([
    env.DB.prepare('DELETE FROM exclusions WHERE event_id = ? AND (giver_id = ? OR receiver_id = ?)').bind(
      auth.event.id,
      participantId,
      participantId
    ),
    env.DB.prepare('DELETE FROM participants WHERE id = ? AND event_id = ?').bind(
      participantId,
      auth.event.id
    )
  ]);

  return finish(env, auth.event);
};
