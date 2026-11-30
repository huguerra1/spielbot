"""Unit tests of toolkit/narrate/narrate.py. Run: python3 -m unittest discover tests"""
import sys, tempfile, unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "toolkit" / "narrate"))
import narrate


def project(script: str) -> Path:
    d = Path(tempfile.mkdtemp())
    (d / "script.md").write_text(script)
    return d


class Scenes(unittest.TestCase):
    def test_each_scene_gets_its_own_phrases(self):
        p = project("### a\n\n- **Kind:** app\n\n```narration\nOne.\n\nTwo  words.\n```\n\n### b\n\n```narration\nThree.\n```\n")
        self.assertEqual(narrate.scenes(p), {"a": ["One.", "Two words."], "b": ["Three."]})

    def test_scene_without_narration_is_an_error_naming_it(self):
        p = project("### a\n\n- **Kind:** app\n\n### b\n\n```narration\nHello.\n```\n")
        with self.assertRaises(SystemExit) as e:
            narrate.scenes(p)
        self.assertIn("### a", str(e.exception))
        self.assertNotIn("### b", str(e.exception))


if __name__ == "__main__":
    unittest.main()
