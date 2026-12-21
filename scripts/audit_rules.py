#!/usr/bin/env python3
"""规则可达性审计（借鉴 ACL4SSR-Redux audit_rules.py 思路）。

按文件内顺序模拟匹配：一条规则若已被更早的规则完全覆盖，
在多数客户端里永远轮不到（死规则）；若覆盖它的规则动作不同，
还可能造成静默的路由变化。已知且有意保留的覆盖写进
audit-baseline.json（如 QX 里精确主机压后缀直连的优先级抢占），
基线外的新发现才报错。
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = [
    "FanQieNovel/Rule/FanQieNovelFL.snippet",
    "FanQieNovel/Rule/FanQieNovelLoon.plugin",
    "FanQieNovel/Rule/FanQieNovelShadowrocket.module",
    "FanQieNovel/Rule/FanQieNovelStash.stoverride",
    "FanQieNovel/Script/FanQieNovelLoonScript.plugin",
    "FanQieNovel/Script/FanQieNovelShadowrocketScript.module",
    "FanQieNovel/Script/FanQieNovelQXScriptFL.snippet",
    "FanQieNovel/Script/FanQieNovelStashScript.stoverride",
    "OKX/OKXQuantumultX.snippet",
    "OKX/OKXLoon.plugin",
    "OKX/OKXShadowrocket.module",
    "OKX/OKXStash.stoverride",
]
RULE_RE = re.compile(r"(DOMAIN-SUFFIX|DOMAIN-KEYWORD|DOMAIN|host-suffix|host-keyword|host)\s*,\s*([^,]+?)\s*,\s*([A-Za-z]+)")

def parse(path):
    out = []
    for line in (ROOT / path).read_text(encoding="utf-8").splitlines():
        s = line.strip().strip("'- ")
        if s.startswith("#"):
            continue
        m = RULE_RE.match(s)
        if m:
            typ = m.group(1).upper().replace("HOST", "DOMAIN")
            out.append((typ, m.group(2).lower(), m.group(3).upper()))
    return out

def covers(earlier, later):
    """earlier 是否完全覆盖 later 的匹配范围。"""
    et, ev, _ = earlier
    lt, lv, _ = later
    if et == "DOMAIN-SUFFIX":
        if lt in ("DOMAIN", "DOMAIN-SUFFIX"):
            return lv == ev or lv.endswith("." + ev)
        return False
    if et == "DOMAIN-KEYWORD":
        return ev in lv
    if et == "DOMAIN":
        return lt == "DOMAIN" and lv == ev
    return False

def audit():
    findings = []
    for path in FILES:
        rules = parse(path)
        for i, later in enumerate(rules):
            for earlier in rules[:i]:
                if covers(earlier, later):
                    kind = "conflict" if earlier[2] != later[2] else "shadowed"
                    findings.append({
                        "file": path, "kind": kind,
                        "rule": ",".join(later), "covered_by": ",".join(earlier),
                    })
                    break
    return findings

def main():
    baseline_path = ROOT / "audit-baseline.json"
    baseline = set()
    if baseline_path.exists():
        baseline = {(b["file"], b["rule"], b["covered_by"])
                    for b in json.loads(baseline_path.read_text(encoding="utf-8"))}
    findings = audit()
    new = [f for f in findings if (f["file"], f["rule"], f["covered_by"]) not in baseline]
    if "--write-baseline" in sys.argv:
        baseline_path.write_text(json.dumps(findings, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"基线已写入 {len(findings)} 条")
        return 0
    for f in findings:
        tag = "基线内" if f not in new else "新发现"
        print(f"[{tag}] {f['kind']} {f['file']}: {f['rule']} 被 {f['covered_by']} 覆盖")
    if new:
        print(f"审计失败: {len(new)} 条基线外覆盖（确认有意保留请更新 audit-baseline.json）")
        return 1
    print(f"审计通过: {len(findings)} 条已知覆盖均在基线内")
    return 0

if __name__ == "__main__":
    sys.exit(main())
