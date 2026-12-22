#!/usr/bin/env python3
"""
Synchronize LAB_TASKS from server.py into SHA-256 hashed TASK_CATALOG in js/app.js.
Usage:
    python scripts/sync_tasks.py
Contributors should run this whenever adding or editing lab tasks in server.py so
client offline hashes match server verification with zero plaintext flags in JS.
"""

import hashlib
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import server  # noqa: E402

SECRET_TOKENS = {
    "alice2026",
    "hunter2",
    "S3cr3t_L4b_P4ssw0rd!",
    "weak_demo_secret_do_not_use_in_prod",
    "chain_hs256_master_2026",
    "secret123",
}


def build_hashed_catalog():
    catalog = []
    for task in server.LAB_TASKS:
        hashes = []
        for acc in task["accepted"]:
            is_secret = acc.startswith("FLAG{") or acc in SECRET_TOKENS
            normalized = acc if is_secret else acc.lower()
            hashes.append(
                {
                    "h": hashlib.sha256(normalized.encode("utf-8")).hexdigest(),
                    "cs": is_secret,
                }
            )
        catalog.append(
            {
                "id": task["id"],
                "labId": task["labId"],
                "match": task.get("match", {}),
                "pts": task["pts"],
                "q": task["q"],
                "placeholder": task["placeholder"],
                "hint": task["hint"],
                "hashes": hashes,
            }
        )
    return catalog


def main():
    catalog = build_hashed_catalog()
    total_pts = sum(t["pts"] for t in catalog)
    app_js_path = ROOT / "js" / "app.js"
    lines = app_js_path.read_text(encoding="utf-8").splitlines()

    idx = next((i for i, l in enumerate(lines) if l.startswith("  const TASK_CATALOG = ")), None)
    if idx is None:
        raise RuntimeError("Could not find 'const TASK_CATALOG =' line in js/app.js")

    if idx > 0 and "TryHackMe-style" in lines[idx - 1]:
        lines[idx - 1] = (
            f"  // {len(catalog)} TryHackMe-style dynamic room tasks — ZERO plaintext flags/passwords in client JS!"
        )
    lines[idx] = f"  const TASK_CATALOG = {json.dumps(catalog)};"

    app_js_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Synced {len(catalog)} tasks ({total_pts} pts) into {app_js_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
