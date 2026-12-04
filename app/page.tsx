"use client";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import Link from "next/link";
import { Arrow, Footer, PageMeta } from "../components/SiteChrome";
import YawnIntro, { shouldPlayYawn } from "../components/YawnIntro";

// The site screenshots shown in the browsers and phones on the home page.
// They live in /public/studio. If an image can't be found under the first name, the next one is tried,
// so a .png/.jpg mix-up won't leave a blank frame. Swap names or order here whenever you like.
const BROWSER_IMAGES = [
  "/studio/workhorse-thumb.jpg",
  "/studio/workhorse-thumb.png",
  "/studio/vow-edit-thumb.jpg",
  "/studio/vow-edit-thumb.png",
];
const PHONE_IMAGES = [
  "/studio/slurp.png",
  "/studio/boredom-thumb.jpg",
  "/studio/slurp-thumb.jpg",
  "/studio/slurp-thumb.png",
];

// Row 2 is digital campaign examples: a Google search ad in the browser, a Meta (Instagram) ad in the phone.
// Save the images in /public/studio with these names, or change the names here.
// Until the files exist, a "SCREENSHOT COMING SOON" placeholder shows.
const SEARCH_AD_IMAGES = ["/studio/ppc.png", "/studio/ppc.jpg"];
const SOCIAL_AD_IMAGES = ["/studio/pilates.png", "/studio/pilates.jpg"];

