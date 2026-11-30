// slate (default). Reference: Linear. Near-black, hairline columns, one cool accent used for the current thing only.
// Signature: a large light numeral split from the chapter by a vertical hairline; the app floats in a framed window.
export default {
    name: 'slate',
    tokens: { bg: '#08090c', surf: '#171a21', line: '#353945', ink: '#f2f3f5', mut: '#a5aab5', sub: '#5d6270', mark: '#3a3e4a', hi: '#8f97ff', onHi: '#08090c',
        display: 'Hanken Grotesk', dw: 600, tr: '-0.04em', body: 'Hanken Grotesk', ease: 'expo.out', dur: 0.45, r: 12 },
    fonts: [{ family: 'Hanken Grotesk', file: 'hanken-grotesk.woff2' }],
    transition: { opacity: 0, y: 16 },
    art: (T) => ({ html: `<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 159px,${T.line} 159px 160px);opacity:.3"></div>` }),
    title: {
        decor: ({ id, T }) => ({ html: `<i id="${id}-seg" style="position:absolute;left:160px;top:372px;width:120px;height:4px;border-radius:2px;background:${T.hi}"></i>`,
            script: `K.wipe(tl, "#${id}-seg", 0.25, 0.5, "expo.out");` }),
    },
    chapter: { marker: 'numeral', progress: 'bars', size: 112 },
    list: {},
    closing: {},
    app: { radius: 14, glow: 'rgba(143,151,255,.10)' },
};
