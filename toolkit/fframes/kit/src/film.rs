//! The video: the script's scenes in order, each with its narration, cross-faded into the next.
//!
//! `bin/spielbot timing` writes the project's `src/timing.rs` from `build/timings.json` (or, before the voice
//! exists, from the floors in `beats.json`): one [`Timing`] per scene. A scene module reads its step times from
//! there and never hard-codes them, so a new narration only needs `spielbot timing` and a render.

use fframes::{
    AudioMap, AudioTimestamp, AudioTrack, Ducking, Color, Duration, FFramesContext, Frame, Overlap, Scene,
    Scenes, Svgr, Video, svgr,
};

use crate::draw::{BG, Ease, K, LINE, prog};

/// A scene's steps: the start of each phrase (scene time, lead included) and its caption.
pub type Beats = &'static [(f32, &'static str)];

/// Draws one frame of a scene.
pub type Draw = fn(&mut K) -> Svgr<'static>;

/// The narration of one scene.
#[derive(Debug)]
pub struct Timing {
    /// The scene id of `script.md`.
    pub id: &'static str,
    /// Length on screen, in seconds.
    pub dur: f32,
    /// Seconds of picture before the first phrase.
    pub lead: f32,
    /// Whether `media/voice-<id>.mp3` exists (false in a draft made from the floors).
    pub voice: bool,
    pub beats: Beats,
    /// When each word of each phrase starts (scene time), from the voice; empty lists in a draft from the floors.
    pub words: &'static [&'static [f32]],
}

impl Timing {
    /// Start of step `i`.
    pub const fn at(&self, i: usize) -> f32 {
        self.beats[i].0
    }
    /// Start of word `j` of phrase `i`: sync a hit to the word that names it. Before the voice exists, the phrase's
    /// start plus 0.35 s a word.
    pub fn word(&self, i: usize, j: usize) -> f32 {
        match self.words.get(i).and_then(|w| w.get(j)) {
            Some(&w) => w,
            None => self.beats[i].0 + 0.35 * j as f32,
        }
    }
}

/// Every scene's narration, in video order, and the cross-fade between scenes.
#[derive(Debug)]
pub struct Narration {
    pub fade: f32,
    pub scenes: &'static [Timing],
    pub music: Option<Music>,
}

/// Background music under the whole video (`project.json` → `music`), copied to `media/music.mp3`.
#[derive(Debug)]
pub struct Music {
    /// Level while no voice plays (the opening, the ending), as a fraction of the voice's loudness.
    pub intro: f32,
    /// Level under the voice, as a fraction of the voice's loudness.
    pub bed: f32,
}

impl Narration {
    /// The scene `id`. Usable in a `const`, so a missing scene fails the build.
    pub const fn scene(&self, id: &str) -> &'static Timing {
        let mut i = 0;
        while i < self.scenes.len() {
            if eq(self.scenes[i].id, id) {
                return &self.scenes[i];
            }
            i += 1;
        }
        panic!("no scene with this id in timing.rs: run `bin/spielbot timing <project>`")
    }
}

pub(crate) const fn eq(a: &str, b: &str) -> bool {
    let (a, b) = (a.as_bytes(), b.as_bytes());
    if a.len() != b.len() {
        return false;
    }
    let mut i = 0;
    while i < a.len() {
        if a[i] != b[i] {
            return false;
        }
        i += 1;
    }
    true
}

#[derive(Debug)]
struct Part {
    timing: &'static Timing,
    draw: Draw,
    first: bool,
    fade: f32,
}

impl Scene for Part {
    fn duration(&self) -> Duration<'_> {
        Duration::Seconds(self.timing.dur)
    }

    fn name(&self) -> &'static str {
        self.timing.id
    }

    fn overlap(&self) -> Overlap {
        if self.first {
            Overlap::None
        } else {
            Overlap::Previous(self.fade)
        }
    }

    fn render_frame<'a>(&'a self, mut frame: Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a> {
        let t = frame.seconds();
        let dur = self.timing.dur;
        let fade_in = if self.first {
            1.0
        } else {
            prog(t, 0.0, self.fade, Ease::P1InOut)
        };
        let op = fade_in * (1.0 - prog(t, dur - self.fade, self.fade, Ease::P1InOut));
        if op <= 0.0 {
            return Svgr::empty();
        }
        let mut k = K {
            t,
            frame: &mut frame,
            ctx,
        };
        let body = (self.draw)(&mut k);
        svgr!(<g opacity={op}>{body}</g>)
    }
}

