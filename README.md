<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <img src="assets/logo-light.svg" alt="LibreDarts" height="80">
  </picture>
</h1>

A simple, open source darts tracker. No account, no ads, no tracking.

## Features

- **x01** for one or more players, with legs, sets and a history of every round
- **Practice modes:** Bob's 27, Checkout training, 121, Score training, Doubles practice and Shanghai
- **Party games:** Around the Clock, Killer, Cricket, Halve It, Knockback, Sudden Death and High Score
- **Rules included:** every game explains how it works
- **Three ways to score:** darts keypad, plain number entry, or tapping a dartboard
- **Works everywhere:** any screen size, installable, and usable offline

## Privacy

LibreDarts has no backend. Players, settings and games are stored only in your browser and are never sent to a server. Clearing your browser data deletes them.

The included web server writes no access logs, so it does not record IP addresses.

### The hosted version

The official instance at [libredarts.colinrueegg.com](https://libredarts.colinrueegg.com) will run behind Cloudflare, a Traefik reverse proxy and CrowdSec. To protect the server against attacks:

- Cloudflare and Traefik process technical request data such as your IP address, the time and the requested URL.
- Traefik logs are deleted automatically after a limited period.
- CrowdSec checks these logs for attacks and shares the IP addresses of detected attackers for a common blocklist.

This never includes your players or games. See the [privacy policy](https://colinrueegg.com/privacy) for details. If you host LibreDarts yourself, only your own setup applies.

## Self-hosting

You only need Docker:

```bash
git clone https://github.com/xcolx/LibreDarts.git
cd LibreDarts
docker build --pull -t libredarts .
docker run -d --name libredarts --restart unless-stopped -p 8080:8080 libredarts
```

Then open <http://localhost:8080>. There is nothing to configure and no data to back up. Rebuild from time to time to get security updates.

Installing the app and using it offline requires HTTPS, for example through a reverse proxy. Everything else works without it.

You are welcome to host and adapt LibreDarts. A mention of the original project is appreciated, but not required.

## Tech stack

Svelte 5, TypeScript and Vite, served by nginx.

```bash
npm install
npm run dev    # start a local server
npm test       # test the game rules
npm run check  # check types
npm run build  # build into dist/
```

To add a game, create it in `src/lib/modes/` and register it in `src/lib/modes/index.ts`. `mode.ts` describes what a game has to provide.

To translate the app, copy `src/lib/i18n/en.ts` and register the new language in `src/lib/i18n/index.ts`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Created by [Colin Rüegg](https://colinrueegg.com). The bundled Barlow fonts are licensed under the [SIL Open Font License](public/licenses/barlow-font.txt).
