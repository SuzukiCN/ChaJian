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

class TestFanqieScript(unittest.TestCase):
    """fanqie_ad_filter.js 回归测试（node 模拟 QX 环境）。

    2026-12-22 实测教训：单对象置空误伤章节数据对象导致每本书加载失败，
    故章节/详情数据保留是硬性用例。
    """
    def run_script(self, payload):
        import json, subprocess, tempfile, os
        runner = """
const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
let out;global.$request={url:'https://api5-normal-lf.fqnovel.com/x'};
global.$response={body:fs.readFileSync(process.argv[3],'utf8')};
global.$notification={post:()=>{throw new Error('notification must not be used')}};
global.$done=o=>out=o;eval(src);
console.log(out.body||global.$response.body);
"""
        with tempfile.TemporaryDirectory() as d:
            r, p = os.path.join(d, 'r.js'), os.path.join(d, 'p.json')
            open(r, 'w').write(runner); open(p, 'w').write(json.dumps(payload))
            js = str(pathlib.Path(__file__).resolve().parent.parent /
                     'FanQieNovel/Script/fanqie_ad_filter.js')
            res = subprocess.run(['node', r, js, p], capture_output=True, text=True)
            self.assertEqual(res.returncode, 0, res.stderr)
            return json.loads(res.stdout.strip().splitlines()[-1])

    def test_chapter_data_preserved(self):
        out = self.run_script({'data': {'content': '正文', 'ad_info': {'x': 1}}})
        self.assertEqual(out['data']['content'], '正文')

    def test_single_object_and_switches_untouched(self):
        # 2026-12-22 实测导致章节异常，单对象置空/广告开关已停用
        out = self.run_script({'data': {'splash_ad': {'is_ad': 1},
                                        'ad_enable': True, 'reward_enable': True}})
        self.assertEqual(out['data']['splash_ad'], {'is_ad': 1})
        self.assertTrue(out['data']['ad_enable'])
        self.assertTrue(out['data']['reward_enable'])

    def test_feed_ad_removed_content_kept(self):
        out = self.run_script({'data': {'list': [
            {'is_ad': 1}, {'book_id': '1', 'is_ad': 1}, {'book_id': '2'}]}})
        self.assertEqual(len(out['data']['list']), 2)

    def test_empty_list_guard(self):
        out = self.run_script({'data': {'list': [
            {'is_ad': 1}, {'is_ad': 1}, {'type': 'ad'}]}})
        self.assertEqual(len(out['data']['list']), 3)

    def test_short_drama_kept(self):
        out = self.run_script({'data': {'list': [
            {'is_ad': 1}, {'series_id': '9', 'is_ad': 1}]}})
        self.assertEqual(out['data']['list'], [{'series_id': '9', 'is_ad': 1}])
