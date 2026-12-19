# siki.moe

Personal site of **Siqi Yang (杨思祺 / YouSiki)** — Ph.D. candidate at the Camera
Intelligence Lab, Peking University.

One page, no CMS, no blog. Everything the site knows about its subject lives in a
single typed file, [`src/data/profile.ts`](src/data/profile.ts), which mirrors the
CV in the companion [`resume`](https://github.com/yousiki/resume) repository.

## The idea

The page is a sheet of **liquid glass over a photograph**. The hero is Tokyo at
dusk — the skyline around Tokyo Tower on a wide screen, the tower alone against
the clouds on a phone — and everything on it — the navigation, the buttons, a
small home screen of widgets — is glass that bends and frosts that picture. Below
it the wallpaper turns into soft colour, and the portrait taken under the cherry
blossom in Kyoto sits beside the research summary in its own upright frame.

The glass is [Liquid Glass UI](https://liquidglass.onemorethink.dev) by Bilal
Gürşen (MIT): React components drawn by one WebGL2 engine, which paints a picture
of the DOM behind each surface and refracts it. It has no npm package — the files
are copied into `src/components/liquid-glass/` **verbatim**, and the look depends
on their exact shader constants and spring values, so nothing in that folder is
edited, formatted or linted here. Customisation goes through props and class
names only.

Where each piece is used:

| Piece                         | Where                                                                      |
| ----------------------------- | -------------------------------------------------------------------------- |
| `GlassTabs`                   | The section bar (its lens follows the scroll) and the filters on each list |
| `GlassCard`, `GlassBadge`     | The widgets on the photograph and the three research cards                 |
| `GlassButton`, `…ButtonGroup` | Calls to action, the social row, the CV + theme control                    |
| `GlassDropdownMenu`           | The three CV editions, out of the bar                                      |
| `GlassAccordion`              | "After hours"                                                              |
| `GlassActionButton`, toast    | Copying the email address                                                  |
| `sweepPage`                   | The theme switch: the page turns behind a band of blossom pink             |

Long content — the publication list, the timeline, the project cards — sits in
plain frosted panels, as the kit asks: glass is for controls and small cards, not
for layout boxes.

The simulated spike camera that used to be the hero backdrop now lives only on
the social card (`/og`).

## Stack

|           |                                                                                                                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework | [Astro 7](https://astro.build) — fully static output; the page is one React 19 tree, prerendered at build time and hydrated on load                                                                           |
| Glass     | [Liquid Glass UI](https://liquidglass.onemorethink.dev), vendored; behaviour (keyboard, focus, ARIA) from UI SDK (`@ui-sdk/core`, `@ui-sdk/react`, pinned to the exact beta the kit was built on)             |
| Styling   | [Tailwind CSS 4](https://tailwindcss.com) with a CSS-variable palette                                                                                                                                         |
| Type      | Instrument Serif · Geist · Geist Mono, self-hosted via Fontsource; the italic and CJK faces are subset in-repo                                                                                                |
| Language  | TypeScript 7 for `.ts` checks, with TypeScript 6 API compatibility for Astro and ESLint — including `astro.config.ts`, `eslint.config.ts` and `prettier.config.ts`. There is no `.js` file in this repository |
| Runtime   | [Bun 1.4](https://bun.com) for installs, scripts, and the local static server; Node.js 26 for Node-based tools                                                                                                |
| Tests     | Vitest 5 (units). Playwright is kept for screenshots only — there is no browser suite                                                                                                                         |
| Hosting   | Cloudflare Workers, assets-only — the custom domain lives in `wrangler.jsonc`                                                                                                                                 |

The page is rendered to HTML at build time, so it reads completely without
JavaScript: every section, every paper and every link is in the first response.
What hydration adds is the glass, the filters, the clock and the theme turn.
Without WebGL2 each component keeps a plain CSS look, and with reduced motion the
springs stand still.

### Updating the glass kit

```bash
# copy src/components/liquid-glass/ from the upstream repository over the folder, then:
bun run kit:types
```

The kit is written against plain `strict`, and this project checks itself against
Astro's `strictest`. Rather than loosen that or edit vendored files, the site
type-checks against generated declarations in `types/liquid-glass/` (see `paths`
in `tsconfig.json`) while Vite bundles the real source through the `@/` alias.
`kit:types` regenerates them. Keep `@ui-sdk/core` and `@ui-sdk/react` on the one
exact version the kit names.

## Getting started

Use the versions pinned in `.bun-version` (Bun 1.4.5) and `.node-version`
(Node.js 26.13.1). CI reads both files. Node follows the latest stable Current
release, including major updates; Bun remains the package manager and script runner.

```bash
bun install
bun run dev          # http://localhost:4321
```

### Everyday commands

| Command                | What it does                                          |
| ---------------------- | ----------------------------------------------------- |
| `bun run dev`          | Dev server with HMR                                   |
| `bun run build`        | Static build into `dist/`                             |
| `bun run serve`        | Serve `dist/` exactly as it will ship                 |
| `bun run check`        | `astro check` plus native TypeScript 7 checks         |
| `bun run check:ts`     | Native TypeScript 7 check for `.ts` files             |
| `bun run outdated`     | Compare installed dependencies with registry releases |
| `bun run lint`         | ESLint 10, flat config                                |
| `bun run format`       | Prettier                                              |
| `bun run test`         | Vitest unit tests                                     |
| `bun run shots`        | Write review screenshots to `screenshots/`            |
| `bun run assets`       | Regenerate `public/og.png` and the icons              |
| `bun run cv`           | Pull the CV PDFs into `public/cv/`                    |
| `bun run fonts:italic` | Rebuild the italic subset after italic text changes   |
| `bun run kit:types`    | Regenerate declarations for the vendored glass kit    |
| `bun run verify`       | Everything above that can fail CI, in order           |

Before the first `shots` or `assets` run, which drive a real browser:

```bash
bunx playwright install chromium
```

## Keeping the toolchain current

Direct dependencies were checked against npm's stable `latest` tags on
2026-09-28. Astro is 7.3.5, TypeScript is 7.0.2, Vitest is 5.0.2,
Prettier's Astro plugin is 1.1.0, and Wrangler is 4.142.0. Tailwind CSS 4.3.3
was already the latest stable release. GitHub Actions dependencies already
track their latest stable major tags. Renovate checks packages and Actions
every morning: minor and patch updates in one pull request, each major in its own.

TypeScript uses the [official side-by-side setup](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-60):
`@typescript/native` aliases TypeScript 7 and provides `tsc`; `typescript` aliases
`@typescript/typescript6`, which supplies the compiler API still needed by
`astro check` and `typescript-eslint`. `bun run check` runs both. Astro template
checking therefore remains on the compatibility API, while the native compiler
checks the project's TypeScript files. `baseUrl` has been removed; path aliases
are explicitly relative. The Astro editor integration still needs TypeScript 6.

For another update, run `bun run outdated`, update package ranges and `bun.lock`,
then run `bun run verify` and `bun audit`. Update `.bun-version`, `packageManager`,
`engines`, and `.node-version` together when moving runtimes. Changes to animation,
markup, or content should also be checked with `bun run shots` after building.

## Editing the content

Everything is in `src/data/profile.ts`: bio, research interests, timeline,
publications, awards, skills, open-source work, links. It is fully typed, and the unit tests assert
the invariants that the layout quietly depends on — the timeline is
reverse-chronological, every publication lists the author, every link is absolute
and HTTPS, equal-contribution asterisks come with a matching note. Adding a paper
is one object in the `publications` array; set `selected: true` to list it under the
"Selected" filter.

`profile.cv` lists three CV editions — English, 中文, and the bilingual document —
offered from the menu in the bar ([`Nav.tsx`](src/components/site/Nav.tsx)) and
as three buttons in the contact section. The site serves its own copies from `public/cv/`, because
the [`resume`](https://github.com/yousiki/resume) repository they are built in is
private and its release assets 404 for visitors:

```bash
bun run cv            # pull the latest release into public/cv/
```

`bun run build` runs it first, so a deploy always ships the newest CV it can
reach. The PDFs are committed, like `public/og.png` — a build with no GitHub
credentials keeps the vendored copies and only warns. `SKIP_CV_SYNC=1` skips the
sync entirely. Authentication is `gh auth login` locally, or a `CV_GITHUB_TOKEN`
repository secret in CI.

Regenerate the social card after changing the name, role, or palette:

```bash
bun run assets
```

It screenshots the real `/og` route, so the card can never drift from the site.

## Accessibility and motion

- Single `<h1>`, ordered headings, skip link, visible focus rings.
- The glass canvas is `aria-hidden`; every control underneath is a real button,
  link or radio group, with keyboard and focus behaviour from UI SDK.
- `prefers-reduced-motion: reduce` stills the glass springs, the rotating word
  and the entrance fade, and the theme switches without its sweep.
- Theme is an explicit choice stored in `localStorage`, resolved by a blocking
  inline script before first paint, and falls back to the OS preference.
- On a phone the section bar becomes a dock at the bottom of the screen, clear of
  the home indicator.

## The LCP element

The hero photograph fills the viewport, so once it arrives it is what Chrome
times LCP against. It is preloaded from the first response (`imagesrcset`,
`fetchpriority="high"`) rather than discovered in the markup: two preloads, one
per picture, each behind the same media query the `<picture>` uses, so a visitor
only ever downloads the one their screen shows.

Until it arrives, the hero paragraph is the largest thing painted, and its
entrance is the one animation on the page with a measurable cost. Measured on the
previous design at 1638 kbps / 150 ms RTT / CPU 4×, median of five loads:

| Entrance                           | LCP       |
| ---------------------------------- | --------- |
| JS-released reveal, 560 ms delay   | 2664 ms   |
| CSS animation, `opacity: 0 → 1`    | 2504 ms   |
| CSS animation, `opacity: 0.35 → 1` | **= FCP** |

Chrome will not accept a fully transparent element as an LCP candidate, so a fade
from zero defers LCP until the fade has run — a flat ~1100 ms, whatever the
duration. Starting at 0.35 keeps the element eligible from its first paint and
still reads as a fade. These numbers have not been re-measured since the redesign.

`tests/unit/lcp.test.ts` fails if that 0.35 becomes 0, if the paragraph starts
waiting on JS, or if the photograph loses its preload.

## Deployment

The site is static: `dist/` can be served by anything. In practice it is a
Cloudflare Worker with [static
assets](https://developers.cloudflare.com/workers/static-assets/) — assets-only,
with no `main`, so no script is ever invoked and no request is billable.

It is a Worker rather than a Pages project for one reason: the custom domain is
declared in [`wrangler.jsonc`](wrangler.jsonc) as a `routes` entry with
`custom_domain: true`, which attaches the hostname and writes the DNS record on
deploy. `siki.moe` is therefore version-controlled rather than a dashboard
setting nobody remembers clicking. Pages has no equivalent field.

GitHub Actions does the deploying — not Workers Builds, which must stay
disconnected from this repository or the two will publish over each other.

| Trigger                  | Workflow           | Command                    | Result                                |
| ------------------------ | ------------------ | -------------------------- | ------------------------------------- |
| Pull request             | `ci.yml`           | `wrangler versions upload` | `pr-<n>-siki-moe.yousiki.workers.dev` |
| Push to `main`           | `ci.yml`           | `wrangler versions upload` | `main-siki-moe.yousiki.workers.dev`   |
| GitHub Release published | `release.yml`      | `wrangler deploy`          | `siki.moe`                            |
| Tuesday schedule         | `auto-release.yml` | `release.yml` (dispatch)   | `siki.moe`, dependency updates only   |

So **`main` no longer publishes**. Only a release does, and only through
`wrangler deploy` — the one command that applies the `routes` entry above.
`wrangler versions upload` has no `--routes`, `--domain` or `--triggers` flag, so
a preview is structurally incapable of touching `siki.moe`; that guarantee comes
from the command rather than from a conditional someone could get wrong.

Both workflows call [`verify.yml`](.github/workflows/verify.yml) first, so a
deploy is gated on the same format, lint, typecheck, test and build run that a
pull request gets, and `dist/` is built exactly once and handed on as an
artifact — the bytes that were verified are the bytes that ship.

Dependency updates ship on their own. Renovate (configured account-wide in
`yousiki/renovate-config`) merges its pull request once every check on it,
`verify.yml` included, has passed, major updates and GitHub Actions included.
Every Tuesday `auto-release.yml` publishes a patch release and deploys it,
but only if every commit since the latest release was merged by Renovate
(commits that only touch docs, `.github/` or `renovate.json` don't count).
Once a change someone merged by hand is waiting, it
does nothing, and the next release (which carries the pending updates along) is
yours to publish.

`workflow_dispatch` on `release.yml` deploys whichever ref you pick, which is how
the site gets restored when there is no good version to roll back to. To roll
back to one that exists:

```bash
wrangler versions list --name siki-moe
wrangler versions deploy <version-id>@100% -y
```

Two repository secrets are required. `CLOUDFLARE_ACCOUNT_ID`, and a
`CLOUDFLARE_API_TOKEN` holding Workers Scripts: Edit and Account Settings: Read
on the account, plus Workers Routes: Edit and DNS: Edit on the `siki.moe` zone —
the last one because `custom_domain` writes the DNS record itself.

`CV_GITHUB_TOKEN` is optional, and a _build_ secret rather than a runtime one.
Without it the build keeps the CV PDFs committed to `public/cv/` and only warns.

`workers_dev` is off so the site answers on `siki.moe` and nowhere else;
`preview_urls` has to then be turned back on explicitly, because it defaults to
whatever `workers_dev` is. Only `wrangler deploy` writes either setting.

`public/_headers` sets a strict Content-Security-Policy and immutable caching for
fingerprinted assets; Workers parses it rather than serving it, and applies it at
the edge.

Its `script-src` names the two inline scripts — the theme bootstrap and the
JSON-LD block — by SHA-256 rather than allowing `'unsafe-inline'`. Those hashes
cannot live in the template, because they change whenever `BaseHead.astro` or
`src/data/profile.ts` does, so `public/_headers` carries a `{{SCRIPT_HASHES}}`
placeholder and [`scripts/build-headers.ts`](scripts/build-headers.ts) substitutes
the real values into `dist/_headers` at the end of every build, reading them out
of the HTML that was actually emitted. It exits non-zero rather than write a
policy with nothing in that slot.

This is worth knowing because of how the failure looks: a CSP carrying any hash
makes browsers ignore `'unsafe-inline'` altogether, so a stale hash does not
degrade to the old permissive policy — it blocks the theme bootstrap, and the site
paints the wrong palette for one frame before correcting itself. Nothing about the
build fails. `bun run serve` therefore applies `dist/_headers` as Cloudflare would,
which makes that class of mistake visible in a local browser console instead of
only in production. Two zone settings can reintroduce it from outside the
repository: **Rocket Loader** and any HTML-minifying feature rewrite inline
scripts after the hashes were computed, so both need to stay off.

## Analytics

Page views and Core Web Vitals come from [Cloudflare Web
Analytics](https://developers.cloudflare.com/web-analytics/), enabled on the
`siki.moe` zone with **automatic injection** — the default when you add a proxied
hostname under Web Analytics in the dashboard. It is the one piece of this site's
configuration that is not in this repository, which is a real cost; it buys three
things that the manual JS snippet does not:

- The beacon reports to `siki.moe/cdn-cgi/rum`, first-party, so `connect-src` in
  the CSP stays `'self'`. A manual snippet reports to `cloudflareinsights.com` and
  would need that origin allowed.
- Cloudflare adds an `integrity` attribute to the injected tag. The docs are
  explicit that manual embeds cannot be given SRI, because the beacon is not
  version-pinned.
- Preview deploys land on `*.workers.dev`, which is not on the zone and so is
  never injected. Because `dist/` is built once in `verify.yml` and handed to both
  the preview and the production deploy, a token committed to the repository would
  necessarily report from previews too.

No cookies, no page-view sampling, and query strings are not logged. The only
trace in this repository is the `static.cloudflareinsights.com` origin in the
`script-src` above.

That is the origin and not the `/beacon.min.js` path the Cloudflare docs suggest,
which is worth knowing before anyone tightens it: automatic injection appends a
rotating version segment (`/beacon.min.js/v4513226…`), and a CSP source whose path
does not end in `/` has to match exactly. The documented value therefore blocks
the beacon — it did, in production, for the few minutes between v2.2.0 and
v2.2.1. A trailing slash is not the fix either, since it would then miss the bare
unversioned URL. `headers.test.ts` pins the origin form.

Two things silently break it. An HTML response carrying `Cache-Control: public,
no-transform` stops the injection outright — so if HTML caching is ever added to
`public/_headers`, leave `no-transform` out of it. And the dashboard's **Manage
site** must stay on automatic rather than "Enable with JS Snippet installation";
the modes are alternatives, and running both would double-count.

## Licence

[MIT](LICENSE) for the code. The written content, portrait, and CV data are
© Siqi Yang.

The two hero photographs are in the public domain (CC0), from Unsplash by way of
Wikimedia Commons: the skyline by Kazuend
(`src/assets/tokyo-dusk.jpg`) and the tower by Leo Rivas-Micoud
(`src/assets/tokyo-tower.jpg`).