function Shot({ srcs, alt, name }: { srcs: string[]; alt: string; name: string }) {
  const [index, setIndex] = useState(0);

  if (index >= srcs.length) {
    return (
      <div className="shot-missing" role="img" aria-label={alt}>
        <strong>{name}</strong>
        <span>SCREENSHOT COMING SOON</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={srcs[index]}
      alt={alt}
      draggable={false}
      onError={() => setIndex((current) => current + 1)}
    />
  );
}

type DeviceShot = { srcs: string[]; alt: string; name: string; tag: string };

// Each concept is one row: a browser and a phone.
// "flip" mirrors the row (phone on the left, browser on the right) so the layout feels staggered.
// Rename the concepts, update the tags and alt text whenever you add the new images.
const concepts: {
  address: string;
  browser: DeviceShot;
  phone: DeviceShot;
  flip: boolean;
  tape?: string;
}[] = [
  {
    address: "concept · the vow edit",
    flip: false,
    tape: "MADE FOR REAL PEOPLE",
    browser: {
      srcs: BROWSER_IMAGES,
      name: "The Vow Edit",
      tag: "CONCEPT · WEDDING CREATOR",
      alt: "Concept website for a wedding content creator, with a soft cream homepage, a large serif headline and a full-width photo of a couple",
    },
    phone: {
      srcs: PHONE_IMAGES,
      name: "Slurp!",
      tag: "CONCEPT · NOODLE BAR",
      alt: "Concept website for a noodle bar, with a bold red homepage and a smiling noodle bowl mascot",
    },
  },
  {
    address: "concept · google search ad",
    flip: true,
    browser: {
      srcs: SEARCH_AD_IMAGES,
      name: "Paid Search",
      tag: "CONCEPT · PAID SEARCH",
      alt: "Concept Google search results page with a paid ad at the top",
    },
    phone: {
      srcs: SOCIAL_AD_IMAGES,
      name: "Paid Social",
      tag: "CONCEPT · PAID SOCIAL",
      alt: "Concept Instagram ad shown on a phone",
    },
  },
];

// Each audience is a pill. Change the colours here whenever you like.
// "home" is where the pill comes to rest: fx is how far across (0 to 1), fy is how far down
// the free space under the title (0 to 1), rot is its resting tilt in degrees.
// "follow" is how quickly it chases the cursor (higher = quicker), so they trail like a little gang.
const audiences = [
  {
    label: "CAFÉS + COFFEE SHOPS + RESTAURANTS",
    color: "var(--acid)",
    home: { fx: 0.04, fy: 0.0, rot: -4 },
    follow: 0.07,
  },
  {
    label: "CREATIVE + CURIOUS THINGS",
    color: "var(--pink)",
    home: { fx: 0.72, fy: 0.27, rot: 3 },
    follow: 0.05,
  },
  {
    label: "PORTFOLIOS + PHOTOGRAPHY + SMM",
    color: "var(--blue)",
    home: { fx: 0.2, fy: 0.55, rot: 2.5 },
    follow: 0.036,
  },
  {
    label: "SALONS + BEAUTY",
    color: "var(--orange)",
    home: { fx: 0.62, fy: 0.82, rot: -3 },
    follow: 0.026,
  },
];

// All the new animation styles live here so this file is the only thing you need to swap.
// Colours fall back to sensible defaults; set --bp-accent / --bp-ink / --bp-paper in your global CSS to match the brand.
const funkStyles = `
/* ---------- HERO: fly in on load ---------- */
.hero { overflow-x: clip; }

.hero h1 .fly-line {
  display: block;
  font-weight: inherit;
  will-change: transform, opacity;
  animation-duration: 1.1s;
  animation-timing-function: cubic-bezier(.2,.9,.25,1);
  animation-fill-mode: both;
}
.hero h1 .fly-1 { animation-name: bpFlyLeft;  animation-delay: .05s; }
.hero h1 .fly-2 { animation-name: bpFlyRight; animation-delay: .22s; }
.hero h1 .fly-3 { animation-name: bpFlyLost;  animation-delay: .42s; animation-duration: 1.4s; }

/* hold the hero fly-in until the yawn opens up the page */
.yawn-waiting .hero h1 .fly-line { animation-play-state: paused; }

@keyframes bpFlyLeft {
  0%   { transform: translateX(-120vw) rotate(-10deg) skewX(25deg); opacity: 0; }
  55%  { transform: translateX(2.5vw) rotate(1.5deg) skewX(-6deg); opacity: 1; }
  78%  { transform: translateX(-.8vw) rotate(-.4deg) skewX(2deg); }
  100% { transform: none; opacity: 1; }
}
@keyframes bpFlyRight {
  0%   { transform: translateX(120vw) rotate(10deg) skewX(-25deg); opacity: 0; }
  55%  { transform: translateX(-2.5vw) rotate(-1.5deg) skewX(6deg); opacity: 1; }
  78%  { transform: translateX(.8vw) rotate(.4deg) skewX(-2deg); }
  100% { transform: none; opacity: 1; }
}
/* "CAN GET LOST." arrives from the far right and lands with a little tumble */
@keyframes bpFlyLost {
  0%   { transform: translate(140vw, -30vh) rotate(24deg) scale(.6); opacity: 0; }
  50%  { transform: translate(-3vw, 1vh) rotate(-7deg) scale(1.06); opacity: 1; }
  70%  { transform: translate(1vw, 0) rotate(3deg) scale(.98); }
  85%  { transform: translate(-.4vw, 0) rotate(-1deg) scale(1.01); }
  100% { transform: none; opacity: 1; }
}

/* ---------- INTRO: "THE BIG IDEA" ---------- */
/* tighter block: trim the vertical space and drop any rules/lines */
.intro.intro-fx {
  position: relative;
  min-height: 0;
  padding-top: clamp(3rem, 6vw, 5.5rem);
  padding-bottom: clamp(3rem, 6vw, 5.5rem);
  border-block: 0;
}
.intro.intro-fx .intro-top { margin-bottom: 0; border: 0; }

/* "100% custom" square stamp: sits in the empty left column and rocks left and right */
.intro-sticker {
  position: absolute;
  left: 4.5%;
  top: 50%;
  translate: 0 -50%;
  width: clamp(7rem, 11vw, 11rem);
  aspect-ratio: 1 / 1;
  display: grid;
  place-items: center;
  text-align: center;
  font-weight: 900;
  font-size: clamp(.95rem, 1.5vw, 1.5rem);
  line-height: 1;
  letter-spacing: .02em;
  color: var(--bp-ink, #111);
  background: var(--pink, #ff8fc7);
  border: 4px solid var(--bp-paper, #f5f2ea);
  border-radius: 0;
  rotate: -12deg;
  scale: 0;
  pointer-events: none;
  z-index: 2;
}
.intro-sticker::before {
  content: "";
  position: absolute;
  inset: 8px;
  border: 2px dashed var(--bp-ink, #111);
}
.intro.in-view .intro-sticker {
  animation:
    bpStickerPop .8s cubic-bezier(.3,1.6,.5,1) 1.1s both,
    bpTilt 3.2s ease-in-out 1.9s infinite alternate;
}
@keyframes bpStickerPop {
  0%   { scale: 0; }
  100% { scale: 1; }
}
/* rocks between -12deg and +12deg, never a full turn */
@keyframes bpTilt {
  0%   { rotate: -12deg; }
  100% { rotate: 12deg; }
}

/* ---------- INTRO: copy in the left column ---------- */
.intro-left { min-width: 0; }
.intro-note {
  max-width: 25rem;
  margin-top: clamp(1.5rem, 4vw, 3rem);
}
.intro-note-lede {
  margin: 0 0 1.25rem;
  font-family: "Titan One", sans-serif;
  font-weight: 400;
  font-size: clamp(1.5rem, 2.4vw, 2.3rem);
  line-height: 1.05;
  letter-spacing: -.02em;
  text-transform: uppercase;
}
.intro-note-body {
  margin: 0;
  font-size: clamp(1rem, 1.3vw, 1.2rem);
  line-height: 1.5;
  font-weight: 600;
}
.intro-note-body .hl { color: var(--pink, #ff8fc7); }

/* the stamp sits under the copy and keeps its rocking animation */
.intro-note-stamp {
  position: relative;
  height: clamp(8rem, 12vw, 11rem);
  margin-top: 2rem;
}
.intro-note-stamp .intro-sticker {
  left: .5rem;
  top: auto;
  bottom: 0;
  translate: none;
}

/* no room for the stamp once the layout stacks */
@media (max-width: 900px) {
  .intro-sticker,
  .intro-note-stamp { display: none; }
}

/* ---------- DEVICES: browsers and phones, pinned to the wall ---------- */
.devices {
  position: relative;
  padding: clamp(48px, 6vw, 80px) 4vw clamp(60px, 7vw, 90px);
  background: var(--paper);
}
.devices-stage {
  --tx: 0;
  --ty: 0;
  position: relative;
  max-width: 1080px;
  margin: 0 auto;
  padding-bottom: clamp(2.5rem, 5vw, 4rem);
  perspective: 1400px;
}
/* space between one concept row and the next */
.devices-stage + .devices-stage { margin-top: clamp(1rem, 3vw, 2rem); }

.devices-tilt {
  position: relative;
  transform-style: preserve-3d;
  transform: rotateY(calc(var(--tx) * 7deg)) rotateX(calc(var(--ty) * -5deg));
  transition: transform .3s ease-out;
}
.device { margin: 0; position: relative; opacity: 0; }
.device-frame {
  box-shadow: calc(8px - var(--tx) * 10px) calc(8px - var(--ty) * 10px) 0 var(--ink);
  transition: box-shadow .3s ease-out;
}
.device-float { animation: devFloat 6s ease-in-out infinite alternate; }
.phone .device-float { animation-duration: 5s; animation-delay: -2s; }
@keyframes devFloat { from { translate: 0 0; } to { translate: 0 -8px; } }

/* the screenshot drifts a touch against its frame, so it feels like it has depth */
.device img {
  translate: calc(var(--tx) * -6px) calc(var(--ty) * -4px);
  scale: 1;
  transition: translate .3s ease-out;
}

.browser { width: 70%; rotate: -2.5deg; }
.browser .device-frame { background: var(--paper); border: 2px solid var(--ink); }
.browser-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  background: var(--ink);
  color: var(--paper);
}
.browser-dots { display: flex; gap: 6px; }
.browser-dots i { width: 9px; height: 9px; border-radius: 50%; background: var(--paper); opacity: .45; display: block; }
.browser-address {
  flex: 1;
  min-width: 0;
  padding: 4px 10px;
  border-radius: 99px;
  background: rgba(246, 242, 233, .14);
  font: 500 10px "DM Mono", monospace;
  letter-spacing: .04em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.browser-screen { overflow: hidden; background: var(--paper); }
.browser-screen img { width: 100%; height: auto; display: block; }
/* keeps the "coming soon" placeholder a sensible size when there's no image yet */
.browser-screen .shot-missing { min-height: 0; aspect-ratio: 16 / 10; }

.phone { position: absolute; right: 8%; bottom: -2.5rem; width: 24%; rotate: 5deg; translate: 0 0 70px; }
.phone .device-frame {
  position: relative;
  padding: 8px;
  background: var(--ink);
  border: 2px solid var(--ink);
  border-radius: 30px;
}
.phone-notch {
  position: absolute;
  top: 13px;
  left: 50%;
  width: 30%;
  height: 7px;
  border-radius: 99px;
  background: rgba(246, 242, 233, .25);
  transform: translateX(-50%);
  z-index: 2;
}
.phone-screen { aspect-ratio: 9 / 16; border-radius: 22px; overflow: hidden; background: var(--paper); }
.phone-screen img { width: 100%; height: 100%; object-fit: cover; object-position: 72% 50%; display: block; }

.device-tag {
  position: absolute;
  z-index: 3;
  padding: 6px 10px;
  border: 2px solid var(--ink);
  background: var(--paper);
  box-shadow: 3px 3px 0 var(--ink);
  font: 500 10px "DM Mono", monospace;
  letter-spacing: .06em;
  white-space: nowrap;
}
.browser .device-tag { top: -14px; left: 14px; rotate: -3deg; }
.phone .device-tag { top: -16px; right: -10px; rotate: 4deg; }

.devices .tape-one {
  left: 6%;
  right: auto;
  bottom: -1.4rem;
  translate: 0 0 100px;
  transform: rotate(-5deg);
  opacity: 0;
}

.devices-stage.in-view .browser { animation: devBrowserIn .9s cubic-bezier(.34, 1.4, .64, 1) both; }
.devices-stage.in-view .phone { animation: devPhoneIn .9s .2s cubic-bezier(.34, 1.56, .64, 1) both; }
.devices-stage.in-view .tape-one { animation: devTapeIn .5s .55s cubic-bezier(.34, 2, .64, 1) both; }
@keyframes devBrowserIn {
  0%   { opacity: 0; translate: 0 140px 0; rotate: -9deg; scale: .85; }
  100% { opacity: 1; translate: 0 0 0; rotate: -2.5deg; scale: 1; }
}
@keyframes devPhoneIn {
  0%   { opacity: 0; translate: 0 220px 70px; rotate: 14deg; scale: .8; }
  100% { opacity: 1; translate: 0 0 70px; rotate: 5deg; scale: 1; }
}
@keyframes devTapeIn {
  0%   { opacity: 0; scale: 1.8; }
  100% { opacity: 1; scale: 1; }
}

/* mirrored row: phone on the left, browser on the right, tilted the other way */
.devices-stage.flip .browser { margin-left: auto; rotate: 2.5deg; }
.devices-stage.flip .phone { right: auto; left: 8%; rotate: -5deg; }
.devices-stage.flip .browser .device-tag { left: auto; right: 14px; rotate: 3deg; }
.devices-stage.flip .phone .device-tag { right: auto; left: -10px; rotate: -4deg; }
.devices-stage.flip.in-view .browser { animation-name: devBrowserInFlip; }
.devices-stage.flip.in-view .phone { animation-name: devPhoneInFlip; }
@keyframes devBrowserInFlip {
  0%   { opacity: 0; translate: 0 140px 0; rotate: 9deg; scale: .85; }
  100% { opacity: 1; translate: 0 0 0; rotate: 2.5deg; scale: 1; }
}
@keyframes devPhoneInFlip {
  0%   { opacity: 0; translate: 0 220px 70px; rotate: -14deg; scale: .8; }
  100% { opacity: 1; translate: 0 0 70px; rotate: -5deg; scale: 1; }
}

.shot-missing {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: .6rem;
  padding: 1.5rem;
  background: repeating-linear-gradient(135deg, #f1ede2, #f1ede2 14px, #e6e1d2 14px, #e6e1d2 28px);
  color: #111;
}
.shot-missing strong { font-size: clamp(1.1rem, 2.4vw, 1.8rem); line-height: 1; }
.shot-missing span { font: 500 10px "DM Mono", monospace; letter-spacing: .08em; }

@media (max-width: 800px) {
  .devices-tilt { transform: none; }
  .browser { width: 92%; }
  .phone { width: 38%; right: 2%; bottom: -2rem; }
  .devices-stage.flip .phone { right: auto; left: 2%; }
  .devices-stage { padding-bottom: 3.5rem; }
}

@media (prefers-reduced-motion: reduce) {
  .devices .device, .devices .tape-one { opacity: 1; animation: none !important; }
  .device-float { animation: none; }
  .devices-tilt { transform: none; }
}

@media (prefers-reduced-motion: reduce) {
  .hero h1 .fly-line,
  .intro-sticker {
    animation: none !important;
  }
  .intro-sticker { scale: 1; }
}

/* ---------- IS THIS YOU?: falling pills that follow the cursor ---------- */
/* Default (phones, reduced motion, before JS runs): a plain, readable stack of pills. */
.pill-zone {
  position: relative;
  overflow: hidden;
  padding: clamp(60px, 8vw, 100px) 4vw clamp(60px, 8vw, 100px);
  background: var(--paper, #f5f2ea);
  color: var(--ink, #111);
}
.pill-zone .for-you-title {
  position: relative;
  z-index: 1;
  margin-bottom: clamp(2rem, 5vw, 3.5rem);
}
.pill-zone .for-you-title {
  flex-wrap: wrap;
}
.pill-zone .for-you-title h2 {
  margin-bottom: 0;
}
/* small plain note under the heading, lined up with the big text */
.pill-zone .for-you-note {
  flex-basis: 100%;
  width: 70%;
  max-width: 36rem;
  margin: clamp(1.25rem, 3vw, 2rem) 0 0 auto;
  color: #000;
  font-family: "Manrope", sans-serif;
  font-size: clamp(.95rem, 1.3vw, 1.15rem);
  font-weight: 600;
  line-height: 1.5;
}
@media (max-width: 800px) {
  .pill-zone .for-you-note {
    width: 100%;
    max-width: none;
    margin-left: 0;
  }
}

.pill-field {
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: .8rem;
}
.pill {
  display: inline-block;
  padding: .55em 1.4em;
  border: 3px solid var(--ink, #111);
  border-radius: 999px;
  background: var(--pill, #ff7a2f);
  color: var(--ink, #111);
  box-shadow: 4px 4px 0 var(--ink, #111);
  font-weight: 800;
  font-size: clamp(1rem, 2.6vw, 2.2rem);
  line-height: 1.1;
  letter-spacing: .02em;
  user-select: none;
}

/* Animated mode: the pills sit over the whole section and are moved by script. */
.pill-zone.is-animated {
  min-height: clamp(40rem, 110vh, 60rem);
}
.pill-zone.is-animated .pill-field {
  position: absolute;
  inset: 0;
  display: block;
  pointer-events: none;
}
.pill-zone.is-animated .pill {
  position: absolute;
  left: 0;
  top: 0;
  opacity: 0;
  white-space: nowrap;
  will-change: transform;
}
`;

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

// One row of the showcase: a browser and a phone. Each row tracks its own scroll-in and mouse tilt,
// so the next row animates when you reach it rather than all at once.
function DeviceStage({
  address,
  browser,
  phone,
  flip,
  tape,
}: {
  address: string;
  browser: DeviceShot;
  phone: DeviceShot;
  flip: boolean;
  tape?: string;
}) {
  const [stageRef, visible] = useInView<HTMLDivElement>(0.2);

  // The browser and phone lean towards the mouse. Touch screens skip this.
  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    stage.style.setProperty("--tx", x.toFixed(3));
    stage.style.setProperty("--ty", y.toFixed(3));
  }

  function handleLeave() {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty("--tx", "0");
    stage.style.setProperty("--ty", "0");
  }

  return (
    <div
      ref={stageRef}
      className={`devices-stage${flip ? " flip" : ""}${visible ? " in-view" : ""}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className="devices-tilt">
        <figure className="device browser">
          <div className="device-float">
            <div className="device-frame">
              <div className="browser-bar" aria-hidden="true">
                <span className="browser-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="browser-address">{address}</span>
              </div>
              <div className="browser-screen">
                <Shot srcs={browser.srcs} alt={browser.alt} name={browser.name} />
              </div>
            </div>
          </div>
          <figcaption className="device-tag">{browser.tag}</figcaption>
        </figure>

        <figure className="device phone">
          <div className="device-float">
            <div className="device-frame">
              <span className="phone-notch" aria-hidden="true" />
              <div className="phone-screen">
                <Shot srcs={phone.srcs} alt={phone.alt} name={phone.name} />
              </div>
            </div>
          </div>
          <figcaption className="device-tag">{phone.tag}</figcaption>
        </figure>

        {tape && <div className="tape tape-one">{tape}</div>}
      </div>
    </div>
  );
}

export default function Home() {
  const [intro, setIntro] = useState<"playing" | "revealing" | "done">("done");

  // "The big idea" section: the stamp pops in once it scrolls into view.
  const [introRef, introVisible] = useInView<HTMLElement>(0.2);

  useEffect(() => {
    if (shouldPlayYawn()) {
      setIntro("playing");
    }
  }, []);

  // "Is this you?" pills.
  const [zoneRef, zoneVisible] = useInView<HTMLElement>(0.25);
  const titleRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [pillsAnimated, setPillsAnimated] = useState(false);

  // Phones and reduced-motion users get the plain stack instead.
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 800px)");
    const check = () => setPillsAnimated(!reducedMotion.matches && !small.matches);

    check();
    reducedMotion.addEventListener?.("change", check);
    small.addEventListener?.("change", check);
    return () => {
      reducedMotion.removeEventListener?.("change", check);
      small.removeEventListener?.("change", check);
    };
  }, []);

  // Drop the pills in once the section is on screen, then let them chase the cursor.
  useEffect(() => {
    const zone = zoneRef.current;
    const title = titleRef.current;
    if (!pillsAnimated || !zoneVisible || !zone || !title) return;

    const els = pillRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (els.length !== audiences.length) return;

    type Pill = {
      el: HTMLDivElement;
      w: number;
      h: number;
      hx: number;
      hy: number;
      hrot: number;
      ox: number;
      oy: number;
      follow: number;
      x: number;
      y: number;
      vy: number;
      rot: number;
      state: "waiting" | "falling" | "landed";
    };

    const clamp = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(max, value));

    const pills: Pill[] = els.map((el, i) => {
      const angle = i * ((Math.PI * 2) / els.length) + 0.6;
      return {
        el,
        w: 0,
        h: 0,
        hx: 0,
        hy: 0,
        hrot: audiences[i].home.rot,
        // each pill hangs around the cursor at its own spot, so they don't pile up
        ox: Math.cos(angle) * 90,
        oy: Math.sin(angle) * 60,
        follow: audiences[i].follow,
        x: 0,
        y: 0,
        vy: 0,
        rot: audiences[i].home.rot,
        state: "waiting",
      };
    });

    let width = 0;
    let height = 0;

    // Works out where each pill rests. Runs on load and whenever the window resizes.
    const measure = () => {
      width = zone.clientWidth;
      height = zone.clientHeight;
      const titleBottom = title.offsetTop + title.offsetHeight;

      pills.forEach((pill, i) => {
        pill.w = pill.el.offsetWidth;
        pill.h = pill.el.offsetHeight;
        const home = audiences[i].home;
        const freeHeight = Math.max(height - titleBottom - pill.h - 40, 0);
        pill.hx = home.fx * Math.max(width - pill.w, 0);
        pill.hy = titleBottom + 20 + home.fy * freeHeight;
      });
    };

    measure();

    // Start every pill above the top of the section (hidden), then reveal it.
    pills.forEach((pill) => {
      pill.x = pill.hx;
      pill.y = -pill.h - 80;
      pill.el.style.transform = `translate3d(${pill.x}px, ${pill.y}px, 0) rotate(${pill.rot}deg)`;
      pill.el.style.opacity = "1";
    });

    const pointer = { x: 0, y: 0, inside: false };

    const onMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
    };

    zone.addEventListener("pointermove", onMove);
    zone.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);

    const start = performance.now();
    let last = start;
    let frame = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.667, 2.5);
      last = now;
      const rect = zone.getBoundingClientRect();

      pills.forEach((pill, i) => {
        if (pill.state === "waiting") {
          // staggered: one pill every 220ms
          if (now - start < i * 220) return;
          pill.state = "falling";
        }

        if (pill.state === "falling") {
          pill.vy += 0.9 * dt;
          pill.y += pill.vy * dt;
          pill.x = pill.hx;
          pill.rot += (pill.hrot - pill.rot) * 0.1 * dt;

          if (pill.y >= pill.hy) {
            pill.y = pill.hy;
            if (pill.vy > 6) {
              pill.vy = -pill.vy * 0.38; // a little bounce
            } else {
              pill.vy = 0;
              pill.state = "landed";
            }
          }
        } else {
          let targetX = pill.hx;
          let targetY = pill.hy;

          if (pointer.inside) {
            const px = pointer.x - rect.left;
            const py = pointer.y - rect.top;
            targetX = clamp(px - pill.w / 2 + pill.ox, 0, width - pill.w);
            targetY = clamp(py - pill.h / 2 + pill.oy, 0, height - pill.h);
          }

          const ease = 1 - Math.pow(1 - pill.follow, dt);
          const previousX = pill.x;
          pill.x += (targetX - pill.x) * ease;
          pill.y += (targetY - pill.y) * ease;

          // lean into the direction of travel
          const lean = clamp((pill.x - previousX) * 1.4, -14, 14);
          pill.rot += (pill.hrot + lean - pill.rot) * 0.15 * dt;
        }

        pill.el.style.transform = `translate3d(${pill.x}px, ${pill.y}px, 0) rotate(${pill.rot}deg)`;
      });

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      zone.removeEventListener("pointermove", onMove);
      zone.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
      pills.forEach((pill) => {
        pill.el.style.transform = "";
        pill.el.style.opacity = "";
      });
    };
  }, [pillsAnimated, zoneVisible, zoneRef]);

  return (
    <>
      <style>{funkStyles}</style>
      <PageMeta
        title="The Boredom Project | Custom Websites + Paid Ads for Small Businesses"
        description="Personality-packed custom websites and paid ads for cafés, salons, home services and independent businesses. One-off website pricing, no subscriptions and no hidden fees."
      />
      <main className={intro === "playing" ? "yawn-waiting" : undefined}>
        <section className="hero">
          <div className="hero-kicker">WEBSITES + PAID ADS FOR GOOD SMALL BUSINESSES</div>
          <h1>
            <strong className="fly-line fly-1">BORING</strong>
            <strong className="fly-line fly-2">WEBSITES</strong>
            <span className="fly-line fly-3">CAN GET LOST.</span>
          </h1>
          <div className="hero-bottom">
            <p>
              Custom-built, personality-packed websites and paid ads for independent businesses who refuse to
              blend in. Built in Sydney by a creative and curious human who loves coffee, cats and a good pun.
            </p>
            <Link href="/services" className="round-link" aria-label="See our services">
              SEE
              <br />
              SERVICES <Arrow />
            </Link>
          </div>
          <div className="scribble star-one">✳</div>
          <div className="scribble note-one">
            NO TEMPLATES
            <br />
            ALLOWED!
          </div>
        </section>

        <section
          ref={introRef}
          className={`intro intro-fx${introVisible ? " in-view" : ""}`}
        >
          <div className="intro-top">
            <div className="intro-left">
              <div className="section-tag">[ THE BIG IDEA ]</div>
              <div className="intro-note">
                <p className="intro-note-lede">
                  Bringing your business to life through funky websites designed to sell your story.
                </p>
                <p className="intro-note-body">
                  Need more visibility in the market?{" "}
                  <span className="hl">I run paid ads for that too.</span>
                </p>
                <div className="intro-note-stamp">
                  <div className="intro-sticker" aria-hidden="true">
                    100%
                    <br />
                    CUSTOM
                  </div>
                </div>
              </div>
            </div>
            <div className="intro-copy">
              <h2>
                YOUR BUSINESS ISN&apos;T
                <br />
                OFF-THE-SHELF.
              </h2>
              <p>
                So why should your website or your ads be? The Boredom Project builds custom websites and runs paid ad campaigns around
                your style, your story and your customers. No weird subscriptions. No
                unnecessary nonsense.
              </p>
              <Link href="/services" className="text-link">
                HOW IT WORKS <Arrow />
              </Link>
            </div>
          </div>
        </section>

        <section
          ref={zoneRef}
          className={`for-you pill-zone${pillsAnimated ? " is-animated" : ""}`}
        >
          <div className="for-you-title" ref={titleRef}>
            <span className="section-tag">[ IS THIS YOU? ]</span>
            <h2>
              SMALL BUSINESS.
              <br />
              <em>BIG ENERGY.</em>
            </h2>
            <p className="for-you-note">
              Some of the industries I work with to bring ideas to life: cafés, restaurants,
              salons, photographers, social media managers, home services and independent creatives.
            </p>
          </div>
          <div className="pill-field" role="list">
            {audiences.map((item, index) => (
              <div
                className="pill"
                role="listitem"
                key={item.label}
                ref={(el) => {
                  pillRefs.current[index] = el;
                }}
                style={{ "--pill": item.color } as CSSProperties}
              >
                {item.label}
              </div>
            ))}
          </div>
        </section>

        <section className="devices" aria-label="Websites and ad campaigns by The Boredom Project">
          {concepts.map((concept) => (
            <DeviceStage key={concept.browser.name} {...concept} />
          ))}
        </section>

        <section className="truth">
          <div className="truth-badge">
            THE
            <br />
            TRUTH
          </div>
          <h2>
            YOUR WEBSITE SHOULD
            <br />
            WORK HARD.{" "}
            <span>
              NOT COST
              <br />
              YOU FOREVER.
            </span>
          </h2>
          <p>
            You pay for the build. You own the finished website. If you want help later, book it
            when you need it. That&apos;s it. Radical, apparently.
          </p>
          <Link href="/contact" className="button-dark">
            TELL ME YOUR IDEA <Arrow />
          </Link>
        </section>

        <section className="price-promise">
          <div className="price-heading">
            <span className="section-tag">[ NO SURPRISES ]</span>
            <h2>
              STARTING FROM
              <br />
              <strong>$800</strong>
            </h2>
          </div>
          <div className="price-details">
            <div className="one-off-stamp">
              ONE-OFF
              <br />
              PAYMENT
            </div>
            <p>
              One-page websites start from $800. Multi-page websites start from $1099. You pay once
              for the build, plus your own domain name.
            </p>
            <small>
              Your domain name is your website address, like www.yourbusiness.com.au. You buy it
              directly, so it&apos;s always yours.
            </small>
            <div className="price-promises">
              <span>NO SUBSCRIPTIONS</span>
              <span>NO HIDDEN FEES</span>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      {intro !== "done" && (
        <YawnIntro
          onReveal={() => setIntro((current) => (current === "playing" ? "revealing" : current))}
          onDone={() => setIntro("done")}
        />
      )}
    </>
  );
}
