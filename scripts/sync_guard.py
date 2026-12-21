#!/usr/bin/env python3
"""上游同步护栏（借鉴 ACL4SSR-Redux sync_guard.py 思路）。

每周维护借鉴上游规则时先跑：新条数低于下限、一次跌超 30%
或涨超 100% 就中止，防止上游改坏/被污染时把坏规则同步进来。
用法: python3 scripts/sync_guard.py <旧条数> <新条数> [下限]
"""
import sys

MAX_DROP_RATIO = 0.30
MAX_GROWTH_RATIO = 1.00

def check(old, new, floor=0):
    if new < floor:
        return f"新条数 {new} 低于下限 {floor}"
    if old > 0:
        if new < old * (1 - MAX_DROP_RATIO):
            return f"条数暴跌 {old} -> {new}（跌幅超 {MAX_DROP_RATIO:.0%}）"
        if new > old * (1 + MAX_GROWTH_RATIO):
            return f"条数暴涨 {old} -> {new}（涨幅超 {MAX_GROWTH_RATIO:.0%}）"
    return None

def main(argv):
    if len(argv) < 3:
        print(__doc__)
        return 2
    old, new = int(argv[1]), int(argv[2])
    floor = int(argv[3]) if len(argv) > 3 else 0
    problem = check(old, new, floor)
    if problem:
        print("护栏拦截:", problem)
        return 1
    print(f"护栏通过: {old} -> {new}")
    return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv))
