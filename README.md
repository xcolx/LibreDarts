<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <img src="assets/logo-light.svg" alt="LibreDarts" height="80">
  </picture>
</h1>

A simple, open source darts tracker. No account, no ads, no tracking.

> **Status:** in early development. The features below are planned and not available yet.

## Features

- **x01** for one or more players
- **Practice modes** for playing alone
- **Party games** such as Killer and Around the Clock
- **Three ways to score:** darts keypad, plain number entry, or tapping a dartboard
- **Works everywhere:** any screen size, installable, and usable offline

## Privacy

LibreDarts has no backend. Players, settings and games are stored only in your browser and are never sent to a server. Clearing your browser data deletes them.

The included web server will not write access logs, so it does not record IP addresses.

### The hosted version

The official instance at [libredarts.colinrueegg.com](https://libredarts.colinrueegg.com) will run behind Cloudflare, a Traefik reverse proxy and CrowdSec. To protect the server against attacks:

- Cloudflare and Traefik process technical request data such as your IP address, the time and the requested URL.
- Traefik logs are deleted automatically after a limited period.
- CrowdSec checks these logs for attacks and shares the IP addresses of detected attackers for a common blocklist.

This never includes your players or games. See the [privacy policy](https://colinrueegg.com/privacy) for details. If you host LibreDarts yourself, only your own setup applies.

## Self-hosting

LibreDarts will ship with a single Dockerfile that builds the app and serves it as static files. Instructions follow with the first version.

You are welcome to host and adapt LibreDarts. A mention of the original project is appreciated, but not required.

## Tech stack

Svelte 5, TypeScript and Vite, served by nginx.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Created by [Colin Rüegg](https://colinrueegg.com).
