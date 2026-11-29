import { fail } from '../../server/http';

/** Any /api path that is not a real endpoint. */
export const onRequest: PagesFunction = async () => fail(404, 'That endpoint does not exist.', 'not_found');
