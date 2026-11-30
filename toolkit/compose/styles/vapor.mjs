// vapor. Reference: Raycast. Black, pressed keycaps for every count, red stripes once (on the title), a white pill as anchor.
export default {
    name: 'vapor',
    tokens: { bg: '#07080b', surf: '#15161a', line: '#383b42', ink: '#f4f5f6', mut: '#a0a4ab', mark: '#2c2e34', hi: '#f4f5f6', onHi: '#07080b',
        display: 'Sora', dw: 600, tr: '-0.04em', body: 'Sora', mono: 'Martian Mono', ease: 'power4.out', dur: 0.25, r: 10 },
    fonts: [{ family: 'Sora', file: 'sora.woff2' }, { family: 'Martian Mono', file: 'martian-mono.woff2' }],
    transition: { opacity: 0, y: 12 },
    css: (T) => `.key { display: inline-grid; place-items: center; flex: none; background: ${T.surf}; border: 1px solid ${T.line}; border-bottom: 6px solid #26282e; border-radius: 14px; color: ${T.ink}; font-family: '${T.mono}'; font-weight: 500; }
    .key.on { background: ${T.ink}; color: ${T.bg}; border-color: ${T.ink}; border-bottom-width: 2px; margin-top: 4px; }`,
    title: {
        decor: ({ id }) => ({ html: `<div id="${id}-stripes" style="position:absolute;right:0;top:0;width:520px;height:1080px;background:repeating-linear-gradient(135deg,#ff4d5e 0 18px,transparent 18px 46px);opacity:.9;-webkit-mask:linear-gradient(90deg,transparent,#000 60%);mask:linear-gradient(90deg,transparent,#000 60%)"></div>`,
            script: `K.wipe(tl, "#${id}-stripes", 0.2, 0.6, "power4.out");` }),
    },
    chapter: { marker: 'key', progress: 'keys', size: 112 },
    list: { index: 'key', gap: 14,
        states: (T) => ({ up: { color: T.mut }, on: { color: T.ink }, done: { color: T.mut }, icon: { on: T.ink, done: T.mut },
            ix: { up: { backgroundColor: T.surf, color: T.mut }, on: { backgroundColor: T.ink, color: T.bg }, done: { backgroundColor: T.surf, color: T.ink } } }) },
    closing: { second: 'pill' },
    app: { radius: 12 },
};
