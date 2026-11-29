import { getExclusions, getParticipants, requireOrganizer } from '../../../../server/db';
import { crossOrigin, fail, json, readJson, slugFrom } from '../../../../server/http';
import { organizerView } from '../../../../server/views';

const MAX_RULES = 500;

/** POST /api/events/:slug/exclusions  { giverId, receiverId, mutual? } */
export const onRequestPost: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const auth = await requireOrganizer(env.DB, slugFrom(context), request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');
  if (auth.event.status !== 'open') {
    return fail(409, 'Rules are locked once the drawing has started. Reset it first.', 'locked');
  }

  const body = await readJson(request);
  if (!body.ok) return body.response;

  const giverId = body.value.giverId;
  const receiverId = body.value.receiverId;
  const mutual = body.value.mutual === true;
  if (typeof giverId !== 'string' || typeof receiverId !== 'string') {
    return fail(400, 'Choose two people for the restriction.', 'bad_rule');
  }
  if (giverId === receiverId) {
    return fail(400, 'Nobody draws themselves, so that rule is already in place.', 'self_rule');
  }

  const participants = await getParticipants(env.DB, auth.event.id);
  const known = new Set(participants.map((p) => p.id));
  if (!known.has(giverId) || !known.has(receiverId)) {
    return fail(400, 'Both people must still be on the participant list.', 'unknown_person');
  }

  const existing = await getExclusions(env.DB, auth.event.id);
  if (existing.length + (mutual ? 2 : 1) > MAX_RULES) {
    return fail(400, 'That is too many restrictions for one drawing.', 'too_many');
  }

  const now = Date.now();
  const statements = [
    env.DB.prepare(
      'INSERT OR IGNORE INTO exclusions (event_id, giver_id, receiver_id, created_at) VALUES (?, ?, ?, ?)'
    ).bind(auth.event.id, giverId, receiverId, now)
  ];
  if (mutual) {
    statements.push(
      env.DB.prepare(
        'INSERT OR IGNORE INTO exclusions (event_id, giver_id, receiver_id, created_at) VALUES (?, ?, ?, ?)'
      ).bind(auth.event.id, receiverId, giverId, now + 1)
    );
  }
  await env.DB.batch(statements);

  const [fresh, rules] = await Promise.all([
    getParticipants(env.DB, auth.event.id),
    getExclusions(env.DB, auth.event.id)
  ]);

  return json(
    organizerView(
      auth.event,
      fresh,
      rules.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id })),
      null
    ),
    201
  );
};

/** DELETE /api/events/:slug/exclusions?giver=…&receiver=…&mutual=1 */
export const onRequestDelete: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const auth = await requireOrganizer(env.DB, slugFrom(context), request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');
  if (auth.event.status !== 'open') {
    return fail(409, 'Rules are locked once the drawing has started. Reset it first.', 'locked');
  }

  const url = new URL(request.url);
  const giverId = url.searchParams.get('giver') ?? '';
  const receiverId = url.searchParams.get('receiver') ?? '';
  const mutual = url.searchParams.get('mutual') === '1';
  if (!giverId || !receiverId) return fail(400, 'Which restriction should be removed?', 'bad_rule');

  const statements = [
    env.DB.prepare('DELETE FROM exclusions WHERE event_id = ? AND giver_id = ? AND receiver_id = ?').bind(
      auth.event.id,
      giverId,
      receiverId
    )
  ];
  if (mutual) {
    statements.push(
      env.DB.prepare('DELETE FROM exclusions WHERE event_id = ? AND giver_id = ? AND receiver_id = ?').bind(
        auth.event.id,
        receiverId,
        giverId
      )
    );
  }
  await env.DB.batch(statements);

  const [participants, rules] = await Promise.all([
    getParticipants(env.DB, auth.event.id),
    getExclusions(env.DB, auth.event.id)
  ]);

  return json(
    organizerView(
      auth.event,
      participants,
      rules.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id })),
      null
    )
  );
};
