"""Exercise the actual QML store with disposable Quickshell state."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest


CONFIG = Path(__file__).with_name("state-store.qml").resolve()
PROGRESS = dict(schemaVersion=3, dayKey="2026-08-28", currentId="", favorites=[],
                counts={}, history=[], queue=[], shuffleSeed=1234, paused=False,
                personalEntries=[], notificationNextAt=0, notificationScheduleSignature="",
                notificationSeed=4321, lastNotificationId="")
PERSONAL = dict(format="omarchy-zikr-personal", version=1, entries=[
    dict(id="personal-test", arabic="ذكر", category="General", repeatCount=1,
         includeInRotation=False)
])


class StateStoreTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.env = dict(os.environ, QT_QPA_PLATFORM="offscreen",
                        ZIKR_TEST_COMPONENT=(CONFIG.parents[1] / "state/StateStore.qml").as_uri(),
                        XDG_STATE_HOME=folder.name, ZIKR_TEST_HOME=folder.name)
        self.env.pop("WAYLAND_DISPLAY", None)
        output = self.run_store("probe")
        self.progress = Path(output.split("PROGRESS_PATH ")[1].splitlines()[0])
        self.assertTrue(self.progress.is_relative_to(folder.name))
        self.personal = self.progress.with_name("omarchy-zikr-personal.json")

    def run_store(self, mode="save"):
        run = subprocess.run(["qs", "-p", str(CONFIG), "--no-color"],
                             env=dict(self.env, ZIKR_TEST_MODE=mode),
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                             text=True, timeout=5)
        self.assertEqual(run.returncode, 0, run.stdout)
        self.assertNotIn("ERROR", run.stdout)
        return run.stdout

    def test_missing_then_reload(self):
        self.assertIn("RESULT loaded 0", self.run_store())
        self.assertTrue(json.loads(self.progress.read_text())["paused"])
        self.personal.write_text(json.dumps(PERSONAL))
        self.assertIn("RESULT loaded 1", self.run_store())
        self.assertFalse(json.loads(self.progress.read_text())["paused"])
        self.assertEqual(json.loads(self.personal.read_text())["entries"][0]["arabic"], "ذكر")

    def test_second_monitor_blocks_pending_saves(self):
        self.assertIn("RESULT blocked", self.run_store("peer"))
        self.assertEqual(self.progress.read_bytes(), b"{")
        self.assertFalse(self.personal.exists())

    def test_repair_then_retry(self):
        self.progress.write_bytes(b"{")
        self.personal.write_text(json.dumps(PERSONAL))
        self.env["ZIKR_TEST_REPAIR"] = json.dumps(PROGRESS)
        output = self.run_store("retry")
        self.assertIn("RESULT blocked", output)
        self.assertIn("RECOVERED 1", output)
        self.assertTrue(json.loads(self.progress.read_text())["paused"])
        self.assertEqual(json.loads(self.personal.read_text()), PERSONAL)

    def test_legacy_migration_requires_missing_library(self):
        old = dict(PROGRESS, schemaVersion=2, personalEntries=PERSONAL["entries"])
        self.progress.write_text(json.dumps(old))
        self.personal.write_bytes(b"bad")
        self.assertIn("RESULT blocked", self.run_store("migrate"))
        self.assertEqual(json.loads(self.progress.read_text()), old)
        self.assertEqual(self.personal.read_bytes(), b"bad")
        self.personal.unlink()
        self.assertIn("RESULT loaded 1", self.run_store("migrate"))
        self.assertEqual(json.loads(self.progress.read_text())["personalEntries"], [])
        self.assertEqual(json.loads(self.personal.read_text())["entries"][0]["id"], "personal-test")

    def test_byte_limits(self):
        for path, data, limit in [(self.progress, PROGRESS, 256 * 1024),
                                  (self.personal, PERSONAL, 4 * 1024 * 1024)]:
            raw = json.dumps(data, ensure_ascii=False).encode().ljust(limit)
            with self.subTest(file=path.name):
                path.write_bytes(raw + b" ")
                self.assertIn("RESULT blocked", self.run_store())
                self.assertEqual(path.read_bytes(), raw + b" ")
                path.write_bytes(raw)
                self.assertIn("RESULT loaded", self.run_store())

    def test_invalid_files_block_both_saves(self):
        for path, bad in [(self.progress, b"{"), (self.personal, b""),
                          (self.progress, b"null"), (self.personal, b"{}"),
                          (self.progress, json.dumps(dict(PROGRESS, favorites=42)).encode()),
                          (self.progress, json.dumps(dict(PROGRESS, schemaVersion=4)).encode()),
                          (self.personal, json.dumps(PERSONAL).encode().replace(b"General", b"\xff"))]:
            with self.subTest(file=path.name, size=len(bad)):
                self.progress.write_text(json.dumps(PROGRESS))
                self.personal.write_text(json.dumps(PERSONAL))
                path.write_bytes(bad)
                before = [p.read_bytes() for p in (self.progress, self.personal)]
                result = self.run_store()
                self.assertIn("RESULT blocked", result)
                self.assertEqual(before, [p.read_bytes() for p in (self.progress, self.personal)])

    def test_read_error_is_not_missing(self):
        self.personal.mkdir()
        self.assertIn("RESULT blocked", self.run_store())
        self.assertFalse(self.progress.exists())
        self.assertTrue(self.personal.is_dir())
        self.personal.rmdir()
        os.mkfifo(self.progress)
        self.assertIn("RESULT blocked", self.run_store())
        self.assertTrue(self.progress.is_fifo())
        self.assertFalse(self.personal.exists())


if __name__ == "__main__":
    unittest.main()
