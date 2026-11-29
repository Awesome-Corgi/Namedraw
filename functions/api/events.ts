import { randomSlug, randomToken, sha256 } from '../../server/crypto';
import { getEvent } from '../../server/db';
import { crossOrigin, fail, json, readJson } from '../../server/http';
import { cleanDetails, cleanTitle, nameKey, splitNameList } from '../../server/validate';

/**
 * POST /api/events — creates a single drawing event and returns its organizer key once.
 * Accepts an optional details line and an optional pasted list of names, so the
 * whole list can be set up in one step.
 */
export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const body = await readJson(request);
  if (!body.ok) return body.response;

  const title = cleanTitle(body.value.title);
  if (!title) return fail(400, 'Give your drawing a title between 2 and 80 characters.', 'bad_title');

  const details = cleanDetails(body.value.details);
  const rawDetails = body.value.details;
  if (typeof rawDetails === 'string' && rawDetails.trim() !== '' && !details) {
    return fail(400, 'The details line needs to be 140 characters or fewer.', 'bad_details');
  }

  const seen = new Set<string>();
  const names: string[] = [];
  for (const name of splitNameList(body.value.names)) {
    const key = nameKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }

  const now = Date.now();
  const organizerToken = randomToken(32);
  const organizerHash = await sha256(organizerToken);

  for (let attempt = 0; attempt < 6; attempt++) {
    const slug = randomSlug(10);
    if (await getEvent(env.DB, slug)) continue;
    const statements = [
      env.DB.prepare(
        `INSERT INTO events (id, title, details, organizer_token, status, created_at)
         VALUES (?, ?, ?, ?, 'open', ?)`
      ).bind(slug, title, details, organizerHash, now),
      ...names.map((name, index) =>
        env.DB.prepare(
          'INSERT INTO participants (id, event_id, name, name_key, created_at) VALUES (?, ?, ?, ?, ?)'
        ).bind(randomToken(12), slug, name, nameKey(name), now + index)
      )
    ];
    await env.DB.batch(statements);
    return json(
      { slug, title, details, organizerToken, participants: names.length },
      201
    );
  }

  return fail(503, 'Could not reserve a link for this drawing. Please try again.', 'busy');
};
