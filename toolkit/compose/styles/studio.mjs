// studio. Reference: Cal.com. White and zinc, a friendly grotesque, chapters as a pill group, list rows stamped with
// the real time each item is named (from timings), a dark closing.
export default {
    name: 'studio',
    tokens: { bg: '#ffffff', surf: '#f4f4f5', chip: '#f4f4f5', line: '#e4e4e7', ink: '#111111', mut: '#52525b', mark: '#e4e4e7', hi: '#111111', onHi: '#ffffff',
        display: 'Bricolage Grotesque', dw: 600, tr: '-0.04em', body: 'Figtree', ease: 'power3.out', dur: 0.35, r: 12 },
    fonts: [{ family: 'Bricolage Grotesque', file: 'bricolage-grotesque.woff2' }, { family: 'Figtree', file: 'figtree.woff2' }],
    transition: { opacity: 0, y: 14 },
    cardTokens: { closing: () => ({ bg: '#111111', surf: '#1d1d20', line: '#3f3f46', ink: '#ffffff', mut: '#a1a1aa', hi: '#ffffff', onHi: '#111111' }) },
    title: {},
    chapter: { marker: 'none', progress: 'capsules', size: 120 },
    list: { index: 'time', radius: 12 },
    closing: { second: 'pill' },
    app: { radius: 14, shadow: '0 30px 70px -30px rgba(17,17,17,.35)' },
};
