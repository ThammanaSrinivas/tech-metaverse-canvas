# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
This repo is **public**: never write private details here or in the site (personal Gmail, phone, account IDs).

## Project Overview

The personal brand site of **Thammana Srinivas** (Software Engineer 2 at PayPal, building ZenMode OS on the side; never "founder" or "co-founder" on the site or banners, the owner's call, Dec 2026),
built to read as a senior engineer and tech lead to Google-level companies. Live at
https://thammanasrinivas.com (also https://srinivas-t.web.app). React 18 + TypeScript + Vite 5 +
Tailwind + framer-motion, Firebase Hosting (project `srinivas-portfolio-1481f`, site `srinivas-t`).
Domain on Cloudflare Registrar, Cloudflare DNS (records DNS-only, not proxied), Cloudflare Email
Routing for the public address `srinivas@thammanasrinivas.com`.

## Commands

```bash
npm run dev              # dev server on port 8080 (shows the dev-only brand lab)
npm run build            # ALL tests + coverage, then vite build + prerender (fails on any test failure)
npm run lint             # ESLint (--max-warnings 0) + brand lint
npm run lint:brand       # colour/font literals outside the token files fail
npm run preview          # serve dist/ like Firebase: work.html at /work, 404.html (status 404) for the rest
npm run snapshot:commits # refresh public/gh-snapshot.json (Time Machine fallback)
npm run fonts:subset     # recut public/fonts/*.core.woff2 after changing a font or typography.json "core"
npx vitest run src/site  # one folder / file
```

Deploy (after `npm run build`): `firebase deploy --only hosting --project srinivas-portfolio-1481f`,
with the Firebase account that owns the project (`firebase login:list`; pass `--account <it>` if
another account is the default, else it fails with "Failed to get Firebase project").

## Brand (decided; don't change without the owner)

- **Idea:** "I build innovative systems at scale." **Values:** Curiosity, Clarity, Ownership. Each
  value carries a design rule; `src/theme/brand.json` holds both (meaning lives there, not in code).
- **Palette: Calm Glow** (`active` in `src/theme/colors.json`, which wins over this mirror):
  light `#F4F2EC`, dark `#2B2722`, primary jade `#5DBF9F`, secondary `#D4E7C8`, highlight orange
  `#FE5D26`. One accent per screen; orange is the single "I built this" highlighter and the logo dot.
  Never PayPal/Google blue.
- **Type: Builder set** (`src/theme/typography.json`, modular scale ratio 1.25): Bricolage Grotesque
  700 for display, Instrument Serif italic as the accent voice (write `*word*`; `src/lib/rich.ts`),
  Manrope for body, Space Mono for numbers in data. All vendored in `public/fonts`. Each face of
  the active set also has a `.core.woff2` cut to the characters the site writes in (`core.range`
  in typography.json; `npm run fonts:subset` writes the cuts and `src/theme/fontSubsets.json`),
  declared beside the full file with `unicode-range`: pages fetch about a third less font, and the
  full file only for a character outside the core. A new symbol in copy goes into `core.range`.
- **Logo:** the "platform T" monogram (T carrying an S, orange dot), `src/components/zen/monogramPath.ts`.
- **Layout feel: editorial, not a template.** The owner found the earlier site "vibe coded"; the
  fix was subtraction. Paper, type and hairlines; roles in prose with numbers inline; lists, not
  card grids. Do NOT bring back: numbered kickers ("01 · WORK"), a rule after every heading,
  cards inside cards, stat tiles or count-ups, pill badges, glassy sheens or glows, a floating
  shell button, or the italic accent word on every heading (only article titles and the home sky
  band). One
  highlighter per page. Each fact or number appears once on the site, in its best place.
  **One exception, the owner's call (Nov 2026):** /zenmode shows its features and its public numbers
  as cards (four feature cards, four stat cards, as in the GitHub profile README), not as rows and
  a sentence. Figures stay as they are (no count-ups); the Gold Invest card is that page's one
  touch of orange, so /zenmode has no `Marker`. Cards stay on /zenmode only.
  Its "How it works" is a pinned walkthrough (the owner picked it from the X-post ideas, Nov 2026):
  `ZenPhone.tsx` draws the Android home screen from the app's own components and art (the
  drawables converted into `public/zenmode/app/`, colours in `colors.json` `zenmode.phone`, readings
  in `ZENMODE.phone`), and as the reader scrolls the camera leans in to each feature while its card
  lights; the cards are buttons. Only Clash Display and Departure Mono load for it: every text in
  the phone sets `font-display` or `font-mono`, so Geist (169 KB) never does. A glyph Clash lacks
  (the pause's 💚) must be `font-mono`: the display stack falls back to Geist, and the browser
  fetches it just to look (caught on the live site, Nov 2026). The phone shows only
  what the public, open-source Android app shows: nothing from ZenMode's private design documents
  goes on this public site.
  Under the phone, "Unlock the phone" plays the app's pause (`DelayedUnlockActivity` +
  `ResistenceScreen`): with the pause on, every unlock waits 7 real seconds (7 skips a day), so the
  screen wakes from black, the shuriken turns, the ring fills and the count runs 7 → 1, then Home.
  It is the unlock pause, not a pause before opening an app: the public code has no such screen,
  so don't describe it as one. While it runs the same button skips it (keyboard and screen-reader
  path); its sounds answer the visitor's taps only.
  At rest on wide screens the phone stands turned about 14° with a body behind its face, and leans
  a few degrees toward a mouse pointer (`useTilt` in ZenPhone.tsx; the owner approved it from a
  preview prototype, Nov 2026; 8° was too little to see). It squares up whenever the camera or
  the pause takes over, so one thing moves at a time, and stays square under 1024px and under
  reduced motion. The page's HTML has it square; it settles once seen.
  **One grid, chapters:** below each page's header, every section is a `Chapter` (primitives.tsx):
  a hairline on top, its name in a 200px left margin (sticky on wide screens, with the logo's dot),
  content beside it. Work's dates use the same margin (rail 40px + dates 160px), so every content
  column starts at the same x on every page. New sections use `Chapter`, not ad-hoc headings.
  But don't strip personality: the owner found the fully stripped version "too simple". Keep
  what is uniquely his: the star sky (`HeroSky`, its own dark band on Home), the live scheduler model,
  real photos and screenshots, the zen shell, the sonic logo, motion that tells his story.
- **Name and links:** always "Thammana Srinivas" (short: "Srinivas"). LinkedIn `/in/thammanasrinivas`,
  GitHub `ThammanaSrinivas`. All links and facts come from `src/data/profile.ts`.

## Content rules

- Every fact (jobs, numbers, links, awards) lives in `src/data/profile.ts` or `src/content/writing/`;
  never hardcode copy in a component.
- **Never invent numbers, labels or claims.** Only use figures the owner gave (resume / LinkedIn /
  answers). If a visual needs a unit you don't have, say less rather than make one up.
- **Claim only roles actually held.** On the Zoho scheduler, Srinivas designed it and *informally*
  led a small team: never write "led a team of three" or imply a formal lead title ("designed the
  scheduler and drove it through to production" and "mentored" are accurate).
- **The scheduler's numbers, in behaviour terms only:** the 7,000 messages/cycle was a burst (a
  customer submitting far too many jobs, often by mistake); worker capacity is per business,
  starts small, grows on demand to a default limit that is raised when a business needs it; the
  50 → 5 ms dispatch latency came from optimising cold starts. Never describe internals beyond that.
- **Résumé:** on Google Drive; the owner updates that file. `RESUME_URL` opens it in Drive,
  `RESUME_DOWNLOAD_URL` (Drive's `uc?export=download`) saves it directly as
  Thammana_Srinivas_Resume.pdf with no PDF viewer involved (About and ⌘K offer both). No on-site
  preview image: it would go stale and put the phone number in this repo. Self-hosting at
  /resume.pdf was tried (Oct 2026) and parked: Chrome's PDF-viewer Save did nothing on the owner's
  laptop, and the PDF (with a phone number) would land in this public repo. Source is the owner's
  `~/Downloads/thammana_srinivas_resume.tex` (Overleaf/pdfTeX; tectonic builds it too once
  `\input{glyphtounicode}` and `\pdfgentounicode=1` are stripped).
- **Portrait:** `public/about/srinivas.webp` + `-320` (square, face centred left to right, outdoors at work with the laptop in frame, not a passport headshot; shown round on /about and
  in the home page's schema.org Person JSON-LD, which `applyMetaToHtml` injects).
- **Zoho internals:** publish only what is public (the Catalyst job-scheduling docs) or what the owner
  wrote for the article. The owner said Redis sorted sets must not be mentioned publicly.
- Use they/them for anyone whose pronouns aren't stated.

## Architecture

**Path alias:** `@/*` → `./src/*`. **Router:** React Router 6 data router (`createBrowserRouter` in
`src/App.tsx`), routes generated from the page registry, each page a lazy chunk.

- **Pages:** registered once in `src/site/pages.ts` (SOURCE OF TRUTH; each page also implements its
  zen-shell directory; `draft` = dev-only; `nested` = `/<slug>` children, one route per entry (`CHILDREN` in routes.tsx); `nav: false` = routed but
  not in the menu) and mapped to components in `src/site/routes.tsx`. Nav, mobile menu, footer,
  ⌘K palette, routes, "Next" links, sitemap test, page meta and the shell's filesystem all derive
  from it. Menu: Work · Writing · ZenMode · About; Time Machine is `nav: false` (linked from
  Work's side projects); plus home and 404. Home, one job per section: a full-screen light hero
  with only the name on two lines (orange full stop = the logo dot, `FullStop`), one line, one
  sentence and Email/Résumé/LinkedIn (the owner asked for a hero with less in it; keep it that way).
  On wide screens (1024px up) the portrait stands at the lower right, its foot level with the
  links (`PROFILE.portraitHero`, a 4:5 cut; `Picture media`, so smaller screens never fetch it):
  the owner picked it from a three-way mock (as it was / portrait / the logo as a 3D drawing,
  Nov 2026) after asking about entry pages and 3D heroes. It is placed over the layout, so the
  name and text did not move. That is the hero's one picture: no entry gate, no rendered 3D
  object, no second graphic. A larger original would sharpen it (the source is 480px).
  Its entrance plays once per visit: the name and the line rise, the full stop lands last and the
  header logo's dot lands with it (`emitZen('dot')`); the sentence and links are there from the
  first frame; nothing loops; "Selected work": the scheduler
  write-up as a case study (its title as the headline, the Zoho
  paragraph with the page's one highlighter, then the live model full width; copy in `PROFILE.bio`, inline
  `[label](/path)` links via `LinkedText`), then the latest PayPal work (`RECENT`); the star sky as
  a full-screen dark band ("Every system starts as a dot", `SKY`): its title ends in a `FullStop`
  and the sky is born from that dot, one point at a time, once the dot is well on screen
  (`HeroSky bornFrom`), with a Pause control. The band is pinned (280svh, `flight`) and its scroll
  is spent in order: the first 40% pulls the birth along (the owner found it "weird" when the page
  moved on while the sky was still being born), the rest flies the camera through the stars; "Outside work" (ZenMode screenshot, Toastmasters
  photo); "Writing" (everything but the featured write-up, shown once there are two or more). The
  live model draws in the dark palette inside `.dark`.
- **Retired addresses** (`/beyond`, `/contact`, `/lab`, `/explore`): `REDIRECTS` in `pages.ts`
  (the router follows them) and the same list as 301s in `firebase.json` `redirects` (a test
  checks they match whenever `firebase.json` is present).
- **Writing:** `src/content/writing/index.ts` (SOURCE OF TRUTH) lists articles (Markdown next to it,
  at `/writing/<slug>`) and external posts (open in a new tab). Drafts are dropped from production
  builds entirely (`import.meta.env.DEV || !DRAFT_X`, keep each flag a literal).
  The Markdown is compiled at build time (`import tree from './x.md?tree'`, the Vite plugin
  `scripts/markdownTree.ts`: remark + GFM → a compact tree, heading ids from `outline()` in
  `src/lib/markdown.ts`), so no Markdown parser ships; `src/components/Markdown.tsx` draws the tree
  with the site's components. Each article is its own route (`CHILDREN` in `src/site/routes.tsx`)
  that loads the page chunk and its tree before switching. A fenced ```` ```diagram <id> ```` block
  mounts a live diagram from `src/components/diagrams/index.ts` (lazy).
- **Brand tokens (three files):** `colors.json`, `typography.json`, `brand.json` in `src/theme/`.
  `tokens.ts` derives `:root` / `.dark` / `.zen` tokens with every text pairing pushed to WCAG AA,
  measured *as painted* (`asEmitted`: after the HSL rounding the CSS vars apply). `runtime.ts` injects
  font-face rules and `--font-*` / `--fs-*` vars before first paint. Components read
  `useBrandTheme()`, CSS vars or Tailwind token classes; `npm run lint:brand` (also a unit test) fails
  on any colour literal or font name elsewhere (`brand-lint-ignore` on a line opts out). The brand lab
  (`PalettePanel.tsx`, `?theme=`/`?palette=`/`?type=`) exists in dev builds only.
- **Zen shell** (`ZenShell.tsx` + pure interpreter `src/lib/zenshell.ts`): backtick key, ⌘K, the
  phone menu, or `emitZen('shell')`; no floating launcher. It and the ⌘K palette are lazy chunks,
  loaded on first use (Layout's `useShellWanted` and Navigation stand in for their shortcuts until
  then; the shell is also fetched when idle). The coding duel is only in the shell. **Event bus** `src/lib/zenEvents.ts`. **Cursor** `src/lib/zenCursor.ts`
  (port of zenmodeos.com's; `data-cursor`, `data-magnet`).
- **Colophon** (/about, `Colophon` in `About.tsx`, rows in `COLOPHON` in profile.ts; the owner
  picked the spec-sheet version, Nov 2026): one line per decision, styled like Also. Its numbers
  are the build's own, so they can't go stale (`scripts/colophon.ts`): the test count from the last
  full run (`test:coverage` writes `node_modules/.cache/vitest-results.json`) and the font cuts'
  saving become `__TEST_COUNT__` / `__FONT_SAVING__` (vite.config.ts `define`); the home page's
  first-visit weight is measured by the prerender after it writes index.html (Brotli, the page plus
  what its own tags ask for, pictures that load with it included: the widest layout's worst case), set as `globalThis.__COLOPHON__` for the /about render and written to
  `dist/colophon.json`; `src/lib/measured.ts` reads it back (the HTML's `data-first-visit` while
  hydrating, the JSON after a client-side visit). Font and palette names come from the token files.
  A missing value falls back to the row's `without` text; the dev server shows "measured when the
  site is built" for the weight. Never write that the site was built by hand (a test checks).
- **Commit Time Machine** (`src/components/CommitTimeMachine/`): lazy three.js. GitHub calls via
  `getJson` in `src/lib/github.ts` (sessionStorage cache, fallback `public/gh-snapshot.json`); commit
  details fetched only on click/Enter to save the 60 req/hour budget.
- **CodingDuel** (`src/components/CodingDuel/`): lazy modal (`data-zen-modal`; focus trap, Escape and
  a backdrop click close it). The player's code runs in a fresh Web Worker per run
  (`src/lib/duelRunner.worker.ts`, logic in `duelRunner.ts`), never on the page: the page's CSP
  forbids `new Function()`, and `useCodeExecution` terminates the worker after 5 s per test, so
  `while(true){}` can't freeze the tab. Own browser only.

## SEO and link previews

- **`src/site/meta.ts` is the SOURCE OF TRUTH for every URL's title, description, canonical and
  social card.** Runtime: `usePageMeta(pageMeta(page) | articleMeta(post) | HOME_META | notFoundMeta(path))`.
  Build: the Vite plugin `scripts/prerender.ts` writes `dist/<path>.html` per URL in `ROUTE_META`
  with that meta baked into `<head>`, because LinkedIn / WhatsApp / Slack / X never run JS.
  `applyMetaToHtml` throws if `index.html` loses one of its tags: keep the tag shapes in
  `index.html` as they are.
- **Every page ships rendered** (server-side rendering at build time). After the client build, the
  plugin runs a Vite SSR build of `src/entry-server.tsx` (same config and transforms) and renders
  each URL with React Router's static handler and `renderToPipeableStream`, waiting for every lazy
  chunk (`onAllReady`), into `<div id="root">`. It also writes the brand's `<style>` blocks
  (`brandStyles()` in runtime.ts: fonts, palette, type scale) and a preload per font the page uses
  (display and body always, accent and mono where the content uses them). No inline script: the CSP
  allows none (`hydrate={false}`). `src/main.tsx` loads the route's lazy chunks, then
  `hydrateRoot`s; `404.html` (`data-not-found`, rendered for /404, served for every unknown
  address) is rendered over with `createRoot`. Crawlers that don't run JS read whole pages, and the
  first paint no longer waits for the app.
- **Hydration rules** (a mismatch makes React 18 throw the page away, and attributes it can't
  match, like an inline opacity, stay wrong): a component's first render must not read `window`,
  `matchMedia`, `localStorage`, the clock or randomness. Use `src/lib/hydration.ts`:
  `useReducedMotion` (never framer-motion's, which answers during hydration), `useHydrating`,
  `useClientValue(client, server)`, `useFromServer`; storage through `useSyncExternalStore` with a
  server snapshot (`lib/stars.ts`, `lib/sound`). Randomness and canvas work stay in effects. Check
  with a development-React build: `NODE_ENV=development npx vite build --outDir dist-dev`, then
  `npx vite preview --outDir dist-dev` and watch the console.
- **Firebase must serve those files:** `firebase.json` is gitignored (local only) and needs
  `"cleanUrls": true`, `"trailingSlash": false`, the `redirects` above, NO catch-all rewrite
  (every route is a prerendered file; unknown URLs get `dist/404.html`, the app with the not-found
  meta and `noindex`, with a real 404 status; a `** → /index.html` rewrite made every bad URL a
  200 "home page" and answered missing `/assets/*` chunks with HTML cached for a year), immutable
  caching on `/assets/**`, longer caching on `/fonts/**` and images, and the security headers (CSP `default-src 'self'`, `script-src 'self'`,
  `connect-src 'self' https://api.github.com`, `frame-ancestors 'none'`; HSTS, nosniff, DENY,
  Referrer-Policy, Permissions-Policy, COOP). Any new third-party origin needs a CSP change.
  One exception, listed AFTER the `**` block so it replaces that CSP for this file only:
  `/assets/duelRunner.worker-*.js` gets `default-src 'none'; script-src 'self' 'unsafe-eval'` (a
  worker takes the CSP of its own response). Without it every duel answer scores 0 in production.
- **`public/sitemap.xml` is hand-written**; tests fail unless it equals home + live pages + published
  articles, and unless `ROUTE_META` matches it.
- **Structured data:** the home page carries a schema.org Person; every article a BlogPosting and
  `article:published_time` (tests check both). Every page has `og:image:alt` and a `theme-color`.
- **Social cards:** 1200×630 PNG. Site default `public/og-image.png` (name, line, role on the dark
  espresso with a field of dots; redo it whenever the home hero changes, it once showed a retired design); per article `public/og/<slug>.png`
  set as `image` on the article (a test checks the file exists). Dark espresso card, brand fonts,
  title with the accent word in Instrument Serif, one proof visual.
- **New article checklist:** entry in `src/content/writing/index.ts` → Markdown file → `<loc>` in
  sitemap.xml → social card in `public/og/` → build → deploy → refresh the preview at
  https://www.linkedin.com/post-inspector/ before posting (LinkedIn caches previews).
- Google Search Console is set up for thammanasrinivas.com with the sitemap submitted.

## Sound

- **`src/theme/sound.json` is the SOURCE OF TRUTH for the sonic brand:** one key (D major pentatonic,
  so overlapping sounds agree), three families (wood = actions, glass = things finishing, air =
  movement), and every cue. The logo motif is D3 → A3 → F#5 (the T, the S, the orange dot).
  `src/lib/sound/synth.ts` synthesises it with Web Audio (no audio files, so no CSP change);
  `src/lib/sound/index.ts` is the engine.
- **Off by default, opt-in only:** the speaker button (`SoundToggle`, in the header), the ⌘K action,
  or `sound on` in the shell. Remembered per device (`localStorage` `zen-sound`). No AudioContext
  exists until the visitor opts in; audio wakes on their next tap/key if it was left on; it
  suspends while the tab is hidden.
- `sound.play(cue, { step, pan, delay, gain })` is a no-op while off, so call it freely. Never add
  hover, scroll or page-load sounds, and keep simulated fast-forwards silent (see the diagram's
  `silent` flag). Nothing sounds on its own: the scheduler model plays itself, so it is heard only
  for `HEARD_FOR` after the reader picks a mode or presses Play (the owner heard it "every 2–3
  seconds"). Tests check every cue's voice, gain, pitch range and length.
- Video soundtracks: dev builds expose `window.__zenSound` (`sound.tap`, `renderOffline`, `toWav`),
  so a frame-by-frame recorder can log the cues each frame asked for and render the same synth
  offline, in sync with the picture.

## Motion, accessibility, mobile (lessons already paid for)

- **Page transitions** use the View Transitions API through React Router: import `Link` / `NavLink` /
  `useGo` from `@/components/zen/Link`, never straight from react-router-dom. Persistent chrome has
  unique `view-transition-name`s in `index.css` (`[data-site-header]`, cursor, shell window);
  a duplicate name aborts every transition silently.
- **Reduced motion is respected everywhere:** transitions off, scroll storytelling static. Moving
  content that plays on its own needs a Pause control (WCAG 2.2.2); under reduced motion it starts
  paused with a Play button (see `AdmissionControl.tsx`, `HeroSky.tsx`).
- **Motion system: structure draws, content is there.** One easing, `EASE` from primitives.tsx.
  `Chapter` hairlines rule themselves in once and the margin dot lands; `Reveal` is a quiet 10px,
  0.45s settle, at most one per block; dots and nodes land with one spring (600/30). Entrances on
  arrival go through `useArrival` (primitives.tsx): a page's HTML shows everything in place; once
  live, what is still below the screen steps back and arrives as on any other page. Title
  entrances (`MaskWords rise`, the hero's line, `FullStop land`, the header dot's `land`) are CSS
  (`.zen-rise`, `.zen-land` in index.css), so they play from the HTML's first paint. Every number
  shown is real at every frame (no count-ups, no lerping through values that never happened).
  Nothing replays on scrolling back. Content a reader needs is never hidden waiting for an
  animation. On /work the dates stay in view beside their role; the rail carries only dated events
  (the role nodes), so no undated marks on it.
- **Orange is rationed:** the logo's dot, the full stops, and the page's one highlighter (`Marker`,
  a band across the lower half of the line, ink unchanged). The nav's current-page mark is ink; the
  reading-progress bar is articles only, in the primary.
- **Canvas:** no `ctx.roundRect` (iOS < 16 lacks it; use the arcTo helper), redraw after resize, pause
  off screen (IntersectionObserver), and show a text fallback if drawing throws (the Time Machine's
  3D scene falls back to its phone list when WebGL is missing).
- **Cursor and overlays:** the native pointer is hidden, so `.zm-cur` sits at the top z-index; every
  overlay stays below it. A modal carries `data-zen-modal`, which mutes the shell and ⌘K shortcuts.
- **Errors:** a page that throws renders `src/pages/PageError.tsx` inside the layout (header and
  footer stay); a page chunk missing after a deploy reloads the tab once. Back/Forward return to
  where the reader was (`useScrollOnNavigate` in `Layout.tsx`); new links still start at the top.
- **Overlays** (phone menu, zen shell, duel, ⌘K palette; rules in `src/components/overlayMotion.ts`,
  checked by `overlayMotion.test.ts`): never lock body scroll with `overflow: hidden` (iOS Safari
  re-lays out the page, which looks like a reload; Radix's Dialog overlay does it, so the palette
  renders without one). Panels are opaque from their first frame and leave at once; only the dim
  fades (fading a panel showed the page, or the menu, through it). Animate only transform and
  opacity (an animated clip-path hid the menu card's shadow until it popped in); exits name a
  target, never a keyframe list (closing mid-open jumped to fully open first). The menu card waits
  behind the bar, which is opaque for that reason; the menu's `AnimatePresence` is keyed by pathname
  so it leaves with the old page instead of flashing over the new one. On touch screens the shell
  focuses its window, not the prompt (the keyboard rising on open made iOS scroll and resize it).
- **Safari 26 toolbars:** it paints the strips behind its toolbars in the colour of the `fixed` box
  covering a point 4px inside the top or bottom edge, at once (no fade). So dims are `absolute`
  over the whole document (rendered inside Layout's root, not portalled), no fixed layer covers the
  screen (not even a transparent click-catcher), and nothing fixed crosses those lines while it
  animates: the shell rests 8px above the bottom and grows from that edge (it used to rise 24px
  into place, and the bar flashed dark).
- **Tap highlight is off** (`html { -webkit-tap-highlight-color: transparent }`): iOS flashed a
  dark box over every tapped button and link. Controls give their own feedback (`:active`
  styles, or what the tap does).
- Targets: Lighthouse accessibility, best practices and SEO at 100, performance 90+. Don't preload
  the three.js scene; idle preload skips data-saver / 2G.

## Branches

Trunk-based: work on `main` only (the owner's rule, Nov 2026). No feature branches unless asked.
Changes still go to the preview channel first and to the live site only on the owner's word.

## Tests and TypeScript

Vitest + jsdom (`src/test/setup.ts`). Brand, contrast, type-scale, sitemap and meta rules are unit
tests, so `npm run build` refuses to ship a broken brand or SEO. TypeScript is relaxed
(`noImplicitAny: false`, `strictNullChecks: false`); three unused shadcn files (`alert-dialog`,
`calendar`, `pagination`) have pre-existing `buttonVariants` errors under `tsc`; Vite builds regardless.

<!-- claude-reflect: learned rules (saved from the band; edit freely) -->
## Learned rules
- Commit changes directly to the main branch and avoid feature branches, following trunk-based development.
<!-- end claude-reflect -->
