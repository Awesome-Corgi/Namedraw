import { randomSlug, randomToken, sha256 } from '../../server/crypto';
import { getEvent } from '../../server/db';
import { crossOrigin, fail, json, readJson } from '../../server/http';
import { cleanTitle } from '../../server/validate';

/** POST /api/events — creates a single drawing event and returns its organizer key once. */
export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const blocked = crossOrigin(request);
  if (blocked) return blocked;

  const body = await readJson(request);
  if (!body.ok) return body.response;

  const title = cleanTitle(body.value.title);
  if (!title) return fail(400, 'Give your drawing a title between 2 and 80 characters.', 'bad_title');

  const now = Date.now();
  const organizerToken = randomToken(32);
  const organizerHash = await sha256(organizerToken);

  for (let attempt = 0; attempt < 6; attempt++) {
    const slug = randomSlug(10);
    if (await getEvent(env.DB, slug)) continue;
    await env.DB.prepare(
      `INSERT INTO events (id, title, organizer_token, status, created_at)
       VALUES (?, ?, ?, 'open', ?)`
    )
      .bind(slug, title, organizerHash, now)
      .run();
    return json({ slug, title, organizerToken }, 201);
  }

  return fail(503, 'Could not reserve a link for this drawing. Please try again.', 'busy');
};
