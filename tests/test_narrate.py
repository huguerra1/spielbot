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


class Respell(unittest.TestCase):
    def test_a_key_matches_the_start_of_a_word_and_keeps_the_rest(self):
        self.assertEqual(narrate.respell("Two GIFs, one gif.", {"GIF": "jif"})[0], "Two jifs, one jif.")

    def test_a_respelling_of_two_words_keeps_the_index_of_each_script_word(self):
        spoken, index = narrate.respell("Restart nginx now", {"nginx": "engine x"})
        self.assertEqual(spoken, "Restart engine x now")
        self.assertEqual(index, [0, 1, 3])


class Captions(unittest.TestCase):
    def test_a_long_phrase_splits_at_a_comma_and_each_chunk_starts_on_its_first_word(self):
        phrase = "First we open the page, then we type the name"
        words = [i * 0.5 for i in range(10)]
        out = narrate.captions(phrase, 10.0, 16.0, words, list(range(10)))
        self.assertEqual([c["text"] for c in out], ["First we open the page,", "then we type the name"])
        self.assertEqual([(c["start"], c["end"]) for c in out], [(10.0, 12.5), (12.5, 16.0)])


if __name__ == "__main__":
    unittest.main()
