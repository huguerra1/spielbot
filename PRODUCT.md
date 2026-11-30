# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences. The **operator** is a developer or product person who opens this repository in a coding agent and
asks for a video in plain words; the agent runs the production and the operator approves each phase. The
**viewer** watches the rendered MP4 and is one of: an end user learning a task (tutorial, onboarding, help
center), a prospect deciding whether to adopt (demo, feature launch), an internal team (training, changelog), or
a developer community (README, open-source launch).

## Product Purpose

spielbot produces narrated product videos end to end: interview, script, voice, screen capture of the real app,
composition and a 1080p MP4. Success is a video the viewer understands on first watch, in which the real product
is the protagonist and every on-screen action lands exactly when the voice names it.

## Positioning

One clock: the generated voice writes `build/timings.json`, the recording waits for each phrase before playing
its beat, and the composition times captions, cards and cuts from the same file. Nothing is aligned by hand, so a
scene is re-recorded or re-voiced without re-editing.

## Operating Context

Videos are watched full screen on desktop (YouTube, a site, a presentation) at 1920x1080. Real screens come from
the real app recorded headless with Playwright; drawn scenes (title, chapters, lists, concept motion, closing)
exist only where there is no screen to show. The composition is HyperFrames (HTML + GSAP on a paused timeline),
rendered frame by frame, so every animation must be deterministic.

## Capabilities and Constraints

- Card types: `title`, `chapter`, `list`, `closing`, and the data cards `bars`, `line`, `donut`, `table`, `flow`,
  `stat`; custom drawn scenes in a project's `motion.mjs`.
- Overlays on recorded scenes: captions, badges (icon + text), a drawn cursor with click ripples, numbered callouts
  around real elements.
- Each card part appears when its phrase starts (`f[i]`); chapter cards carry no captions.
- Fonts and assets are embedded in the composition (offline, reproducible render).
- Language of the video follows the brief (pt-BR and en-US in use); titles must survive long words.

## Brand Commitments

The video's look is chosen per project from a set of presets; a project's `theme` can override colors with the
client's brand. All presets follow the shared conventions in `DESIGN.md` (calm precision; a reference inspires,
it is never cloned).

## Evidence on Hand

`examples/hello/` (a 45-second video against `examples/demo-app/`, with recorded clips and frames) and
`docs/media/spielbot-intro.mp4`. No customer logos, testimonials or metrics exist; none may be invented.

## Product Principles

1. The recorded app is the protagonist; drawn chrome never competes with it.
2. Information arrives with the voice, never after a choreographed wait.
3. Legible at a glance: weight and size hold up when the player is reduced.
4. Deterministic and reproducible: the same project renders the same frames.

## Accessibility & Inclusion

Color-blind safe by design: no state, badge or highlight is carried by color alone (always icon, text, shape or
position too). Text contrast AA on every surface, captions included.
