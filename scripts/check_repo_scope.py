#!/usr/bin/env python3
"""仓库范围扫描（借鉴 ACL4SSR-Redux check_repo_scope.py 思路）：
防止密钥、令牌、私网地址、个人标识误提交进公开仓库。"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
TEXT_SUFFIXES = {".md", ".py", ".js", ".json", ".yml", ".yaml", ".txt",
                 ".plugin", ".module", ".snippet", ".qxrewrite", ".stoverride", ".lsr"}
SKIP_DIRS = {".git", "__pycache__"}
PATTERNS = {
    "GitHub 令牌": re.compile(r"gh[pousr]_[A-Za-z0-9]{20,}"),
    "Bearer 令牌": re.compile(r"(?i)bearer\s+[A-Za-z0-9._-]{20,}"),
    "私钥": re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
    "私网 IP": re.compile(r"\b(?:10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+)\b"),
    "邮箱地址": re.compile(r"[A-Za-z0-9._%+-]+@(?!example\.com)[A-Za-z0-9.-]+\.[A-Za-z]{2,}"),
    "疑似密码赋值": re.compile(r"(?i)(?:password|passwd|secret|api[_-]?key)\s*[:=]\s*['\"][^'\"]{6,}['\"]"),
}
# 本脚本自身含模式字面量，跳过
SELF = pathlib.Path(__file__).resolve()

def main():
    hits = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file() or p.suffix not in TEXT_SUFFIXES:
            continue
        if SKIP_DIRS & set(p.relative_to(ROOT).parts) or p.resolve() == SELF:
            continue
        text = p.read_text(encoding="utf-8", errors="replace")
        for name, pat in PATTERNS.items():
            for m in pat.finditer(text):
                hits.append(f"{p.relative_to(ROOT)}: {name} ({m.group(0)[:40]}...)")
    if hits:
        print("范围扫描失败:")
        for h in hits:
            print(" -", h)
        return 1
    print("范围扫描通过: 未发现密钥/令牌/私网地址/个人标识")
    return 0

if __name__ == "__main__":
    sys.exit(main())
