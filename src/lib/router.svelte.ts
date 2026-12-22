export type Route = 'home' | 'players' | 'x01' | 'play' | 'privacy';

const ROUTES: Record<string, Route> = {
  '#/players': 'players',
  '#/x01': 'x01',
  '#/play': 'play',
  '#/privacy': 'privacy',
};

// Hash routes need no server configuration and work from any folder.
const parse = (): Route => ROUTES[location.hash] ?? 'home';

const store = $state<{ route: Route; previous: Route | null }>({ route: parse(), previous: null });

addEventListener('hashchange', () => {
  store.previous = store.route;
  store.route = parse();
  scrollTo(0, 0);
});

export const router = {
  get route(): Route {
    return store.route;
  },

  /** The page shown before this one, if any. */
  get previous(): Route | null {
    return store.previous;
  },
};

export function href(route: Route): string {
  return route === 'home' ? '#/' : `#/${route}`;
}

export function go(route: Route): void {
  location.hash = href(route);
}
