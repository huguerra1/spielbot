// Custom drawn scenes. Each returns { svg, html, script } for the shared frame (toolkit/compose/kit.mjs):
// `f[i]` is when phrase i starts (scene time) and `T` holds the preset's tokens (project.json "theme" applied).
// In `script`, `tl` is the scene's paused timeline and `K` the motion kit (in, draw, words, count, wipe, drive):
// docs/motion.md lists them. Each step appears when the phrase that names it starts.

export default {
    '02-how': ({ id, f, T, kit: { esc, body } }) => {
        const steps = ['Script', 'Voice', 'Capture', 'Compose'];
        const x = (i) => 180 + i * 410;
        const svg = steps.map((s, i) => `
      ${i < steps.length - 1 ? `<path id="${id}-c${i}" d="M${x(i) + 340} 540h50" stroke="${T.mut}" stroke-width="3" stroke-linecap="round"/>` : ''}`).join('');
        const html = steps.map((s, i) => `<div id="${id}-k${i}" style="position:absolute;left:${x(i)}px;top:440px;width:330px;height:200px;border-radius:${T.r}px;background:${T.surf};border:2px solid ${T.line};display:grid;place-items:center;${body(T, 44, 600)};color:${T.ink};opacity:0">${esc(s)}</div>`).join('');
        // Phrase 0 names the first two steps, phrase 1 the last two; a connector draws as the next step arrives.
        const at = (i) => `${f[i < 2 ? 0 : 1]} + ${(i % 2) * 0.6}`;
        const script = steps.map((_, i) => `K.in(tl, "#${id}-k${i}", ${at(i)});${i ? `\n    K.draw(tl, "#${id}-c${i - 1}", ${at(i)} - 0.2, 0.4);` : ''}`).join('\n    ');
        return { svg, html, script };
    },
};
