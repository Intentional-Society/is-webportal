# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Gatsby.js static site for Intentional Society (intentionalsociety.org), a community-focused organization. The site deploys to Netlify.

## Development Commands

```bash
# Install dependencies
yarn

# Start development server (hot-reload at localhost:8000)
yarn develop

# Build for production
yarn build

# Serve production build locally
yarn serve

# Format code with Prettier
yarn format

# Clean Gatsby cache (useful when things break)
yarn clean
```

**Node version requirement**: Node 22 LTS (configured in `netlify.toml`).

## Architecture

**Gatsby file-based routing**: Pages in `src/pages/` map directly to URLs (e.g., `about.js` → `/about`).

**One theme.** Every page is a 2026-design page built from
`src/components/design2026/chrome.js`. There is no `<Layout>`, no
`<CenteredColumn>` and no MUI — the chrome module is the shared layer, and
`<Page2026>` is the shell:

```jsx
<Page2026 active="/dojo">
  <HeaderBand image="willow.jpg" credit="Bill Claff" title={PAGE.title} />
  <Article2026>
    <p style={bodyP}>…</p>
    <BackLink to="/dojo">← Back to the Dojo</BackLink>
  </Article2026>
</Page2026>
```

`Page2026` owns the wrapper, `<Grain2026 />`, `<Nav2026 />` and
`<Footer2026 />`; `Article2026` owns the `<main>`/`<article>` reading column.
A page that isn't an article (the homepage's full-bleed sections, 404's
centred block) renders its own `<main>` inside `Page2026` instead. Body copy
uses the tokens `chrome.js` exports — `bodyP`, `sectionHeading`, `linkStyle`,
`<Divider />` — spreading to vary one value (`{...sectionHeading, margin:
'2.5rem 0 1.4rem'}`) rather than redeclaring the whole object. Copy an
existing page (`thecall.js` is the smallest complete example) rather than
inventing a shape.

**Styling stack**:
- Inline styles for page bodies, driven by the tokens exported from `chrome.js`
  (`serif`, `sans`, `ACCENT`, `ACCENT_DARK`, `INK`, `MUTED`, `BODY_TEXT`, `PAPER`)
- CSS Modules (`.module.css`) where a page needs real CSS — currently only
  `practices.module.css`, which styles markdown the page can't reach inline
- Scoped `<RawStyle>` blocks inside a page for pseudo-elements, `:hover`, media
  queries, and `<details>` markers (see `resources.js`, `community.js`'s
  history-log section). Never a bare `<style>{`…`}</style>`: React's server
  render HTML-escapes its text, which breaks any CSS containing `>` or quotes
  and fails hydration

There is no global stylesheet. `Head2026` emits the only site-wide CSS: a
`box-sizing` reset and the `body { margin: 0 }` that replaces the browser
default.

**Page identity**: every page declares one `PAGE` const near the top and hands
it to both its `HeaderBand` and its `Head2026`, so the header and the metadata
can't drift. See "Page metadata" below.

**Markdown content pattern**: `src/pages/practices.js` is the only page that
still renders markdown (`src/md/practices/*.md` through
`gatsby-transformer-remark` and `dangerouslySetInnerHTML`), because its catalog
entries are maintained as documents rather than as JSX. Its type and color live
in `src/styles/practices.module.css`, which mirrors the `chrome.js` tokens by
hand — change one and update the other. Every other page's copy is JSX.

**Page metadata**: each page declares a single `PAGE` const near the top and
feeds it to both its `HeaderBand` and its `Head2026`, so the visible header and
the document head can't drift apart:

```js
const PAGE = {
  title: 'The IS Web',
  description: 'our extended network across the liminal landscape',
  metaDescription: 'The relational web of trust and collaboration around ...',
};
// ...
<HeaderBand title={PAGE.title} description={PAGE.description} ... />
export const Head = () => <Head2026 {...PAGE} />;
```

`Head2026` also emits the share metadata every page needs: Open Graph and
Twitter card tags built from the same title and description, plus a canonical
`<link>`. Two things follow from that:

