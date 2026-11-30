// Data cards every preset shares: bars, line, donut, table, flow and stat. Each reads its numbers from the card in
// project.json and reveals one part per phrase (f[i]); the preset gives tokens, fonts and ease. Highlights always
// carry a second channel (a label, an arrow, a check, a thicker stroke), and text stays in ink or mut.
import { body, disp, esc, icon } from '../kit.mjs';

const X = 160;
const R = (T, max) => Math.min(T.r, max);

/** When phrase i starts; without one, 1.6 s after the previous beat (never earlier). */
const beats = (f, n, t0 = 0.3, gap = 1.6) => {
    const b = [];
    for (let i = 0; i < n; i++) b.push(Math.max(f[i] ?? (i ? b[i - 1] + gap : t0), i ? b[i - 1] + 0.3 : 0.2));
    return b;
};
const fmt = (lang, v, d = 0) => Number(v).toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d });
/** A round axis maximum a bit above the data, in 4 even ticks. */
const niceMax = (m) => {
    const raw = (m * 1.1) / 4, p = 10 ** Math.floor(Math.log10(raw || 1));
    return [1, 2, 2.5, 5, 10].find((k) => k * p >= raw) * p * 4;
};
const need = (c, key, type) => {
    if (!Array.isArray(c[key]) || !c[key].length) throw new Error(`card ${type}: "${key}" must be a non-empty list`);
};
const pairs = (rows) => rows.map((r) => (Array.isArray(r) ? r : [r.label, r.value]));

/** Heading of a data card: the title and, under it, the source or "Example data". */
const head = (id, T, c) => `<div id="${id}-hd" style="position:absolute;left:${X}px;top:92px;width:1600px">
        <div id="${id}-tit" style="${disp(T, 68, 1.05)}color:${T.ink}">${esc(c.title ?? '')}</div>
        ${c.note ? `<div style="margin-top:14px;${body(T, 26, 400, 1)};color:${T.mut}">${esc(c.note)}</div>` : ''}</div>`;
const headIn = (id, t) => `K.fit("#${id}-tit", 1600, 48); K.in(tl, "#${id}-hd", ${t});`;
/** A label box in HTML, centered on x with width:0 so its text sets the size. */
const tag = (id, T, x, y, text, { center = true, solid = false, ic = '' } = {}) =>
    `<div id="${id}" style="position:absolute;left:${x}px;top:${y}px;${center ? 'width:0;display:flex;justify-content:center;' : ''}opacity:0">
        <span style="display:inline-flex;align-items:center;gap:10px;white-space:nowrap;padding:12px 24px${ic ? ' 12px 16px' : ''};border-radius:${solid ? '999px' : 'var(--r, 12px)'};${solid ? `background:${T.hi};color:${T.onHi}` : `background:${T.surf};color:${T.ink};outline:1px solid ${T.line}`};${body(T, 30, 600, 1.1)}">${ic}${esc(text)}</span></div>`;

// ---------- bars ----------
/**
 * { title, note?, data: [[label, value]] (max 10), decimals?, peak? (index), peakLabel?, average? (label) }
 * 1 → axes; 2 → bars grow, each counting its value; 3 → the peak gets the highlight, a callout and an arrow, the rest
 * recede; 4 → the average line draws with its label.
 */
