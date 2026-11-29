import { requireEvent } from '../../../../server/db';
import { fail, json, slugFrom } from '../../../../server/http';
import { loadOrganizerView } from '../../../../server/views';

/**
 * GET /api/events/:slug/organizer — the dashboard state.
 *
 * Pairings are left out unless the organizer asks for them with ?pairs=1, so
 * the list cannot appear by accident on a page whose owner is also playing.
 */
export const onRequestGet: PagesFunction = async (context) => {
  const { env, request } = context;

  const auth = await requireEvent(env.DB, slugFrom(context));
  if (!auth.ok) return fail(auth.status, auth.message, 'not_found');

  const reveal = new URL(request.url).searchParams.get('pairs') === '1';
  return json(await loadOrganizerView(env.DB, auth.event, { includePairs: reveal }));
};
