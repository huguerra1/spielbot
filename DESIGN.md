# Design

The look of every spielbot video comes from one of ten presets in `toolkit/compose/styles/`. They differ in world
(ground, type, accent, motion grammar) and share the conventions below. `PRODUCT.md` holds who watches and why.

## Shared conventions

- **The app is the protagonist.** A recorded scene sits in a framed window over the preset's ground; the camera eases
  in on each group of clicks and back out, clamped so the window never leaves a gap it could cover.
- **Information arrives with the voice.** Every part of a card or motion scene appears at the start of its phrase
  (`f[i]`); the entrance of a scene fits inside the 0.4 s lead and its exit inside the last 0.3 s of the tail. The
  exit mirrors the preset's entrance at half the distance (a preset may set its own `exit`), the ground stays, and
  the last scene holds its final frame.
- **Legible at a glance.** Display type with negative tracking; reading text at 28 px or more; AA contrast for `ink`
  and `mut` on `bg` and `surf`, and `onHi` on `hi` (checked per preset and per card ground).
- **Color is never alone.** Progress is shown by shape, size or number; list states carry an arrow or a check; badges
  carry an icon and text; chart highlights carry a label or an arrow.
- **No kicker above a heading.** Chapter position lives in a numeral, segments, capsules, keys or a ruler.
- **Monospace only for data** (indices, URLs, the chapter ruler).
- **Deterministic motion**, one ease and one duration per preset; no bounce for its own sake.
- **Offline fonts:** variable WOFF2 under the OFL in `toolkit/compose/fonts/`, copied per preset.

## Tokens

`bg surf line ink mut mark hi onHi` (colors), `display dw tr body mono lh` (type), `ease dur r` (motion and radius),
`wide` (stretched display). `mark` is a resting data mark, `hi` the one highlighted thing. A preset may override
tokens per card (`cardTokens`: a black chapter band, a closing drenched in the accent) and replace any card.

## The presets

| preset | reference | ground and type | signature |
|---|---|---|---|
| `slate` (default) | Linear | near-black, Hanken Grotesk 600 | hairline columns; a light numeral split from the chapter by a hairline |
| `mono` | Vercel | near-white, Mona Sans + JetBrains Mono | 80 px grid; chapters as a ruler at real length; black bands; browser bar with the URL |
| `daylight` | Coinbase + Wise | white, Funnel Display 400 | huge numeral; round step markers; pills; closing drenched in blue |
| `aurora` | Stripe | white, Manrope 300 | skewed mesh band drifting through the scene |
| `ledger` | Mercury | ink violet, Onest 400 | centered; champagne glow; drawn light trail; chapter capsules |
| `vapor` | Raycast | black, Sora 600 + Martian Mono | pressed keycaps for counts; red stripes once, on the title |
| `noir` | Resend | black, Bodoni Moda 500 + Albert Sans | serif italic counts; translucent hairlines; one white rectangle |
| `studio` | Cal.com | white and zinc, Bricolage Grotesque + Figtree | chapter pill group; list rows stamped with their real time; dark closing |
| `field` | Wise | sage, Archivo 850 wide | lime field the title straddles; lime chapter; forest closing |
| `dusk` | Superhuman | navy, teal and white, Schibsted Grotesk 500 | three grounds; violet sky |

Motion for drawn scenes: `docs/motion.md`.
