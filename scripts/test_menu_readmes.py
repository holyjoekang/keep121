"""Regression tests for the menu history updater. No network or extra dependencies."""
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().with_name("sync_menu_readmes.py")


class MenuHistory(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.git("init", "-q")
        self.git("config", "user.name", "Menu Tests")
        self.git("config", "user.email", "tests@example.invalid")
        self.git("config", "commit.gpgsign", "false")
        self.git("config", "core.autocrlf", "false")
        for d in ("signal", "signal/learn", "signal/learn/board", "signal/book", "expert"):
            self.put(f"{d}/index.html", "ok")
        self.put("README.md", "# 홈\n")
        self.put("signal/README.md", "# 보존할 소개\r\n")
        self.base = self.commit("initial")

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root).decode("utf-8").strip()

    def put(self, name, body):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(body.encode("utf-8"))

    def get(self, name):
        return (self.root / name).read_bytes().decode("utf-8")

    def commit(self, msg):
        self.git("add", "-A")
        self.git("commit", "-qm", msg)
        return self.git("rev-parse", "HEAD")

    def sync(self, *args, success=True):
        res = subprocess.run([sys.executable, str(SCRIPT), "--before", self.base, *args],
                             cwd=self.root, capture_output=True)
        self.assertEqual(res.returncode == 0, success, res.stderr.decode("utf-8", "replace"))
        return res.stdout.decode("utf-8")

    def test_batch_and_rerun(self):
        self.put("signal/learn/board/files/a.xlsx", "practice")
        a = self.commit("수업 | 1 <tag>")
        self.put("signal/learn/board/files/b.md", "instructions")
        b = self.commit("수업 2")
        self.sync("--check", success=False)
        self.sync("--stage")
        self.assertEqual(set(self.git("diff", "--cached", "--name-only").splitlines()),
                         {"README.md", "signal/README.md", "signal/learn/README.md",
                          "signal/learn/board/README.md"})
        doc = self.get("signal/README.md")
        self.assertTrue(doc.startswith("# 보존할 소개\r\n"))
        self.assertIn(r"수업 \| 1 &lt;tag&gt;", doc)
        self.assertLess(doc.index(b), doc.index(a))
        self.assertFalse((self.root / "expert/README.md").exists())
        self.commit("publish docs")
        self.assertEqual(self.sync("--check"), "")
        self.put("signal/learn/README.md", self.get("signal/learn/README.md") + "\n후기")
        self.commit("docs only")
        self.assertEqual(self.sync("--check"), "")
        self.put("signal/learn/index.html", "new")
        self.commit("content")
        self.sync()
        self.assertTrue(self.get("signal/learn/README.md").endswith("\n후기"))
        self.assertNotIn("content", self.get("signal/learn/board/README.md"))

    def test_moved_menu_flat_page_and_generator(self):
        self.put("expert/bio/card.html", "profile")
        self.put("scripts/build_signal_book.cjs", "changed")
        self.commit("new menu")
        self.sync()
        self.assertIn("card.html", self.get("expert/bio/README.md"))
        self.assertIn("build", self.get("signal/book/README.md"))
        self.commit("history")
        self.git("rm", "-qr", "expert/bio")
        self.commit("remove menu")
        self.sync()
        self.assertFalse((self.root / "expert/bio/README.md").exists())
        self.assertIn("remove menu", self.get("expert/README.md"))

    def test_history_limit_and_bad_marker(self):
        for i in range(7):
            self.put("signal/signals.json", str(i))
            self.commit(f"batch-{i}")
        self.sync()
        doc = self.get("signal/README.md")
        self.assertEqual(doc.count("/commit/"), 5)
        self.assertNotIn("batch-1", doc)
        self.commit("history")
        root = self.get("README.md")
        self.put("signal/README.md", "<!-- keep121-menu-log:begin -->")
        self.put("signal/signals.json", "new")
        self.commit("invalid marker")
        self.sync(success=False)
        self.assertEqual(root, self.get("README.md"))


if __name__ == "__main__":
    unittest.main()
