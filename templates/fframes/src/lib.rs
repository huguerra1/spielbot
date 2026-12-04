//! The scenes of this video, in the order of script.md. Each scene module draws one scene from its time `k.t`; step
//! times come from `timing.rs` (`bin/spielbot timing`), never written by hand.

mod timing;

use spielbot_kit::*;

use crate::timing::{at, scene};

// `stereo`: the music keeps both channels (the voices are mono files either way).
fframes::include_media_dir!(pub struct Media, "media", stereo);

/// The video: every scene id of script.md with the function that draws it.
pub fn film() -> Film {
    Film::new(&timing::NARRATION, &[("{{first_scene}}", first)])
}

/// A first scene to start from: a header, two nodes and a connector, one step per phrase.
fn first(k: &mut K) -> Svgr<'static> {
    const ID: &str = "{{first_scene}}";
    let beats = scene(ID).beats;
    let step = |i: usize| if i < beats.len() { at(ID, i) } else { f32::INFINITY };
    let t = k.t;
    let head = k.header("first-h", "spielbot", "A first scene");
    let a = Rect::new(360.0, 460.0, 420.0, 120.0);
    let b = Rect::new(1140.0, 460.0, 420.0, 120.0);
    let na = Nd::new(a, "monitor", "Source", "where it starts").show(t, step(0));
    let nb = Nd::new(b, "database", "Target", "where it ends").lit(step(1) + 1.0).show(t, step(1) + 0.6);
    let c = Conn::new(&[a.right(), b.left()]);
    let line = c.draw(t, step(1), 0.6);
    let flow = c.stream(t, step(1) + 0.6, f32::INFINITY, 0.9, 1.2, Kind::Msg);
    let cap = k.caption(beats);
    svgr!(<g>{head}{na}{nb}{line}{flow}{cap}</g>)
}
