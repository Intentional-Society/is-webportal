import React from 'react';
import { Link, graphql, useStaticQuery } from 'gatsby';
import { GatsbyImage, getImage, StaticImage } from 'gatsby-plugin-image';
import {
  serif, sans, ACCENT, ACCENT_DARK, INK, MUTED, BODY_TEXT, PAPER, HEADING,
  sectionHeading, Head2026, PhotoCredit, Page2026, RawStyle,
  NAV_HEIGHT, NAV_OFFSET, SITE_URL,
} from '../components/design2026/chrome';
import { FullBleedPhoto } from '../components/design2026/photo';

// 2026 homepage redesign — self-contained, using the shared 2026 chrome
// (components/design2026/). Light content sections alternate with darker
// atmospheric interstitials. Below the 768px ".homepage-photo-desktop"
// breakpoint (defined once, just above the three moves section), five of
// this page's images are hidden for mobile page weight: the three moves and
// mission interstitials' torn-edge photos (wood-band.png, ice-torn.png) and
// the testimonials section's background (moss.jpg) swap to a plain
// gradient/flat-color fallback in the same palette; the About section's
// fungus-trunk.jpg is just hidden outright, its grid collapsing to a single
// text column. All five are untouched at and above 768px. The hero photo and
// the four nav-to-spaces card thumbnails are never hidden — those carry real
// content/signifiers rather than pure atmosphere. "How Intentional Society
// began" (paired with waterfall.jpg) moved to open /about instead, unrelated
// to the mobile-weight work.

// ======== Page metadata ========
// The homepage has no header band and its title is the bare site name, so
// siteName: false rather than "Intentional Society — Intentional Society".
const PAGE = {
  title: 'Intentional Society',
  metaDescription: 'An online community for inner development, wise action, and human connection — peer-led, free, and five years into the work.',
  siteName: false,
};

// ======== Palette ========
// Shades this page uses beyond the chrome.js tokens.
const SAGE = '#7A9E8A';       // quote rule and mark, card fallbacks, CTA border
const SAND = '#E8DFD0';       // light type and hero wash over dark grounds
const CREAM = '#FAF8F3';      // light type on the dark interstitials
const CARD_PAPER = '#FDFCF9'; // card fill, a shade lighter than PAPER
const MOSS_TINT = '#EDF1E9';  // quotes section ground; its veil is this at 0.78 (desktop only — see moss.jpg below)
// Darker than HEADING and ACCENT, because that veil lets enough of the moss
// through that the standard pair goes soft.
const QUOTES_LABEL = '#4A3B2E';
// const QUOTES_ACCENT = '#245741'; // only the theory-of-change line used it

// ======== Shared type ========
// The Awareness · Acceptance · Integrity band. Uncapped vw, so the line holds
// its proportion to the wood band behind it as both scale with viewport width
// (WOOD_BAND_HEIGHT_VW below is a vw value too, so the ratio between them
// holds regardless of its exact number). The line measures ~17.4x its font
// size, which at 4.2vw clears the 2rem gutters down to a 236px viewport;
// re-measure that multiplier if the words change. Only used above the mobile
// breakpoint, where the photo band renders — the mobile fallback band (no
// photo, for page weight) uses its own clamp instead.
const STATEMENT_SIZE = '4.2vw';
const STATEMENT_SIZE_MOBILE = 'clamp(1.4rem, 4.2vw, 2.2rem)';

// wood-band.png is 1600x600 (aspect 2.667), 37.5vw tall at its natural size.
// WOOD_BAND_HEIGHT_VW is the visible band's actual height — shorter, to bring
// its torn edges closer to the text — and WOOD_BAND_SCALE_Y is the vertical
// squish (scaleY) that gets it there without cropping any of the artwork off.
const WOOD_BAND_HEIGHT_VW = 20;
const WOOD_BAND_SCALE_Y = WOOD_BAND_HEIGHT_VW / 37.5;

// The page's small-cap section labels.
const smallcap = {
  fontFamily: serif, fontSize: '0.92rem', letterSpacing: '0.18em',
  textTransform: 'uppercase', fontWeight: 700,
};

// ======== "What brings you here?" cards ========
// One major radius and one minor, alternating axes: TL/BR are 38 across by 20
// down, TR/BL the reverse.
const CARD_RADIUS = '38px 20px / 20px 38px';
// auto-fit below 900px (same breakpoint Nav2026 collapses at) so tablet/phone
// keep wrapping to however many columns fit; desktop forces exactly 4 so all
// four cards — the web card included, no longer set apart as "wide" — sit in
// one row (see the .space-card-grid media query below).
const cardGrid = {
  display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem',
};
const cardBox = {
  background: CARD_PAPER, border: '1px solid rgba(42,42,36,0.14)', padding: '0 0 1.6rem',
  textDecoration: 'none', color: INK, position: 'relative', overflow: 'hidden',
  borderRadius: CARD_RADIUS, display: 'flex', flexDirection: 'column',
};
const cardPhoto = {
  position: 'relative', height: '130px', marginBottom: '1.3rem', overflow: 'hidden',
};
const cardPhotoImage = {
  position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 0,
};
const cardHeading = {
  fontFamily: serif, fontWeight: 500, fontSize: '1.3rem',
  margin: '0 0 0.8rem', padding: '0 1.5rem',
};
const cardText = {
  fontSize: '18px', color: BODY_TEXT, lineHeight: 1.6,
  padding: '0 1.5rem', margin: '0 0 1.5rem',
};

