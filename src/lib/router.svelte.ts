import { parseRoute, type Route } from './route-parse';

export type { Route };

export const router = $state<{ route: Route }>({ route: parseRoute(location.pathname) });

function sync() {
  router.route = parseRoute(location.pathname);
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
