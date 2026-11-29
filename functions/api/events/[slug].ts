import { getEvent } from '../../../server/db';
import { fail, json, slugFrom } from '../../../server/http';
import { loadEventView } from '../../../server/views';

/**
 * GET /api/events/:slug — public state for one exchange.
 * The app itself reads /api/event; this keeps older shared links working.
 */
export const onRequestGet: PagesFunction = async (context) => {
  const event = await getEvent(context.env.DB, slugFrom(context));
  if (!event) return fail(404, 'That exchange could not be found.', 'not_found');
  return json(await loadEventView(context.env.DB, event, context.request));
};