- **Pass `location` through.** The Head export is
  `({ location }) => <Head2026 {...PAGE} pathname={location.pathname} />`.
  Gatsby's Head API renders outside the page's React context, so a Head
  component can't call `useLocation` — the path has to be threaded from the
  prop Gatsby supplies. Without it the canonical and `og:url` tags are simply
  omitted, so a new page that forgets it fails quietly.
- **`SITE_URL` and `SHARE_IMAGE` live in `chrome.js`**, not in
  `gatsby-config`'s `siteMetadata`, for the same reason: `useStaticQuery`
  isn't available in a Head component. Share URLs must be absolute.

`PAGE` takes two optional keys for this: `image` to override the default share
card (`static/design2026/share-hero.jpg`, the homepage hero), and `ogType`,
which is `'article'` on the two news posts and `'website'` everywhere else.

**Sitemap**: `gatsby-plugin-sitemap` writes `/sitemap-index.xml` from
`siteMetadata.siteUrl`, and `static/robots.txt` points crawlers at it. Its
`excludes` list in `gatsby-config.js` is a deliberate list, not a stale one —
error pages, the unpublished practices catalog, and the three pages that are
both unlinked and out of date. `/branding` is unlinked too but stays in, since a
sitemap is how anyone is meant to find it. A new page is included by default;
add it to `excludes` if it shouldn't be.

`metaTitle` and `metaDescription` override `title`/`description` only where the
head genuinely needs different words — a tab wants a short label, a search
result wants a whole sentence, and several band descriptions are fragments that
only read under a title. Where the title works for both, omit `metaTitle`.
`Head2026` appends `" — Intentional Society"` itself; pass `siteName: false` for
a title that already contains it (home, podcast, the funding announcement).
Do not hand-type the suffix.

`gatsby-ssr.js` sets exactly one thing: `<html lang="en">`, which only
`onRenderBody` can reach. Don't add title or meta tags there. An earlier
version injected a site-wide title and description from `siteMetadata`, which
gave every page two `<title>` elements with the generic one first — the copy a
crawler takes. Every page owns its head, through `Head2026`.

**Practices catalog** (`src/pages/practices.js`): Assembles multiple md files from `src/md/practices/` into a single page. The `tocStructure` array in the JS file controls TOC grouping and body ordering. When pulling practice content from the Google Doc (published link), apply these formatting rules:
- Google Doc "Heading 2" → h3 (`###`) for the practice title
- "About This Practice", "The Practice", "Friends and References" → h4 (`####`)
- Bold-text sub-headers within The Practice (e.g. "Opening — Framing the Gap") → h4 (`####`)
- "Facilitator Overview" → h4; "Session length: ..." → plain text, not bold or heading
- Bold-text lines that are just emphasis (not structural headers) → keep as `**bold**`
- Epigraph quotes at the top → blockquote (`>`)
- Zoom chat instruction blocks → blockquote (`>`)
- Google redirect URLs (`google.com/url?q=...`) → extract the actual destination URL
- Bullet lists → standard markdown (`-`)
- Multi-line blockquotes (chat instructions) → add `<br>` at end of each line (except the last) to preserve line breaks; trailing spaces get stripped by tooling so use `<br>` tags instead

## Code Style

Prettier (`.prettierrc`) is configured with:
- Semicolons (`semi: true`)
- Single quotes (`singleQuote: true`, `avoidEscape`)
- No arrow function parens when possible (`arrowParens: avoid`)
- `printWidth: 9999` and `htmlWhitespaceSensitivity: strict`

BUT we don't run `yarn format` across the tree — Prettier adds a lot of
unwanted linebreaks into HTML/JSX. Write new code to match the config by hand:
**semicolons and single quotes**, which `.eslintrc.json` enforces as errors.

`yarn lint` is expected to pass clean. It extends `eslint:recommended` and
`plugin:react/recommended`, so `no-undef` and `no-unused-vars` are live —
they catch an import that's been dropped while still in use, which the
build otherwise catches only at the end. Four rules are deliberately off,
and it's worth knowing why before turning any back on:
- `react/no-unescaped-entities` — this is a prose site; it would want
  `&apos;` and `&quot;` through every sentence of copy.
- `react/prop-types` — no PropTypes anywhere, by choice.
- `react/react-in-jsx-scope` — Gatsby 5's JSX transform handles it.
- `react/no-danger` — `practices.js` renders markdown through
  `dangerouslySetInnerHTML` on purpose.

