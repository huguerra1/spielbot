use fframes::{EncoderOptions, RenderOptions, StaticMediaProvider, cli};
#[cfg(all(
    not(test),
    feature = "dynamic-linking",
    any(target_os = "macos", target_os = "linux"),
    not(target_feature = "crt-static")
))]
use fframes_dylib as _;
use fframes_skia_renderer::cli::SkiaRenderers;
use std::process::ExitCode;
use {{crate_ident}}::{Media, film};

fn main() -> ExitCode {
    let media = Media::prepare().expect("media");
    let video = film();
    cli::new(
        &video,
        RenderOptions {
            media: Some(&media),
            video_encoder_options: EncoderOptions {
                preferred_encoder: Some("libx264"),
                codec_params: Some(&[("crf", "18"), ("preset", "medium")]),
                ..Default::default()
            },
            ..Default::default()
        },
    )
    .default_output("../build/out/video.mp4")
    .renderers(SkiaRenderers::default())
    .run()
}
