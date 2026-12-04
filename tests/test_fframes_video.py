"""Unit tests of toolkit/fframes/video.py. Run: python3 -m unittest discover tests"""
import contextlib, io, json, sys, tempfile, unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "toolkit" / "fframes"))
import video

SCRIPT = "### 01-a\n\n```narration\nFirst phrase.\nSecond phrase.\n```\n\n### 02-b\n\n```narration\nOnly one.\n```\n"


def project(cfg: dict | None = None, floors: dict | None = None, timings: dict | None = None) -> Path:
    d = Path(tempfile.mkdtemp())
    (d / "script.md").write_text(SCRIPT)
    (d / "project.json").write_text(json.dumps({"title": "t", "lang": "en-US", **(cfg or {})}))
    (d / "video" / "src").mkdir(parents=True)
    (d / "video" / "media").mkdir()
    if floors is not None:
        (d / "video" / "beats.json").write_text(json.dumps(floors))
    if timings is not None:
        (d / "build" / "audio").mkdir(parents=True)
        (d / "build" / "timings.json").write_text(json.dumps(timings))
        for scene in timings:
            (d / "build" / "audio" / f"{scene}.mp3").write_bytes(b"mp3")
    return d


def voiced(starts: list[float], duration: float) -> dict:
    return {"duration": duration, "phrases": [{"start": s} for s in starts]}


class Plan(unittest.TestCase):
    def test_without_a_voice_the_steps_follow_the_floors(self):
        scenes, is_voiced = video.plan(project(floors={"01-a": [3.0, 2.0]}))
        self.assertFalse(is_voiced)
        a, b = scenes
        # lead 0.6, then floor 3.0 + the 0.6 gap narrate adds; the last step gets 0.8 and the 0.3 tail
        self.assertEqual(a["beats"], [(0.6, "First phrase"), (4.2, "Second phrase")])
        self.assertAlmostEqual(a["dur"], 7.3, places=3)
        self.assertFalse(a["voice"])
        self.assertEqual(b["beats"], [(0.6, "Only one")])  # no floor: 2.5 s per step

    def test_with_a_voice_the_steps_are_the_phrase_starts_plus_the_lead(self):
        p = project(cfg={"fframes": {"lead": 0.5, "leads": {"02-b": 1.0}}},
                    timings={"01-a": voiced([0.0, 3.21], 6.0), "02-b": voiced([0.0], 2.0)})
        (a, b), is_voiced = video.plan(p)
        self.assertTrue(is_voiced)
        self.assertEqual([s for s, _ in a["beats"]], [0.5, 3.71])
        self.assertAlmostEqual(a["dur"], 6.8, places=3)  # 0.5 + 6.0 + 0.3, already on a frame
        self.assertEqual(b["beats"][0][0], 1.0)

    def test_the_length_is_rounded_up_to_a_whole_frame(self):
        (a, _), _ = video.plan(project(timings={"01-a": voiced([0.0, 1.0], 2.01), "02-b": voiced([0.0], 1.0)}))
        self.assertAlmostEqual(a["dur"] * video.FPS, round(a["dur"] * video.FPS), places=6)
        self.assertGreaterEqual(a["dur"], 0.6 + 2.01 + 0.3)

    def test_a_voice_that_misses_a_scene_falls_back_to_the_floors(self):
        _, is_voiced = video.plan(project(timings={"01-a": voiced([0.0, 1.0], 2.0)}))
        self.assertFalse(is_voiced)


class Timing(unittest.TestCase):
    def test_writes_timing_rs_and_copies_each_voice(self):
        p = project(timings={"01-a": voiced([0.0, 1.0], 2.0), "02-b": voiced([0.0], 1.0)})
        with contextlib.redirect_stdout(io.StringIO()):
            video.timing(p)
        rs = (p / "video" / "src" / "timing.rs").read_text()
        self.assertIn('id: "01-a"', rs)
        self.assertIn('(1.600, "Second phrase")', rs)
        self.assertIn("voice: true", rs)
        self.assertTrue((p / "video" / "media" / "voice-02-b.mp3").exists())

    def test_a_draft_removes_voices_left_from_an_older_narration(self):
        p = project(floors={})
        (p / "video" / "media" / "voice-01-a.mp3").write_bytes(b"old")
        with contextlib.redirect_stdout(io.StringIO()):
            video.timing(p)
        self.assertFalse((p / "video" / "media" / "voice-01-a.mp3").exists())
        self.assertIn("voice: false", (p / "video" / "src" / "timing.rs").read_text())


class Env(unittest.TestCase):
    def test_exports_valid_theme_colors_and_the_language_separator(self):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            video.env(project(cfg={"lang": "pt-BR", "theme": {"hi": "#00AFC8", "ink": "red; rm -rf /"}}))
        self.assertIn("export SPIELBOT_HI='#00AFC8'", out.getvalue())
        self.assertNotIn("INK", out.getvalue())
        self.assertIn("export SPIELBOT_THOUSANDS='.'", out.getvalue())


if __name__ == "__main__":
    unittest.main()
