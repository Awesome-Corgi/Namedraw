import { getActiveEvent } from '../../server/db';
import { fail, json } from '../../server/http';
import { loadEventView } from '../../server/views';

/** GET /api/event — the one exchange this site runs, at a fixed address. */
export const onRequestGet: PagesFunction = async ({ request, env }) => {
  const event = await getActiveEvent(env.DB);
  if (!event) return fail(404, 'The exchange has not been set up yet.', 'no_event');
  return json(await loadEventView(env.DB, event, request));
};
