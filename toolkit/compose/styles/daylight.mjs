// daylight. Reference: Coinbase + Wise. White, one confident blue, big numbers, pills.
// Signature: a huge numeral for the chapter and round step markers; the closing is drenched in the blue.
export default {
    name: 'daylight',
    tokens: { bg: '#ffffff', surf: '#f2f4f7', line: '#dce1e9', ink: '#0a0c10', mut: '#4e5562', mark: '#cfd6e2', hi: '#1652f0', onHi: '#ffffff',
        display: 'Funnel Display', dw: 400, tr: '-0.035em', body: 'Funnel Sans', ease: 'power3.out', dur: 0.5, r: 24 },
    fonts: [{ family: 'Funnel Display', file: 'funnel-display.woff2' }, { family: 'Funnel Sans', file: 'funnel-sans.woff2' }],
    transition: { opacity: 0, scale: 0.985 },
    cardTokens: { closing: () => ({ bg: '#1652f0', surf: '#2a63f2', line: '#5b86f5', ink: '#ffffff', mut: '#eef2ff', hi: '#ffffff', onHi: '#1652f0' }) },
    title: { size: 156 },
    chapter: { marker: 'giant', progress: 'circles', size: 112, top: 400 },
    list: {
        gap: 14, radius: 999, pad: 34,
        item: (T) => `background:${T.surf}`,
        states: (T) => ({ up: { color: T.mut, backgroundColor: T.surf }, on: { color: '#ffffff', backgroundColor: T.hi }, done: { color: T.ink, backgroundColor: T.surf }, icon: { on: '#ffffff', done: T.hi } }),
    },
    closing: { second: 'pill' },
    chrome: (T) => ({ cap: { bg: T.ink, ink: '#ffffff', border: T.ink, radius: 999 } }),
    app: { radius: 24 },
};
