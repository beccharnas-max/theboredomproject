"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow, Footer, PageMeta } from "../../components/SiteChrome";

// Fires once, the first time the element scrolls into view.
function useInView<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible] as const;
}

// The inclusion pills in each package drift towards the cursor while it is over that block,
// then settle back where they started. Skipped on touch screens and for reduced motion.
function useFollowPills(sectionRef: { current: HTMLElement | null }, active: boolean) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!active || !section) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 800px)");
    if (reducedMotion.matches || small.matches) return;

    const els = Array.from(section.querySelectorAll<HTMLElement>(".package-list li"));
    if (els.length === 0) return;

    const clamp = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(max, value));

    const pills = els.map((el, i) => {
      const angle = i * ((Math.PI * 2) / els.length) + 0.6;
      return {
        el,
        w: 0,
        h: 0,
        hx: 0, // resting position, relative to the section
        hy: 0,
        // each pill hangs around the cursor at its own spot, so they don't pile up
        ox: Math.cos(angle) * 110,
        oy: Math.sin(angle) * 80,
        follow: 0.1 - i * 0.009, // how quickly it chases (they trail like a little gang)
        x: 0,
        y: 0,
        rot: 0,
      };
    });

    let sectionW = 0;
    let sectionH = 0;

    const measure = () => {
      const s = section.getBoundingClientRect();
      sectionW = s.width;
      sectionH = s.height;
      pills.forEach((pill) => {
        const r = pill.el.getBoundingClientRect();
        pill.w = r.width;
        pill.h = r.height;
        pill.hx = r.left - s.left - pill.x;
        pill.hy = r.top - s.top - pill.y;
      });
    };

    const pointer = { x: 0, y: 0, inside: false };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const s = section.getBoundingClientRect();
      pointer.x = event.clientX - s.left;
      pointer.y = event.clientY - s.top;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
    };

    let last = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.667, 2.5);
      last = now;

      pills.forEach((pill) => {
        const settled =
          !pointer.inside &&
          Math.abs(pill.x) < 0.05 &&
          Math.abs(pill.y) < 0.05 &&
          Math.abs(pill.rot) < 0.05;
        if (settled) {
          if (pill.x !== 0 || pill.y !== 0 || pill.rot !== 0) {
            pill.x = 0;
            pill.y = 0;
            pill.rot = 0;
            pill.el.style.transform = "";
          }
          return;
        }

        let targetX = 0;
        let targetY = 0;
        if (pointer.inside) {
          targetX = clamp(pointer.x + pill.ox - pill.w / 2, 0, sectionW - pill.w) - pill.hx;
          targetY = clamp(pointer.y + pill.oy - pill.h / 2, 0, sectionH - pill.h) - pill.hy;
        }

        const ease = 1 - Math.pow(1 - pill.follow, dt);
        const previousX = pill.x;
        pill.x += (targetX - pill.x) * ease;
        pill.y += (targetY - pill.y) * ease;

        // lean into the direction of travel
        const lean = clamp((pill.x - previousX) * 1.4, -12, 12);
        pill.rot += (lean - pill.rot) * 0.15 * dt;

        pill.el.style.transform = `translate3d(${pill.x}px, ${pill.y}px, 0) rotate(${pill.rot}deg)`;
      });

      frame = requestAnimationFrame(tick);
    };

    // wait for the pills to finish dropping in before they start following
    const timer = window.setTimeout(() => {
      measure();
      section.addEventListener("pointermove", onMove);
      section.addEventListener("pointerleave", onLeave);
      window.addEventListener("resize", measure);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }, 1900);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
      pills.forEach((pill) => {
        pill.el.style.transform = "";
      });
    };
  }, [sectionRef, active]);
}

// The paid ads block. Edit the words here, and the layout below builds itself from this list.
const adServices = [
  {
    label: "Google Responsive Search · PPC",
    title: "Paid Search",
    intro:
      "When someone searches for what you do, your ad is right there. I plan, set up and run Google Responsive Search campaigns built to bring in calls, enquiries and bookings, not just clicks.",
    groups: [
      {
        heading: "Set up",
        items: [
          "Google Responsive Search Ads (PPC) strategy & build",
          "Keyword research & campaign structure",
          "Ad copy written and tested for conversions",
        ],
      },
      {
        heading: "Optimise",
        items: [
          "Search term & keyword reviews",
          "Wasted spend reduction",
          "Budget & bid management",
        ],
      },
      {
        heading: "Convert",
        items: [
          "Landing page briefs: what the page needs to say and do",
          "Conversion audits of your existing pages",
        ],
      },
    ],
  },
  {
    label: "Meta · Facebook & Instagram",
    title: "Paid Social",
    intro:
      "I plan, set up and run your Meta campaigns from first idea to launch to results. Built to put you in front of the right people and bring in leads and sales, not just likes.",
    groups: [
      {
        heading: "Plan",
        items: [
          "Audience analysis & targeting",
          "Competitor landscape",
          "Ad creative direction",
        ],
      },
      {
        heading: "Run",
        items: [
          "Meta campaigns (Facebook & Instagram)",
          "Lead capture & follow-up",
          "Brand campaigns: for awareness and long-term growth",
        ],
      },
    ],
  },
];

