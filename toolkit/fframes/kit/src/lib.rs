//! spielbot's motion kit for videos made with [fframes](https://fframes.studio).
//!
//! `draw` holds the pieces a scene is drawn with, `diagram` reads diagrams laid out by archify, `film` turns the
//! scenes and the narration timings into the video. `docs/fframes.md` describes the workflow.

pub mod diagram;
pub mod draw;
pub mod film;
mod icons;

pub use draw::*;
pub use film::{Beats, Draw, Film, Music, Narration, Timing};
pub use fframes::{Svgr, svgr};
