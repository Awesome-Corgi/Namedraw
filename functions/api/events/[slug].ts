import { currentParticipant, getAssignments, getEvent, getParticipants } from '../../../server/db';
import { fail, json, slugFrom } from '../../../server/http';
import type { EventView, PublicParticipant } from '../../../shared/types';

/**
 * GET /api/events/:slug
 * Public event state. Assignments are never listed; a private result is only
 * included for the one participant holding this browser's access key.
 */
export const onRequestGet: PagesFunction = async (context) => {
  const { request, env } = context;
  const slug = slugFrom(context);

  const event = await getEvent(env.DB, slug);
  if (!event) return fail(404, 'That drawing could not be found.', 'not_found');

  const rows = await getParticipants(env.DB, event.id);
  const me = await currentParticipant(env.DB, event.id, request, slug);

  const participants: PublicParticipant[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    claimed: row.access_token !== null
  }));

  let result: string | null = null;
  // A drawn result stays visible after the organizer closes the event.
  if (me && event.drawn_at !== null) {
    const assignments = await getAssignments(env.DB, event.id);
    const mine = assignments.find((assignment) => assignment.giver_id === me.id);
    if (mine) {
      result = rows.find((row) => row.id === mine.receiver_id)?.name ?? null;
    }
  }

  const view: EventView = {
    slug: event.id,
    title: event.title,
    details: event.details ?? null,
    status: event.status,
    participantCount: rows.length,
    drawnAt: event.drawn_at,
    participants,
    me: me ? { participantId: me.id, name: me.name, result } : null
  };

  return json(view);
};
