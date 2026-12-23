#!/usr/bin/env python3
"""
WebSecLab Project Verification Suite (CI & Contributor Pre-PR Check).
Zero external dependencies — runs syntax checks, secret leak scans, task-hash
sync validation, and end-to-end HTTP tests across all 17 labs on an ephemeral port.

Usage:
    python scripts/verify_project.py
"""

import base64
import hashlib
import hmac
import json
import os
import pathlib
import py_compile
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

# Ensure CI / isolated runs never touch user working files
os.environ.setdefault("SANDBOX_DIR", os.path.join(tempfile.gettempdir(), "webseclab_ci_sandbox"))

import labs_engine  # noqa: E402
import server  # noqa: E402


def check_syntax():
    for py_file in [
        ROOT / "server.py",
        ROOT / "labs_engine.py",
        ROOT / "scripts" / "sync_tasks.py",
        ROOT / "scripts" / "verify_project.py",
    ]:
        py_compile.compile(str(py_file), doraise=True)

    node_bin = shutil.which("node")
    if node_bin:
        for js_file in [ROOT / "js" / "app.js", ROOT / "js" / "curriculum.js"]:
            subprocess.run([node_bin, "--check", str(js_file)], check=True)
        print("[OK] Python & Node.js syntax checks passed.")
    else:
        print("[OK] Python syntax checks passed (node not found, skipped JS syntax).")


def check_no_leaked_secrets():
    real_flags = {
        acc
        for t in server.LAB_TASKS
        for acc in t["accepted"]
        if acc.startswith("FLAG{")
    }
    for rel in ["js/app.js", "js/curriculum.js"]:
        text = (ROOT / rel).read_text(encoding="utf-8")
        for flag in real_flags:
            assert flag not in text, f"Plaintext lab flag '{flag}' leaked in {rel}!"

    public_json = json.dumps(server.get_public_tasks())
    assert not re.search(r"FLAG\{(?!\.\.\.\})", public_json), "Plaintext flag leaked in get_public_tasks()!"
    print(f"[OK] Zero leaked flags verified across client JS & public API ({len(real_flags)} flags checked).")


def check_task_sync():
    app_js = (ROOT / "js" / "app.js").read_text(encoding="utf-8")
    cat_line = next(l for l in app_js.splitlines() if l.startswith("  const TASK_CATALOG = "))
    client_tasks = json.loads(cat_line.split("=", 1)[1].rstrip(";"))

    assert len(client_tasks) == len(server.LAB_TASKS), (
        f"TASK_CATALOG count ({len(client_tasks)}) != server.LAB_TASKS ({len(server.LAB_TASKS)}). Run: python scripts/sync_tasks.py"
    )
    assert [t["id"] for t in client_tasks] == [t["id"] for t in server.LAB_TASKS], (
        "Task ID mismatch! Run: python scripts/sync_tasks.py"
    )
    print(f"[OK] TASK_CATALOG in js/app.js synced 1:1 with server.py ({len(client_tasks)} tasks).")
    return client_tasks


def _sign_jwt(hdr, pay, secret):
    def b64u(b):
        return base64.urlsafe_b64encode(b).rstrip(b"=").decode("ascii")

    signing_input = f"{b64u(json.dumps(hdr, separators=(',', ':')).encode())}.{b64u(json.dumps(pay, separators=(',', ':')).encode())}"
    if str(hdr.get("alg", "")).lower() == "none":
        return signing_input + "."
    sig = b64u(hmac.new(secret.encode("utf-8"), signing_input.encode("ascii"), hashlib.sha256).digest())
    return f"{signing_input}.{sig}"


