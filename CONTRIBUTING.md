# Contributing

Bug reports, ideas and pull requests are welcome.

## Principles

- **Simple first.** Only add what a player needs. Avoid settings that few people would use.
- **Private by design.** No accounts, tracking, ads or third-party requests. User data stays in the browser.
- **Lightweight.** Avoid new dependencies where a few lines of code will do.
- **Every screen size.** Check changes on a phone, a tablet and a desktop.
- **Translatable.** Keep interface text in the language files, not in components.

## Commits

Use a short, imperative, lowercase message with one of these prefixes, and no body unless it is really needed:

| Prefix | Use for |
|---|---|
| `feat:` | New functionality |
| `fix:` | Bug fixes |
| `docs:` | Documentation |
| `style:` | Visual or formatting changes |
| `refactor:` | Code changes without new behaviour |
| `test:` | Tests |
| `chore:` | Tooling, dependencies and maintenance |

Example: `feat: add x01 game`

Keep one topic per commit and the history linear: rebase instead of merging.

## Branches

Maintainers may commit directly to `main`. Everyone else opens a pull request. Force-pushing to `main` and deleting it are blocked.
