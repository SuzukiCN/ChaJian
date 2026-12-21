import pathlib, sys, unittest
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "scripts"))
import audit_rules, sync_guard

class TestAudit(unittest.TestCase):
    def test_suffix_covers_exact(self):
        self.assertTrue(audit_rules.covers(
            ("DOMAIN-SUFFIX", "okx.com", "DIRECT"), ("DOMAIN", "ws.okx.com", "DIRECT")))
    def test_keyword_covers_exact(self):
        self.assertTrue(audit_rules.covers(
            ("DOMAIN-KEYWORD", "luckycat.byteimg.com", "REJECT"),
            ("DOMAIN", "p3-luckycat.byteimg.com", "REJECT")))
    def test_no_false_cover(self):
        self.assertFalse(audit_rules.covers(
            ("DOMAIN-SUFFIX", "okx.com", "DIRECT"), ("DOMAIN", "notokx.com", "DIRECT")))
    def test_current_repo_no_new_findings(self):
        self.assertEqual(audit_rules.main(), 0)

class TestSyncGuard(unittest.TestCase):
    def test_normal_change_ok(self):
        self.assertIsNone(sync_guard.check(87, 90))
    def test_drop_blocked(self):
        self.assertIsNotNone(sync_guard.check(87, 10))
    def test_growth_blocked(self):
        self.assertIsNotNone(sync_guard.check(87, 300))
    def test_floor_blocked(self):
        self.assertIsNotNone(sync_guard.check(87, 50, floor=60))

if __name__ == "__main__":
    unittest.main()
