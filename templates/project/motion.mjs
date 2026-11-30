// Optional custom drawn scenes (kind: motion). Each returns { svg, html, script } for the shared 1920x1080 frame.
// Args: id (prefix every element id with it), dur, f (start of each phrase, scene time), T (the preset's tokens),
// kit (esc, disp, body, icon). In `script`, `tl` is the paused timeline and `K` the motion kit: docs/motion.md.
// Make each part appear when the narration names it (f[i]).
export default {
    // '02-<slug>': ({ id, f, T, kit: { esc, disp } }) => ({
    //     html: `<div id="${id}-a" style="position:absolute;left:160px;top:400px;${disp(T, 120)}color:${T.ink}">${esc('Hello')}</div>`,
    //     script: `K.words(tl, "#${id}-a", ${f[0]});`,
    // }),
};