// `photo` names a query alias in HomeCardImages below; `fallback` shows while
// that image loads. Each card carries the header-band photo of the page it
// links to, so the card and its destination read as the same place.
const spaces = [
  {
    title: 'Find the others',
    to: '/community',
    photo: 'turkeytailLog',
    alt: 'Layers of turkey-tail fungus fanning along a mossy fallen log',
    credit: 'Bill Claff',
    fallback: 'linear-gradient(135deg,#C99A72 0%,#4A5240 100%)',
    text: "I'm looking for deep connection with inner development and caring culture",
    cta: 'Community',
  },
  {
    title: 'Grow myself',
    to: '/dojo',
    photo: 'luminariaRow',
    alt: 'A line of paper luminaria glowing along a path at night',
    credit: 'Bill Claff',
    fallback: 'linear-gradient(135deg,#E0B57E 0%,#241F1A 100%)',
    text: "I'm interested in friendly low-stakes developmental-relational practice space",
    cta: 'Relational Dojo',
  },
  {
    title: 'Align my work',
    to: '/iv',
    photo: 'willow',
    alt: 'Looking up through the branches of a willow into a bright cloudy sky',
    credit: 'Karla',
    fallback: `linear-gradient(135deg,${SAGE} 0%,#9BB7CE 100%)`,
    text: "I'm looking for support to find integrity and meaning in my livelihood.",
    cta: 'Intentional Ventures',
  },
];

// The fourth card — same grid, same size as the other three.
const webCard = {
  title: 'Connect to the extended web',
  to: '/web',
  photo: 'crystals',
  alt: 'Interlocking crystals in vivid colour under a polarizing microscope',
  credit: 'Bill Claff',
  fallback: 'linear-gradient(135deg,#E8B24A 0%,#8A6FA8 100%)',
  text: 'I want to be connected and weave across the ecosystem as opportunities arise.',
  cta: 'The IS Web',
};

// Every card is one <a>; .space-card in the section's <style> block carries the
// border, shadow, hover lift and CTA type that make it read as a target.
const SpaceCard = ({ card, image }) => (
  <Link className="space-card" to={card.to} style={cardBox}>
    <div className="credit-host space-card-photo" style={{ ...cardPhoto, background: card.fallback }}>
      <GatsbyImage image={image} alt={card.alt} objectFit="cover" style={cardPhotoImage} />
      <PhotoCredit name={card.credit} variant="overlay" inset={8} />
    </div>
    <h3 style={cardHeading}>{card.title}</h3>
    {card.text && <p style={cardText}>{card.text}</p>}
    <span className="space-card-cta">
      <span className="space-card-arrow" aria-hidden="true">→</span>
      <span className="space-card-cta-text">{card.cta}</span>
    </span>
  </Link>
);

// ======== Quotes ========
// One style for all three: the big “ from the feature quote over the pair's
// green rule and fill, the fill translucent so the moss reads through.
const quoteBox = {
  position: 'relative', padding: '2.9rem 1.6rem 1.4rem',
  background: 'rgba(250,248,243,0.62)', borderLeft: `2px solid ${SAGE}`,
};
const quoteMark = {
  fontFamily: serif, fontSize: '5rem', color: SAGE, opacity: 0.3,
  position: 'absolute', top: '0.5rem', left: '1.3rem', lineHeight: 1,
};
const quoteText = {
  fontFamily: serif, fontSize: 'clamp(1.15rem,1.7vw,1.4rem)', fontStyle: 'italic',
  color: INK, lineHeight: 1.6, margin: '0 0 0.8rem',
};
const quoteAttrib = { fontSize: '15px', fontWeight: 500, color: MUTED };
const quotePair = {
  display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  gap: '2rem', marginTop: '2rem',
};

const Quote = ({ who, children, style }) => (
  <div style={{ ...quoteBox, ...style }}>
    <div style={quoteMark} aria-hidden="true">“</div>
    <blockquote style={quoteText}>{children}</blockquote>
    <div style={quoteAttrib}>— {who}</div>
  </div>
);