// The results block. Edit the numbers and wording here, and the cards build themselves from this list.
const results = [
  { label: "Website traffic", value: "+43%", note: "website users, year on year" },
  { label: "Lead generation", value: "+37%", note: "enquiries, year on year" },
  { label: "Google Ads", value: "-38%", note: "cost per conversion, vs previous period" },
  { label: "Ad efficiency", value: "-24%", note: "paid social spend" },
];

// The two "doors" under the hero. Each one jumps to its part of the page.
const doors = [
  {
    number: "SERVICE 01",
    title: "Websites",
    copy: "One-page and multi-page custom websites, built from scratch. Pay once and own it.",
    href: "#websites",
    cta: "SEE WEBSITES ↓",
  },
  {
    number: "SERVICE 02",
    title: "Paid ads",
    copy: "Google, Facebook and Instagram ads that bring in calls, enquiries and bookings. Works with a new site or the one you've got.",
    href: "#paid-ads",
    cta: "SEE PAID ADS ↓",
  },
];

// The steps for the paid ads service.
const adSteps = [
  [
    "01",
    "AUDIT",
    "I look at your website, your current ads and your goals to find where the quick wins are.",
  ],
  [
    "02",
    "BUILD",
    "I set up the campaigns, tracking and ads, built around the people you want to reach.",
  ],
  [
    "03",
    "RUN",
    "I watch the numbers, cut wasted spend and keep improving what's working.",
  ],
];

