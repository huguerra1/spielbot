// mono. Reference: Vercel. Black on near-white, an 80 px grid as structure, monospace only for data (indices, URL, ruler).
// Signature: chapters as a ruler at their real length; chapter and closing invert into a black band.
export default {
    name: 'mono',
    tokens: { bg: '#fafafa', surf: '#ffffff', line: '#e3e3e3', ink: '#0d0d0d', mut: '#474747', mark: '#d4d4d4', hi: '#0d0d0d', onHi: '#ffffff',
        display: 'Mona Sans', dw: 600, tr: '-0.045em', body: 'Mona Sans', mono: 'JetBrains Mono', ease: 'power4.out', dur: 0.3, r: 6 },
    fonts: [{ family: 'Mona Sans', file: 'mona-sans.woff2' }, { family: 'JetBrains Mono', file: 'jetbrains-mono.woff2' }],
    transition: { opacity: 0, y: 10 },
    art: (T) => ({ html: T.bg === '#fafafa' ? `<div style="position:absolute;inset:0;background:linear-gradient(#ececec 1px,transparent 1px) 0 0/80px 80px,linear-gradient(90deg,#ececec 1px,transparent 1px) 0 0/80px 80px"></div>` : '' }),
    cardTokens: {
        chapter: () => ({ bg: '#0a0a0a', surf: '#171717', line: '#3a3a3a', ink: '#fafafa', mut: '#a3a3a3', hi: '#fafafa', onHi: '#0a0a0a' }),
        closing: () => ({ bg: '#0a0a0a', surf: '#171717', line: '#3a3a3a', ink: '#fafafa', mut: '#a3a3a3', hi: '#fafafa', onHi: '#0a0a0a' }),
    },
    title: {},
    chapter: { marker: 'none', progress: 'ruler', size: 128, top: 360 },
    list: {
        index: 'mono', gap: 0, radius: 0,
        item: (T) => `box-shadow:inset 0 -1px 0 ${T.line}`,
        states: (T) => ({ up: { color: T.mut, backgroundColor: 'rgba(0,0,0,0)' }, on: { color: '#fafafa', backgroundColor: '#0d0d0d' }, done: { color: T.ink, backgroundColor: 'rgba(0,0,0,0)' }, icon: { on: '#fafafa', done: T.ink } }),
    },
    closing: { second: 'rect' },
    chrome: (T) => ({ cap: { bg: '#0d0d0d', ink: '#fafafa', border: '#0d0d0d', radius: 6 }, badge: { bg: '#fff', ink: T.ink, border: T.line }, strong: { bg: '#0d0d0d', ink: '#fafafa' } }),
    app: { radius: 10, bar: true },
};
