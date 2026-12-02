# Styles

A style is the preset that draws every card, the app frame, captions and badges of a video. A project picks one in
`project.json` (`"style": "noir"`); without one it gets `slate`. Each preset lives in `toolkit/compose/styles/<name>.mjs`,
and the file opens with its reference and signature.

Every sheet below is `examples/hello` drawn in that style: eight frames across the 45 seconds, in this order: an
empty first frame, title, chapter, two app frames, the flow card twice, closing.

## Choosing one

| Style | Ground | Mood | Reach for it when |
|---|---|---|---|
| [`slate`](#slate) | dark | precise, technical | a developer tool or SaaS; the safe default |
| [`mono`](#mono) | light | strict, engineered | infrastructure, APIs, CLIs, anything with URLs and numbers on screen |
| [`daylight`](#daylight) | light | confident, friendly | consumer or fintech apps, onboarding, a broad audience |
| [`aurora`](#aurora) | light | polished, premium | a launch, a payments or platform product, a marketing cut |
| [`ledger`](#ledger) | dark | calm, trustworthy | finance, banking, compliance, anything that must feel safe |
| [`vapor`](#vapor) | dark | fast, keyboard-first | productivity tools, shortcuts, power-user features |
| [`noir`](#noir) | dark | editorial, elegant | email, content or design products, a brand-led story |
| [`studio`](#studio) | light | warm, practical | scheduling, forms, internal tools, step-by-step tutorials |
| [`field`](#field) | light | bold, cheerful | money transfers, consumer finance, a playful launch |
| [`dusk`](#dusk) | dark + light | focused, refined | email, messaging, inbox or speed-of-work products |

Some rules of thumb:

- **Match the app.** The recorded app sits inside the frame for most of the video. A dark app reads best in a dark
  style, a light app in a light one; the cut between card and app then feels like one piece.
- **Match the audience.** Developers trust `slate`, `mono` and `vapor`; a broad audience reads `daylight`, `studio`
  and `field` faster; `aurora`, `noir` and `ledger` dress up a launch.
- **Brand color.** `theme` in `project.json` overrides the preset's tokens (`bg surf line ink mut mark hi onHi`),
  usually just `hi`. Keep the AA contrast of `ink` and `mut` on `bg` and `surf`.
- **Compare on your own project.** `bin/spielbot styles <project> [style…]` draws your project in every preset (or
  the ones named) under `build/styles/<style>-sheet/`: a `contact-sheet.jpg` plus each frame as a PNG. It takes
  about a minute for all ten.

## slate

The default. **Reference:** Linear.

![slate](media/styles/slate.jpg)

Near-black ground, hairline columns in the background, and one cool violet accent used only for the current thing.
Hanken Grotesk, tight and semibold. **Signature:** a large light numeral split from the chapter by a vertical
hairline; the app floats in a framed window with a faint glow.

- **Best for:** developer tools, SaaS dashboards, issue trackers, any technical product. When in doubt, start here.
- **Avoid when:** the app is bright white and the audience is non-technical; the contrast jump feels cold.

## mono

**Reference:** Vercel.

![mono](media/styles/mono.jpg)

Black on near-white over an 80 px grid. Mona Sans for text, JetBrains Mono only for data: indices, the URL, the ruler.
Fast, short motion. **Signature:** chapters drawn as a ruler at their real length; the chapter and closing cards
invert into a black band; the app gets a browser bar that shows its address (`mark('url', text)`).

- **Best for:** infrastructure, deploy and hosting products, APIs, CLIs, docs sites; a video where URLs and numbers matter.
- **Avoid when:** you want warmth or color; it is deliberately austere.

## daylight

**Reference:** Coinbase and Wise.

![daylight](media/styles/daylight.jpg)

White ground, one confident blue, big numbers and pill shapes. Funnel Display and Funnel Sans, large radii.
**Signature:** a huge numeral for the chapter and round step markers; the closing card is drenched in the blue.

- **Best for:** consumer apps, fintech and crypto, onboarding flows, videos for a broad, non-technical audience.
- **Avoid when:** the brand color is far from blue and you cannot override `hi`; the closing leans hard on it.

## aurora

**Reference:** Stripe.

![aurora](media/styles/aurora.jpg)

White ground, light-weight precise type (Manrope 300), and a skewed, blurred color mesh at the bottom that drifts
slowly for the whole scene. Slow, soft motion; the app floats on a deep shadow.

- **Best for:** launches, payments and platform products, marketing cuts that should feel premium.
- **Avoid when:** the video is long and dense with steps; the mesh and the light type favor few words per card.

## ledger

**Reference:** Mercury.

![ledger](media/styles/ledger.jpg)

Calm and centered on a deep ink ground, with a champagne glow under the content and a gold accent. Onest, slow fades
(no movement), a hand-drawn trail on the title. Chapters are named capsules; the current list item gets a gold border.

- **Best for:** banking, finance, accounting, compliance, security; anything that must feel trustworthy and unhurried.
- **Avoid when:** the pace is fast or playful; its sine easing and long fades slow the video down on purpose.

## vapor

**Reference:** Raycast.

![vapor](media/styles/vapor.jpg)

Black ground, Sora with Martian Mono for counts, the quickest motion of all the presets. **Signature:** every count
is a pressed keycap (the current one pushed down and lit); red diagonal stripes appear once, on the title; a white
pill is the anchor of the closing.

- **Best for:** productivity and launcher apps, keyboard shortcuts, command palettes, power-user features.
- **Avoid when:** the audience is not keyboard-minded; the keycaps then read as decoration.

## noir

**Reference:** Resend.

![noir](media/styles/noir.jpg)

Pure black, a high-contrast serif (Bodoni Moda) for display over Albert Sans for text, translucent hairlines and a
faint warm and cool wash in the corners. Slow, symmetric easing. **Signature:** counts in serif italic; the one solid
piece is a white rectangle on the closing.

- **Best for:** email and content products, design tools, editorial or brand-led stories, a premium launch.
- **Avoid when:** the video is a dense how-to; the serif and the restraint favor few, strong words.

## studio

**Reference:** Cal.com.

![studio](media/styles/studio.jpg)

White and zinc, a friendly grotesque (Bricolage Grotesque over Figtree), chapters as a pill group and a dark closing
card. **Signature:** list rows are stamped with the real time each item is named in the narration (from timings).

- **Best for:** scheduling and booking, forms, internal tools, step-by-step tutorials, videos with a clear agenda.
- **Avoid when:** you need drama or a strong brand color; it is intentionally neutral.

## field

**Reference:** Wise.

![field](media/styles/field.jpg)

Sage ground, lime fields, forest ink, and a heavy, wide grotesque (Archivo 850). **Signature:** the title straddles
the sage/lime edge as the lime rises; the chapter card is all lime; the closing is forest with lime type; the current
list item turns forest.

- **Best for:** money transfers, consumer finance, a bold or cheerful launch, a brand that already lives in green.
- **Avoid when:** the subject is serious or sensitive; the color fields are loud by design.

## dusk

**Reference:** Superhuman.

![dusk](media/styles/dusk.jpg)

Three grounds: navy for title and closing, teal for chapters, white for lists. Schibsted Grotesk, tight, with a violet
sky glowing at the bottom of the navy cards and quick motion.

- **Best for:** email, messaging, inbox and calendar products, anything sold on speed and focus.
- **Avoid when:** you want one steady ground; the three grounds change the mood from card to card.
