const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff'
} as const;

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...headers }
  });
}

export function fail(status: number, message: string, code?: string): Response {
  return json(code ? { error: message, code } : { error: message }, status);
}

const MAX_BODY_BYTES = 32_768;

/** Reads a JSON body, rejecting oversized or malformed payloads. */
export async function readJson(
  request: Request
): Promise<{ ok: true; value: Record<string, unknown> } | { ok: false; response: Response }> {
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY_BYTES) {
    return { ok: false, response: fail(413, 'That request is too large.', 'too_large') };
  }
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return { ok: false, response: fail(413, 'That request is too large.', 'too_large') };
    }
    const parsed: unknown = raw.length ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, response: fail(400, 'Expected a JSON object.', 'bad_body') };
    }
    return { ok: true, value: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, response: fail(400, 'That request could not be read.', 'bad_body') };
  }
}

/**
 * Blocks state-changing requests coming from another site.
 *
 * The browser's Fetch Metadata header is the primary signal: it is computed
 * from the page origin and stays correct even when a hosting proxy rewrites
 * the Host header. When it is missing, the Origin header is compared against
 * every host the runtime knows about.
 */
export function crossOrigin(request: Request): Response | null {
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin' && site !== 'none') {
    return fail(403, 'Cross-site request blocked.', 'cross_origin');
  }

  const origin = request.headers.get('origin');
  if (!origin) return null;

  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return fail(403, 'Cross-origin request blocked.', 'cross_origin');
  }

  const known = [
    new URL(request.url).host,
    request.headers.get('host') ?? '',
    request.headers.get('x-forwarded-host') ?? ''
  ].filter(Boolean);

  if (known.includes(originHost)) return null;
  // A proxy may hide the public host; trust the browser's own metadata above.
  if (site === 'same-origin' || site === 'none') return null;

  return fail(403, 'Cross-origin request blocked.', 'cross_origin');
}

export function slugFrom(context: PagesContext): string {
  const value = context.params.slug;
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

export function idFrom(context: PagesContext): string {
  const value = context.params.id;
  return (Array.isArray(value) ? value[0] : value) ?? '';
}
