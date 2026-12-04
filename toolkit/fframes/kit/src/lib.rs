//! spielbot's motion kit for videos made with [fframes](https://fframes.studio).
//!
//! `draw` holds the pieces a scene is drawn with, `film` turns the scenes and the narration timings into the
//! video. `docs/fframes.md` describes the workflow.

pub mod draw;
pub mod film;
mod icons;

pub use draw::*;
pub use film::{Beats, Draw, Film, Narration, Timing};
pub use fframes::{Svgr, svgr};
