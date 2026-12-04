---
name: spielbot-compose-fframes
description: Phase 6 of a spielbot video whose project.json has "engine": "fframes". Use to draw the scenes in video/, lay out diagrams with archify, review frames and preview.
---

# Compose with fframes

Every scene is Rust in `<project>/video/`, drawn with the kit from `docs/fframes.md`: read it first, then follow its
"Motion" rules in every scene. For fframes itself beyond the kit (3D, shaders, Lottie, the audio mix), load the
`fframes-video` skill and the reference it names.

1. **Shot list.** Write `video/SHOTS.md`: per scene of `script.md`, per phrase, what moves on screen while it plays
   and where the camera looks. Done when every phrase names its moving subject; a phrase whose screen holds still
   gets one before any code.
2. **Crate.** `bin/spielbot video <project>` once (skip when `video/` exists).
3. **Diagrams.** Every scene with boxes and arrows gets `video/diagrams/<name>.json` in archify's format (load the
   `archify` skill for the fields). `bin/spielbot layout <project>` until it exits 0: apply the fix archify prints
   for each error; never place boxes by hand in Rust.
4. **Floors and draft timing.** Write `video/beats.json` (seconds each step needs on screen, from the shot list),
   then `bin/spielbot timing <project>`. Before the voice exists the steps follow these floors.
5. **Scenes.** One module per scene in `video/src/scenes/`, registered in `film()` in script order. Times come from
   `timing.rs` (`at(id, i)`), positions from `layout/`. After each scene: `bin/spielbot ff <project> strip <scene>
   -n 8 -o <png>` and read the sheet. Done when the sheet shows each phrase's subject in place by its next step.
6. **Voice.** When phase 4 has narrated, `bin/spielbot timing <project>` again so every step starts with its phrase,
   then strip each scene once more.
7. **Check.** `bin/spielbot ff <project> inspect --pops` reports no problems, and `bin/spielbot ff <project> frame`
   at the busiest moment of each scene shows every text inside its box. `bin/spielbot ff <project> audio analyze`
   puts the mix near -16 LUFS with a true peak below -1 dBTP.
8. **Preview.** Render the scene the user cares about most (`bin/spielbot render <project> preview <scene>`) and give
   them the path; for the whole video, the contact sheet of `strip -n 24`.

**Gate:** check passes and the user approves the preview. Next: `spielbot-render`.
