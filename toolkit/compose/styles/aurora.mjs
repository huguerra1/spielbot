// aurora. Reference: Stripe. White, light-weight precise type, a skewed mesh band that drifts slowly for the whole scene.
export default {
    name: 'aurora',
    tokens: { bg: '#ffffff', surf: '#f6f8fb', line: '#e2e7ee', ink: '#0f1d33', mut: '#55647c', mark: '#d9def0', hi: '#5847f5', onHi: '#ffffff',
        display: 'Manrope', dw: 300, tr: '-0.04em', body: 'Manrope', ease: 'power2.out', dur: 0.7, r: 14 },
    fonts: [{ family: 'Manrope', file: 'manrope.woff2' }],
    transition: { opacity: 0, y: 24 },
    art: (T, id, dur) => ({
        html: `<div id="${id}-mesh" style="position:absolute;left:-300px;right:-300px;top:860px;height:520px;transform:skewY(-6deg);filter:blur(46px);background:radial-gradient(40% 70% at 12% 50%,#ffb48c,transparent 70%),radial-gradient(35% 80% at 38% 40%,#ff6b81,transparent 70%),radial-gradient(40% 80% at 60% 55%,#c7a8ff,transparent 70%),radial-gradient(35% 70% at 82% 40%,#5847f5,transparent 70%),radial-gradient(35% 80% at 98% 60%,#6fc3ff,transparent 70%)"></div>`,
        script: `tl.fromTo("#${id}-mesh", { x: -120, skewY: -6 }, { x: 120, skewY: -6, duration: ${dur}, ease: "none" }, 0);`,
    }),
    title: { size: 156, top: 330 },
    chapter: { marker: 'none', progress: 'track', size: 120, top: 320 },
    list: { radius: 14, item: (T) => 'background:rgba(255,255,255,.7)' },
    closing: { align: 'center', top: 340 },
    app: { radius: 14, shadow: '0 40px 90px -30px rgba(15,29,51,.35)' },
};
