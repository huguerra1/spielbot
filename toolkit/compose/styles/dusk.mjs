// dusk. Reference: Superhuman. Three grounds (navy, teal, white), a tight grotesque, a violet sky at the bottom.
export default {
    name: 'dusk',
    tokens: { bg: '#1c1f4d', surf: '#262a60', line: '#3a3f80', ink: '#f4f3ff', mut: '#b9b8dc', mark: '#3c4182', hi: '#cdc8ff', onHi: '#1c1f4d',
        display: 'Schibsted Grotesk', dw: 500, tr: '-0.035em', lh: 0.96, body: 'Schibsted Grotesk', ease: 'power3.out', dur: 0.25, r: 10 },
    fonts: [{ family: 'Schibsted Grotesk', file: 'schibsted-grotesk.woff2' }],
    transition: { opacity: 0, y: 14 },
    art: (T) => ({ html: T.bg === '#1c1f4d' ? `<div style="position:absolute;left:0;right:0;bottom:0;height:560px;background:radial-gradient(70% 90% at 70% 100%,rgba(150,130,255,.42),rgba(110,96,220,.12) 55%,transparent 80%)"></div>` : '' }),
    cardTokens: {
        chapter: () => ({ bg: '#0f3b3d', surf: '#164a4c', line: '#2a6466', ink: '#f2f7f6', mut: '#a9c9c6', hi: '#f2f7f6', onHi: '#0f3b3d' }),
        list: () => ({ bg: '#ffffff', surf: '#f5f3f1', line: '#e6e2df', ink: '#292827', mut: '#66625f', hi: '#292827', onHi: '#ffffff' }),
    },
    title: { size: 160 },
    chapter: { marker: 'none', progress: 'pill', size: 124 },
    list: {},
    closing: {},
    app: { radius: 12 },
};