function bars({ id, f, c, T, lang }) {
    need(c, 'data', 'bars');
    const d = pairs(c.data).slice(0, 10), v = d.map((x) => Number(x[1])), dec = c.decimals ?? 0;
    const x0 = 250, x1 = 1640, y0 = 860, y1 = 380, max = niceMax(Math.max(...v)), H = (n) => (n / max) * (y0 - y1);
    const step = (x1 - x0) / d.length, bw = Math.min(140, step * 0.62), bx = (i) => x0 + i * step + (step - bw) / 2;
    const peak = c.peak ?? v.indexOf(Math.max(...v)), avg = v.reduce((a, b) => a + b, 0) / v.length;
    const [b0, b1, b2, b3] = beats(f, 4);
    const pX = bx(peak) + bw / 2, pTop = y0 - H(v[peak]);
    const svg = `${[1, 2, 3, 4].map((k) => `<line class="gl" x1="${x0 - 20}" x2="${x1}" y1="${y0 - H(max * k / 4)}" y2="${y0 - H(max * k / 4)}" stroke="${T.line}" stroke-width="1.5"/>
        <text class="gt" x="${x0 - 36}" y="${y0 - H(max * k / 4) + 9}" text-anchor="end" font-size="26" fill="${T.mut}">${fmt(lang, max * k / 4)}</text>`).join('')}
      ${d.map((x, i) => `<path id="${id}-b${i}" d="M0 0" fill="${T.mark}"/>
        <text id="${id}-v${i}" x="${bx(i) + bw / 2}" y="${y0 - 16}" text-anchor="middle" font-size="34" font-weight="600" fill="${T.ink}" stroke="${T.bg}" stroke-width="10" stroke-linejoin="round" paint-order="stroke" opacity="0">0</text>
        <text class="xl" x="${bx(i) + bw / 2}" y="${y0 + 50}" text-anchor="middle" font-size="28" fill="${T.mut}">${esc(x[0])}</text>`).join('')}
      <line id="${id}-base" x1="${x0 - 20}" x2="${x1}" y1="${y0}" y2="${y0}" stroke="${T.mut}" stroke-width="2"/>
      ${c.average ? `<line id="${id}-avg" x1="${x0 - 20}" x2="${x1}" y1="${y0 - H(avg)}" y2="${y0 - H(avg)}" stroke="${T.ink}" stroke-width="3" stroke-dasharray="14 10"/>` : ''}
      ${c.peakLabel ? `<path id="${id}-ar" d="M${pX} 318 V${pTop - 62}" fill="none" stroke="${T.ink}" stroke-width="3" stroke-linecap="round"/>
        <path id="${id}-ah" d="M${pX - 11} ${pTop - 74} L${pX} ${pTop - 61} L${pX + 11} ${pTop - 74}" fill="none" stroke="${T.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>` : ''}`;
    const html = `${head(id, T, c)}
      ${c.peakLabel ? tag(`${id}-co`, T, Math.min(1700, Math.max(320, pX)), 250, c.peakLabel) : ''}
      ${c.average ? tag(`${id}-al`, T, x1 + 16, y0 - H(avg) - 28, `${c.average} ${fmt(lang, avg, dec)}`, { center: false }) : ''}`;
    const others = d.map((_, i) => i).filter((i) => i !== peak).map((i) => `"#${id}-b${i}"`).join(',');
    const script = `
    ${headIn(id, b0 - 0.2 > 0.1 ? b0 - 0.2 : 0.1)}
    { const bar = (x, h) => { const w = ${bw}, y = ${y0}; if (h < 1) return "M" + x + " " + y + "h" + w + "v0h" + (-w) + "z"; const r = Math.min(${R(T, 10)}, h);
      return "M" + x + " " + y + "V" + (y - h + r) + "Q" + x + " " + (y - h) + " " + (x + r) + " " + (y - h) + "H" + (x + w - r) + "Q" + (x + w) + " " + (y - h) + " " + (x + w) + " " + (y - h + r) + "V" + y + "Z"; };
    K.draw(tl, "#${id}-stage .gl", ${b0}, 0.9, "power2.out");
    K.draw(tl, "#${id}-base", ${b0}, 0.9, "power2.out");
    K.in(tl, "#${id}-stage .gt", ${b0 + 0.2}, { opacity: 0, y: 0 });
    K.in(tl, "#${id}-stage .xl", ${b0 + 0.4}, { opacity: 0, y: 10 });
    ${JSON.stringify(v)}.forEach((val, i) => {
      const b = document.querySelector("#${id}-b" + i), t = document.querySelector("#${id}-v" + i), x = ${x0} + i * ${step} + ${(step - bw) / 2};
      tl.to(t, { opacity: 1, duration: 0.2 }, ${b1} + i * 0.14);
      K.drive(tl, (p) => { const h = val / ${max} * ${y0 - y1} * p; b.setAttribute("d", bar(x, h)); t.setAttribute("y", ${y0} - h - 16); t.textContent = K.nf(val * p, ${dec}); }, ${b1} + i * 0.14, T.dur * 2.2, T.ease);
    }); }
    tl.to("#${id}-b${peak}", { fill: T.hi, duration: 0.3 }, ${b2});
    tl.to("#${id}-v${peak}", { fontWeight: 800, scale: 1.12, transformOrigin: "50% 100%", duration: 0.3 }, ${b2});
    ${others ? `tl.to([${others}], { opacity: 0.45, duration: 0.4 }, ${b2});` : ''}
    ${c.peakLabel ? `K.in(tl, "#${id}-co", ${b2 + 0.1}, { opacity: 0, y: -12 }); K.draw(tl, "#${id}-ar", ${b2 + 0.25}, 0.5); tl.to("#${id}-ah", { opacity: 1, duration: 0.15 }, ${b2 + 0.7});` : ''}
    ${c.average ? `tl.fromTo("#${id}-avg", { attr: { x2: ${x0 - 20} } }, { attr: { x2: ${x1} }, duration: 1, ease: "power2.inOut" }, ${b3 + 0.1}); K.in(tl, "#${id}-al", ${b3 + 0.9}, { opacity: 0, x: -14, y: 0 });` : ''}`;
    return { svg, html, script, style: `#${id}-html { --r: ${R(T, 26)}px; }` };
}

// ---------- line ----------
/** Catmull-Rom through the points as cubic Bezier curves: smooth, and still through every value. */
const smooth = (pts) => pts.map((p, i) => {
    if (!i) return `M${p[0]} ${p[1]}`;
    const p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p3 = pts[i + 1] || p;
    return `C${p1[0] + (p[0] - p0[0]) / 6} ${p1[1] + (p[1] - p0[1]) / 6} ${p[0] - (p3[0] - p1[0]) / 6} ${p[1] - (p3[1] - p1[1]) / 6} ${p[0]} ${p[1]}`;
}).join('');

