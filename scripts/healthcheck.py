#!/usr/bin/env python3
"""Check several endpoints and exit non-zero if any is unhealthy (good for cron/CI)."""
import json
import sys
import time
import urllib.request

ENDPOINTS = sys.argv[1:] or ["http://localhost:3000/healthz", "http://localhost:3000/readyz"]


def check(url: str) -> tuple[bool, str]:
    start = time.perf_counter()
    try:
        with urllib.request.urlopen(url, timeout=3) as res:
            ms = (time.perf_counter() - start) * 1000
            body = json.loads(res.read())
            return res.status == 200, f"{res.status} {ms:.0f}ms {body}"
    except Exception as err:  # connection refused, timeout, HTTP 5xx ...
        return False, f"ERROR {err}"


failed = 0
for url in ENDPOINTS:
    ok, detail = check(url)
    print(f"{'OK  ' if ok else 'FAIL'} {url} -> {detail}")
    failed += not ok

sys.exit(1 if failed else 0)
