// The motion kit: what every drawn scene is made of, shared by the presets (styles/*.mjs) and project motion scenes.
// Node side: text helpers and `frame`, which wraps a scene's parts in a HyperFrames composition.
// Browser side: RUNTIME, the `K` primitives every composition script can call on its paused timeline `tl`.
// Everything is a function of timeline time (no timers, no randomness), so a seek always lands on the same frame.

/** Escapes text for HTML content and for a quoted attribute. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** CSS for a display or body voice of the preset `T` at `size` px. */
export const disp = (T, size, lh = T.lh ?? 1.04) =>
    `font:${T.dw} ${size}px/${lh} '${T.display}';letter-spacing:${T.tr};${T.wide ? 'font-stretch:112%;' : ''}`;
export const body = (T, size, w = 400, lh = 1.3) => `font:${w} ${size}px/${lh} '${T.body}'`;

/** Icons drawn in one 24 px grid and one stroke: a state is never carried by color alone. */
export const ICON = {
    check: '<path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    arrow: '<path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" fill="currentColor"/>',
    new: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" fill="currentColor"/>',
    before: '<path d="M4 12a8 8 0 1 0 2.3-5.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 8v4l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    progress: '<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    sort: '<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    doc: '<path d="M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
    wave: '<path d="M4 10v4 M8 7v10 M12 4v16 M16 7v10 M20 10v4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 10l5-3v10l-5-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z M3 13l9 5 9-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    play: '<path d="M8 5l11 7-11 7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    user: '<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    server: '<rect x="4" y="4" width="16" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="13" width="16" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 7.5h.01M8 16.5h.01" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/>',
};
/** Any other name comes from Lucide (lucide.dev/icons, same 24 px grid), drawn with the kit's round 2 px stroke. */
const LUCIDE = join(import.meta.dirname, '..', '..', 'node_modules', 'lucide-static', 'icons');
function lucide(name) {
    const file = join(LUCIDE, `${name}.svg`);
    if (!/^[a-z0-9-]+$/.test(String(name)) || !existsSync(file)) return null;
    const inner = readFileSync(file, 'utf8').match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1].replace(/\s+/g, ' ').trim();
    return `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
}
export const hasIcon = (name) => name in ICON || lucide(name) !== null;
export function icon(name, size, extra = '') {
    const drawing = ICON[name] ?? lucide(name);
    if (drawing === null) throw new Error(`unknown icon "${name}": use ${Object.keys(ICON).join(', ')} or a Lucide name (lucide.dev/icons)`);
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" style="flex:none;display:block" ${extra}>${drawing}</svg>`;
}

/** @font-face rules for the preset's variable fonts, served from the composition's assets/fonts/. */
export const fontFaces = (fonts) => fonts.map((f) =>
    `@font-face { font-family: '${f.family}'; font-weight: 100 900;${f.italic ? ' font-style: italic;' : ''}${f.stretch ? ` font-stretch: ${f.stretch};` : ''} src: url('assets/fonts/${f.file}') format('woff2'); }`).join('\n    ');

/** Back-compatible helper for motion.mjs: fades and slides `sel` in at `t` with the preset's ease. */
export const enter = (sel, t, from = { opacity: 0, y: 24 }) => `K.in(tl, ${JSON.stringify(sel)}, ${t}, ${JSON.stringify(from)});`;

/**
 * How a scene's content leaves, in the last EXIT seconds of its tail: the preset's `exit`, or its entrance mirrored at
 * half the distance. The ground stays, so two scenes of one preset meet on it.
 */
export const EXIT = 0.3;
export function exitOf(S) {
    if (S.exit) return S.exit;
    const { y, x, scale } = S.transition ?? {};
    return { opacity: 0, ...(y ? { y: -y / 2 } : {}), ...(x ? { x: -x / 2 } : {}), ...(scale ? { scale } : {}) };
}
/** GSAP code for that exit on `sel`, from the rest state so a seek to any frame lands the same. */
export const exitTween = (S, sel, dur) =>
    `tl.fromTo("${sel}", { opacity: 1, x: 0, y: 0, scale: 1 }, { ...${JSON.stringify(exitOf(S))}, duration: ${EXIT}, ease: "power2.in", immediateRender: false }, ${Math.round((dur - EXIT) * 100) / 100});`;

