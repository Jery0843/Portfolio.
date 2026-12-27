# 0xJerry

Jerome Andrew K's portfolio. Every page is its own real-time 3D scene, with its own
light, colour and layout. All original portfolio records are kept in `src/lib/content/`.

## Run locally

```sh
npm install
npm run dev -- --host 127.0.0.1
```

## Verify

```sh
npm run check
npm test
npm run build
```

The content tests compare semantic fingerprints captured from the original
portfolio before redesign. They protect the original names, descriptions,
links, dates, experience, education, skill levels, and certification records.
The existing input-validation tests remain in place.

## Design and architecture

- Svelte 5, SvelteKit 2, TypeScript, Vite, Three.js. Lenis smooths scrolling.
- `src/lib/world/world.js` keeps one renderer alive and swaps the set when the route changes.
  Each file in `src/lib/world/sets/` is one page's scene:
  - `home`: a gold processor under a hexagonal shield
  - `about`: a pin wall that presses out a scanned portrait, a padlock and skill levels
  - `projects`: a server aisle with one screen per project, then 4,267 CTF pins
  - `experience`: a fibre tunnel carrying normal and hostile traffic, with one copper gate per job
  - `education`: a night climb up a contour-lined mountain, one beacon per stage
  - `skills`: a keyboard with one key per skill
  - `certificates`: a drum of engraved cards that follows the search and filter
  - `contact`: a cipher cylinder whose rings spell what the visitor types
- `data-shot` on a section names the camera position the scene moves to while it scrolls in.
  `data-side` says which side the text is on. Names are not shared between pages.
- Page colours are the `:root:has([data-page=...])` blocks at the top of `src/app.css`.
- Fonts are self-hosted: Michroma and Manrope.
- Reduced motion shows still scenes. Without WebGL, `static/stills/` is shown instead.
  Motion can be paused, and resolution drops by itself on slower machines.
- The previous design is in `archive/cinematic-redesign/`. Its artwork is still in `static/world/` but unused.

## Contact and deployment

The original `/api/send-email` endpoint remains in place. Live delivery requires
`MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, and `RECIPIENT_EMAIL` in the server environment.
No real email was sent during verification.

### Security maintenance

Run `npm audit` alongside the verification commands above. SvelteKit 2's `cookie`
dependency is overridden to 0.7.2 to fix GHSA-pxg6-pf52-xh8x without a framework
major-version migration. Keep the override until upgrading to a SvelteKit release
that requires a patched cookie version itself. Security regression tests cover
cookie delimiter injection and contact request validation and resource limits.

The contact API accepts JSON bodies up to 16 KiB, enforces the form's field
limits, rejects foreign Origin headers, and times out Mailgun requests after
10 seconds. Its three-requests-per-15-minutes limiter expires entries and caps
tracking at 10,000 clients per server instance. It is not a distributed limit;
multi-instance deployments need a hosting-edge limit for fleet-wide enforcement.

The site is hosted on Netlify. The existing `adapter-auto` detects Netlify through
its `NETLIFY` environment variable and selects the Netlify adapter, preserving
prerendered HTML and server endpoints. Hosting settings have not been changed.
The original third-party advertising script in the HTML template is retained.

## SEO

All eight pages are server rendered and prerendered with unique titles,
descriptions, canonical URLs, and Open Graph/Twitter previews. The sitemap only
lists pages on `jerome.co.in`; robots.txt points crawlers to it. Error pages use
`noindex`. Person/ProfilePage structured data shares the original portfolio
records, and there is no advertised search endpoint that does not exist.

After building, run `npm run test:seo` to check the generated HTML, structured
data, preview image, canonical URLs, robots rules, and sitemap. Search rankings
and indexing remain controlled by search engines; submit the sitemap in Search
Console after deployment.

Previous React scaffolding and superseded UI are preserved in `archive/`.
`archive/README.previous.md` contains the previous documentation.
