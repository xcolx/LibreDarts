import { isModeId, type GameId } from './modes';

/** The setup page of each game has the id of the game as its route. */
export type Route = 'home' | 'players' | 'play' | 'privacy' | GameId;

// Hash routes need no server configuration and work from any folder.
function parse(): Route {
  const name = location.hash.replace(/^#\//, '');
  if (name === 'players' || name === 'play' || name === 'privacy' || name === 'x01' || isModeId(name)) return name;
  return 'home';
}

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