/**
 * { title, note?, data: [[label, value]] (max 24), decimals?, mark?: { at (index), label }, total? (true) }
 * 1 → axes; 2 → the line draws with a dot whose label reads the curve; 3 → the mark (dashed rule, ring, note);
 * 4 → the last value counts up at the end of the line.
 */
function line({ id, f, c, T, lang }) {
    need(c, 'data', 'line');
    const d = pairs(c.data).slice(0, 24), v = d.map((x) => Number(x[1])), dec = c.decimals ?? 0;
    const x0 = 250, x1 = 1540, y0 = 850, y1 = 380, max = niceMax(Math.max(...v));
    const Xp = (i) => x0 + (i * (x1 - x0)) / (d.length - 1), Yp = (n) => y0 - (n / max) * (y0 - y1);
    const path = smooth(v.map((n, i) => [Xp(i), Yp(n)]));
    const [b0, b1, b2, b3] = beats(f, 4);
    const drawDur = Math.min(7.2, Math.max(2, (f[2] ?? b1 + 5) - b1 - 0.3));
    const every = Math.ceil(d.length / 12);
    const m = c.mark && v[c.mark.at] != null ? c.mark : null;
    const mx = m ? Xp(m.at) : 0, my = m ? Yp(v[m.at]) : 0, left = m && m.at > d.length / 2;
    const svg = `<defs><linearGradient id="${id}-ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.hi}" stop-opacity=".28"/><stop offset="1" stop-color="${T.hi}" stop-opacity="0"/></linearGradient>
        <clipPath id="${id}-ac"><rect id="${id}-acr" x="0" y="0" width="0" height="1080"/></clipPath></defs>
      ${[1, 2, 3, 4].map((k) => `<line class="gl" x1="${x0}" x2="${x1}" y1="${Yp(max * k / 4)}" y2="${Yp(max * k / 4)}" stroke="${T.line}" stroke-width="1.5"/><text class="gt" x="${x0 - 24}" y="${Yp(max * k / 4) + 9}" text-anchor="end" font-size="26" fill="${T.mut}">${fmt(lang, max * k / 4)}</text>`).join('')}
      ${d.map((x, i) => (i % every ? '' : `<text class="xl" x="${Xp(i)}" y="${y0 + 48}" text-anchor="middle" font-size="24" fill="${T.mut}">${esc(x[0])}</text>`)).join('')}
      <line id="${id}-base" x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" stroke="${T.mut}" stroke-width="2"/>
      <path d="${path}L${x1} ${y0}L${x0} ${y0}Z" fill="url(#${id}-ag)" clip-path="url(#${id}-ac)"/>
      <path id="${id}-ln" d="${path}" fill="none" stroke="${T.hi}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      ${m ? `<line id="${id}-mk" x1="${mx}" x2="${mx}" y1="${y0}" y2="${my + 18}" stroke="${T.ink}" stroke-width="2.5" stroke-dasharray="8 8"/>
        <circle id="${id}-mkc" cx="${mx}" cy="${my}" r="16" fill="none" stroke="${T.ink}" stroke-width="3" opacity="0"/>` : ''}
      <circle id="${id}-dot" r="13" fill="${T.hi}" stroke="${T.bg}" stroke-width="5" opacity="0"/>
      <g id="${id}-lab" opacity="0"><rect id="${id}-labr" width="150" height="58" rx="${R(T, 29)}" fill="${T.ink}"/><text id="${id}-labt" font-size="30" font-weight="600" fill="${T.bg}" text-anchor="middle">0</text></g>
      ${c.total ? `<text id="${id}-tot" x="${x1 + 40}" y="${Yp(v.at(-1)) + 22}" font-size="64" fill="${T.ink}" opacity="0" style="font-family:'${T.display}';font-weight:${T.dw};letter-spacing:${T.tr}">0</text>` : ''}`;
    const html = `${head(id, T, c)}
      ${m ? `<div id="${id}-mkl" style="position:absolute;top:${my - 64}px;${left ? `right:${1920 - mx + 40}px` : `left:${mx + 40}px`};white-space:nowrap;padding:12px 24px;border-radius:var(--r, 12px);background:${T.surf};outline:1px solid ${T.line};color:${T.ink};${body(T, 30, 600, 1.1)};opacity:0">${esc(m.label)}</div>` : ''}`;
    const script = `
    ${headIn(id, Math.max(0.1, b0 - 0.2))}
    {
      const ln = document.querySelector("#${id}-ln"), L = ln.getTotalLength(), dot = document.querySelector("#${id}-dot"), labr = document.querySelector("#${id}-labr"), labt = document.querySelector("#${id}-labt"), acr = document.querySelector("#${id}-acr");
      const v = ${JSON.stringify(v)}, sx = ${(x1 - x0) / (d.length - 1)};
      const at = (x) => { const i = Math.min(v.length - 2, Math.max(0, Math.floor((x - ${x0}) / sx))); const k = Math.max(0, Math.min(1, (x - ${x0} - i * sx) / sx)); return v[i] + (v[i + 1] - v[i]) * k; };
      ln.style.strokeDasharray = L; ln.style.strokeDashoffset = L;
      K.draw(tl, "#${id}-stage .gl", ${b0}, 0.8, "power2.out");
      K.draw(tl, "#${id}-base", ${b0}, 0.8, "power2.out");
      K.in(tl, "#${id}-stage .gt, #${id}-stage .xl", ${b0 + 0.3}, { opacity: 0, y: 0 });
      tl.to(["#${id}-dot", "#${id}-lab"], { opacity: 1, duration: 0.2 }, ${b1});
      K.drive(tl, (p) => {
        ln.style.strokeDashoffset = L * (1 - p);
        const pt = ln.getPointAtLength(L * p); dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y); acr.setAttribute("width", pt.x);
        labr.setAttribute("x", pt.x - 75); labr.setAttribute("y", pt.y - 96); labt.setAttribute("x", pt.x); labt.setAttribute("y", pt.y - 56);
        labt.textContent = K.nf(at(pt.x), ${dec});
      }, ${b1}, ${drawDur}, "none");
      ${m ? `tl.fromTo("#${id}-mk", { attr: { y2: ${y0} } }, { attr: { y2: ${my + 18} }, duration: 0.6, ease: "power2.out" }, ${b2 - 0.1});
      tl.fromTo("#${id}-mkc", { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.4, ease: T.ease }, ${b2 + 0.4});
      K.in(tl, "#${id}-mkl", ${b2 + 0.3}, { opacity: 0, x: ${left ? -20 : 20}, y: 0 });` : ''}
      ${c.total ? `tl.to("#${id}-lab", { opacity: 0, duration: 0.3 }, ${b3});
      tl.to("#${id}-tot", { opacity: 1, duration: 0.2 }, ${b3});
      K.count(tl, "#${id}-tot", 0, ${v.at(-1)}, ${b3}, 1.4, (n) => K.nf(n, ${dec}), "power3.out");` : ''}
    }`;
    return { svg, html, script, style: `#${id}-html { --r: ${R(T, 26)}px; }` };
}