`process` is declared as a global rather than switching on `env.node`: the
only use is webpack's build-time `process.env.NODE_ENV` in `photo.js`, in
code that otherwise runs in the browser.

Note that the codebase is mixed: an `eslint --fix` pass (commit `998042e`)
brought some files into line while others still have semicolon-less imports.
Don't reformat a file wholesale just to normalize it — that buries real changes
in noise.

## Deployment

Deploys automatically to Netlify on push to master. Configuration in `netlify.toml`.

## Design Notes

### Type
Two families, and a weight is only meaningful beside the family it is set in:

- **Gudea** — body copy, UI, nav, footer, and the wordmark. It ships three
  faces and no more: 400, 700, and 400 italic. Those are the only two weights
  to write in a sans context. Anything else resolves silently — 300 and 500
  land on 400, 600 lands on 700 — so a `fontWeight: 500` here is a declaration
  that renders as 400.
- **Cormorant Garamond** — display only: header-band titles and the italic
  description line under them, section headings, pull quotes, the homepage's
  large type. 300/400/500 upright and 300/400/500/700 italic are imported. 600
  and 700 upright are **not**, so asking for either gets a synthetic smear of
  the 500 — measurably worse than a real bold or no bold. `footerColumns`'
  headings and the homepage `smallcap` both currently ask for 600.

The page shell is the sans, so Cormorant is opt-in: anything that wants it
says `fontFamily: serif` rather than relying on inheritance. `headerDescription`
is the one display style that has to pin it explicitly, since it is styled
apart from the `<h1>` it sits under.

**Body copy** is `bodyP`/`bodyUl` — 20px/400 over `BODY_TEXT` (`#4A473F`), 19px
for FAQ answers on `/resources`. `MUTED` (`#6B6860`) secondary text — asides,
small-print, list descriptions, photo captions — is the same weight, just
smaller.

**Article type is fixed-size**, not viewport-scaled: h2 `sectionHeading` 32px,
h3 `subsectionHeading` 26px, body 20px. `Article2026`'s column is a fixed 720px,
so a `vw` size changes the heading-to-body ratio with window width and nothing
else. Reach for one of these rather than a new size; `vw` belongs to the
header-band h1 and the homepage's full-bleed sections, where the container is
viewport-sized too.

**Don't write a weight for normal text.** The shell is 400, which is Gudea's
normal weight, so ordinary copy inherits the right thing by saying nothing. A
`fontWeight: 400` on a `<p>`, `<span>`, `<div>`, `<li>` or `<a>` restates the
default and is worth deleting when you're in the file anyway. A weight earns
its place only where it differs from what the element would do unaided:
Cormorant's display weights, and 700 on something the browser wouldn't bold
by itself.

**`<strong>` takes no styling at all.** The UA stylesheet gives it
`font-weight: bolder`, which against the inherited 400 resolves to 700 — the
one weight Gudea has above normal. Writing `fontWeight: 700` on it duplicates
that, and writing `fontWeight: 400` cancels the bold, which is how a dozen
`<strong>` elements came to render at body weight.

**Header-band hero `<h1>`** (about/community/dojo/iv/friends/news/resources —
serif, photo background, `textShadow`): weight 500, not 400.

**Links and nav**: nav links 16px/400, 700 when active; footer links 17px/400;
"← Back to X" article links 16px/400. No `opacity` on eyebrow/kicker text or
footer copy — use a solid colour, since opacity read as too faint against both
light and dark backgrounds.

**Body margin**: `Head2026`'s inline `<style>` zeroes the browser's default
8px `body` margin for the whole site — don't remove it without re-checking
layout at the page edges.

