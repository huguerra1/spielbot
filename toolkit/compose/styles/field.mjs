// field. Reference: Wise. Sage ground, lime fields, forest ink, a heavy wide grotesque.
// Signature: the title straddles the sage/lime edge; the chapter is all lime; the closing is forest.
export default {
    name: 'field',
    tokens: { bg: '#e6ebe2', surf: '#ffffff', line: '#cdd6c6', ink: '#163300', mut: '#3b5230', mark: '#c3ccbb', hi: '#163300', onHi: '#a6eb73',
        display: 'Archivo', dw: 850, tr: '-0.03em', body: 'Archivo', ease: 'power3.out', dur: 0.45, r: 24, wide: true },
    fonts: [{ family: 'Archivo', file: 'archivo.woff2', stretch: '62% 125%' }],
    transition: { opacity: 0, y: 18 },
    cardTokens: {
        chapter: () => ({ bg: '#a6eb73', surf: '#bdf294', line: '#8fcf5f', ink: '#163300', mut: '#2f4a1f', hi: '#163300', onHi: '#a6eb73' }),
        closing: () => ({ bg: '#163300', surf: '#1f4209', line: '#35591c', ink: '#a6eb73', mut: '#cfe9bb', hi: '#a6eb73', onHi: '#163300' }),
    },
    title: {
        size: 140, top: 452,
        decor: ({ id }) => ({ html: `<div id="${id}-lime" style="position:absolute;left:0;right:0;top:540px;bottom:0;background:#a6eb73"></div>`,
            script: `tl.from("#${id}-lime", { yPercent: 100, duration: 0.7, ease: "power3.out" }, 0.1);` }),
    },
    chapter: { marker: 'none', progress: 'pill', size: 120 },
    list: { gap: 14, radius: 999, pad: 34, item: () => 'background:#ffffff',
        states: (T) => ({ up: { color: T.mut, backgroundColor: '#ffffff' }, on: { color: '#a6eb73', backgroundColor: '#163300' }, done: { color: T.ink, backgroundColor: '#ffffff' }, icon: { on: '#a6eb73', done: T.ink } }) },
    closing: { second: 'pill' },
    chrome: (T) => ({ cap: { bg: '#163300', ink: '#ffffff', border: '#163300', radius: 999 }, strong: { bg: '#163300', ink: '#a6eb73' } }),
    app: { radius: 24 },
};