// ---------- donut ----------
/**
 * { title, note?, data: [[label, value]] (max 6), highlight? (index), center? (label under the share),
 *   group?: { items: [first, last], label } }
 * 1 → the track; 2 → slices sweep in order with direct labels; 3 → the highlighted slice thickens and its share
 * counts in the center; 4 → an arc groups a run of slices, with its label.
 */
function donut({ id, f, c, T, lang }) {
    need(c, 'data', 'donut');
    const d = pairs(c.data).slice(0, 6), v = d.map((x) => Number(x[1])), sum = v.reduce((a, b) => a + b, 0) || 1;
    const pct = v.map((n) => (n / sum) * 100), cx = 760, cy = 600, r = 250, gap = 0.6;
    const hi = c.highlight ?? v.indexOf(Math.max(...v));
    let acc = 0; const seg = pct.map((p) => { const a = acc; acc += p; return [a + gap / 2, acc - gap / 2]; });
    const ang = (p) => (p / 100) * Math.PI * 2 - Math.PI / 2, at = (p, rr) => [cx + Math.cos(ang(p)) * rr, cy + Math.sin(ang(p)) * rr];
    const [b0, b1, b2, b3] = beats(f, 4);
    const g = c.group?.items, ga = g ? seg[g[0]][0] : 0, gb = g ? seg[g[1]][1] : 0;
    const svg = `<circle id="${id}-trk" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${T.line}" stroke-width="2"/>
      ${seg.map((_, i) => `<circle id="${id}-s${i}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${T.mark}" stroke-width="72" transform="rotate(-90 ${cx} ${cy})"/>`).join('')}
      ${seg.map((s, i) => {
        const mid = (s[0] + s[1]) / 2, [ax, ay] = at(mid, r + 44), [bx, by] = at(mid, r + 96), right = bx >= cx, ex = bx + (right ? 40 : -40), tx = ex + (right ? 14 : -14);
        return `<path id="${id}-ld${i}" d="M${ax} ${ay}L${bx} ${by}H${ex}" fill="none" stroke="${T.mut}" stroke-width="2"/>
        <g id="${id}-lb${i}" opacity="0"><text x="${tx}" y="${by - 4}" text-anchor="${right ? 'start' : 'end'}" font-size="34" font-weight="600" fill="${T.ink}">${esc(d[i][0])}</text>
        <text x="${tx}" y="${by + 34}" text-anchor="${right ? 'start' : 'end'}" font-size="28" fill="${T.mut}">${fmt(lang, pct[i])}%</text></g>`;
    }).join('')}
      <text id="${id}-cn" x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="110" fill="${T.ink}" opacity="0" style="font-family:'${T.display}';font-weight:${T.dw};letter-spacing:${T.tr}">0%</text>
      <text id="${id}-cl" x="${cx}" y="${cy + 80}" text-anchor="middle" font-size="30" fill="${T.mut}" opacity="0">${esc(c.center ?? d[hi][0])}</text>
      ${g ? `<path id="${id}-arc" d="M${at(ga, r - 84).join(' ')} A ${r - 84} ${r - 84} 0 ${gb - ga > 50 ? 1 : 0} 1 ${at(gb, r - 84).join(' ')}" fill="none" stroke="${T.ink}" stroke-width="4" stroke-linecap="round"/>` : ''}`;
    const html = `${head(id, T, c)}${g ? tag(`${id}-gl`, T, 1300, 260, c.group.label, { center: false }) : ''}`;
    const script = `
    ${headIn(id, Math.max(0.1, b0 - 0.2))}
    K.draw(tl, "#${id}-trk", ${b0}, 1, "power2.inOut");
    ${seg.map((s, i) => {
        const t = b1 + i * 0.55;
        return `K.draw(tl, "#${id}-s${i}", ${t}, 0.7, "power2.inOut", "${s[0]}% ${s[0]}%", "${s[0]}% ${s[1]}%");
    K.draw(tl, "#${id}-ld${i}", ${t + 0.45}, 0.35, "power2.out");
    K.in(tl, "#${id}-lb${i}", ${t + 0.6}, { opacity: 0, y: 10 });`;
    }).join('\n    ')}
    tl.to("#${id}-s${hi}", { stroke: T.hi, strokeWidth: 96, duration: 0.45, ease: T.ease }, ${b2});
    tl.to(["#${id}-cn", "#${id}-cl"], { opacity: 1, duration: 0.25 }, ${b2});
    K.count(tl, "#${id}-cn", 0, ${pct[hi]}, ${b2}, 1.1, (n) => K.nf(n) + "%", "power3.out");
    ${g ? `K.draw(tl, "#${id}-arc", ${b3 + 0.1}, 1, "power2.inOut"); K.in(tl, "#${id}-gl", ${b3 + 0.7}, { opacity: 0, y: -12 });` : ''}`;
    return { svg, html, script, style: `#${id}-html { --r: ${R(T, 26)}px; }` };
}

