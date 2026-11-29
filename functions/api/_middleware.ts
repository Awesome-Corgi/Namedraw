import { fail } from '../../server/http';
import { ensureSchema } from '../../server/schema';

/**
 * Prepares the D1 database before any API route runs, so a fresh database
 * works without a manual migration. Failures come back as JSON the app can show.
 */
export const onRequest: PagesFunction = async (context) => {
  try {
    await ensureSchema(context.env.DB);
  } catch (error) {
    console.error('database setup failed', error);
    return fail(
      503,
      'The drawing database is not reachable. Check the project’s DB binding, then try again.',
      'database_unavailable'
    );
  }
  return context.next();
};
