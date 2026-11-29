import { randomToken } from '../../../../server/crypto';
import { getExclusions, getParticipants, requireOrganizer } from '../../../../server/db';
import { crossOrigin, fail, json, readJson, slugFrom } from '../../../../server/http';
import { organizerView } from '../../../../server/views';
import { cleanName, MAX_PARTICIPANTS, nameKey, splitNameList } from '../../../../server/validate';

/**
 * POST /api/events/:slug/participants
 * Accepts { name } for one person or { names } (or { list }) for a pasted list.
 */
export const onRequestPost: PagesFunction = async (context) => {
  const { request, env } = context;
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const slug = slugFrom(context);
  const auth = await requireOrganizer(env.DB, slug, request);
  if (!auth.ok) return fail(auth.status, auth.message, 'unauthorized');
  if (auth.event.status !== 'open') {
    return fail(409, 'Participants cannot change once the drawing has started. Reset it first.', 'locked');
  }

  const body = await readJson(request);
  if (!body.ok) return body.response;

  let candidates: string[] = [];
  if (typeof body.value.name === 'string') {
    const single = cleanName(body.value.name);
    if (!single) return fail(400, 'Names need between 1 and 40 characters.', 'bad_name');
    candidates = [single];
  } else if (Array.isArray(body.value.names)) {
    candidates = body.value.names
      .filter((value): value is string => typeof value === 'string')
      .map((value) => cleanName(value))
      .filter((value): value is string => value !== null);
  } else if (typeof body.value.list === 'string') {
    candidates = splitNameList(body.value.list);
  }

  if (candidates.length === 0) {
    return fail(400, 'Add at least one name.', 'no_names');
  }

  const existing = await getParticipants(env.DB, auth.event.id);
  if (existing.length + candidates.length > MAX_PARTICIPANTS) {
    return fail(
      400,
      `A drawing holds up to ${MAX_PARTICIPANTS} people. Remove someone before adding more.`,
      'too_many'
    );
  }

  const seen = new Set(existing.map((row) => row.name_key));
  const skipped: string[] = [];
  const fresh: string[] = [];
  for (const name of candidates) {
    const key = nameKey(name);
    if (seen.has(key)) {
      skipped.push(name);
      continue;
    }
    seen.add(key);
    fresh.push(name);
  }

  if (fresh.length > 0) {
    const now = Date.now();
    const statements = fresh.map((name) =>
      env.DB.prepare(
        'INSERT INTO participants (id, event_id, name, name_key, created_at) VALUES (?, ?, ?, ?, ?)'
      ).bind(randomToken(12), auth.event.id, name, nameKey(name), now + fresh.indexOf(name))
    );
    await env.DB.batch(statements);
  }

  const [participants, exclusions] = await Promise.all([
    getParticipants(env.DB, auth.event.id),
    getExclusions(env.DB, auth.event.id)
  ]);

  return json(
    {
      ...organizerView(
        auth.event,
        participants,
        exclusions.map((row) => ({ giverId: row.giver_id, receiverId: row.receiver_id })),
        null
      ),
      skipped
    },
    201
  );
};