def check_e2e_server(client_tasks):
    labs_engine.init_disk_sandbox()
    labs_engine.ensure_internal_ssrf_service()
    orig_cwd = os.getcwd()
    os.chdir(ROOT)
    httpd = server.ReusableTCPServer(("127.0.0.1", 0), server.Handler)
    port = httpd.server_address[1]
    base = f"http://127.0.0.1:{port}"
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()

    def get(ep):
        return json.loads(urllib.request.urlopen(base + ep, timeout=5).read().decode("utf-8"))

    def post(ep, body, headers=None):
        hdrs = {"Content-Type": "application/json"}
        if headers:
            hdrs.update(headers)
        req = urllib.request.Request(base + ep, data=json.dumps(body).encode("utf-8"), headers=hdrs)
        try:
            return json.loads(urllib.request.urlopen(req, timeout=5).read().decode("utf-8"))
        except urllib.error.HTTPError as err:
            return json.loads(err.read().decode("utf-8"))

    try:
        health = get("/api/health")
        assert health["mode"] == "live-lab" and len(health["labs"]) == 18

        # Core lab smoke tests across all 17 endpoints
        assert post("/api/lab/sqli", {"scenario": "login", "difficulty": "easy", "input": "admin' -- "})["exploited"]
        assert post("/api/lab/xss", {"mode": "naive", "context": "html", "input": "<scr<script>ipt>alert(1)</scr</script>ipt>"})["executable"]
        assert "FLAG{virtual_etc_passwd_exfiltrated}" in get("/api/lab/path?difficulty=easy&file=../../../../etc/passwd")["fileContent"]
        assert post("/api/lab/idor", {"difficulty": "medium", "id": "1"}, {"X-User-Id": "1"})["exploited"]
        assert post("/api/lab/auth", {"action": "reset", "difficulty": "easy", "username": "admin", "otp": "0420"})["exploited"]
        assert post("/api/lab/logic", {"difficulty": "easy", "action": "checkout", "laptopQty": 1, "stickerQty": -120})["exploited"]
        assert post("/api/lab/ssrf", {"difficulty": "medium", "url": "http://2130706433/admin"})["exploited"]
        assert post("/api/lab/massassign", {"difficulty": "hard", "body": '{"display_name":"Alice","meta":{"is_admin":true}}'})["exploited"]
        assert post("/api/lab/jwt", {"difficulty": "easy", "token": _sign_jwt({"alg": "none", "typ": "JWT"}, {"sub": "alice", "role": "admin"}, "")})["exploited"]
        assert post("/api/lab/cmdi", {"difficulty": "medium", "host": "8.8.8.8|cat${IFS}flag.txt"})["exploited"]
        assert post("/api/lab/xxe", {"difficulty": "easy", "xml": '<!DOCTYPE d [<!ENTITY xxe SYSTEM "file:///etc/xxe_secret.txt">]><u>&xxe;</u>'})["exploited"]
        assert post("/api/lab/csrf", {"scenario": "cors", "difficulty": "medium", "origin": "null"})["exploited"]
        post("/api/lab/race", {"action": "reset"})
        assert post("/api/lab/race", {"action": "burst", "difficulty": "easy"})["exploited"]
        assert post("/api/lab/zipslip", {"difficulty": "hard", "entryName": "../extract_evil/shell.txt"})["exploited"]
        assert post("/api/lab/proto", {"difficulty": "medium", "body": '{"constructor":{"prototype":{"isAdmin":true}}}'})["exploited"]
        assert post("/api/lab/oauth", {"difficulty": "easy", "redirectUri": "https://evil.com/cb"})["exploited"]

        c3 = post("/api/lab/chainbox", {"endpoint": "download", "file": "../config/.env"})
        sec = next(l.split("=", 1)[1].strip() for l in c3["output"].splitlines() if l.startswith("CHAIN_JWT_SECRET="))
        c4 = post("/api/lab/chainbox", {
            "endpoint": "admin_fetch",
            "token": _sign_jwt({"alg": "HS256", "typ": "JWT"}, {"sub": "admin", "role": "admin"}, sec),
            "url": "http://2130706433/vault/root-flag",
        })
        assert c4["exploited"] and "FLAG{chainbox_root_ssrf_mastery}" in c4["output"]

        # Lab 18: WordPress Security Lab checks
        assert "wp_admin_alex" in post("/api/lab/wp", {"scenario": "enum", "difficulty": "easy", "target": "/?author=1"})["output"]
        assert post("/api/lab/wp", {"scenario": "enum", "difficulty": "hard", "target": "/wp-json/wp/v2/users"})["flag"] == "FLAG{wp_hard_rest_users_leaked}"
        assert post("/api/lab/wp", {"scenario": "xmlrpc", "difficulty": "hard", "body": "<methodName>system.multicall</methodName>wp_admin_alex Summer2026!"})["flag"] == "FLAG{wp_xmlrpc_multicall_pwned}"
        assert "FLAG{wp_config_backup_leaked}" in post("/api/lab/wp", {"scenario": "exposure", "difficulty": "easy", "target": "/wp-config.php.bak"})["output"]
        assert "FLAG{wp_hard_debug_log_exposed}" in post("/api/lab/wp", {"scenario": "exposure", "difficulty": "hard", "target": "/wp-content/debug.log"})["output"]
        assert post("/api/lab/wp", {"scenario": "plugin", "difficulty": "easy", "target": "action=wp_export_users"})["flag"] == "FLAG{wp_plugin_broken_access}"
        assert post("/api/lab/wp", {"scenario": "plugin", "difficulty": "hard", "target": "action=wp_export_users&nonce=wp_nonce_public_112"})["flag"] == "FLAG{wp_hard_missing_capability}"
        assert post("/api/lab/wp", {"scenario": "plugin", "difficulty": "patched", "target": "action=wp_export_users"})["status"] == 403

        # Verify every task answer against server + client offline hash
        for task in server.LAB_TASKS:
            ans = task["accepted"][0]
            res = post("/api/lab/task/submit", {"taskId": task["id"], "answer": ans})
            assert res["correct"] is True, (task["id"], res)
            ct = next(x for x in client_tasks if x["id"] == task["id"])
            h_ex = hashlib.sha256(ans.encode()).hexdigest()
            h_lo = hashlib.sha256(ans.lower().encode()).hexdigest()
            assert any(h["h"] == (h_ex if h["cs"] else h_lo) for h in ct["hashes"]), task["id"]

        assert post("/api/lab/task/submit", {"taskId": "sqli-1", "answer": "wrong"})["correct"] is False
        print(f"[OK] Ephemeral E2E suite passed (all {len(health['labs'])} labs + {len(server.LAB_TASKS)}/{len(server.LAB_TASKS)} tasks verified).")
    finally:
        httpd.shutdown()
        httpd.server_close()
        os.chdir(orig_cwd)


def main():
    check_syntax()
    check_no_leaked_secrets()
    client_tasks = check_task_sync()
    check_e2e_server(client_tasks)
    print("\nALL VERIFICATION CHECKS PASSED!")


if __name__ == "__main__":
    main()