const servicesStyles = `
/* ---------- HERO: headline flies in, asterisk spins ---------- */
.services-hero { overflow-x: clip; }
.services-hero h1 .svc-fly {
  display: block;
  font-weight: inherit;
  will-change: transform, opacity;
  animation-duration: 1.1s;
  animation-timing-function: cubic-bezier(.2, .9, .25, 1);
  animation-fill-mode: both;
}
.services-hero h1 .svc-fly-1 { animation-name: svcFlyLeft;  animation-delay: .05s; }
.services-hero h1 .svc-fly-2 { animation-name: svcFlyRight; animation-delay: .25s; }

@keyframes svcFlyLeft {
  0%   { transform: translateX(-120vw) rotate(-10deg) skewX(25deg); opacity: 0; }
  55%  { transform: translateX(2.5vw) rotate(1.5deg) skewX(-6deg); opacity: 1; }
  78%  { transform: translateX(-.8vw) rotate(-.4deg) skewX(2deg); }
  100% { transform: none; opacity: 1; }
}
@keyframes svcFlyRight {
  0%   { transform: translateX(120vw) rotate(10deg) skewX(-25deg); opacity: 0; }
  55%  { transform: translateX(-2.5vw) rotate(-1.5deg) skewX(6deg); opacity: 1; }
  78%  { transform: translateX(.8vw) rotate(.4deg) skewX(-2deg); }
  100% { transform: none; opacity: 1; }
}

.services-lede .asterisk {
  display: inline-block;
  animation: svcSpin 14s linear infinite;
}
@keyframes svcSpin { to { rotate: 360deg; } }

/* ---------- PACKAGES: number stamps down ---------- */
.package .package-number { opacity: 0; }
.package.in-view .package-number {
  animation: pkgStamp .6s cubic-bezier(.34, 1.8, .64, 1) both;
}
@keyframes pkgStamp {
  0%   { opacity: 0; scale: 2.2; rotate: -18deg; }
  100% { opacity: 1; scale: 1;   rotate: 0deg; }
}

/* stagger helper: --i is each list item's position */
.package-list li:nth-child(1) { --i: 0; }
.package-list li:nth-child(2) { --i: 1; }
.package-list li:nth-child(3) { --i: 2; }
.package-list li:nth-child(4) { --i: 3; }
.package-list li:nth-child(5) { --i: 4; }
.package-list li:nth-child(6) { --i: 5; }
.package-list li:nth-child(7) { --i: 6; }

/* inclusions are outlined pills (no fill) that chase the cursor */
.package .package-list ul {
  display: flex;
  flex-wrap: wrap;
  gap: .6rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.package .package-list li {
  position: relative;
  z-index: 2;
  display: inline-block;
  margin: 0;
  padding: .45em 1.1em;
  border: 2px solid currentColor;
  border-radius: 999px;
  background: transparent;
  font-weight: 700;
  font-size: clamp(.85rem, 1.1vw, 1rem);
  line-height: 1.15;
  letter-spacing: .02em;
  list-style: none;
  pointer-events: none;
  user-select: none;
  opacity: 0;
  will-change: transform;
}
.package .package-list li::before,
.package .package-list li::marker { content: none; }

/* SIGNATURE: items get tossed into the box */
.package:not(.package-pink).in-view .package-list li {
  animation: pkgDrop .65s cubic-bezier(.34, 1.56, .64, 1) both;
  animation-delay: calc(.45s + var(--i) * .09s);
}
@keyframes pkgDrop {
  0%   { opacity: 0; translate: 0 -48px; rotate: -4deg; }
  100% { opacity: 1; translate: 0 0;     rotate: 0deg; }
}

/* ONE-PAGE: items glide up, one smooth scroll */
.package-pink.in-view .package-list li {
  animation: pkgGlide .7s cubic-bezier(.2, .9, .25, 1) both;
  animation-delay: calc(.45s + var(--i) * .12s);
}
@keyframes pkgGlide {
  0%   { opacity: 0; translate: 0 36px; }
  100% { opacity: 1; translate: 0 0; }
}

/* ---------- PRICE: marker swipe ---------- */
.price-mark {
  font-weight: 800;
  background: linear-gradient(var(--mark, var(--bp-accent, #ff3d00)), var(--mark, var(--bp-accent, #ff3d00)))
    left 88% / 0% .38em no-repeat;
  transition: background-size .6s cubic-bezier(.7, 0, .2, 1) 1s;
}
.package.in-view .price-mark { background-size: 100% .38em; }
/* pick whatever contrasts best with your pink */
.package-pink { --mark: var(--paper, #f5f2ea); }

/* ---------- BUTTONS: little nudge on hover ---------- */
.package .button-light,
.package .button-dark {
  transition: translate .15s ease-out, rotate .15s ease-out;
}
.package .button-light:hover,
.package .button-dark:hover {
  translate: 0 -3px;
  rotate: -1deg;
}

/* ---------- EXTRAS: more about the one-page offering ---------- */
.svc-extras {
  position: relative;
  padding: clamp(60px, 8vw, 100px) 4vw clamp(70px, 9vw, 110px);
  background: var(--paper, #f5f2ea);
  color: var(--ink, #111);
  border-top: 2px solid var(--ink, #111);
}
.svc-extras-head {
  max-width: 62rem;
  margin: 0 0 clamp(2rem, 5vw, 3.5rem);
}
.svc-extras-head h2 {
  font-family: "Titan One", sans-serif;
  font-weight: 400;
  margin: 1rem 0 0;
  font-size: clamp(2.4rem, 6vw, 5.5rem);
  line-height: .92;
  letter-spacing: -.04em;
  text-transform: uppercase;
}
.svc-extras-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: stretch;
}
.svc-extra {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: clamp(1.5rem, 3vw, 2.5rem);
  border: 3px solid var(--ink, #111);
  box-shadow: 8px 8px 0 var(--ink, #111);
  opacity: 0;
}
.svc-extra:nth-child(1) { background: var(--blue, #2f5bff); color: var(--paper, #f5f2ea); rotate: -1deg; }
.svc-extra:nth-child(2) { background: var(--orange, #ff7a2f); color: var(--ink, #111); rotate: 1deg; }

.svc-extra-label {
  align-self: flex-start;
  padding: .4rem .8rem;
  border: 2px solid currentColor;
  border-radius: 999px;
  font: 500 11px "DM Mono", monospace;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.svc-extra h3 {
  margin: 0;
  font-size: clamp(1.7rem, 3vw, 2.7rem);
  line-height: 1;
  letter-spacing: -.02em;
  text-transform: uppercase;
}
.svc-extra p {
  margin: 0;
  max-width: 34rem;
  font-size: clamp(1rem, 1.3vw, 1.15rem);
  line-height: 1.55;
  font-weight: 600;
}
.svc-extra-tags {
  display: flex;
  flex-wrap: wrap;
  gap: .6rem;
  list-style: none;
  margin: auto 0 0;
  padding: 1rem 0 0;
}
.svc-extra-tags li {
  padding: .45em 1.1em;
  border: 2px solid currentColor;
  border-radius: 999px;
  font-weight: 700;
  font-size: clamp(.8rem, 1vw, .95rem);
  line-height: 1.15;
  letter-spacing: .02em;
}

.svc-extras.in-view .svc-extra {
  animation: svcExtraIn .8s cubic-bezier(.34, 1.4, .64, 1) both;
  animation-delay: calc(.15s + var(--i) * .2s);
}
@keyframes svcExtraIn {
  0%   { opacity: 0; translate: 0 70px; scale: .94; }
  100% { opacity: 1; translate: 0 0;    scale: 1; }
}

@media (max-width: 800px) {
  .svc-extras-grid { grid-template-columns: 1fr; }
  .svc-extra:nth-child(1),
  .svc-extra:nth-child(2) { rotate: 0deg; }
}

/* ---------- PAID ADS: search + social ---------- */
.svc-ads {
  position: relative;
  padding: clamp(60px, 8vw, 100px) 4vw clamp(70px, 9vw, 110px);
  background: var(--paper, #f5f2ea);
  color: var(--ink, #111);
  border-top: 2px solid var(--ink, #111);
}
.svc-ads-head {
  max-width: 62rem;
  margin: 0 0 clamp(2rem, 5vw, 3.5rem);
}
.svc-ads-head h2 {
  font-family: "Titan One", sans-serif;
  font-weight: 400;
  margin: 1rem 0 0;
  font-size: clamp(2.4rem, 6vw, 5.5rem);
  line-height: .92;
  letter-spacing: -.04em;
  text-transform: uppercase;
}
.svc-ads-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: start;
}
.svc-ad {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: clamp(1.5rem, 3vw, 2.5rem);
  border: 3px solid var(--ink, #111);
  box-shadow: 8px 8px 0 var(--ink, #111);
  opacity: 0;
}
.svc-ad:nth-child(1) { background: var(--pink, #ff8fc7); color: var(--ink, #111); rotate: -1deg; }
.svc-ad:nth-child(2) { background: var(--blue, #2f5bff); color: var(--paper, #f5f2ea); rotate: 1deg; }

.svc-ad-label {
  align-self: flex-start;
  padding: .4rem .8rem;
  border: 2px solid currentColor;
  border-radius: 999px;
  font: 500 11px "DM Mono", monospace;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.svc-ad h3 {
  margin: 0;
  font-size: clamp(1.7rem, 3vw, 2.7rem);
  line-height: 1;
  letter-spacing: -.02em;
  text-transform: uppercase;
}
.svc-ad p {
  margin: 0;
  max-width: 34rem;
  font-size: clamp(1rem, 1.3vw, 1.15rem);
  line-height: 1.55;
  font-weight: 600;
}
.svc-ad-groups {
  display: grid;
  gap: 1.4rem;
  margin-top: .6rem;
}
.svc-ad-group h4 {
  margin: 0 0 .7rem;
  padding-top: .9rem;
  border-top: 2px solid currentColor;
  font: 500 11px "DM Mono", monospace;
  letter-spacing: .1em;
  text-transform: uppercase;
}
.svc-ad-group ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: .5rem;
}
.svc-ad-group li {
  display: flex;
  gap: .7rem;
  font-size: .95rem;
  font-weight: 700;
  line-height: 1.45;
}
.svc-ad-group li::before {
  content: "↗";
  font-family: "DM Mono", monospace;
}

.svc-ads.in-view .svc-ad {
  animation: svcAdIn .8s cubic-bezier(.34, 1.4, .64, 1) both;
  animation-delay: calc(.15s + var(--i) * .2s);
}
@keyframes svcAdIn {
  0%   { opacity: 0; translate: 0 70px; scale: .94; }
  100% { opacity: 1; translate: 0 0;    scale: 1; }
}

@media (max-width: 800px) {
  .svc-ads-grid { grid-template-columns: 1fr; }
  .svc-ad:nth-child(1),
  .svc-ad:nth-child(2) { rotate: 0deg; }
}

/* ---------- RESULTS: numbers, not promises ---------- */
.svc-results {
  position: relative;
  padding: clamp(60px, 8vw, 100px) 4vw clamp(70px, 9vw, 110px);
  background: var(--acid, #e4ff5a);
  color: var(--ink, #111);
  border-top: 2px solid var(--ink, #111);
}
.svc-results .section-tag { color: inherit; }
.svc-results-head {
  max-width: 62rem;
  margin: 0 0 clamp(2rem, 5vw, 3.5rem);
}
.svc-results-head h2 {
  font-family: "Titan One", sans-serif;
  font-weight: 400;
  margin: 1rem 0 0;
  font-size: clamp(2.4rem, 6vw, 5.5rem);
  line-height: .92;
  letter-spacing: -.04em;
  text-transform: uppercase;
}
.svc-results-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(1.25rem, 2.5vw, 2rem);
  align-items: stretch;
}
.svc-result {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: clamp(1.25rem, 2vw, 1.75rem);
  border: 3px solid var(--ink, #111);
  box-shadow: 6px 6px 0 var(--ink, #111);
  opacity: 0;
}
.svc-result:nth-child(1) { background: var(--pink, #ff8fc7);   color: var(--ink, #111);   rotate: -1deg; }
.svc-result:nth-child(2) { background: var(--paper, #f5f2ea);  color: var(--ink, #111);   rotate: 1deg; }
.svc-result:nth-child(3) { background: var(--blue, #2f5bff);   color: var(--paper, #f5f2ea); rotate: -1deg; }
.svc-result:nth-child(4) { background: var(--orange, #ff7a2f); color: var(--ink, #111);   rotate: 1deg; }

.svc-result-label {
  align-self: flex-start;
  padding: .4rem .8rem;
  border: 2px solid currentColor;
  border-radius: 999px;
  font: 500 11px "DM Mono", monospace;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.svc-result-value {
  margin: 0;
  font-family: "Titan One", sans-serif;
  font-weight: 400;
  font-size: clamp(3.2rem, 5.5vw, 5.5rem);
  line-height: .9;
  letter-spacing: -.04em;
}
.svc-result-note {
  margin: 0;
  font-size: clamp(.95rem, 1.2vw, 1.1rem);
  line-height: 1.45;
  font-weight: 600;
}

.svc-results.in-view .svc-result {
  animation: svcResultIn .8s cubic-bezier(.34, 1.4, .64, 1) both;
  animation-delay: calc(.15s + var(--i) * .15s);
}
@keyframes svcResultIn {
  0%   { opacity: 0; translate: 0 60px; scale: .94; }
  100% { opacity: 1; translate: 0 0;    scale: 1; }
}

@media (max-width: 1000px) {
  .svc-results-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .svc-results-grid { grid-template-columns: 1fr; }
  .svc-result:nth-child(n) { rotate: 0deg; }
}

/* ---------- RETAINER: "ON CALL." rings, pills drop in and wobble ---------- */
.svc-ring {
  display: inline-block;
  transform-origin: 50% 90%;
}
.retainer.in-view .svc-ring {
  animation: svcRing .9s ease-in-out .6s 2;
}
@keyframes svcRing {
  0%, 100% { rotate: 0deg; }
  15% { rotate: -9deg; }
  30% { rotate: 9deg; }
  45% { rotate: -7deg; }
  60% { rotate: 7deg; }
  75% { rotate: -3deg; }
  90% { rotate: 3deg; }
}

.retainer .pill-row span { display: inline-block; transition: scale .15s ease-out; }
.retainer .pill-row span:nth-child(1) { rotate: -3deg; --d: 0; }
.retainer .pill-row span:nth-child(2) { rotate: 2deg;  --d: 1; }
.retainer .pill-row span:nth-child(3) { rotate: -2deg; --d: 2; }
.retainer:not(.in-view) .pill-row span { opacity: 0; }
.retainer.in-view .pill-row span {
  animation: svcPillDrop .7s cubic-bezier(.34, 1.56, .64, 1) backwards;
  animation-delay: calc(.3s + var(--d) * .15s);
}
@keyframes svcPillDrop {
  0% { opacity: 0; translate: 0 -90px; scale: .8; }
}
.retainer .pill-row span:hover { scale: 1.08; }

/* ---------- PROCESS: steps pop in one by one, LIVE gets a blinking dot ---------- */
.process:not(.in-view) .steps .step { opacity: 0; }
.process .steps .step { transition: translate .2s ease-out, rotate .2s ease-out; }
.process .steps .step:hover { translate: 0 -6px; rotate: -1.5deg; }
.process.in-view .steps .step {
  animation: svcStepPop .7s cubic-bezier(.34, 1.56, .64, 1) backwards;
  animation-delay: calc(.2s + var(--i) * .18s);
}
@keyframes svcStepPop {
  0% { opacity: 0; translate: 0 60px; rotate: 6deg; scale: .9; }
}
.process h2 em::after {
  content: "●";
  display: inline-block;
  margin-left: .2em;
  font-size: .35em;
  vertical-align: super;
  color: var(--bp-accent, #ff3d00);
  animation: svcBlink 1.2s steps(1, end) infinite;
}
@keyframes svcBlink { 50% { opacity: 0; } }

/* ---------- DOORS: pick a service ---------- */
.svc-doors {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1.5rem, 4vw, 3rem);
  padding: clamp(2rem, 5vw, 4rem) 4vw clamp(3rem, 6vw, 5rem);
  background: var(--paper, #f5f2ea);
  color: var(--ink, #111);
}
.svc-door {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: clamp(1.5rem, 3vw, 2.5rem);
  border: 3px solid var(--ink, #111);
  box-shadow: 8px 8px 0 var(--ink, #111);
  color: inherit;
  text-decoration: none;
  transition: translate .2s ease-out, rotate .2s ease-out, box-shadow .2s ease-out;
}
.svc-door:nth-child(1) { background: var(--blue, #2f5bff); color: var(--paper, #f5f2ea); rotate: -1deg; }
.svc-door:nth-child(2) { background: var(--pink, #ff8fc7); color: var(--ink, #111); rotate: 1deg; }
.svc-door:hover,
.svc-door:focus-visible {
  translate: 0 -6px;
  rotate: 0deg;
  box-shadow: 12px 12px 0 var(--ink, #111);
  outline: none;
}
.svc-door:focus-visible { outline: 3px solid var(--ink, #111); outline-offset: 4px; }
.svc-door-label {
  align-self: flex-start;
  padding: .4rem .8rem;
  border: 2px solid currentColor;
  border-radius: 999px;
  font: 500 11px "DM Mono", monospace;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.svc-door h2 {
  margin: 0;
  font-family: "Titan One", sans-serif;
  font-weight: 400;
  font-size: clamp(2.4rem, 5vw, 4.5rem);
  line-height: .95;
  letter-spacing: -.04em;
  text-transform: uppercase;
}
.svc-door p {
  margin: 0;
  max-width: 30rem;
  font-size: clamp(1rem, 1.3vw, 1.15rem);
  line-height: 1.5;
  font-weight: 600;
}
.svc-door-link {
  margin-top: auto;
  padding-top: .5rem;
  font: 500 11px "DM Mono", monospace;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.svc-doors:not(.in-view) .svc-door { opacity: 0; }
.svc-doors.in-view .svc-door {
  animation: svcDoorIn .8s cubic-bezier(.34, 1.4, .64, 1) backwards;
  animation-delay: calc(.1s + var(--i) * .15s);
}
@keyframes svcDoorIn {
  0% { opacity: 0; translate: 0 60px; scale: .94; }
}
@media (max-width: 800px) {
  .svc-doors { grid-template-columns: 1fr; }
  .svc-door:nth-child(1),
  .svc-door:nth-child(2) { rotate: 0deg; }
}

/* ---------- PART DIVIDERS: service 01 / service 02 ---------- */
.svc-part {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem 3rem;
  padding: clamp(2.5rem, 6vw, 4.5rem) 4vw;
  background: var(--ink, #111);
  color: var(--paper, #f5f2ea);
  scroll-margin-top: 4rem;
}
.svc-part .section-tag { display: block; color: inherit; }
.svc-part h2 {
  margin: .8rem 0 0;
  font-family: "Titan One", sans-serif;
  font-weight: 400;
  font-size: clamp(2.8rem, 8vw, 7.5rem);
  line-height: .9;
  letter-spacing: -.04em;
  text-transform: uppercase;
}
.svc-part p {
  margin: 0;
  max-width: 26rem;
  font-size: clamp(1rem, 1.3vw, 1.15rem);
  line-height: 1.5;
  font-weight: 600;
}

/* ---------- PAID ADS: intro line + button ---------- */
.svc-ads-sub {
  margin: 1.2rem 0 0;
  max-width: 36rem;
  font-size: clamp(1rem, 1.4vw, 1.2rem);
  line-height: 1.5;
  font-weight: 600;
}
.svc-ads-cta { margin-top: clamp(2rem, 5vw, 3.5rem); }

/* the ads steps end on RESULTS, so no blinking "live" dot */
.process-ads h2 em::after { content: none; }

/* ---------- Reduced motion: show everything, skip the movement ---------- */
@media (prefers-reduced-motion: reduce) {
  .services-hero h1 .svc-fly,
  .services-lede .asterisk,
  .retainer.in-view .svc-ring,
  .retainer.in-view .pill-row span,
  .process.in-view .steps .step,
  .svc-extras.in-view .svc-extra,
  .svc-ads.in-view .svc-ad,
  .svc-results.in-view .svc-result,
  .svc-doors.in-view .svc-door,
  .process h2 em::after {
    animation: none !important;
  }
  .svc-extra,
  .svc-ad,
  .svc-result { opacity: 1; }
  .package .package-number,
  .package .package-list li {
    opacity: 1;
    animation: none !important;
  }
  .retainer:not(.in-view) .pill-row span,
  .process:not(.in-view) .steps .step,
  .svc-doors:not(.in-view) .svc-door { opacity: 1; }
  .price-mark {
    transition: none;
    background-size: 100% .38em;
  }
  .package .button-light:hover,
  .package .button-dark:hover,
  .svc-door:hover,
  .process .steps .step:hover {
    translate: none;
    rotate: none;
  }
}
`;