### Shared chrome (`src/components/design2026/chrome.js`)
Every page is self-contained and shares one module for design tokens
(serif/sans/color constants), `Grain2026`, `Nav2026` (pass `active="/path"`;
collapses to a hamburger below 900px), `Footer2026`, `Head2026` (meta +
title/description), `PhotoCredit` (hover tooltip), `headerKicker` (the shared
eyebrow style), and `HeaderBand` — the photo/veil/kicker/h1 band every
interior page opens with. Prefer `HeaderBand` over hand-rolling a header:
props are `image`, `focus`, `credit`, `kicker`, `title`, `description` (the
italic line under the title — a string, or a node when it needs a link
inside), `width`,
and `veil` (`deep`/`news`). The band renders and styles the description
itself, so don't reach for the (private) `headerDescription` style at a call
site. `HeaderBand` takes no children — every band is title + optional
description. Edit chrome.js to change nav links or the footer everywhere
at once. Fonts (Cormorant Garamond, Gudea)
are self-hosted via `@fontsource` imports at the top of chrome.js — not
loaded from Google Fonts. Self-hosting avoids an async CDN fetch that
previously caused a layout-jitter bug: as different font weights arrived at
different times, the fixed-position nav's rendered height nudged slightly on
each swap-in, which showed up as visible jumping since the nav never
reflows now (`Nav2026` has a fixed `height: 66px`; that number is repeated as
`marginTop` on every 2026 page's header band, as the mobile menu's `top`, and
as `NAV_HEIGHT` in index.js — move them together).
Below 900px, `Nav2026`
collapses to a hamburger menu; on mobile all links — including the `moreLinks`
(Podcast, Friends, Resources, News, Contact) — render as plain top-level items
(no nested "More" toggle, since the menu already has vertical room to spare
there). Above 900px those five stay tucked behind a "More" dropdown to save
horizontal space. **The nav shows no logo** — `Nav2026`'s `<img>` is commented
out until there's a real one, so the bar is the wordmark alone. A real logo
means swapping `static/design2026/logo.png` and `static/favicon.ico` (both
still the temporary "IS" monogram, and the favicon is still live) and
uncommenting that one line; nothing else in the code names either file.
Header photos live in `src/images/bands/` — that
directory is what `FullBleedPhoto`'s static query reads, so a new header photo
has to go there and nowhere else. There are more pages than photos now, so
several are reused — including by the home page's four "What brings you here?"
cards, which deliberately carry the band photo of the page each one links to:

| Photo | Pages |
| --- | --- |
| `hero` | home |
| `moss` | home (testimonials, desktop only), orientation |
| `crescent-butterflyweed` | about, branding |
| `crystals-header` | contact, web, home (card) |
| `turkeytail-log` | community, home (card) |
| `flame-azalea` | programs |
| `luminaria-row` | dojo, developmental-practice-series, home (card) |
| `luminaria-field` | news, funding announcement, exploratory-practice-series |
| `willow` | iv, home (card) |
| `cosmos` | thecall |
| `moss-roots` | friends |
| `rockfield` | resources, practices |
| `pond-leaves` | being-with-it-all, podcast |
| `wing-scales-macro` | connect |