// ======== Theory of change ========
// Commented out for now, along with the block that used it in the testimonials
// section.
/*
// Three accented phrases joined by two smaller plain verbs, as a flex row that
// folds to a stack when it runs out of room. nowrap here and on tocJoin, so
// wrapping only ever happens between items, never inside a phrase.
const tocLine = {
  display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'center',
  columnGap: '0.7em', rowGap: '0.3em', maxWidth: '1750px', margin: '0 auto',
  fontFamily: serif, fontWeight: 400, lineHeight: 1.25, color: INK,
  fontSize: STATEMENT_SIZE, whiteSpace: 'nowrap',
};
// Plain serif rather than the tracked small caps used for labels elsewhere:
// these are part of the sentence, not a label on it. Sized in em so the
// contrast with the phrase stays constant at any phrase size.
const tocJoin = {
  fontFamily: serif, fontSize: '0.53em', fontWeight: 400,
  color: ACCENT_DARK, whiteSpace: 'nowrap',
};
// <em> for the emphasis, upright for the look — colour and scale carry it, so
// the italic would be a third signal.
const tocKey = { color: QUOTES_ACCENT, fontStyle: 'normal' };
*/

// ======== Mission and the three moves ========
// The "·" between the three moves.
const moveSeparator = { padding: '0 0.32em' };

// 700 is a real self-hosted Cormorant italic face, not a synthesised bold.
const missionKey = { fontWeight: 700 };

// Shared between the mission interstitial's desktop (over ice-torn.png) and
// mobile (over a plain gradient, for page weight) variants, so the verse
// itself is never duplicated in the JSX.
const MissionVerse = () => (
  <>
    <div style={{ ...smallcap, color: SAND, marginBottom: '0.5rem' }}>Our mission:</div>
    {/* Set as verse — each line its own block, so the authored breaks hold. */}
    <p style={{
      fontFamily: serif, fontSize: 'clamp(1.4rem,2.5vw,2rem)', fontStyle: 'italic', fontWeight: 400,
      color: CREAM, maxWidth: '600px', margin: '0 auto', lineHeight: 1.5,
      textShadow: '0 2px 22px rgba(8,12,16,0.9), 0 1px 4px rgba(8,12,16,0.8)',
    }}>
      <span style={{ display: 'block' }}>Those who together are <strong style={missionKey}>becoming</strong></span>
      <span style={{ display: 'block' }}>the people we <strong style={missionKey}>want</strong> to <strong style={missionKey}>be</strong></span>
      <span style={{ display: 'block' }}>and <strong style={missionKey}>doing</strong> what we <strong style={missionKey}>value</strong></span>
      <span style={{ display: 'block' }}>in growing <strong style={missionKey}>integrity</strong> relating to</span>
      <span style={{ display: 'block' }}>each other, ourselves, and the world</span>
    </p>
  </>
);

// ======== Hero scroll cue ========
// `scroll-behavior: smooth` has no duration knob and Chrome's own reads as
// hurried, so the glide is animated by hand. Only number to touch to retune it.
const SCROLL_CUE_MS = 1100;

const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const glideToThreeMoves = event => {
  const target = document.getElementById('three-moves');
  if (!target) return; // let the browser follow the href as a fallback
  event.preventDefault();

  const startY = window.scrollY;
  const endY = startY + target.getBoundingClientRect().top - NAV_HEIGHT;
  const settle = () => window.history.replaceState(null, '', '#three-moves');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, endY);
    settle();
    return;
  }

  const started = performance.now();
  const step = now => {
    const t = Math.min(1, (now - started) / SCROLL_CUE_MS);
    window.scrollTo(0, startY + (endY - startY) * easeInOutCubic(t));
    if (t < 1) window.requestAnimationFrame(step);
    else settle();
  };
  window.requestAnimationFrame(step);
};