/// The whole video, 1920x1080 at 30 fps, on the `slate` background.
#[derive(Debug)]
pub struct Film {
    parts: Vec<Part>,
    voices: Vec<(String, f32)>,
    music: Option<&'static Music>,
    total: f32,
}

impl Film {
    /// `scenes`: each scene id with the function that draws it, in video order.
    pub fn new(narration: &'static Narration, scenes: &[(&str, Draw)]) -> Self {
        let parts: Vec<Part> = scenes
            .iter()
            .enumerate()
            .map(|(i, &(id, draw))| Part {
                timing: narration.scene(id),
                draw,
                first: i == 0,
                fade: narration.fade,
            })
            .collect();
        // Each voice starts at its scene's start plus the scene's lead. A scene that overlaps the previous one
        // starts `fade` before it ends, so the next one starts `dur` later (after the first, `dur - fade`).
        let mut start = 0.0;
        let mut voices = Vec::new();
        for (i, p) in parts.iter().enumerate() {
            if p.timing.voice {
                voices.push((format!("voice-{}.mp3", p.timing.id), start + p.timing.lead));
            }
            start += if i == 0 {
                p.timing.dur - narration.fade
            } else {
                p.timing.dur
            };
        }
        let total = start + narration.fade;
        Self { parts, voices, music: narration.music.as_ref(), total }
    }
}

impl Video for Film {
    const FPS: usize = 30;
    const WIDTH: usize = 1920;
    const HEIGHT: usize = 1080;
    const BACKGROUND_COLOR: Color = Color::BLACK;

    fn duration(&self) -> Duration<'_> {
        Duration::Auto
    }

    fn audio(&self) -> AudioMap<'_> {
        let voices = self.voices.iter().map(|(file, at)| {
            AudioTrack::new(file.as_str(), AudioTimestamp::Second(*at)..AudioTimestamp::Eof)
                .normalize_lufs(-16.)
                .voice()
        });
        // The music sits at `intro` while nobody speaks and ducks to `bed` under the voice. Phrases closer than
        // 4 s count as one stretch of speech, so the bed stays down through a scene instead of pumping.
        let music = self.music.map(|m| {
            AudioTrack::new("music.mp3", AudioTimestamp::Second(0.)..AudioTimestamp::Second(self.total))
                .normalize_lufs(-16.)
                .gain_db(20. * m.intro.log10())
                .fade_in(1.)
                .fade_out(3.)
                .duck(Ducking {
                    depth_db: 20. * (m.bed / m.intro).log10(),
                    attack: 0.8,
                    hold: 0.5,
                    release: 1.5,
                    merge_gap: 4.,
                })
        });
        voices.chain(music).collect()
    }

    fn define_scenes(&self) -> Scenes<'_> {
        let scenes: Vec<&dyn Scene> = self.parts.iter().map(|p| p as &dyn Scene).collect();
        Scenes::from(scenes)
    }

    fn render_frame<'a>(&'a self, frame: Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a> {
        svgr!(
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"
                 width={ctx.current_video_size.width} height={ctx.current_video_size.height}>
                <rect width="1920" height="1080" fill={BG} />
                // The slate preset's hairline columns.
                <path d="M159.5 0V1080M319.5 0V1080M479.5 0V1080M639.5 0V1080M799.5 0V1080M959.5 0V1080M1119.5 0V1080M1279.5 0V1080M1439.5 0V1080M1599.5 0V1080M1759.5 0V1080M1919.5 0V1080"
                      stroke={LINE} stroke-width="1" opacity="0.3" />
                {ctx.render_scenes(&frame)}
            </svg>
        )
    }
}