Worth commissioning more so the reuse can be unwound. connect (formerly `/get-involved`, which 301s to it) keeps the
working Buttondown form and the `#newsletter` / `#connection-calls` anchors;
the Connection Call date and registration URL both live in
`src/components/blurb-connectioncall.js` (`<BlurbConnectionCall />` renders the
"Our next IS Connection Call is on ..." sentence in the Attend a Connection
Call section, and the "Join a
Connection Call" button imports `CONNECTION_CALL_URL` from the same file) —
that file is the only place to edit when a new call is scheduled, and keeping
both there is what stops the button link from drifting out of sync with the
date — the Zoom registration URL is per-meeting, so it changes with it.

### `/resources` page
Holds the FAQ that used to be its own `/questions` page, which now redirects
to `/resources#faq` (see netlify.toml); the Media Appearances list that was
also on it lives on `/news`. Both the practices list and the FAQ render as
collapsed `<details>` (class `rsc-item`, styled via a scoped `<style>` block
in the page) for compactness — each practice kept its original anchor id so
old newsletter links (e.g. `resources#empathy-circling`) still resolve;
browsers auto-open a closed `<details>` when navigating to a fragment inside
it, so no extra JS is needed for that. A small effect redirects the stale
`#media` hash to `/news`.
Practice/FAQ `<summary>` text (`practiceSummary`/`faqSummary`) is 1.4rem.

### Home page (`src/pages/index.js`)
Self-contained page on the shared 2026 chrome above, images in
`static/design2026/`. Section rhythm alternates main content (light,
informational) with interstitials (darker, atmospheric):
Hero → three moves → "Who We Are" (links to /about) → nav-to-spaces cards (4,
one row on desktop) → mission → testimonials → call to action → footer. The
hero's poetic framing ("collapse/abundance/change is arriving...") is its
only copy now — an added plain-language explainer sentence was tried and then
removed again.

Five of this page's images — the three moves and mission interstitials'
torn-paper-edged photos (`wood-band.png`, `ice-torn.png`) and the testimonials
section's background (`moss.jpg`), plus the "Who We Are" and (moved-to-/about)
"How Intentional Society began" sections' paired photos (`fungus-trunk.jpg`,
`waterfall.jpg`) — are hidden below a 768px breakpoint for mobile page
weight, shown at and above it exactly as before. The toggle is one pair of
classes defined once (`.homepage-photo-desktop` / `.homepage-fallback-mobile`,
both `!important` since a plain class can't reliably beat a component's own
inline `display`), not a media query repeated per section. Where hiding the
photo would leave a gap (the three moves and mission interstitials), a
`.homepage-fallback-mobile` sibling renders a plain gradient instead,
matching the photo's palette; the mission verse itself lives once, in a
shared `MissionVerse` component, so it's never duplicated between the two
versions — including the duplication bug that shipped briefly when the
fallback's own inline `display: flex` beat the hide rule and showed both at
once (fixed by giving flex variants their own higher-specificity class,
`.mission-flex`, rather than forcing every desktop variant to the same
`display: block`). Where hiding the photo doesn't need a layout fallback (the
two paired-photo sections), the image is just hidden outright and the
sibling text column takes the full width on its own.

`wood-band.png`'s own torn edges are uneven — at its thinnest column there's
much more empty space between the edge and the "Awareness · Acceptance ·
Integrity" text than elsewhere. Cropping it tighter (object-fit + a custom
aspectRatio) was tried first, but a crop only deletes wood at the edges, and
there's little spare margin at that column before a crop starts flattening a
peak elsewhere into a hard straight line. `WOOD_BAND_HEIGHT_VW` /
`WOOD_BAND_SCALE_Y` instead squish the whole image vertically (`transform:
scaleY(...)`, centered in a shorter fixed-height wrapper) — both torn edges
move toward the text with nothing cropped off, at any amount. The overlap
that pulls this band up to tear into the hero (`marginTop`, a negative
`max(13vh, 9vw) + 20px`) is separately capped at `15vh`: uncapped, a short
wide window (1400x650 was the case that first showed it) pulled the band up
far enough to cover the hero's scroll-cue arrow.

The nav-to-spaces cards are one `.space-card-grid` for all four, auto-fit
below 900px (wherever that wraps to) and forced to `repeat(4, 1fr)` at and
above it — the fourth card (the IS Web) used to be set apart as a separate,
wider "`.space-card-wide`" element below the other three; it's now just the
fourth item in the same grid, same size as the rest. Newsletter signup and
the Connection Call live on `/connect`, under the anchors `#newsletter` and
`#connection-calls`.

### `/web` page
`src/pages/web.js` — the IS Web page, describing the relational web, its
programs, and membership requirements. The five things membership gets you live
in the `inside` array. No signup button; the member app at
`https://app.intentionalsociety.org` is linked as a reference for existing
members in the "IS Web App" entry.

### `/community` page
A `turkeytail-log.jpg` header band, then an article body with the
purpose-statement blockquote, the community-members "tree" illustration, and
How to Join / Belonging sections, then a "Connect" button.

Below a `<Divider />` after "Connect" sits the history log — a
title-based record of every weekly session back to January 2021, which used
to be a standalone `/history` page and is here because it's the same
community, its present and its past. `/history` 301s here (see
`netlify.toml`), and the `seasons` array and the collapsed-`<details>`
`.season-item` styling live in `community.js`.

### `/dojo` and `/iv` pages
`dojo.js` opens on a header band over `luminaria-row.jpg`, described as "a
skill-building space for developmental-relational practice"; `iv.js` uses
`willow.jpg`. Both link out to the Developmental Practice Series, Being With
It All, the Connection Call and so on.