// ---------- table ----------
/**
 * { title, note?, columns: [name, value, delta?], rows: [[name, value, delta?]] (max 6), decimals?, sort? (default
 *   true), top? (label for the first row), change?: { row (index), value, delta? } }
 * 1 → rows wipe in; 2 → rows sort by value; 3 → the first row gets a tag and weight; 4 → a cell counts to its new value.
 */
function table({ id, f, c, T, lang }) {
    need(c, 'rows', 'table');
    const rows = c.rows.slice(0, 6).map((r) => [r[0], Number(r[1]), r[2] == null ? null : Number(r[2])]);
    const cols = c.columns ?? ['', '', ''], hasD = rows.some((r) => r[2] != null), dec = c.decimals ?? 0;
    const order = rows.map((_, i) => i).sort((a, b) => rows[b][1] - rows[a][1]);
    const sorted = c.sort !== false, final = sorted ? order : rows.map((_, i) => i);
    const ch = c.change && rows[c.change.row] ? c.change : null, top1 = final[0];
    const x = 260, w = 1400, top = 330 + (6 - rows.length) * 20, h = 100;
    const grid = hasD ? '1fr 300px 240px' : '1fr 340px';
    const cell = `display:flex;align-items:center;height:${h}px;${body(T, 40, 400, 1)}`;
    const sign = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${fmt(lang, Math.abs(n))}%`;
    const [b0, b1, b2, b3] = beats(f, 4);
    const html = `${head(id, T, c)}
      <div id="${id}-th" style="position:absolute;left:${x}px;top:${top - 70}px;width:${w}px;display:grid;grid-template-columns:120px ${grid};${body(T, 26, 500)};color:${T.mut}">
        <span>#</span><span>${esc(cols[0] ?? '')}</span><span style="display:flex;align-items:center;gap:12px;justify-content:flex-end">${esc(cols[1] ?? '')}<span id="${id}-si" style="opacity:0;display:flex;color:${T.ink}">${icon('sort', 26)}</span></span>${hasD ? `<span style="text-align:right">${esc(cols[2] ?? '')}</span>` : ''}</div>
      <div id="${id}-h0" style="position:absolute;left:${x}px;top:${top - 14}px;width:${w}px;height:2px;background:${T.mut}"></div>
      ${rows.map((_, i) => `<div class="rk" style="position:absolute;left:${x}px;top:${top + i * h}px;${cell};color:${T.mut};width:120px">${i + 1}</div>
        <div class="hl" style="position:absolute;left:${x}px;top:${top + (i + 1) * h - 1}px;width:${w}px;height:1px;background:${T.line}"></div>`).join('')}
      ${rows.map((r, i) => `<div id="${id}-r${i}" style="position:absolute;left:${x + 120}px;top:${top + i * h}px;width:${w - 120}px;display:grid;grid-template-columns:${grid};color:${T.ink}">
        <span style="${cell};gap:18px"><span class="nm">${esc(r[0])}</span>${i === top1 && c.top ? `<span id="${id}-chip" style="display:inline-flex;align-items:center;gap:8px;padding:6px 16px 6px 12px;border-radius:999px;background:${T.hi};color:${T.onHi};${body(T, 24, 600, 1)};opacity:0">${icon('spark', 22)}${esc(c.top)}</span>` : ''}</span>
        <span id="${id}-c${i}" style="${cell};justify-content:flex-end">${fmt(lang, r[1], dec)}</span>
        ${hasD ? `<span id="${id}-d${i}" style="${cell};justify-content:flex-end;gap:10px;color:${T.mut}">${ch && ch.row === i && ch.delta != null ? `<span id="${id}-di" style="display:flex;opacity:0;color:${T.ink}">${icon(ch.delta >= (r[2] ?? 0) ? 'up' : 'down', 30)}</span>` : ''}<span id="${id}-dv${i}">${r[2] == null ? '' : sign(r[2])}</span></span>` : ''}</div>`).join('')}
      ${ch ? `<div id="${id}-fl" style="position:absolute;left:${x + w - (hasD ? 560 : 360)}px;top:${top + final.indexOf(ch.row) * h}px;width:${hasD ? 560 : 360}px;height:${h}px;border-radius:${R(T, 20)}px;background:${T.hi};opacity:0"></div>` : ''}`;
    const script = `
    ${headIn(id, Math.max(0.1, b0 - 0.2))}
    K.in(tl, "#${id}-th", ${b0}, { opacity: 0, y: 10 });
    K.wipe(tl, "#${id}-h0", ${b0}, 0.7, "power2.out");
    ${rows.map((_, i) => `K.wipe(tl, "#${id}-r${i}", ${b0 + 0.35 + i * 0.12}, 0.6, "power3.out");`).join('\n    ')}
    K.wipe(tl, "#${id}-html .hl", ${b0 + 0.4}, 0.7, "power2.out");
    K.in(tl, "#${id}-html .rk", ${b0 + 0.5}, { opacity: 0, y: 0 });
    ${sorted ? `tl.to("#${id}-si", { opacity: 1, duration: 0.2 }, ${b1});
    tl.fromTo("#${id}-si", { rotate: -90 }, { rotate: 0, duration: 0.5, ease: T.ease }, ${b1});
    ${order.map((ri, pos) => `tl.to("#${id}-r${ri}", { y: ${(pos - ri) * h}, duration: T.dur * 2, ease: "power3.inOut" }, ${b1 + 0.3 + pos * 0.05});`).join('\n    ')}` : ''}
    ${c.top ? `tl.to("#${id}-chip", { opacity: 1, duration: 0.3 }, ${b2}); tl.fromTo("#${id}-chip", { x: -16 }, { x: 0, duration: T.dur, ease: T.ease }, ${b2});` : ''}
    tl.to("#${id}-r${top1} .nm", { fontWeight: 700, duration: 0.2 }, ${b2});
    ${ch ? `tl.fromTo("#${id}-fl", { opacity: 0 }, { opacity: 0.16, duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.4 }, ${b3});
    K.count(tl, "#${id}-c${ch.row}", ${rows[ch.row][1]}, ${Number(ch.value)}, ${b3}, 1.1, (n) => K.nf(n, ${dec}));
    ${ch.delta != null && hasD ? `tl.to("#${id}-di", { opacity: 1, duration: 0.2 }, ${b3 + 0.2});
    K.count(tl, "#${id}-dv${ch.row}", ${rows[ch.row][2] ?? 0}, ${Number(ch.delta)}, ${b3 + 0.2}, 0.9, (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + K.nf(Math.abs(n)) + "%");
    tl.to("#${id}-d${ch.row}", { color: T.ink, fontWeight: 700, duration: 0.2 }, ${b3 + 0.2});` : ''}` : ''}`;
    return { html, script };
}

// ---------- flow ----------
/**
 * { title, note?, steps: [{ name, sub?, icon? }] or [[name, sub?]] (2–5) }
 * 1 → the nodes enter and the first is active; 1+i → the connector into step i+1 draws, a dot travels it, the step
 * becomes active (thicker border, bold name) and the one before gets a check; the last gets its check at the end.
 */
function flow({ id, f, c, T }) {
    need(c, 'steps', 'flow');
    const st = c.steps.slice(0, 5).map((s) => (Array.isArray(s) ? { name: s[0], sub: s[1] } : s)), n = st.length;
    const gapX = 80, w = Math.min(320, (1600 - (n - 1) * gapX) / n);
    // Every node gets the height of the tallest one, estimated from its wrapped lines (Hanken-like widths), so a
    // step whose name or sub wraps keeps the same padding as its siblings. Right padding clears the check badge.
    // One name size for all nodes: 32 px, smaller when the longest word of a name would not fit its node.
    // The check badge sits on the corner, outside the text box; narrow nodes stack the icon above the name.
    const padY = 28, padL = 24, padR = 24, stack = w < 300, room = (s) => w - padL - padR - (s.icon && !stack ? 48 : 0);
    const longest = (t) => Math.max(...String(t).split(/\s+/).map((x) => x.length));
    const np = Math.floor(Math.min(32, ...st.map((s) => room(s) / (longest(s.name) * 0.6)))), sp = Math.min(24, np);
    const lines = (text, px, r) => Math.max(1, Math.ceil((text.length * px * 0.56) / r));
    const tall = (s) => (s.icon && stack ? 46 : 0) + lines(s.name, np, room(s)) * np * 1.1 + (s.sub ? 10 + lines(s.sub, sp, room(s)) * sp * 1.2 : 0);
    const hgt = Math.max(160, Math.ceil(2 * padY + Math.max(...st.map(tall)))), y = Math.round(550 - hgt / 2);
    const cxs = st.map((_, i) => 960 + (i - (n - 1) / 2) * (w + gapX));
    const b = beats(f, n, 0.3, 1.8);
    const svg = `${st.slice(1).map((_, i) => `<path id="${id}-k${i}" d="M${cxs[i] + w / 2 + 8} ${y + hgt / 2}H${cxs[i + 1] - w / 2 - 14}" fill="none" stroke="${T.mut}" stroke-width="3"/>
        <path id="${id}-ah${i}" d="M${cxs[i + 1] - w / 2 - 24} ${y + hgt / 2 - 10}l12 10-12 10" fill="none" stroke="${T.mut}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`).join('')}
      <circle id="${id}-pk" r="12" fill="${T.hi}" stroke="${T.bg}" stroke-width="4" opacity="0"/>`;
    const html = `${head(id, T, c)}
      ${st.map((s, i) => `<div id="${id}-n${i}" style="position:absolute;left:${cxs[i] - w / 2}px;top:${y}px;width:${w}px;height:${hgt}px;border-radius:${T.r}px;background:${T.surf};border:2px solid ${T.line};display:flex;flex-direction:column;justify-content:center;gap:10px;padding:${padY}px ${padR}px ${padY}px ${padL}px;color:${T.mut}">
        <div style="display:flex;${stack ? 'flex-direction:column;align-items:flex-start;gap:10px' : 'align-items:center;gap:12px'}">${s.icon ? icon(s.icon, 36) : ''}<span class="nt" style="${body(T, np, 600, 1.1)};color:${T.ink}">${esc(s.name)}</span></div>
        ${s.sub ? `<span style="${body(T, sp, 400, 1.2)};color:${T.mut};${s.icon && !stack ? 'padding-left:48px' : ''}">${esc(s.sub)}</span>` : ''}
        <span class="ok" style="position:absolute;right:-14px;top:-14px;width:36px;height:36px;border-radius:999px;background:${T.hi};color:${T.onHi};display:grid;place-items:center;opacity:0">${icon('check', 22)}</span></div>`).join('')}`;
    const on = (i, t) => `tl.to("#${id}-n${i}", { borderColor: T.hi, borderWidth: 4, duration: 0.3 }, ${t});
    tl.to("#${id}-n${i} .nt", { fontWeight: 800, duration: 0.3 }, ${t});
    tl.fromTo("#${id}-n${i}", { scale: 1 }, { scale: 1.04, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, ${t});`;
    const done = (i, t) => `tl.to("#${id}-n${i}", { borderColor: T.line, borderWidth: 2, duration: 0.3 }, ${t});
    tl.to("#${id}-n${i} .nt", { fontWeight: 600, duration: 0.3 }, ${t});
    tl.fromTo("#${id}-n${i} .ok", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: T.ease }, ${t});`;
    const link = (i, t) => `K.draw(tl, "#${id}-k${i}", ${t}, 0.5, "power2.out");
    tl.to("#${id}-ah${i}", { opacity: 1, duration: 0.1 }, ${t + 0.45});
    K.travel(tl, "#${id}-pk", "#${id}-k${i}", ${t + 0.3});`;
    const script = `
    ${headIn(id, Math.max(0.1, b[0] - 0.2))}
    ${st.map((_, i) => `K.in(tl, "#${id}-n${i}", ${b[0] + i * 0.12}, { opacity: 0, y: 30, scale: 0.96 });`).join('\n    ')}
    ${on(0, b[0] + 0.3 + n * 0.12)}
    ${st.slice(1).map((_, i) => `${done(i, b[i + 1])}
    ${link(i, b[i + 1])}
    ${on(i + 1, b[i + 1] + 1.1)}`).join('\n    ')}
    ${done(n - 1, b[n - 1] + 2.2)}`;
    return { svg, html, script };
}

// ---------- stat ----------
/**
 * { title, note?, value, decimals?, prefix?, suffix?, delta?: { value (percent), label }, compare?: [[label, value]]
 *   (2–3, the last is the current one), badge? }
 * 1 → title; 2 → the number rolls in as an odometer; 3 → the delta (arrow and words) and the comparison bars;
 * 4 → the badge.
 */
function stat({ id, f, c, T, lang }) {
    if (c.value == null) throw new Error('card stat: "value" is required');
    const dec = c.decimals ?? 0, txt = fmt(lang, c.value, dec), cmp = c.compare ? pairs(c.compare).slice(0, 3) : null;
    const room = cmp ? 980 : 1600, S = Math.min(300, Math.floor(room / ((txt.length + (c.prefix ?? '').length + (c.suffix ?? '').length) * 0.62)));
    const Yn = 330, [b0, b1, b2, b3] = beats(f, 4);
    const cmax = cmp ? Math.max(...cmp.map((x) => Number(x[1]))) : 1;
    const dUp = (c.delta?.value ?? 0) >= 0;
    const digit = (ch, i) => /\d/.test(ch)
        ? `<span style="display:inline-block;height:${S}px;overflow:hidden"><span id="${id}-st${i}" style="display:flex;flex-direction:column">${Array.from({ length: 10 * (1 + i) + Number(ch) + 1 }, (_, k) => `<span style="height:${S}px">${k % 10}</span>`).join('')}</span></span>`
        : `<span class="dp">${esc(ch)}</span>`;
    const html = `${head(id, T, c)}
      <div id="${id}-odo" style="position:absolute;left:${X}px;top:${Yn}px;display:flex;${disp(T, S, 1)}color:${T.ink}">
        ${c.prefix ? `<span class="dp">${esc(c.prefix)}</span>` : ''}${[...txt].map(digit).join('')}${c.suffix ? `<span class="dp">${esc(c.suffix)}</span>` : ''}</div>
      ${c.delta ? `<div id="${id}-dl" style="position:absolute;left:${X + 8}px;top:${Yn + S + 50}px;display:inline-flex;align-items:center;gap:14px;padding:14px 28px 14px 20px;border-radius:999px;background:${T.surf};outline:1px solid ${T.line};${body(T, 34, 600, 1)};color:${T.ink};opacity:0">${icon(dUp ? 'up' : 'down', 34)}<span id="${id}-dlv">0%</span>${c.delta.label ? `<span style="font-weight:400;color:${T.mut}">${esc(c.delta.label)}</span>` : ''}</div>` : ''}
      ${cmp ? `<div style="position:absolute;left:1240px;top:${Yn + 20}px;width:520px">
        ${cmp.map(([l, v], i) => `<div style="display:flex;align-items:center;gap:20px;margin-bottom:34px"><span style="width:90px;${body(T, 30, 500)};color:${T.mut};white-space:nowrap">${esc(l)}</span>
          <div style="flex:1;height:64px;position:relative"><div id="${id}-cb${i}" style="position:absolute;left:0;top:0;bottom:0;width:${Number(v) / cmax * 100}%;transform-origin:0 50%;transform:scaleX(0);border-radius:0 ${R(T, 12)}px ${R(T, 12)}px 0;background:${i === cmp.length - 1 ? T.hi : T.mark}"></div></div>
          <span id="${id}-cv${i}" style="width:120px;text-align:right;${body(T, 32, 600)};color:${T.ink}">0</span></div>`).join('')}</div>` : ''}
      ${c.badge ? `<div id="${id}-best" style="position:absolute;left:${cmp ? 1240 : X + 8}px;top:${cmp ? Yn + 20 + cmp.length * 98 + 20 : Yn + S + 150}px;display:inline-flex;align-items:center;gap:12px;padding:12px 24px 12px 16px;border-radius:999px;background:${T.hi};color:${T.onHi};${body(T, 30, 600, 1)};opacity:0">${icon('spark', 28)}${esc(c.badge)}</div>` : ''}`;
    const script = `
    ${headIn(id, b0)}
    ${[...txt].map((ch, i) => (/\d/.test(ch) ? `tl.fromTo("#${id}-st${i}", { y: 0 }, { y: ${-(10 * (1 + i) + Number(ch)) * S}, duration: ${1.4 + i * 0.2}, ease: "power3.out" }, ${b1});` : '')).filter(Boolean).join('\n    ')}
    tl.fromTo("#${id}-odo .dp", { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${b1 + 0.6});
    tl.fromTo("#${id}-odo", { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${b1});
    ${c.delta ? `K.in(tl, "#${id}-dl", ${b2}, { opacity: 0, y: 16 });
    K.count(tl, "#${id}-dlv", 0, ${Math.abs(c.delta.value)}, ${b2}, 0.9, (n) => "${dUp ? '+' : '−'}" + K.nf(n) + "%");` : ''}
    ${cmp ? cmp.map(([, v], i) => `{ const el = document.querySelector("#${id}-cb${i}"), lb = document.querySelector("#${id}-cv${i}");
      K.drive(tl, (p) => { gsap.set(el, { scaleX: p }); lb.textContent = K.nf(${Number(v)} * p, ${dec}); }, ${b2 + 0.3 + i * 0.25}, T.dur * 2, T.ease); }`).join('\n    ') : ''}
    ${c.badge ? `K.in(tl, "#${id}-best", ${b3}, { opacity: 0, x: -20, y: 0 });` : ''}`;
    return { html, script };
}

export const DATA_CARDS = { bars, line, donut, table, flow, stat };