const NamedDefault = () => {
  // Constrained card thumbnails, cut from the same band photos the four linked
  // pages open with. Query aliases here are what a card's `photo` field names.
  // aspectRatio just bounds the generated height; every card box is a fixed
  // 130px and the image cover-fills it. width: 520 with CONSTRAINED also emits
  // a 2x file, which is what the wide fourth card draws from.
  const cardData = useStaticQuery(graphql`
    query HomeCardImages {
      turkeytailLog: file(relativePath: { eq: "images/bands/turkeytail-log.jpg" }) {
        childImageSharp {
          gatsbyImageData(layout: CONSTRAINED, width: 520, aspectRatio: 2.1, placeholder: BLURRED, quality: 78, formats: [AUTO, WEBP, AVIF])
        }
      }
      luminariaRow: file(relativePath: { eq: "images/bands/luminaria-row.jpg" }) {
        childImageSharp {
          gatsbyImageData(layout: CONSTRAINED, width: 520, aspectRatio: 2.1, placeholder: BLURRED, quality: 78, formats: [AUTO, WEBP, AVIF])
        }
      }
      willow: file(relativePath: { eq: "images/bands/willow.jpg" }) {
        childImageSharp {
          gatsbyImageData(layout: CONSTRAINED, width: 520, aspectRatio: 2.1, placeholder: BLURRED, quality: 78, formats: [AUTO, WEBP, AVIF])
        }
      }
      crystals: file(relativePath: { eq: "images/bands/crystals-header.jpg" }) {
        childImageSharp {
          gatsbyImageData(layout: CONSTRAINED, width: 520, aspectRatio: 2.1, placeholder: BLURRED, quality: 78, formats: [AUTO, WEBP, AVIF])
        }
      }
    }
  `);

  // The homepage body is sans, not the serif every article page is set in,
  // and its sections are full-bleed rather than a reading column — so it
  // overrides the shell's type and renders no Article2026.
  return (
  <Page2026 style={{ fontFamily: sans, fontWeight: 400, lineHeight: 'normal', overflowX: 'visible' }}>

    {/* ======== Hero ======== */}
    {/* Hero photo is licensed stock, not a member's — so no PhotoCredit. */}
    <section style={{
      position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', textAlign: 'center', overflow: 'hidden',
      background: `linear-gradient(165deg,${PAPER} 0%,${SAND} 46%,#cdd9cf 100%)`,
    }}>
      <FullBleedPhoto image="hero.jpg" focus="center 60%" />
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
        background: 'radial-gradient(ellipse at 50% 42%, rgba(248,245,239,0.55) 0%, rgba(248,245,239,0.15) 45%, transparent 70%), linear-gradient(180deg, rgba(248,245,239,0.1) 0%, transparent 35%, rgba(38,50,61,0.12) 100%)',
      }} />
      <div style={{ position: 'relative', zIndex: 2, maxWidth: '680px', padding: '2rem' }}>
        {/* 1.4 is only a fallback — .hero-h1 > em splits it into leading within
            a statement plus margin between them. */}
        <h1 className="hero-h1" style={{
          fontFamily: serif, fontWeight: 400, lineHeight: 1.4, fontSize: 'clamp(2.5rem,5vw,4rem)',
          color: INK, margin: '0 0 1.5rem', textShadow: '0 1px 18px rgba(248,245,239,0.7)',
        }}>
          {/* A premise, a question, the response. First word alternates — see
              .hero-swap below. */}
          <em style={{ color: ACCENT, display: 'block' }}>
            <span className="hero-swap">
              <span className="hero-swap-word hero-swap-a">collapse</span>
              <span className="hero-swap-word hero-swap-b">abundance</span>
              <span className="hero-swap-word hero-swap-c">change</span>
            </span> is arriving.
          </em>
          <em style={{ color: ACCENT, display: 'block' }}>what now?</em>
          <em style={{ color: ACCENT, display: 'block' }}>live more intentionally.</em>
        </h1>
        <p style={{
          color: INK, fontSize: '20px', lineHeight: 1.7, margin: '0 auto 2.5rem',
          maxWidth: '560px', textShadow: '0 1px 12px rgba(248,245,239,0.85)',
        }}>
          The world is moving fast. How shall we meet each moment? Intentional Society
          is a micro-society for becoming who we want to be, to face an uncertain world
          with capacity, joy, and integrity.
        </p>
        {/* Scroll cue. The <a> carries the accessible name; the SVG is decorative. */}
        <a href="#three-moves" aria-label="Scroll down to the next section"
          onClick={glideToThreeMoves}
          className="hero-scroll-cue" style={{ color: ACCENT_DARK, display: 'inline-block', lineHeight: 0 }}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M12 4.5v14" />
            <path d="M5.5 12.5 12 19l6.5-6.5" />
          </svg>
        </a>
        <RawStyle>{`
          /* Lines inside a statement hug at 1.1 so a wrapped one reads as a
             single thought; the 1.4 between statements is margin instead
             (1.1 + 0.3 = 1.4). */
          .hero-h1 > em { line-height: 1.1; margin-bottom: 0.3em; }
          .hero-h1 > em:last-child { margin-bottom: 0; }
          /* All three words share one grid cell, so the slot is as wide as the
             widest and the line never shifts; justify-items: end keeps the space
             before "is arriving." a single space — a gap there reads as a typo.
             The margin re-centres that fixed slot, splitting the error ~23px
             each way at 63px: (3.835em - 2.393em) / 2, doubled because margin
             also shrinks the line's measured width. It belongs on the slot, not
             the <em>: on the <em> it shifts every line, including a wrapped
             " is arriving." that has no slot to compensate for. */
          .hero-swap {
            display: inline-grid; justify-items: end; vertical-align: baseline;
            margin-left: -0.721em;
          }
          .hero-swap-word { grid-area: 1 / 1; }
          /* 9s: 1.5s hold, 1.5s cross-fade, three times, each word leading the
             last by 3s. The two words mid-fade sit at 0.4, not 0.5, so the pair
             sums to 0.8 and the line dips as it turns over instead of stacking
             into a jumble. linear, or the easing hitches at that midpoint. */
          .hero-swap-a { animation: heroSwapA 9s linear infinite; }
          .hero-swap-b { animation: heroSwapB 9s linear infinite; }
          .hero-swap-c { animation: heroSwapC 9s linear infinite; }
          @keyframes heroSwapA {
            0%, 16.667% { opacity: 1; }        25% { opacity: 0.4; }
            33.333%, 83.333% { opacity: 0; }   91.667% { opacity: 0.4; }
            100% { opacity: 1; }
          }
          @keyframes heroSwapB {
            0%, 16.667% { opacity: 0; }        25% { opacity: 0.4; }
            33.333%, 50% { opacity: 1; }       58.333% { opacity: 0.4; }
            66.667%, 100% { opacity: 0; }
          }
          @keyframes heroSwapC {
            0%, 50% { opacity: 0; }            58.333% { opacity: 0.4; }
            66.667%, 83.333% { opacity: 1; }   91.667% { opacity: 0.4; }
            100% { opacity: 0; }
          }
          .hero-scroll-cue { animation: heroScrollCue 1.8s ease-in-out infinite; border-radius: 50%; }
          .hero-scroll-cue:hover { opacity: 1; }
          .hero-scroll-cue:focus-visible { outline: 2px solid ${ACCENT_DARK}; outline-offset: 6px; }
          @keyframes heroScrollCue {
            0%, 100% { transform: translateY(0);     opacity: 0.7; }
            50%      { transform: translateY(5px); opacity: 1; }
          }
          /* No scroll-behavior: smooth here — glideToThreeMoves() drives the
             scroll itself, and a smooth html would fight its per-frame scrollTo. */
          @media (prefers-reduced-motion: reduce) {
            .hero-scroll-cue { animation: none; opacity: 0.9; }
            /* All three words at once, slashed — no motion, meaning intact. */
            .hero-swap { display: inline; }
            .hero-swap-word { animation: none; opacity: 1; }
            .hero-swap-a::after, .hero-swap-b::after { content: '/'; }
          }
        `}</RawStyle>
      </div>
    </section>

    {/* Below 768px, every ".homepage-photo-desktop" image/band on this page
        is hidden and its ".homepage-fallback-*" sibling shown instead — the
        mobile page-weight fix, applied without touching desktop at all.
        !important on both, since a plain class rule can't reliably win
        against whatever inline style an individual block sets. The mission
        section's two blocks need `display: flex` (to center their content)
        rather than the `block` every other block here gets when shown, so
        they also carry "mission-flex", a second class whose higher
        specificity (two classes, not one) lets its flex override win over
        the generic block rule despite both being !important. */}
    <RawStyle>{`
      .homepage-photo-desktop { display: none !important; }
      .homepage-fallback-mobile { display: block !important; }
      .homepage-fallback-mobile.mission-flex { display: flex !important; }
      @media (min-width: 768px) {
        .homepage-photo-desktop { display: block !important; }
        .homepage-photo-desktop.mission-flex { display: flex !important; }
        .homepage-fallback-mobile { display: none !important; }
        /* Same specificity as the unconditional flex rule above — wins on
           source order (this comes later), so the fallback actually hides
           at desktop widths instead of the flex rule beating the plain
           ".homepage-fallback-mobile { display: none }" rule just above. */
        .homepage-fallback-mobile.mission-flex { display: none !important; }
      }
    `}</RawStyle>

    {/* ======== Interstitial: the three moves ======== */}
    {/* wood-band.png carries its own ragged edges; the negative margin pulls it
        up to tear into the hero. The overlap needs both axes — the band's height
        tracks viewport width, the hero it covers tracks height — so max() splits
        the range at their crossover, aspect 13/9 ≈ 1.44. vh governs phones and
        tablets, vw every landscape desktop; dial the vw term for big displays,
        the vh term for phones. The flat 20px on top is a hand-tuned lift, the
        same at every size. The outer min(...,15vh) caps the overlap on a short,
        wide window — at 1400x650 the uncapped formula pulled the band up far
        enough to cover the hero's scroll-cue arrow; 15vh leaves the arrow clear
        while barely changing the overlap at normal desktop proportions. Mobile
        gets a plain gradient band instead (no photo, for page weight), so none
        of this overlap math applies there — it's keyed to a class, not a media
        query, for that reason.

        The source is 1600x600 (aspect 2.667, so 37.5vw tall at fullWidth).
        An object-fit crop was tried first to bring the text closer to the
        torn edges, but a crop just deletes wood at the edges — at the
        image's thinnest column there isn't much spare margin before a crop
        starts flattening an edge's peaks into a hard straight line. Squishing
        instead (scaleY, below) moves both edges toward center without
        cutting anything off, at any amount — re-tune WOOD_BAND_HEIGHT_VW
        (and the scale it implies) freely. */}
    <section id="three-moves" style={{ scrollMarginTop: NAV_OFFSET /* clears the fixed nav */ }}>
      <div className="homepage-photo-desktop" style={{
        position: 'relative', zIndex: 3, marginTop: 'calc(-1 * min(max(13vh, 9vw) + 20px, 15vh))', textAlign: 'center',
        height: `${WOOD_BAND_HEIGHT_VW}vw`, overflow: 'hidden',
      }}>
        {/* Squished, not cropped: full width at its natural 37.5vw height,
            then scaleY brings both torn edges toward center without cutting
            any of the artwork off (unlike object-fit crop, which was just
            deleting wood at the edges). transform-origin defaults to the
            element's own center, which translateY(-50%) has already placed
            at this wrapper's center, so the squish stays centered too. */}
        <div style={{
          position: 'absolute', top: '50%', left: 0, width: '100%',
          transform: `translateY(-50%) scaleY(${WOOD_BAND_SCALE_Y})`,
        }}>
          <StaticImage src="../images/photos/wood-band.png" alt="" layout="fullWidth"
            placeholder="none" formats={['auto', 'webp']}
            style={{ display: 'block', width: '100%', pointerEvents: 'none' }} />
        </div>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2,
        }}>
          <div style={{ padding: '0 2rem', textAlign: 'center' }}>
            <div style={{
              fontFamily: serif, fontSize: STATEMENT_SIZE, fontWeight: 300,
              letterSpacing: '0.08em', color: SAND, lineHeight: 1.4,
            }}>
              Awareness <span style={moveSeparator}>·</span> Acceptance <span style={moveSeparator}>·</span> Integrity
            </div>
          </div>
        </div>
      </div>
      <div className="homepage-fallback-mobile" style={{
        textAlign: 'center', padding: '3.5rem 2rem',
        background: 'linear-gradient(165deg,#3B2F22 0%,#241F1A 100%)',
      }}>
        <div style={{
          fontFamily: serif, fontSize: STATEMENT_SIZE_MOBILE, fontWeight: 300,
          letterSpacing: '0.08em', color: SAND, lineHeight: 1.4,
        }}>
          Awareness <span style={moveSeparator}>·</span> Acceptance <span style={moveSeparator}>·</span> Integrity
        </div>
      </div>
    </section>

    {/* ======== About ======== */}
    {/* "How Intentional Society began" used to open this section (paired with
        waterfall.jpg) but moved to /about. This text's own fungus-trunk.jpg is
        hidden below 768px for mobile page weight — the grid collapses to a
        single text column on its own once that grid item is display:none. */}
    <section style={{ background: PAPER, padding: '5rem 2rem 8.5rem' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '3rem', alignItems: 'center',
        }}>
          <div>
            <h2 style={{ ...sectionHeading, margin: '0 0 0.8rem' }}>
              Who We Are
            </h2>
            <p style={{ fontSize: '20px', color: BODY_TEXT, margin: '0 0 1.2rem', lineHeight: 1.7 }}>
              Intentional Society is a free, peer-led community built around relational
              practices and personal growth. This isn't one place or one thing you do. It's a
              stance, a way of being — with your evolving self, with others, and with the
              world around you.
            </p>
            <p style={{ fontSize: '20px', color: BODY_TEXT, margin: '0 0 0.6rem', lineHeight: 1.7 }}>
              We help increase your capacity through hosted spaces, including:
            </p>
            <ul style={{ fontSize: '20px', color: BODY_TEXT, margin: '0 0 1.2rem 1.4rem', padding: 0, lineHeight: 1.7 }}>
              <li style={{ marginBottom: '0.3rem' }}>small group practice</li>
              <li style={{ marginBottom: '0.3rem' }}>facilitator training</li>
              <li style={{ marginBottom: '0.3rem' }}>congregational</li>
              <li style={{ marginBottom: '0.3rem' }}>livelihood-workshopping</li>
            </ul>
            <p style={{ fontSize: '20px', color: BODY_TEXT, margin: '0 0 1.2rem', lineHeight: 1.7 }}>
              Join us as part of a networked relational web which connects and celebrates a
              multiplicity of journeys. The chaotic complexity of this world is calling each
              of us to source and lead as best we can, and so we choose to grow our capacity
              for wise and loving responsiveness.
            </p>
            <Link to="/about" style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 500, fontSize: '17px', color: ACCENT, textDecoration: 'none' }}>
              More about us →
            </Link>
          </div>
          <figure className="credit-host homepage-photo-desktop" style={{ margin: 0, position: 'relative' }}>
            <PhotoCredit name="Bill Claff" variant="corner" />
            <StaticImage src="../images/photos/fungus-trunk.jpg" alt="Layers of turkey-tail fungus climbing a mossy trunk"
              layout="constrained" width={640} aspectRatio={0.8} placeholder="blurred" formats={['auto', 'webp', 'avif']}
              style={{ width: '100%', borderRadius: '4px 8px 3px 7px', display: 'block' }} />
          </figure>
        </div>
      </div>
    </section>

    {/* ======== Nav to spaces ======== */}
    <section style={{ background: PAPER, padding: '4rem 2rem 5rem' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{
          fontFamily: serif, fontSize: '1.6rem', fontWeight: 400, color: HEADING,
          textAlign: 'center', marginBottom: '2.5rem',
        }}>
          What brings you here?
        </div>
        <div className="space-card-grid" style={cardGrid}>
          {[...spaces, webCard].map(s => (
            <SpaceCard key={s.title} card={s} image={getImage(cardData[s.photo])} />
          ))}
        </div>
        <RawStyle>{`
          /* The whole card is one <a>, so it has to look like a target. */
          .space-card {
            box-shadow: 0 1px 2px rgba(42,42,36,0.05), 0 8px 20px rgba(42,42,36,0.06);
            transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
          }
          .space-card:hover, .space-card:focus-visible {
            transform: translateY(-4px);
            box-shadow: 0 2px 4px rgba(42,42,36,0.07), 0 16px 34px rgba(42,42,36,0.13);
            border-color: rgba(46,107,79,0.35);
          }
          .space-card:focus-visible { outline: 2px solid ${ACCENT_DARK}; outline-offset: 3px; }
          /* Swooped bottom edge: the two horizontal radii sum to 100%, so the
             curves meet in one arc instead of leaving a flat run between. */
          .space-card-photo { border-radius: 0 0 60% 40% / 0 0 26px 9px; }
          /* Below 900px (Nav2026's own collapse point) auto-fit wraps however
             many 240px-minimum cards fit; at and above it, all four cards —
             the web card included, no longer set apart as "wide" — sit in one
             row of four equal columns. */
          @media (min-width: 900px) { .space-card-grid { grid-template-columns: repeat(4, 1fr); } }
          .space-card-cta {
            margin-top: auto; padding: 0 1.5rem;
            font-family: ${serif}; font-size: 1.3rem; font-weight: 500;
            color: ${ACCENT}; transition: color 180ms ease;
          }
          .space-card:hover .space-card-cta { color: ${ACCENT_DARK}; }
          .space-card-cta-text {
            text-decoration: underline; text-decoration-thickness: 1px;
            text-underline-offset: 4px; text-decoration-color: rgba(46,107,79,0.5);
            transition: text-decoration-color 180ms ease;
          }
          .space-card:hover .space-card-cta-text { text-decoration-color: ${ACCENT_DARK}; }
          .space-card-arrow {
            display: inline-block; margin-right: 0.4rem;
            transition: transform 180ms ease;
          }
          .space-card:hover .space-card-arrow { transform: translateX(3px); }
          @media (prefers-reduced-motion: reduce) {
            .space-card, .space-card-arrow, .space-card-cta-text { transition: none; }
            .space-card:hover, .space-card:focus-visible { transform: none; }
            .space-card:hover .space-card-arrow { transform: none; }
          }
        `}</RawStyle>
      </div>
    </section>

    {/* ======== Interstitial: the mission ======== */}
    {/* Moved below the nav-to-spaces cards (was between "Who We Are" and the
        cards) so the cards follow directly after the intro copy above them.
        ice-torn.png already carries transparent, ragged top/bottom edges —
        no CSS mask needed. Hidden below 768px for mobile page weight, with a
        plain-gradient fallback (the same dark wash that sits over the photo
        at desktop, here as the background itself) swapped in by the shared
        .homepage-photo-desktop / .homepage-fallback-mobile pair. */}
    <section>
      <div className="homepage-photo-desktop mission-flex credit-host" style={{
        position: 'relative', zIndex: 3, minHeight: '460px', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
      }}>
        {/* Transparent ragged top/bottom edges must show the PAPER sections
            through them, so placeholder="none" — a blur-up layer would fill the
            torn edges with a colored rectangle. */}
        <StaticImage src="../images/bands/ice-torn.png" alt="" layout="fullWidth"
          placeholder="none" formats={['auto', 'webp']} objectFit="cover" objectPosition="center"
          style={{ position: 'absolute', inset: 0, height: '100%', zIndex: 0 }} />
        <PhotoCredit name="Karla" variant="overlay" />
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(12,18,24,0.62) 0%, rgba(12,18,24,0.42) 55%, transparent 80%), linear-gradient(180deg, rgba(12,18,24,0.55) 0%, rgba(12,18,24,0.45) 50%, rgba(12,18,24,0.62) 100%)',
        }} />
        <div style={{ textAlign: 'center', padding: '4rem 2rem', position: 'relative', zIndex: 2 }}>
          <MissionVerse />
        </div>
      </div>
      <div className="homepage-fallback-mobile mission-flex" style={{
        minHeight: '400px', alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 50%, rgba(28,38,46,1) 0%, rgba(18,26,32,1) 55%, rgba(12,18,24,1) 100%)',
      }}>
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <MissionVerse />
        </div>
      </div>
    </section>

    {/* ======== Interstitial: testimonials ======== */}
    {/* moss.jpg is hidden below 768px for mobile page weight — MOSS_TINT (the
        color its overlay tints toward) is always the section's own background,
        so hiding the photo leaves a clean, intentional-looking flat color
        rather than a gap. */}
    <section style={{ position: 'relative', background: MOSS_TINT, padding: '4rem 2rem 5rem', overflow: 'hidden' }}>
      <div className="homepage-photo-desktop" style={{ position: 'absolute', inset: 0 }}>
        <FullBleedPhoto image="moss.jpg" focus="center" />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(237,241,233,0.78)' }} />
      </div>
      {/* Commented out for now; the tocLine/tocJoin/tocKey styles above are too.

          The band above names the moves; this names what they add up to. A flex
          row so it reads as one chain and folds to a stack on a phone with no
          breakpoint to maintain. Outside the 900px quote column so the line has
          room to run; the -1rem margin pulls the section's gutter back to the
          1rem this line needs to fold cleanly on a phone.

      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', margin: '0 -1rem 6rem' }}>
        <div style={{ ...smallcap, color: QUOTES_LABEL, marginBottom: '1.2rem' }}>
          Our theory of change:
        </div>
        <h2 style={tocLine}>
          <em style={tocKey}>human connection</em>
          <span style={tocJoin}>catalyzes</span>
          <em style={tocKey}>inner development</em>
          <span style={tocJoin}>enables</span>
          <em style={tocKey}>wise action</em>
        </h2>
      </div>
      */}
      <div style={{ position: 'relative', zIndex: 2, maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ ...smallcap, color: QUOTES_LABEL, textAlign: 'center', marginBottom: '1.2rem' }}>
          What's our vibe? Quotes from Community:
        </div>
        <Quote who="Renee">
          People are joining to be challenged beyond that fabric of the regular relationship…
          experimentation of relating differently and growing into a version of myself I want to be.
        </Quote>
        <div style={quotePair}>
          <Quote who="Jochen">
            There is often a sense of &lsquo;relaxation towards experimentation.&rsquo; It is OK to
            express myself freely… a &lsquo;familiar frame&rsquo; that does create a sense of
            intimacy and openness.
          </Quote>
          <Quote who="fig">
            This space reminds me that there are other people living unconventional lives…
            it reminds me to not give up on aspiring to live fully.
          </Quote>
        </div>
        <Quote who="Jan" style={{ marginTop: '2rem' }}>
          After a lengthy journey of introspection and inner healing, I withdrew from the
          outside world, diving deep into myself. The idea of emerging and reengaging with
          the world was daunting. However, joining Intentional Society became the haven of
          genuine connections I had yearned for. Connecting with such warm-hearted and
          genuine individuals has been a true joy, and I'm profoundly grateful to belong to
          this community.
        </Quote>
      </div>
    </section>

    {/* ======== Call to action ======== */}
    <section style={{
      position: 'relative', zIndex: 3, padding: '5rem 2rem', textAlign: 'center', overflow: 'hidden',
      background: 'radial-gradient(ellipse at 50% 80%, rgba(46,107,79,0.25) 0%, transparent 60%), linear-gradient(175deg,#1e2822 0%,#1a2420 50%,#1e2420 100%)',
    }}>
      <div style={{ position: 'relative', zIndex: 2, maxWidth: '550px', margin: '0 auto' }}>
        <h2 style={{
          fontFamily: serif, fontWeight: 400, fontStyle: 'italic', lineHeight: 1.2,
          fontSize: 'clamp(1.8rem,3.5vw,2.8rem)', color: CREAM, margin: '0 0 1rem',
        }}>
          Follow your curiosity one step closer
        </h2>
        <p style={{ color: 'rgba(250,248,243,0.85)', fontSize: '17px', margin: '0 0 0.5rem', lineHeight: 1.7 }}>
          Subscribe to our newsletter, drop into a Connection Call, or step into the
          relational web — whatever next step is right for you.
        </p>
        <Link to="/connect" style={{
          display: 'inline-block', marginTop: '1.5rem', padding: '0.8rem 2rem',
          border: '1px solid rgba(122,158,138,0.4)', color: SAGE, textDecoration: 'none',
          fontSize: '15px', borderRadius: '3px',
        }}>Connect</Link>
      </div>
    </section>

  </Page2026>
  );
};

export default NamedDefault;

// Organization + WebSite JSON-LD, so search engines and AI assistants know
// what Intentional Society is without confusing it for a residential
// "intentional community" — the name collision this exists to head off.
const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Intentional Society',
      alternateName: 'IS',
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/design2026/logo.png`,
      description: 'Intentional Society is a free, online, peer-led community for relational practice, personal growth, and wise action. Members meet on video calls; it is not a residential intentional community.',
      foundingDate: '2021',
      sameAs: [
        'https://www.instagram.com/intentional_society/',
        'https://www.tiktok.com/@intentional_society',
        'https://www.youtube.com/channel/UC9qsoNftanVeSJ2VB54xyGg',
        'https://x.com/IntentionalSoc',
        'https://newsletter.intentionalsociety.org',
        'https://ecosystem.secondrenaissance.net/cohere/profiles/Intentional_Society',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Intentional Society',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
};

export const Head = ({ location }) => (
  <>
    <Head2026 {...PAGE} pathname={location.pathname} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
  </>
);
