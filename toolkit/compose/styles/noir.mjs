// noir. Reference: Resend. Pure black, a high-contrast serif for display, translucent hairlines, a faint warm and cool wash.
// Signature: serif italic counts; the one solid piece is a white rectangle.
export default {
    name: 'noir',
    tokens: { bg: '#000000', surf: '#0e0e10', line: 'rgba(255,255,255,.16)', ink: '#fcfdff', mut: '#a4a7ae', mark: '#2e2f33', hi: '#fcfdff', onHi: '#000000',
        display: 'Bodoni Moda', dw: 500, tr: '-0.02em', body: 'Albert Sans', ease: 'power2.inOut', dur: 0.7, r: 8 },
    fonts: [{ family: 'Bodoni Moda', file: 'bodoni-moda.woff2' }, { family: 'Bodoni Moda', file: 'bodoni-moda-italic.woff2', italic: true }, { family: 'Albert Sans', file: 'albert-sans.woff2' }],
    transition: { opacity: 0 },
    art: () => ({ html: `<div style="position:absolute;inset:0;background:radial-gradient(38% 50% at 15% 15%,rgba(255,138,61,.16),transparent 70%),radial-gradient(40% 55% at 88% 80%,rgba(61,123,255,.14),transparent 70%)"></div>` }),
    title: { size: 150 },
    chapter: { align: 'center', marker: 'none', progress: 'serif', size: 124, top: 340 },
    list: { index: 'serif', radius: 8 },
    closing: { align: 'center', second: 'rect' },
    chrome: (T) => ({ cap: { bg: 'rgba(0,0,0,.78)', ink: T.ink, border: T.line, radius: 8 } }),
    app: { radius: 10 },
};