/** Browser code: the K primitives. Needs `T` (tokens, ease, dur) and `LANG` defined before it. */
export const RUNTIME = `
    const K = {
      // Format a number in the video's language.
      nf: (v, d = 0) => Number(v).toLocaleString(LANG, { minimumFractionDigits: d, maximumFractionDigits: d }),
      // Fade and slide in with the preset's ease and duration.
      in: (tl, el, t, from = { opacity: 0, y: 28 }) => tl.fromTo(el, from, { opacity: 1, y: 0, x: 0, scale: 1, duration: T.dur, ease: T.ease }, t),
      // Draw a stroke (DrawSVGPlugin); a and b select a range ("20% 35%") for donut slices.
      draw: (tl, el, t, dur = 0.8, ease = "power2.inOut", a = "0%", b = "100%") => tl.fromTo(el, { drawSVG: a }, { drawSVG: b, duration: dur, ease }, t),
      // Count a number from a to b; fmt formats the value (default: locale integer).
      count: (tl, el, a, b, t, dur = 1, fmt, ease = "power2.out") => {
        const node = typeof el === "string" ? document.querySelector(el) : el;
        const f = fmt || ((v) => Math.round(v).toLocaleString(LANG));
        const o = { v: a }; node.textContent = f(a);
        return tl.to(o, { v: b, duration: dur, ease, onUpdate: () => { node.textContent = f(o.v); } }, t);
      },
      // Words or letters rise from behind a mask (SplitText). A display line-height is tighter than the glyphs, so each
      // mask gets room below for descenders (g, y, p) and gives the same space back, leaving the layout as it was.
      room: (s) => { gsap.set(s.masks, { paddingBottom: "0.2em", marginBottom: "-0.2em" }); return s; },
      words: (tl, el, t, stagger = 0.07) => { const s = K.room(new SplitText(el, { type: "words", mask: "words" })); tl.from(s.words, { yPercent: 135, duration: T.dur * 1.4, ease: T.ease, stagger }, t); return s; },
      chars: (tl, el, t, stagger = 0.025) => { const s = K.room(new SplitText(el, { type: "chars", mask: "chars" })); tl.from(s.chars, { yPercent: 130, duration: T.dur * 1.2, ease: T.ease, stagger }, t); return s; },
      // Reveal left to right with a clip.
      wipe: (tl, el, t, dur = 0.6, ease = "power2.inOut") => tl.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: dur, ease }, t),
      // Drive f(p), p from 0 to 1: several things tied to one value (a line, its dot, its label) stay in sync.
      drive: (tl, f, t, dur, ease = "none") => { const o = { p: 0 }; f(0); return tl.to(o, { p: 1, duration: dur, ease, onUpdate: () => f(o.p) }, t); },
      // Send el along an SVG path (MotionPathPlugin), visible for the trip only: a signal going from one node to the next.
      travel: (tl, el, path, t, dur = 0.8, ease = "power1.inOut") => {
        tl.to(el, { opacity: 1, duration: 0.1 }, t);
        tl.fromTo(el, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start: 0, end: 0 } },
          { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start: 0, end: 1 }, duration: dur, ease, immediateRender: false }, t);
        return tl.to(el, { opacity: 0, duration: 0.1 }, t + dur);
      },
      // Keep an HTML text within max px: shrink down to min, then wrap in two lines. Runs again when fonts load.
      fit: (sel, max, min) => {
        const run = () => {
          const el = document.querySelector(sel); if (!el) return;
          const size = Number(el.dataset.size ?? (el.dataset.size = parseFloat(getComputedStyle(el).fontSize)));
          el.style.fontSize = size + "px"; el.style.whiteSpace = "nowrap";
          const w = el.scrollWidth; if (w <= max) return;
          const s = Math.floor(size * max / w);
          if (s >= min) { el.style.fontSize = s + "px"; return; }
          el.style.fontSize = min + "px"; el.style.whiteSpace = "normal"; el.style.maxWidth = max + "px"; el.style.textWrap = "balance";
        };
        run(); document.fonts?.ready.then(run);
      },
    };`;

/**
 * The frame of every drawn scene: the preset's ground and art, a 1920x1080 SVG stage for `svg`, an HTML layer for
 * `html` (and `extra`), and the scene script on a paused timeline with T, LANG and K in scope. The content enters
 * inside the lead and leaves inside the tail, except in the `last` scene, which holds its final frame.
 */
export function frame(S, T, id, dur, { svg = '', html = '', script = '', extra = '', style = '', last = false }, lang = 'en-US') {
    const art = S.art ? S.art(T, id, dur) : { html: '', script: '' };
    const tokens = { ...T, fonts: undefined };
    return `<template>
  <style>
    ${fontFaces(S.fonts)}
    #root { position: absolute; inset: 0; overflow: hidden; background: ${T.bg}; color: ${T.ink}; font-family: '${T.body}', sans-serif; font-variant-numeric: tabular-nums; }
    #root * { box-sizing: border-box; }
    #${id}-stage { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; overflow: visible; }
    #${id}-html { position: absolute; inset: 0; }
    text { font-family: '${T.body}', sans-serif; }
    ${S.css ? S.css(T) : ''}
    ${style}
  </style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080">
    <div id="${id}-art" style="position:absolute;inset:0">${art.html}</div>
    <div id="${id}-in" style="position:absolute;inset:0">
      <svg id="${id}-stage" class="clip" data-start="0" data-duration="${dur}" viewBox="0 0 1920 1080" aria-hidden="true">${svg}</svg>
      <div id="${id}-html">${html}</div>
    </div>
    ${extra}
  </div>
  <script>
    const T = ${JSON.stringify(tokens)};
    const LANG = ${JSON.stringify(lang)};
    ${RUNTIME}
    const tl = gsap.timeline({ paused: true });
    ${art.script ?? ''}
    // Entrance inside LEAD (0.4 s): the preset's transition, on the content only (the ground cuts).
    tl.from("#${id}-in", { ...${JSON.stringify(S.transition ?? { opacity: 0 })}, duration: 0.4, ease: T.ease }, 0);
    ${script}
    ${last ? '' : exitTween(S, `#${id}-in`, dur)}
    window.__timelines["${id}"] = tl;
  </script>
</template>
`;
}