export default function Services() {
  const [signatureRef, signatureVisible] = useInView<HTMLElement>(0.3);
  const [onePageRef, onePageVisible] = useInView<HTMLElement>(0.3);
  const [extrasRef, extrasVisible] = useInView<HTMLElement>(0.25);
  const [adsRef, adsVisible] = useInView<HTMLElement>(0.2);
  const [resultsRef, resultsVisible] = useInView<HTMLElement>(0.2);
  const [retainerRef, retainerVisible] = useInView<HTMLElement>(0.4);
  const [processRef, processVisible] = useInView<HTMLElement>(0.3);
  const [doorsRef, doorsVisible] = useInView<HTMLElement>(0.2);
  const [adsProcessRef, adsProcessVisible] = useInView<HTMLElement>(0.3);

  useFollowPills(signatureRef, signatureVisible);
  useFollowPills(onePageRef, onePageVisible);

  return (
    <>
      <style>{servicesStyles}</style>
      <PageMeta
        title="Website + Paid Ads Services | The Boredom Project"
        description="Explore custom-coded websites plus Google and Meta paid ad campaigns. One-off website pricing, optional support and no subscriptions."
      />
      <main>
        <section className="services-hero">
          <span className="section-tag">[ WHAT I DO ]</span>
          <h1>
            <strong className="svc-fly svc-fly-1">GET BUILT.</strong>
            <span className="svc-fly svc-fly-2">GET FOUND.</span>
          </h1>
          <div className="services-lede">
            <p>
              Websites built to show people why your business is worth choosing, and ads to get them
              there. Already have a great site? Keep it. I can run the ads on their own.
            </p>
            <div className="asterisk">✳</div>
          </div>
        </section>

        <section
          ref={doorsRef}
          className={`svc-doors${doorsVisible ? " in-view" : ""}`}
          aria-label="Choose a service"
        >
          {doors.map((door, index) => (
            <a
              className="svc-door"
              href={door.href}
              key={door.title}
              style={{ ["--i" as string]: index }}
            >
              <span className="svc-door-label">{door.number}</span>
              <h2>{door.title}</h2>
              <p>{door.copy}</p>
              <span className="svc-door-link">{door.cta}</span>
            </a>
          ))}
        </section>

        <section
          ref={resultsRef}
          className={`svc-results${resultsVisible ? " in-view" : ""}`}
          aria-label="Website and campaign results"
        >
          <div className="svc-results-head">
            <span className="section-tag">[ RESULTS ]</span>
            <h2>
              NUMBERS,
              <br />
              NOT PROMISES.
            </h2>
          </div>

          <div className="svc-results-grid">
            {results.map((item, index) => (
              <article
                className="svc-result"
                key={item.label}
                style={{ ["--i" as string]: index }}
              >
                <span className="svc-result-label">{item.label}</span>
                <p className="svc-result-value">{item.value}</p>
                <p className="svc-result-note">{item.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="svc-part" id="websites">
          <div>
            <span className="section-tag">[ SERVICE 01 ]</span>
            <h2>Websites</h2>
          </div>
          <p>Custom-built from scratch. Pay once, own it, no subscriptions.</p>
        </section>

        <section
          ref={signatureRef}
          className={`package${signatureVisible ? " in-view" : ""}`}
        >
          <div className="package-number">01</div>
          <div className="package-main">
            <span className="mini-label">THE MAIN EVENT</span>
            <h2>
              THE SIGNATURE
              <br />
              WEBSITE
            </h2>
            <p>
              A fully custom multi-page website for small businesses ready to show up properly
              online. Designed and coded from scratch, with all the personality and none of the
              bloat. Starting from <span className="price-mark">$1099</span>
            </p>
            <a
              href="mailto:hello@theboredomproject.studio?subject=Signature%20Website%20project"
              className="button-light"
            >
              ASK ABOUT YOUR PROJECT <Arrow />
            </a>
          </div>
          <div className="package-list">
            <h3>WHAT'S IN THE BOX</h3>
            <ul>
              <li>Discovery + content direction</li>
              <li>Original visual design</li>
              <li>Up to 3 core pages</li>
              <li>Mobile + desktop build</li>
              <li>Contact and enquiry links</li>
              <li>Basic search setup</li>
              <li>Final site handover</li>
            </ul>
          </div>
        </section>

        <section
          ref={onePageRef}
          className={`package package-pink${onePageVisible ? " in-view" : ""}`}
        >
          <div className="package-number">02</div>
          <div className="package-main">
            <span className="mini-label">SMALL BUT MIGHTY</span>
            <h2>
              THE ONE-PAGE
              <br />
              WONDER
            </h2>
            <p>
              One brilliant scrolling page with everything your customer needs—ideal for new
              ventures, focused offers and businesses that want to keep it beautifully simple.
              Starting at <span className="price-mark">$800</span>
            </p>
            <a
              href="mailto:hello@theboredomproject.studio?subject=One%20Page%20Wonder%20project"
              className="button-dark"
            >
              ASK ABOUT YOUR PROJECT <Arrow />
            </a>
          </div>
          <div className="package-list">
            <h3>WHAT'S IN THE BOX</h3>
            <ul>
              <li>Focused discovery session</li>
              <li>Custom one-page design</li>
              <li>Mobile + desktop build</li>
              <li>Clear call-to-action setup</li>
              <li>Basic search setup</li>
              <li>Final site handover</li>
            </ul>
          </div>
        </section>

        <section
          ref={extrasRef}
          className={`svc-extras${extrasVisible ? " in-view" : ""}`}
          aria-label="More about the one-page website"
        >
          <div className="svc-extras-head">
            <span className="section-tag">[ A LITTLE MORE DETAIL ]</span>
            <h2>
              PRETTY IS GREAT.
              <br />
              FOUND AND BOOKED
              <br />
              IS BETTER.
            </h2>
          </div>

          <div className="svc-extras-grid">
            <article className="svc-extra" style={{ ["--i" as string]: 0 }}>
              <span className="svc-extra-label">FOUND ON GOOGLE</span>
              <h3>Ready to be found.</h3>
              <p>
                Your site is set up so people can find it on Google. All the tagging and tracking
                is done for you, including GA4, so you can see how many people visit and where
                they come from.
              </p>
              <ul className="svc-extra-tags">
                <li>Search setup</li>
                <li>Tagging + tracking</li>
                <li>GA4 website analytics</li>
              </ul>
            </article>

            <article className="svc-extra" style={{ ["--i" as string]: 1 }}>
              <span className="svc-extra-label">BOOKINGS</span>
              <h3>Got a booking system?</h3>
              <p>
                No worries. Your site can link straight to your booking system, so customers go
                from looking to booked in a couple of taps.
              </p>
              <ul className="svc-extra-tags">
                <li>Links to your booking system</li>
                <li>Book buttons where they count</li>
              </ul>
            </article>
          </div>
        </section>

        <section
          ref={retainerRef}
          className={`retainer${retainerVisible ? " in-view" : ""}`}
        >
          <div>
            <span className="section-tag">[ NEED A HAND LATER? ]</span>
            <h2>
              KEEP ME
              <br />
              <span className="svc-ring">ON CALL.</span>
            </h2>
          </div>
          <div className="retainer-copy">
            <p>
              No forced care plan. No monthly fee just for existing. If you need new content, a
              fresh page or a tune-up, you can book support on an optional retainer or one-off
              basis.
            </p>
            <div className="pill-row">
              <span>ONE-OFF EDITS</span>
              <span>OPTIONAL RETAINER</span>
              <span>NO LOCK-IN</span>
            </div>
          </div>
        </section>

        <section className="not-do">
          <span>QUICK HEADS-UP:</span>
          <h2>
            I DON'T BUILD
            <br />
            ECOMMERCE SITES.
          </h2>
          <p>
            I stay in my lane: exceptional, content-led websites for service businesses and
            brilliant independents. If you need a giant online shop, I’m not your person—and that’s
            okay.
          </p>
        </section>

        <section
          ref={processRef}
          className={`process${processVisible ? " in-view" : ""}`}
        >
          <span className="section-tag">[ NICE + SIMPLE ]</span>
          <h2>
            FROM “HELLO”
            <br />
            TO <em>LIVE.</em>
          </h2>
          <div className="steps">
            {[
              [
                "01",
                "CHAT",
                "Tell me about the business, the people and what the site needs to achieve.",
              ],
              [
                "02",
                "CREATE",
                "I shape the strategy, design the look and build the whole thing from scratch.",
              ],
              [
                "03",
                "LAUNCH",
                "We check every detail, go live and package up your shiny new website.",
              ],
            ].map(([number, title, copy], index) => (
              <div
                className="step"
                key={number}
                style={{ ["--i" as string]: index }}
              >
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="svc-part" id="paid-ads">
          <div>
            <span className="section-tag">[ SERVICE 02 ]</span>
            <h2>Paid ads</h2>
          </div>
          <p>Google, Facebook and Instagram ads. With a new site, or with the great one you already have.</p>
        </section>

        <section
          ref={adsRef}
          className={`svc-ads${adsVisible ? " in-view" : ""}`}
          aria-label="Paid advertising services"
        >
          <div className="svc-ads-head">
            <span className="section-tag">[ PAID ADS ]</span>
            <h2>
              LOOKING TO GET FOUND?
              <br />
              PAID ADS CAN HELP!
            </h2>
            <p className="svc-ads-sub">
              Already have a great website? Keep it. I can run the ads on their own, or alongside a
              new build.
            </p>
          </div>

          <div className="svc-ads-grid">
            {adServices.map((service, index) => (
              <article
                className="svc-ad"
                key={service.title}
                style={{ ["--i" as string]: index }}
              >
                <span className="svc-ad-label">{service.label}</span>
                <h3>{service.title}</h3>
                <p>{service.intro}</p>

                <div className="svc-ad-groups">
                  {service.groups.map((group) => (
                    <div className="svc-ad-group" key={group.heading}>
                      <h4>{group.heading}</h4>
                      <ul>
                        {group.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="svc-ads-cta">
            <a
              href="mailto:hello@theboredomproject.studio?subject=Paid%20Ads%20enquiry"
              className="button-dark"
            >
              ASK ABOUT ADS <Arrow />
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
