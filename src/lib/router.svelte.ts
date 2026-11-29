export type Route =
  | { name: 'home' }
  | { name: 'event'; slug: string }
  | { name: 'organizer'; slug: string }
  | { name: 'missing' };

const SLUG = /^[a-z0-9]{4,24}$/;

function parse(pathname: string): Route {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'home' };
  if (parts.length === 2) {
    const slug = parts[1].toLowerCase();
    if (!SLUG.test(slug)) return { name: 'missing' };
    if (parts[0] === 'e') return { name: 'event', slug };
    if (parts[0] === 'o') return { name: 'organizer', slug };
  }
  return { name: 'missing' };
}

export const router = $state<{ route: Route }>({ route: parse(location.pathname) });

function sync() {
  router.route = parse(location.pathname);
}

export function navigate(path: string, options: { replace?: boolean } = {}) {
  if (options.replace) history.replaceState({}, '', path);
  else history.pushState({}, '', path);
  sync();
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

export function startRouter() {
  window.addEventListener('popstate', sync);
  // Normalize a trailing slash so deep links behave consistently.
  if (location.pathname.length > 1 && location.pathname.endsWith('/')) {
    history.replaceState({}, '', location.pathname.replace(/\/+$/, '') + location.search);
  }
  sync();
}
