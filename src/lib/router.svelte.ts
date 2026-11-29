export type Route = { name: 'organizer' } | { name: 'receiver' } | { name: 'missing' };

const OLD_SLUG = /^[a-z0-9]{4,24}$/;

function parse(pathname: string): Route {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'organizer' };
  if (parts.length === 1) {
    const name = parts[0].toLowerCase();
    if (name === 'organizer' || name === 'receiver') return { name };
  }
  // Links shared before the addresses were simplified keep working.
  if (parts.length === 2 && OLD_SLUG.test(parts[1].toLowerCase())) {
    if (parts[0] === 'o') return { name: 'organizer' };
    if (parts[0] === 'e') return { name: 'receiver' };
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
