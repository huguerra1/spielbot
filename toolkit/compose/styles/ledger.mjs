// ledger. Reference: Mercury. Calm, centered, a champagne glow under the content; chapters as named capsules.
export default {
    name: 'ledger',
    tokens: { bg: '#14131d', surf: '#1c1b28', chip: '#252435', line: '#35344b', ink: '#eeedf5', mut: '#bcbbcb', mark: '#3b3a52', hi: '#f0c987', onHi: '#14131d',
        display: 'Onest', dw: 400, tr: '-0.02em', body: 'Onest', ease: 'sine.out', dur: 0.8, r: 18 },
    fonts: [{ family: 'Onest', file: 'onest.woff2' }],
    transition: { opacity: 0 },
    art: () => ({ html: `<div style="position:absolute;left:50%;top:640px;width:1700px;height:900px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(240,201,135,.20),rgba(240,201,135,.06) 45%,transparent 75%)"></div>` }),
    title: {
        align: 'center', top: 380,
        decor: ({ id, T }) => ({ html: `<svg style="position:absolute;left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080" aria-hidden="true"><path id="${id}-trail" d="M360 760 C 760 640, 1160 900, 1560 700" fill="none" stroke="${T.hi}" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>`,
            script: `K.draw(tl, "#${id}-trail", 0.4, 2.2, "sine.inOut");` }),
    },
    chapter: { align: 'center', marker: 'none', progress: 'capsules', top: 360 },
    list: { align: 'center', width: 1100, radius: 18,
        states: (T) => ({ up: { color: T.mut, backgroundColor: 'rgba(0,0,0,0)', borderColor: 'rgba(0,0,0,0)' }, on: { color: T.ink, backgroundColor: T.surf, borderColor: T.hi }, done: { color: T.mut, backgroundColor: 'rgba(0,0,0,0)', borderColor: 'rgba(0,0,0,0)' }, icon: { on: T.hi, done: T.mut } }) },
    closing: { align: 'center' },
    app: { radius: 18, glow: 'rgba(240,201,135,.12)' },
};
