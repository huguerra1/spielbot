# The fframes engine

`"engine": "fframes"` in `project.json` draws the video with [fframes](https://fframes.studio) instead of HyperFrames:
every scene is Rust code in the project's `video/` crate, rendered frame by frame on the CPU or the GPU. Choose it for
drawn videos (architecture, flows, explainers) that need continuous motion, a camera, 3D or many moving parts. The
default engine (`hyperframes`) stays the choice for app tutorials: fframes does not place app recordings yet.

Phases 0 to 4 do not change: brief, script, voice. Phases 6 and 7 (compose, render) happen in `video/`.

## Workflow

```sh
bin/spielbot video <project>          # once: video/ from templates/fframes, fonts, a first timing.rs
bin/spielbot timing <project>         # video/src/timing.rs from the voice (or the floors), voices to video/media/
bin/spielbot ff <project> timeline    # scenes and their frame ranges
bin/spielbot ff <project> strip Contas -n 8      # contact sheet of one scene: review the motion
bin/spielbot ff <project> frame Contas@50%       # one frame at full size
bin/spielbot ff <project> inspect --pops          # missing fonts or glyphs, text off canvas, sudden jumps
bin/spielbot ff <project> audio analyze           # loudness and silences
bin/spielbot render <project> [name]  # build/out/<name>.mp4
```

The first `ff` builds fframes and FFmpeg into one shared cargo folder (`~/.cache/spielbot/cargo-target`, or
`SPIELBOT_CARGO_TARGET`): about 10 minutes once per machine, then seconds per change. `bin/spielbot doctor` lists
what the build needs.

## Timing: floors, voice, steps

One phrase is one step on screen, as in every spielbot video (`docs/principles.md`).

1. **Draft without a voice.** Write `video/beats.json`: per scene, how many seconds each step needs on screen
   (`{"01-contas": [4.5, 5.0, 3.0]}`). `bin/spielbot timing` lays the steps out from these floors, so the scenes can
   be drawn and reviewed before there is a voice.
2. **Narrate.** `bin/spielbot narrate` reads `video/beats.json` and stretches the pause after any phrase shorter than
   its step, so the next phrase never arrives before the picture does.
3. **Apply.** `bin/spielbot timing` again: now every step starts with its phrase, and each scene lasts its voice plus
   the lead and a short tail. Render.

A scene reads its times from `timing.rs` and never hard-codes them: `at("01-contas", 2)` is the start of step 3,
`scene("01-contas").beats` the steps with their captions (the phrase without its final period). A scene that needs
captions written for the screen keeps its own text and takes only the times.

`project.json` → `fframes`: `lead` (seconds of picture before the first phrase, default 0.6), `leads` (per scene),
`fade` (cross-fade between scenes, default 0.5).

## The kit

`toolkit/fframes/kit` is the `spielbot-kit` crate every video depends on. A scene is a function `fn(&mut K) ->
Svgr<'static>` of the scene time `k.t`; every piece computes its own state from `t` and draws nothing before it
enters.

| piece | what |
| --- | --- |
| `prog`, `window`, `enter`, `Ease` | progress of an animation, on/off windows, the `K.in` entrance |
| `cam` | a 2D camera over the diagram: keys of center and zoom, eased between them |
| `K::header`, `K::words`, `K::caption`, `Tx` | scene header, words rising from a mask, the step caption, plain text |
| `Nd`, `Rect` | a node: icon, title, subtitle; lit, dimmed and leaving by time |
| `Conn` | a connector with rounded corners: draws itself, carries items (`flow`, `stream`, `item_to`) |
| `Kind` | what travels: message, photo, alert, heartbeat, rejected; told apart by shape, not color |
| `K::pill`, `K::queue`, `badge`, `frame_rect`, `strike`, `chapter` | tags, queues that fill, badges, account frames, strikes, chapter cards |
| `icon` | any [Lucide](https://lucide.dev/icons) icon by name (`toolkit/fframes/icons.py` regenerates the table) |
| `Film`, `Narration`, `Timing` | the video: scenes in order, voices placed at each scene's lead, cross-fades |

Colors are the `slate` preset; `project.json` → `theme` overrides `bg surf line ink mut sub hi` at build time. The
thousands separator follows `lang`. For anything else (3D, shaders, Lottie, audio mixing) use fframes directly: its
repository's `AGENTS.md` documents the API, and `fframes::three_d` is enabled in the template.

## Motion

The calm rules of `docs/motion.md` are written for HyperFrames tutorials, where the recorded app is the subject. A
drawn fframes video has nothing else to look at, so motion carries it:

- something moves while the voice speaks: items travel the connectors, queues fill and drain, counters run;
- the camera moves to what the phrase names, and pulls back to show where it sits;
- each scene has a structure of its own, not the same entrance on every element;
- every state change has a second channel besides color: an icon, a badge, a shape or a word.

Review with `strip` (one image per scene) and `inspect --pops` before the user watches anything.
