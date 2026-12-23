#!/usr/bin/env python3
"""
WebSecLab - Local Web Server & Real Sandbox Lab Backend
Serves the learning platform AND provides real, zero-dependency Python + SQLite
vulnerable lab endpoints strictly bound to 127.0.0.1 (localhost only).

Endpoints:
  GET  /api/health          - Check if live lab backend is active
  POST /api/lab/sqli        - Real in-memory SQLite SQL Injection lab (login/union/blind)
  POST /api/lab/xss         - Server-side XSS filter, context & CSP header lab
  GET/POST /api/lab/path    - Virtual POSIX filesystem Path Traversal lab (no real OS access)
  GET/POST /api/lab/idor    - Access Control / IDOR lab with header & token tampering
  POST /api/lab/auth        - Auth Enumeration, Timing & Weak Reset OTP lab
  POST /api/lab/logic       - E-Commerce Business Logic (negative qty / step-skip) lab
  POST /api/lab/ssrf        - Isolated Virtual SSRF & Cloud Metadata lab (no real network!)
  POST /api/lab/massassign  - API Mass Assignment / Auto-Binding lab
  GET/POST /api/lab/flag    - CTF Flag verification & lab catalog
"""

import base64
import hashlib
import hmac
import html
import http.server
import json
import os
import posixpath
import re
import socket
import socketserver
import sqlite3
import sys
import time
import urllib.parse
import webbrowser

import labs_engine

IS_CLOUD = bool(
    os.environ.get("PORT")
    or os.environ.get("RENDER")
    or os.environ.get("SPACE_ID")
    or os.environ.get("KOYEB_SERVICE_ID")
)
HOST = os.environ.get("HOST") or ("0.0.0.0" if IS_CLOUD else "127.0.0.1")
_DEFAULT_PORT = 7860 if (os.environ.get("SPACE_ID") and "PORT" not in os.environ) else 8080
PORT = int(os.environ.get("PORT", _DEFAULT_PORT))
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

# ---------------------------------------------------------------------------
# Virtual POSIX Filesystem for Path Traversal Lab (zero real OS file access)
# ---------------------------------------------------------------------------
VIRTUAL_FS = {
    "/var/www/html/uploads/welcome.txt": (
        "Welcome to WebSecLab Virtual Upload Store!\n"
        "Try escaping this directory to read /etc/passwd or /var/www/html/config/.env"
    ),
    "/var/www/html/uploads/report.txt": (
        "Q4 Public Summary Report\nStatus: Publicly accessible document inside /var/www/html/uploads/."
    ),
    "/var/www/html/uploads_private/flag.txt": (
        "FLAG{trailing_slash_prefix_bypass_mastered}\n"
        "You exploited the classic startsWith('/var/www/html/uploads') missing-slash bug!"
    ),
    "/var/www/html/config/.env": (
        "APP_ENV=training\n"
        "DB_HOST=127.0.0.1\n"
        "DB_USER=wahh_app\n"
        "DB_PASS=S3cr3t_L4b_P4ssw0rd!\n"
        "JWT_SECRET=weak_demo_secret_do_not_use_in_prod"
    ),
    "/etc/passwd": (
        "root:x:0:0:root:/root:/bin/bash\n"
        "www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\n"
        "alice:x:1001:1001:Alice:/home/alice:/bin/bash\n"
        "bob:x:1002:1002:Bob:/home/bob:/bin/bash\n"
        "FLAG{virtual_etc_passwd_exfiltrated}"
    ),
    "/etc/shadow": (
        "root:$6$demo$NotARealHashJustTrainingData.01:19800:0:99999:7:::\n"
        "FLAG{sensitive_system_file_read}"
    ),
}

# ---------------------------------------------------------------------------
# Synthetic IDOR / Authorization Dataset
# ---------------------------------------------------------------------------
IDOR_RECORDS = {
    1: {
        "id": 1,
        "owner": "admin",
        "role": "admin",
        "email": "admin@wahh.local",
        "invoice": "INV-1001 ($9,450.00)",
        "api_key": "sk_admin_FLAG{vertical_idor_admin_exposed}",
        "note": "Internal admin token rotation scheduled Friday.",
        "ref_token": "DOC-1001",
    },
    2: {
        "id": 2,
        "owner": "alice",
        "role": "user",
        "email": "alice@wahh.local",
        "invoice": "INV-1002 ($49.00)",
        "api_key": "sk_alice_demo_key_2201",
        "note": "Your own account (logged-in session: alice, id=2).",
        "ref_token": "DOC-1002",
    },
    3: {
        "id": 3,
        "owner": "bob",
        "role": "user",
        "email": "bob@wahh.local",
        "invoice": "INV-1003 ($320.00)",
        "api_key": "sk_bob_FLAG{horizontal_idor_bob_exposed}",
        "note": "Bob's private billing invoice — Alice must NOT see this!",
        "ref_token": "DOC-1003",
    },
    4: {
        "id": 4,
        "owner": "charlie",
        "role": "finance",
        "email": "charlie@wahh.local",
        "invoice": "INV-1004 ($1,800.00)",
        "api_key": "sk_charlie_fin_key_4410",
        "note": "Payroll export draft — restricted to finance role.",
        "ref_token": "DOC-1004",
    },
}


def create_lab_db():
    """Creates a fresh in-memory SQLite database for safe, isolated SQLi practice."""
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE users (
            id INTEGER PRIMARY KEY,
            username TEXT,
            password TEXT,
            role TEXT,
            email TEXT
        )
        """
    )
    cur.executemany(
        "INSERT INTO users (id, username, password, role, email) VALUES (?, ?, ?, ?, ?)",
        [
            (1, "admin", "Adm1n!_FLAG{sqli_admin_pwned}", "admin", "admin@wahh.local"),
            (2, "alice", "alice2026", "user", "alice@wahh.local"),
            (3, "bob", "hunter2", "user", "bob@wahh.local"),
        ],
    )
    cur.execute(
        """
        CREATE TABLE products (
            id INTEGER PRIMARY KEY,
            title TEXT,
            description TEXT,
            price TEXT
        )
        """
    )
    cur.executemany(
        "INSERT INTO products (id, title, description, price) VALUES (?, ?, ?, ?)",
        [
            (1, "Burp Suite Field Guide", "HTTP intercepting proxy essentials", "$29"),
            (2, "Packet Analyzer Pro", "Inspect headers, cookies, and TLS", "$49"),
            (3, "Secure Coding Handbook", "Parameterized queries & output encoding", "$39"),
        ],
    )
    cur.execute(
        """
        CREATE TABLE secrets (
            id INTEGER PRIMARY KEY,
            key_name TEXT,
            key_value TEXT
        )
        """
    )
    cur.executemany(
        "INSERT INTO secrets (id, key_name, key_value) VALUES (?, ?, ?)",
        [
            (1, "backup_note", "Internal secrets vault"),
            (2, "db_dump_flag", "FLAG{sql_full_db_dumped}"),
        ],
    )
    conn.commit()
    return conn


def apply_sqli_filter(raw_input, difficulty):
    """Applies difficulty-appropriate input filter to simulate real-world defenses."""
    if difficulty == "easy":
        return raw_input, "None (raw concatenation)"
    if difficulty == "medium":
        filtered = raw_input.replace(" OR ", " ", 1).replace("--", "", 1)
        return filtered, "Naive blacklist: strips literal ' OR ' and '--' once (case-sensitive)"
    if difficulty == "hard":
        filtered = (
            raw_input.replace(" ", "")
            .replace("SELECT", "", 1)
            .replace("UNION", "", 1)
            .replace("OR", "", 1)
        )
        return filtered, "Single non-recursive uppercase keyword & space stripper"
    return raw_input, "Parameterized query (? placeholder) — SQL syntax separated from data"


def run_sqli_lab(payload):
    scenario = str(payload.get("scenario", "login")).lower()
    raw_input = str(payload.get("input", ""))
    difficulty = str(payload.get("difficulty", "easy")).lower()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    filtered_input, filter_desc = apply_sqli_filter(raw_input, difficulty)
    conn = create_lab_db()
    cur = conn.cursor()
    exploited = False
    error_msg = None
    rows = []
    query_preview = ""
    blind_result = None

    try:
        if scenario == "login":
            if difficulty == "patched":
                query_preview = "SELECT id, username, role, email FROM users WHERE username = ? AND password = ?"
                cur.execute(query_preview, (raw_input, "secretPassword123"))
            else:
                query_preview = (
                    f"SELECT id, username, role, email FROM users "
                    f"WHERE username = '{filtered_input}' AND password = 'secretPassword123'"
                )
                cur.execute(query_preview)
            rows = [dict(r) for r in cur.fetchall()]
            if any(r.get("role") == "admin" for r in rows) or (
                len(rows) > 0 and raw_input != "alice"
            ):
                exploited = True
        elif scenario == "union":
            if difficulty == "patched":
                query_preview = "SELECT title, description, price FROM products WHERE id = ?"
                cur.execute(query_preview, (raw_input,))
            else:
                query_preview = (
                    f"SELECT title, description, price FROM products WHERE id = '{filtered_input}'"
                )
                cur.execute(query_preview)
            rows = [dict(r) for r in cur.fetchall()]
            for r in rows:
                joined = " ".join(str(v) for v in r.values())
                if "FLAG{" in joined or "admin@wahh.local" in joined or "alice2026" in joined:
                    exploited = True
        elif scenario == "blind":
            if difficulty == "patched":
                query_preview = "SELECT 1 FROM users WHERE username = ?"
                cur.execute(query_preview, (raw_input,))
            else:
                query_preview = f"SELECT 1 FROM users WHERE username = '{filtered_input}'"
                cur.execute(query_preview)
            found = cur.fetchone() is not None
            blind_result = "TRUE (User record matched)" if found else "FALSE (No matching record)"
            # Flag exploit if attacker injected boolean logic that returned true for admin
            if found and ("'" in raw_input) and difficulty != "patched":
                exploited = True
        else:
            return {"ok": False, "error": "Unknown scenario. Use login, union, or blind."}
    except sqlite3.Error as exc:
        if scenario == "blind":
            error_msg = "Generic 200 OK (blind mode suppresses SQL errors)"
            blind_result = "FALSE (Error suppressed)"
        else:
            error_msg = f"SQLite Error: {exc}"
    finally:
        conn.close()

    level_flag = None
    if exploited:
        if scenario == "blind":
            level_flag = "FLAG{sqli_blind_boolean_oracle}"
        elif difficulty == "medium":
            level_flag = "FLAG{sqli_medium_comment_bypass}"
        elif difficulty == "hard":
            level_flag = "FLAG{sqli_hard_nested_keyword}"

    return {
        "ok": True,
        "mode": "live-sqlite",
        "scenario": scenario,
        "difficulty": difficulty,
        "filter": filter_desc,
        "filteredInput": filtered_input,
        "query": query_preview,
        "rows": rows if scenario != "blind" else [],
        "blindResult": blind_result,
        "error": error_msg,
        "exploited": exploited,
        "levelFlag": level_flag,
    }


def run_xss_lab(payload):
    raw_input = str(payload.get("input", ""))
    mode = str(payload.get("mode", "none")).lower()
    context = str(payload.get("context", "html")).lower()
    if mode not in ("none", "naive", "hard", "secure"):
        mode = "none"
    if context not in ("html", "attr", "js"):
        context = "html"

    if mode == "none":
        rendered = raw_input
        csp = "None (no Content-Security-Policy header)"
        filter_desc = "No sanitization or encoding"
    elif mode == "naive":
        rendered = raw_input.replace("<script>", "").replace("</script>", "")
        csp = "None"
        filter_desc = "Naive case-sensitive single replace of '<script>' and '</script>'"
    elif mode == "hard":
        rendered = re.sub(r"<script\b", "", raw_input, count=1, flags=re.IGNORECASE)
        rendered = rendered.replace("onerror", "").replace("onload", "")
        csp = "Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'"
        filter_desc = "Strips first '<script' plus literal lowercase 'onerror'/'onload'"
    else:
        if context == "js":
            rendered = json.dumps(raw_input)[1:-1].replace("<", "\\u003c").replace(">", "\\u003e")
        else:
            rendered = html.escape(raw_input, quote=True)
        csp = "Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'"
        filter_desc = f"Context-aware encoding ({context}) + strict CSP"

    if context == "html":
        sink_preview = f"<div>{rendered}</div>"
        dangerous_patterns = [r"<script[\s>/]", r"on\w+\s*=", r"javascript\s*:", r"<iframe[\s>/]", r"<svg[\s>/].*on\w+"]
    elif context == "attr":
        sink_preview = f'<input type="text" value="{rendered}">'
        dangerous_patterns = [r'"\s*on\w+\s*=', r'"\s*>\s*<script', r'"\s*>\s*<svg', r'"\s*>\s*<img']
    else:
        sink_preview = f'<script>var user = "{rendered}";</script>'
        dangerous_patterns = [r'"\s*;', r'</script>', r'"\s*\+\s*alert', r'"\s*-\s*alert']

    executable = mode != "secure" and any(
        re.search(pat, rendered, flags=re.IGNORECASE | re.DOTALL)
        for pat in dangerous_patterns
    )

    context_flags = {
        "html": "FLAG{xss_html_bypass}",
        "attr": "FLAG{xss_attr_breakout}",
        "js": "FLAG{xss_js_string_escape}",
    }

    flag_out = None
    if executable:
        if mode == "hard":
            flag_out = "FLAG{xss_hard_filter_bypass}"
        else:
            flag_out = context_flags.get(context, "FLAG{xss_html_bypass}")

    return {
        "ok": True,
        "mode": mode,
        "context": context,
        "filter": filter_desc,
        "cspHeader": csp,
        "renderedHtml": sink_preview,
        "executable": executable,
        "flag": flag_out,
    }


def run_path_lab(raw_input, difficulty="easy"):
    raw_input = str(raw_input or "")
    difficulty = str(difficulty or "easy").lower()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    base_dir = "/var/www/html/uploads/"
    filter_desc = "None"
    working = raw_input

    if difficulty == "medium":
        working = working.replace("../", "")
        filter_desc = "Single non-recursive strip of '../' (bypass: ....// or %2e%2e%2f)"
    elif difficulty == "hard":
        # Decode once, check prefix WITHOUT trailing slash (classic bug!)
        working = urllib.parse.unquote(working)
        filter_desc = "Single URL-decode + startsWith('/var/www/html/uploads') missing trailing slash"
    elif difficulty == "patched":
        filter_desc = "Recursive URL-decode + normpath + strict '/var/www/html/uploads/' boundary check"

    # Simulate web-server decode step
    decoded = urllib.parse.unquote(working)
    if difficulty == "patched":
        prev = None
        while decoded != prev:
            prev = decoded
            decoded = urllib.parse.unquote(decoded)
        decoded = decoded.replace("\\", "/")

    # Reject null bytes
    if "\x00" in decoded:
        decoded = decoded.split("\x00", 1)[0]

    combined = base_dir + decoded.lstrip("/") if difficulty == "patched" else base_dir + decoded
    canonical = posixpath.normpath(combined)

    blocked = False
    block_reason = None
    if difficulty == "hard" and not canonical.startswith("/var/www/html/uploads"):
        blocked = True
        block_reason = "Blocked by prefix check: path does not start with '/var/www/html/uploads'"
    elif difficulty == "patched" and not (
        canonical == "/var/www/html/uploads"
        or canonical.startswith("/var/www/html/uploads/")
    ):
        blocked = True
        block_reason = "Blocked by strict boundary check: path escapes '/var/www/html/uploads/'"

    content = None
    escaped = not canonical.startswith("/var/www/html/uploads/")
    if not blocked:
        content = VIRTUAL_FS.get(canonical)

    level_flag = None
    if escaped and not blocked and content is not None and difficulty == "medium":
        level_flag = "FLAG{path_medium_strip_bypass}"

    return {
        "ok": True,
        "mode": "live-virtual-fs",
        "difficulty": difficulty,
        "filter": filter_desc,
        "combinedPath": combined,
        "canonicalPath": canonical,
        "blocked": blocked,
        "blockReason": block_reason,
        "escaped": escaped and not blocked,
        "fileFound": content is not None,
        "fileContent": content,
        "levelFlag": level_flag,
    }


def run_idor_lab(payload, headers):
    difficulty = str(payload.get("difficulty", "easy")).lower()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    requested_raw = str(payload.get("id", "2")).strip()
    role_header = headers.get("X-User-Id", "2").strip()
    auth_token = str(payload.get("token", "")).strip()

    # Decode record ID (supports numeric or DOC-100x ref)
    record_id = None
    if requested_raw.isdigit():
        record_id = int(requested_raw)
    elif requested_raw.upper().startswith("DOC-"):
        try:
            record_id = int(requested_raw.split("-")[1]) - 1000
        except ValueError:
            record_id = None

    if record_id not in IDOR_RECORDS:
        return {
            "ok": False,
            "status": 404,
            "error": f"Record '{requested_raw}' not found. Try id 1, 2, 3, or 4 (or DOC-1001..DOC-1004).",
        }

    record = IDOR_RECORDS[record_id]
    session_user_id = 2  # Alice (authenticated session on server)
    allowed = False
    defense_note = ""

    if difficulty == "easy":
        allowed = True
        defense_note = "No ownership check! Server trusts user-supplied `id` directly."
    elif difficulty == "medium":
        # Vulnerable: trusts client-supplied X-User-Id header instead of server session
        claimed_id = int(role_header) if role_header.isdigit() else session_user_id
        allowed = claimed_id == record_id or claimed_id == 1
        defense_note = (
            f"Broken authz: checks client-controlled header `X-User-Id: {claimed_id}` "
            f"(try setting X-User-Id to {record_id} or 1 via curl/Burp or the header field!)."
        )
    elif difficulty == "hard":
        # Vulnerable: checks Base64 JSON token from client without HMAC signature
        effective_role = "user"
        if auth_token:
            try:
                padded = auth_token + "=" * ((4 - len(auth_token) % 4) % 4)
                parsed = json.loads(base64.b64decode(padded).decode("utf-8"))
                effective_role = str(parsed.get("role", "user"))
            except Exception:
                effective_role = "user"
        allowed = record_id == session_user_id or effective_role == "admin"
        defense_note = (
            f"Unsigned token flaw: server decoded client token role='{effective_role}' "
            "without verifying any cryptographic signature."
        )
    else:
        allowed = record_id == session_user_id
        defense_note = "Patched: server validates record.owner_id == server_session.user_id (2 / alice)."

    if not allowed:
        return {
            "ok": True,
            "status": 403,
            "difficulty": difficulty,
            "defense": defense_note,
            "exploited": False,
            "error": "403 Forbidden — Access denied by authorization check.",
        }

    exploited = record_id != session_user_id
    level_flag = None
    if exploited:
        if difficulty == "medium":
            level_flag = "FLAG{idor_medium_header_spoof}"
        elif difficulty == "hard":
            level_flag = "FLAG{idor_hard_token_tamper}"

    return {
        "ok": True,
        "status": 200,
        "difficulty": difficulty,
        "defense": defense_note,
        "exploited": exploited,
        "levelFlag": level_flag,
        "record": record,
    }


# ---------------------------------------------------------------------------
# CTF Flag Registry (All 8 Labs)
# ---------------------------------------------------------------------------
LAB_FLAGS = {
    "sqli": {
        "flag": "FLAG{sqli_admin_pwned}",
        "title": "Lab 1: SQL Injection",
        "points": 100,
        "accepted": ["FLAG{sqli_admin_pwned}"],
    },
    "xss": {
        "flag": "FLAG{xss_filter_bypassed}",
        "title": "Lab 2: XSS & Context Bypass",
        "points": 100,
        "accepted": ["FLAG{xss_filter_bypassed}"],
    },
    "path": {
        "flag": "FLAG{virtual_etc_passwd_exfiltrated}",
        "title": "Lab 3: Path Traversal",
        "points": 100,
        "accepted": [
            "FLAG{virtual_etc_passwd_exfiltrated}",
            "FLAG{trailing_slash_prefix_bypass_mastered}",
            "FLAG{sensitive_system_file_read}",
        ],
    },
    "idor": {
        "flag": "FLAG{vertical_idor_admin_exposed}",
        "title": "Lab 4: IDOR / Access Control",
        "points": 100,
        "accepted": [
            "FLAG{vertical_idor_admin_exposed}",
            "FLAG{horizontal_idor_bob_exposed}",
        ],
    },
    "auth": {
        "flag": "FLAG{auth_enum_and_reset_bypassed}",
        "title": "Lab 5: Auth Enumeration & Reset",
        "points": 125,
        "accepted": ["FLAG{auth_enum_and_reset_bypassed}"],
    },
    "logic": {
        "flag": "FLAG{business_logic_free_laptop}",
        "title": "Lab 6: Business Logic Flaw",
        "points": 125,
        "accepted": ["FLAG{business_logic_free_laptop}"],
    },
    "ssrf": {
        "flag": "FLAG{ssrf_cloud_metadata_leaked}",
        "title": "Lab 7: SSRF & Metadata Sandbox",
        "points": 150,
        "accepted": ["FLAG{ssrf_cloud_metadata_leaked}"],
    },
    "massassign": {
        "flag": "FLAG{mass_assignment_admin_role}",
        "title": "Lab 8: API Mass Assignment",
        "points": 125,
        "accepted": ["FLAG{mass_assignment_admin_role}"],
    },
    "jwt": {
        "flag": "FLAG{jwt_alg_none_bypass}",
        "title": "Lab 9: JWT & Session Tampering",
        "points": 150,
        "accepted": ["FLAG{jwt_alg_none_bypass}", "FLAG{jwt_weak_secret_cracked}", "FLAG{jwt_kid_traversal_forged}"],
    },
    "cmdi": {
        "flag": "FLAG{cmdi_os_shell_escaped}",
        "title": "Lab 10: OS Command Injection",
        "points": 150,
        "accepted": ["FLAG{cmdi_os_shell_escaped}", "FLAG{cmdi_medium_ifs_bypass}", "FLAG{cmdi_hard_newline_bypass}"],
    },
    "xxe": {
        "flag": "FLAG{xxe_external_entity_resolved}",
        "title": "Lab 11: XML External Entity (XXE)",
        "points": 150,
        "accepted": ["FLAG{xxe_external_entity_resolved}", "FLAG{xxe_medium_entity_renamed}"],
    },
    "csrf": {
        "flag": "FLAG{csrf_missing_token_pwned}",
        "title": "Lab 12: CSRF & CORS Misconfiguration",
        "points": 150,
        "accepted": ["FLAG{csrf_missing_token_pwned}", "FLAG{cors_arbitrary_origin_leak}"],
    },
    "race": {
        "flag": "FLAG{race_toctou_double_spend}",
        "title": "Lab 13: Race Condition (TOCTOU)",
        "points": 150,
        "accepted": ["FLAG{race_toctou_double_spend}"],
    },
    "zipslip": {
        "flag": "FLAG{zipslip_arbitrary_file_write}",
        "title": "Lab 14: Zip Slip Archive Traversal",
        "points": 150,
        "accepted": ["FLAG{zipslip_arbitrary_file_write}"],
    },
    "proto": {
        "flag": "FLAG{proto_pollution_object_hijacked}",
        "title": "Lab 15: Prototype Pollution",
        "points": 150,
        "accepted": ["FLAG{proto_pollution_object_hijacked}", "FLAG{proto_medium_constructor_bypass}"],
    },
    "oauth": {
        "flag": "FLAG{oauth_open_redirect_code_theft}",
        "title": "Lab 16: OAuth 2.0 / OIDC Flaws",
        "points": 150,
        "accepted": ["FLAG{oauth_open_redirect_code_theft}", "FLAG{oauth_missing_state_login_csrf}", "FLAG{oauth_hard_prefix_bypass}"],
    },
    "chainbox": {
        "flag": "FLAG{chainbox_root_ssrf_mastery}",
        "title": "Lab 17: CorpVault Chained CTF Box",
        "points": 300,
        "accepted": ["FLAG{chainbox_user_env_leaked}", "FLAG{chainbox_root_ssrf_mastery}"],
    },
    "wp": {
        "flag": "FLAG{wp_plugin_broken_access}",
        "title": "Lab 18: WordPress Security Lab",
        "points": 200,
        "accepted": [
            "FLAG{wp_user_enum_exposed}",
            "FLAG{wp_hard_rest_users_leaked}",
            "FLAG{wp_xmlrpc_multicall_pwned}",
            "FLAG{wp_config_backup_leaked}",
            "FLAG{wp_hard_debug_log_exposed}",
            "FLAG{wp_plugin_broken_access}",
            "FLAG{wp_hard_missing_capability}",
        ],
    },
}


# ---------------------------------------------------------------------------
# Lab 5: Authentication Enumeration, Timing Side-Channel & Reset Flaw
# ---------------------------------------------------------------------------
AUTH_USERS = {
    "admin": {"pass": "Sup3rS3cur3#2026", "reset_otp": "0420", "hard_pin": "001337"},
    "alice": {"pass": "alice2026", "reset_otp": "7312", "hard_pin": "112233"},
}

_AUTH_OTP_ATTEMPTS = {}


def run_auth_lab(payload, headers=None):
    action = str(payload.get("action", "login")).lower()
    difficulty = str(payload.get("difficulty", "easy")).lower()
    username = str(payload.get("username", "")).strip().lower()
    password = str(payload.get("password", ""))
    otp = str(payload.get("otp", "")).strip()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    t0 = time.perf_counter()

    if action == "login":
        user = AUTH_USERS.get(username)
        if difficulty == "easy":
            if not user:
                elapsed = int(round((time.perf_counter() - t0) * 1000))
                return {
                    "ok": True,
                    "status": 401,
                    "timingMs": elapsed,
                    "message": "Error: User account does not exist.",
                    "leaked": True,
                    "hint": "Verbose error leaks valid usernames! Try a common admin account vs a random name.",
                }
            # Real password-hash work delay
            time.sleep(0.24)
            elapsed = int(round((time.perf_counter() - t0) * 1000))
            if user["pass"] != password:
                return {
                    "ok": True,
                    "status": 401,
                    "timingMs": elapsed,
                    "message": "Error: Incorrect password for valid user.",
                    "leaked": True,
                    "flag": "FLAG{auth_enum_and_reset_bypassed}" if username == "admin" else None,
                    "exploited": username == "admin",
                    "hint": "Confirmed valid username! Notice real response latency and verbose error leak.",
                }
            return {"ok": True, "status": 200, "timingMs": elapsed, "message": f"Logged in as {username}!"}
        if difficulty == "medium":
            if not user:
                elapsed = int(round((time.perf_counter() - t0) * 1000))
                return {
                    "ok": True,
                    "status": 401,
                    "timingMs": elapsed,
                    "message": "Invalid credentials.",
                    "leaked": False,
                    "hint": "Error message is identical, but measure REAL response time with curl -w '%{time_total}'!",
                }
            # Real timing side-channel (bcrypt work only runs on existing account!)
            time.sleep(0.24)
            elapsed = int(round((time.perf_counter() - t0) * 1000))
            return {
                "ok": True,
                "status": 401,
                "timingMs": elapsed,
                "message": "Invalid credentials.",
                "leaked": True,
                "flag": "FLAG{auth_enum_and_reset_bypassed}" if username == "admin" else None,
                "exploited": username == "admin",
                "hint": "Real timing side-channel confirmed (~240ms delay because bcrypt only ran on existing user)!",
            }
        if difficulty == "hard":
            # Subtle ~60ms real timing difference (requires careful measurement / Burp!)
            if not user:
                elapsed = int(round((time.perf_counter() - t0) * 1000))
                return {
                    "ok": True,
                    "status": 401,
                    "timingMs": elapsed,
                    "message": "Authentication failed.",
                    "leaked": False,
                    "hint": "Hard mode: uniform response + subtle latency difference. Try Reset with a predictable 6-digit PIN!",
                }
            time.sleep(0.06)
            elapsed = int(round((time.perf_counter() - t0) * 1000))
            return {
                "ok": True,
                "status": 401,
                "timingMs": elapsed,
                "message": "Authentication failed.",
                "leaked": True,
                "exploited": username == "admin",
                "levelFlag": "FLAG{auth_hard_subtle_timing}" if username == "admin" else None,
                "hint": "Subtle ~60ms real timing leak detected on valid account!",
            }
        # Patched: uniform message + REAL constant-time dummy hash delay
        time.sleep(0.24)
        elapsed = int(round((time.perf_counter() - t0) * 1000))
        if user and hmac.compare_digest(user["pass"], password):
            return {"ok": True, "status": 200, "timingMs": elapsed, "message": f"Logged in as {username}!"}
        return {
            "ok": True,
            "status": 401,
            "timingMs": elapsed,
            "message": "Invalid credentials.",
            "leaked": False,
            "hint": "Patched: uniform message + real constant-time dummy hash prevents error & timing leaks.",
        }

    if action == "reset":
        user = AUTH_USERS.get(username)
        if difficulty == "patched":
            return {
                "ok": True,
                "status": 429,
                "timingMs": int(round((time.perf_counter() - t0) * 1000)) + 1,
                "message": "Patched: cryptographically random 32-byte reset link emailed, 10-min expiry, strict rate limit.",
                "exploited": False,
            }
        if difficulty == "hard":
            if user and hmac.compare_digest(otp, user["hard_pin"]):
                return {
                    "ok": True,
                    "status": 200,
                    "timingMs": int(round((time.perf_counter() - t0) * 1000)) + 1,
                    "exploited": True,
                    "levelFlag": "FLAG{auth_hard_subtle_timing}",
                    "message": "Hard reset bypassed via predictable 6-digit PIN!",
                }
            return {
                "ok": True,
                "status": 400,
                "timingMs": int(round((time.perf_counter() - t0) * 1000)) + 1,
                "exploited": False,
                "message": "Invalid 6-digit PIN.",
            }
        if difficulty == "medium":
            client_ip = (headers.get("X-Forwarded-For", "127.0.0.1") if headers else "127.0.0.1").split(",")[0].strip()
            fails = _AUTH_OTP_ATTEMPTS.get(client_ip, 0)
            if fails >= 3 and not (user and hmac.compare_digest(otp, user["reset_otp"])):
                return {
                    "ok": True,
                    "status": 429,
                    "timingMs": int(round((time.perf_counter() - t0) * 1000)) + 1,
                    "exploited": False,
                    "clientIp": client_ip,
                    "message": f"HTTP 429 Rate Limited for IP '{client_ip}' after {fails} wrong guesses! Spoof X-Forwarded-For header to bypass IP throttling.",
                }
        if user and hmac.compare_digest(otp, user["reset_otp"]):
            return {
                "ok": True,
                "status": 200,
                "timingMs": int(round((time.perf_counter() - t0) * 1000)) + 1,
                "exploited": True,
                "flag": "FLAG{auth_reset_otp_cracked}",
                "message": f"Password reset token accepted for {username}! Weak 4-digit OTP bypassed.",
            }
        if difficulty == "medium":
            client_ip = (headers.get("X-Forwarded-For", "127.0.0.1") if headers else "127.0.0.1").split(",")[0].strip()
            _AUTH_OTP_ATTEMPTS[client_ip] = _AUTH_OTP_ATTEMPTS.get(client_ip, 0) + 1
        return {
            "ok": True,
            "status": 400,
            "timingMs": int(round((time.perf_counter() - t0) * 1000)) + 1,
            "exploited": False,
            "message": "Invalid 4-digit OTP. Notice weak rate limiting — try Burp Intruder, rotate X-Forwarded-For on Medium, or test OTP 0420.",
        }
    return {"ok": False, "status": 400, "error": "Unknown action. Use login or reset."}


# ---------------------------------------------------------------------------
# Lab 6: Business Logic — Cart Manipulation & Step Skipping
# ---------------------------------------------------------------------------
def run_logic_lab(payload):
    difficulty = str(payload.get("difficulty", "easy")).lower()
    action = str(payload.get("action", "checkout")).lower()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    laptop_price = 1200
    sticker_price = 10
    try:
        laptop_qty = int(payload.get("laptopQty", 1))
        sticker_qty = int(payload.get("stickerQty", 0))
    except (TypeError, ValueError):
        return {"ok": False, "status": 400, "error": "Quantities must be integers."}

    payment_done = bool(payload.get("paymentDone", False))

    if difficulty == "patched":
        if laptop_qty < 0 or sticker_qty < 0 or (laptop_qty + sticker_qty) <= 0:
            return {
                "ok": True,
                "status": 400,
                "exploited": False,
                "total": None,
                "message": "Patched: Rejected negative/invalid quantity (assert qty >= 0 and total > 0).",
            }
        if action == "confirm" and not payment_done:
            return {
                "ok": True,
                "status": 403,
                "exploited": False,
                "total": laptop_qty * laptop_price + sticker_qty * sticker_price,
                "message": "Patched: State machine blocked /confirm because session.order_status != PAYMENT_CONFIRMED.",
            }
        total = laptop_qty * laptop_price + sticker_qty * sticker_price
        return {
            "ok": True,
            "status": 200,
            "exploited": False,
            "total": total,
            "message": f"Order processed safely. Server computed total = ${total}.",
        }

    if difficulty == "medium":
        if laptop_qty < 0 or sticker_qty < 0:
            return {
                "ok": True,
                "status": 400,
                "exploited": False,
                "message": "Medium blocked negative quantities! Try skipping directly to POST /checkout/confirm!",
            }
        total = laptop_qty * laptop_price + sticker_qty * sticker_price
        if action == "confirm" and laptop_qty >= 1 and not payment_done:
            return {
                "ok": True,
                "status": 200,
                "exploited": True,
                "total": 0,
                "flag": "FLAG{logic_step_skip_exploit}",
                "message": "Medium Step-Skipping Exploited! Negative qty was fixed, but state machine was forgotten!",
            }
        return {"ok": True, "status": 200, "exploited": False, "total": total, "message": f"Cart total: ${total}."}

    if difficulty == "hard":
        # Blocks negative sticker & normal confirm — forgets client-controlled paymentDone JSON field!
        if laptop_qty < 0 or sticker_qty < 0:
            return {"ok": True, "status": 400, "exploited": False, "message": "Hard blocked negative quantities."}
        total = laptop_qty * laptop_price + sticker_qty * sticker_price
        if action == "confirm" and laptop_qty >= 1:
            if payment_done:
                return {
                    "ok": True,
                    "status": 200,
                    "exploited": True,
                    "total": total,
                    "levelFlag": "FLAG{logic_hard_client_state_spoof}",
                    "message": "Hard Exploited! Server trusted client-supplied paymentDone: true in JSON body!",
                }
            return {
                "ok": True,
                "status": 403,
                "exploited": False,
                "message": 'Hard blocked /confirm without paymentDone. Try sending "paymentDone": true via curl/Burp!',
            }
        return {"ok": True, "status": 200, "exploited": False, "total": total, "message": f"Cart total: ${total}."}

    # Easy: Vulnerable business logic
    total = laptop_qty * laptop_price + sticker_qty * sticker_price
    if action == "confirm" and laptop_qty >= 1 and not payment_done:
        return {
            "ok": True,
            "status": 200,
            "exploited": True,
            "total": 0,
            "flag": "FLAG{logic_step_skip_exploit}",
            "message": "Step-Skipping Exploited! You hit /checkout/confirm without completing payment!",
        }
    if laptop_qty >= 1 and total <= 50:
        return {
            "ok": True,
            "status": 200,
            "exploited": True,
            "total": total,
            "flag": "FLAG{logic_negative_qty_exploit}",
            "message": f"Negative Quantity Logic Flaw Exploited! Laptop ordered for ${total}!",
        }
    return {
        "ok": True,
        "status": 200,
        "exploited": False,
        "total": total,
        "message": f"Cart total: ${total}. Try negative sticker quantity (e.g., -120) or skipping straight to /confirm!",
    }


# ---------------------------------------------------------------------------
# Lab 7: Isolated Virtual SSRF & Cloud Metadata Sandbox (ZERO real network I/O)
# ---------------------------------------------------------------------------
VIRTUAL_INTERNAL_TARGETS = {
    "http://127.0.0.1/admin": "INTERNAL ADMIN PANEL\nUser: superadmin\nStatus: Debug Console Enabled\nFLAG{ssrf_loopback_bypassed}",
    "http://localhost/admin": "INTERNAL ADMIN PANEL\nUser: superadmin\nStatus: Debug Console Enabled\nFLAG{ssrf_loopback_bypassed}",
    "http://2130706433/admin": "INTERNAL ADMIN PANEL (reached via decimal IP 2130706433 = 127.0.0.1!)\nUser: superadmin\nFLAG{ssrf_loopback_bypassed}",
    "http://127.1/admin": "INTERNAL ADMIN PANEL (reached via short loopback 127.1!)\nUser: superadmin\nFLAG{ssrf_loopback_bypassed}",
    "http://[::1]/admin": "INTERNAL ADMIN PANEL (IPv6 loopback parser bypass!)\nUser: superadmin\nFLAG{ssrf_hard_parser_bypass}",
    "https://example.com@127.0.0.1/admin": "INTERNAL ADMIN PANEL (URL @ userinfo parser bypass!)\nUser: superadmin\nFLAG{ssrf_hard_parser_bypass}",
    "http://169.254.169.254/latest/meta-data/": "ami-id\nhostname\niam/\nlocal-ipv4",
    "http://169.254.169.254/latest/meta-data/iam/security-credentials/": "web-app-role",
    "http://169.254.169.254/latest/meta-data/iam/security-credentials/web-app-role": (
        '{\n  "Code": "Success",\n  "AccessKeyId": "ASIA_DEMO_NOT_REAL_KEY",\n'
        '  "SecretAccessKey": "FLAG{ssrf_cloud_metadata_leaked}"\n}'
    ),
    "https://example.com/avatar.png": "(Safe external image fetched: 200 OK, 14KB PNG)",
}


def run_ssrf_lab(payload):
    url = str(payload.get("url", "")).strip()
    difficulty = str(payload.get("difficulty", "easy")).lower()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    parsed = urllib.parse.urlparse(url)
    host = (parsed.hostname or "").lower()

    if parsed.scheme not in ("http", "https"):
        return {
            "ok": True,
            "status": 400,
            "blocked": True,
            "exploited": False,
            "message": "Only http:// and https:// URLs are simulated in this sandbox.",
        }

    if difficulty == "medium":
        if host in ("localhost", "127.0.0.1"):
            return {
                "ok": True,
                "status": 403,
                "blocked": True,
                "exploited": False,
                "message": "Medium blacklist blocked literal 'localhost' and '127.0.0.1'. Try decimal IP (2130706433), short IP (127.1), or 169.254.169.254!",
            }

    if difficulty == "hard":
        # Vulnerable naive check: inspects raw host substring after '://' before '@', misses IPv6 [::1] and userinfo '@'
        after_scheme = url.split("://", 1)[1] if "://" in url else url
        naive_host = after_scheme.split("/", 1)[0].split(":", 1)[0].lower()
        blocked_set = {"localhost", "127.0.0.1", "2130706433", "127.1", "169.254.169.254"}
        if naive_host in blocked_set:
            return {
                "ok": True,
                "status": 403,
                "blocked": True,
                "exploited": False,
                "message": "Hard blacklist blocked IPv4 loopback & metadata! Try IPv6 loopback http://[::1]/admin or URL userinfo https://example.com@127.0.0.1/admin!",
            }

    if difficulty == "patched":
        allowed_hosts = {"example.com", "cdn.example.com"}
        if host not in allowed_hosts:
            return {
                "ok": True,
                "status": 403,
                "blocked": True,
                "exploited": False,
                "message": f"Patched allowlist rejected '{host}'. Only approved public CDN domains are allowed (plus IMDSv2 required on cloud VMs).",
            }

    body = VIRTUAL_INTERNAL_TARGETS.get(url)
    if body is None:
        return {
            "ok": True,
            "status": 404,
            "blocked": False,
            "exploited": False,
            "message": f"Virtual target '{url}' returned 404. Try http://127.0.0.1/admin, http://2130706433/admin, or http://169.254.169.254/latest/meta-data/iam/security-credentials/web-app-role",
        }

    exploited = "FLAG{" in body
    return {
        "ok": True,
        "status": 200,
        "blocked": False,
        "exploited": exploited,
        "responseBody": body,
        "message": "SSRF Exploited! Internal resource leaked (virtual sandbox — zero real network traffic sent)." if exploited else "Safe external URL fetched.",
    }


# ---------------------------------------------------------------------------
# Lab 8: API Mass Assignment (Auto-Binding)
# ---------------------------------------------------------------------------
def run_mass_assign_lab(payload):
    difficulty = str(payload.get("difficulty", "easy")).lower()
    raw_json = payload.get("body", {})
    if isinstance(raw_json, str):
        try:
            raw_json = json.loads(raw_json)
        except json.JSONDecodeError as exc:
            return {"ok": False, "status": 400, "error": f"Invalid JSON body: {exc}"}
    if not isinstance(raw_json, dict):
        return {"ok": False, "status": 400, "error": "JSON body must be an object."}

    user_record = {
        "id": 2,
        "username": "alice",
        "display_name": "Alice Doe",
        "bio": "AppSec Learner",
        "role": "user",
        "is_admin": False,
        "balance": 50,
    }

    if difficulty == "patched":
        allowed_fields = ("display_name", "bio")
        ignored = [k for k in raw_json.keys() if k not in allowed_fields]
        for k in allowed_fields:
            if k in raw_json:
                user_record[k] = str(raw_json[k])[:120]
        return {
            "ok": True,
            "status": 200,
            "exploited": False,
            "ignoredFields": ignored,
            "record": user_record,
            "message": f"Patched DTO allowlist applied! Privileged/unknown fields ignored: {ignored or 'none'}.",
        }

    if difficulty == "hard":
        # Strips top-level role/is_admin/balance, FORGETS nested meta / permissions!
        stripped = []
        for k, v in raw_json.items():
            if k in ("role", "is_admin", "balance"):
                stripped.append(k)
                continue
            user_record[k] = v
        nested_admin = (
            (isinstance(user_record.get("meta"), dict) and user_record["meta"].get("is_admin") is True)
            or (isinstance(user_record.get("permissions"), list) and "admin" in [str(x).lower() for x in user_record["permissions"]])
        )
        if nested_admin:
            user_record["levelFlag"] = "FLAG{mass_hard_nested_bypass}"
        return {
            "ok": True,
            "status": 200,
            "exploited": nested_admin,
            "strippedTopLevel": stripped,
            "record": user_record,
            "message": (
                "Hard Nested Bypass Exploited! Top-level keys were blocked, but nested meta/permissions slipped through!"
                if nested_admin
                else f"Top-level keys blocked ({stripped or 'none'}). Try nested JSON like {{\"meta\":{{\"is_admin\":true}}}} or {{\"permissions\":[\"admin\"]}}!"
            ),
        }

    # Vulnerable: direct auto-binding of all incoming keys!
    for k, v in raw_json.items():
        user_record[k] = v

    escalated = (
        str(user_record.get("role", "")).lower() == "admin"
        or user_record.get("is_admin") is True
    )
    balance_hacked = False
    try:
        balance_hacked = float(user_record.get("balance", 50)) >= 9999
    except (TypeError, ValueError):
        balance_hacked = False

    if balance_hacked:
        user_record["balance_flag"] = "FLAG{mass_assign_free_balance}"
    if escalated:
        user_record["flag"] = "FLAG{mass_assignment_admin_role}"
    return {
        "ok": True,
        "status": 200,
        "exploited": escalated or balance_hacked,
        "record": user_record,
        "message": (
            "Mass Assignment Exploited! Privileged fields overwritten!"
            if (escalated or balance_hacked)
            else 'Profile updated. Try injecting "balance": 9999 or "role": "admin" into the JSON body!'
        ),
    }


# ---------------------------------------------------------------------------
# TryHackMe-Style Room Tasks (Dynamic per Scenario/Context/Difficulty Pair!)
# ---------------------------------------------------------------------------
LAB_TASKS = [
    # Lab 1: SQL Injection
    {"id": "sqli-1", "labId": "sqli", "match": {"scenario": ["login"], "difficulty": ["easy"]}, "pts": 50, "q": "[Easy • Auth Bypass] Bypass the login query as admin. What is admin's email address?", "placeholder": "e.g. name@domain.local", "hint": "Use admin' --  in Auth Bypass (Easy).", "accepted": ["admin@wahh.local"]},
    {"id": "sqli-2", "labId": "sqli", "match": {"scenario": ["union"], "difficulty": ["easy"]}, "pts": 50, "q": "[Easy • UNION] Dump Alice's password from the users table.", "placeholder": "alice's password", "hint": "Run: ' UNION SELECT username,password,role FROM users-- ", "accepted": ["alice2026"]},
    {"id": "sqli-3", "labId": "sqli", "match": {"scenario": ["union"], "difficulty": ["easy"]}, "pts": 50, "q": "[Easy • UNION] Dump Bob's password from the users table.", "placeholder": "bob's password", "hint": "Same UNION query reveals every row in users.", "accepted": ["hunter2"]},
    {"id": "sqli-4", "labId": "sqli", "match": {"scenario": ["union"], "difficulty": ["easy"]}, "pts": 100, "q": "[Easy • UNION] Extract admin's secret flag from the password column.", "placeholder": "FLAG{...}", "hint": "Look at admin's row in the password column (strip 'Adm1n!_').", "accepted": ["FLAG{sqli_admin_pwned}", "Adm1n!_FLAG{sqli_admin_pwned}"]},
    {"id": "sqli-5", "labId": "sqli", "match": {"scenario": ["union"], "difficulty": ["easy"]}, "pts": 100, "q": "[Easy • Full DB Dump] Discover the hidden table via sqlite_master and retrieve its secret flag.", "placeholder": "FLAG{...}", "hint": "Run: ' UNION SELECT name,sql,type FROM sqlite_master WHERE type='table'--  then dump the secrets table!", "accepted": ["FLAG{sql_full_db_dumped}"]},
    {"id": "sqli-6", "labId": "sqli", "match": {"scenario": ["login", "union"], "difficulty": ["medium"]}, "pts": 75, "q": "[Medium] Bypass the single '--' & ' OR ' strip filter and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Auth Bypass: admin' -- --  | UNION: ' UNION SELECT username,password,role FROM users-- -- ", "accepted": ["FLAG{sqli_medium_comment_bypass}"]},
    {"id": "sqli-7", "labId": "sqli", "match": {"scenario": ["login", "union"], "difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Bypass the space + keyword stripper and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Login: admin'-- | UNION: '/**/UNIUNIONON/**/SELSELECTECT/**/username,password,role/**/FROM/**/users/**/WHERE/**/1=1--", "accepted": ["FLAG{sqli_hard_nested_keyword}"]},
    {"id": "sqli-8", "labId": "sqli", "match": {"scenario": ["blind"], "difficulty": ["easy", "medium", "hard"]}, "pts": 100, "q": "[Blind Boolean] Trigger a TRUE boolean injection in Blind Boolean SQLi and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Run: admin' AND 1=1-- (Medium/Hard: use lowercase 'and' or /**/ comments).", "accepted": ["FLAG{sqli_blind_boolean_oracle}"]},
    {"id": "sqli-patched", "labId": "sqli", "match": {"scenario": ["login", "union", "blind"], "difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Try your previous exploit payloads — what SQL mechanism uses '?' placeholders to stop injection?", "placeholder": "2-word defense name", "hint": "Starts with 'Parameterized...' or 'Prepared...'", "accepted": ["parameterized query", "parameterized queries", "prepared statement", "prepared statements"]},

    # Lab 2: XSS & Context Bypass
    {"id": "xss-1", "labId": "xss", "match": {"mode": ["none", "naive"], "context": ["html"]}, "pts": 50, "q": "[HTML Body] Bypass the filter in HTML Body context and capture the flag.", "placeholder": "FLAG{...}", "hint": "Use nested tags like <scr<script>ipt>alert(1)</scr</script>ipt> or <img src=x onerror=alert(1)>.", "accepted": ["FLAG{xss_html_bypass}", "FLAG{xss_filter_bypassed}"]},
    {"id": "xss-2", "labId": "xss", "match": {"mode": ["none", "naive"], "context": ["attr"]}, "pts": 75, "q": "[HTML Attribute] Break out of the quoted attribute value and capture the flag.", "placeholder": "FLAG{...}", "hint": "Close the double quote first: \" onmouseover=alert(1) x=\"", "accepted": ["FLAG{xss_attr_breakout}"]},
    {"id": "xss-3", "labId": "xss", "match": {"mode": ["none", "naive"], "context": ["js"]}, "pts": 75, "q": "[JS String] Break out of the JavaScript string literal and capture the flag.", "placeholder": "FLAG{...}", "hint": "Close the string and comment out the rest: \";alert(1);//", "accepted": ["FLAG{xss_js_string_escape}"]},
    {"id": "xss-4", "labId": "xss", "match": {"mode": ["hard"], "context": ["html", "attr", "js"]}, "pts": 100, "q": "[Hard] Bypass the Hard filter (strips <script, onerror, onload) and submit the flag.", "placeholder": "FLAG{...}", "hint": "HTML: <svg/onmouseover=alert(1)> | Attr: \" onmouseover=alert(1) x=\" | JS: \";alert(1);//", "accepted": ["FLAG{xss_hard_filter_bypass}"]},
    {"id": "xss-patched", "labId": "xss", "match": {"mode": ["secure"], "context": ["html", "attr", "js"]}, "pts": 50, "q": "[Patched] Which 3-letter browser security header adds defense-in-depth alongside context encoding?", "placeholder": "3-letter header acronym", "hint": "Short for Content-Security-Policy.", "accepted": ["csp", "content-security-policy"]},

    # Lab 3: Path Traversal
    {"id": "path-1", "labId": "path", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Read /etc/passwd on Easy. Submit the flag inside.", "placeholder": "FLAG{...}", "hint": "Use ../../../../etc/passwd", "accepted": ["FLAG{virtual_etc_passwd_exfiltrated}"]},
    {"id": "path-2", "labId": "path", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy • Config Leak] Read /var/www/html/config/.env. What is DB_PASS?", "placeholder": "DB_PASS value", "hint": "Try ../config/.env", "accepted": ["S3cr3t_L4b_P4ssw0rd!"]},
    {"id": "path-3", "labId": "path", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy • Config Leak] From the same .env file, what is JWT_SECRET?", "placeholder": "JWT_SECRET value", "hint": "Check the last line of ../config/.env", "accepted": ["weak_demo_secret_do_not_use_in_prod"]},
    {"id": "path-5", "labId": "path", "match": {"difficulty": ["medium"]}, "pts": 75, "q": "[Medium] Bypass the single '../' strip on Medium to read /etc/passwd and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Use nested traversal: ....//....//....//....//etc/passwd", "accepted": ["FLAG{path_medium_strip_bypass}"]},
    {"id": "path-4", "labId": "path", "match": {"difficulty": ["hard"]}, "pts": 75, "q": "[Hard Prefix Bug] On Hard (missing trailing slash), read uploads_private/flag.txt.", "placeholder": "FLAG{...}", "hint": "Use ../uploads_private/flag.txt", "accepted": ["FLAG{trailing_slash_prefix_bypass_mastered}"]},
    {"id": "path-patched", "labId": "path", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which single character missing at the end of '/var/www/html/uploads' caused the Hard bypass?", "placeholder": "1 character", "hint": "Trailing ... (forward slash)", "accepted": ["/", "slash", "forward slash", "trailing slash"]},

    # Lab 4: IDOR & Access Control
    {"id": "idor-1", "labId": "idor", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Access Bob's record (id=3). What is Bob's email address?", "placeholder": "email@wahh.local", "hint": "Change Target Record ID from 2 to 3.", "accepted": ["bob@wahh.local"]},
    {"id": "idor-2", "labId": "idor", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Extract Bob's secret API key flag.", "placeholder": "FLAG{...}", "hint": "Look at Bob's api_key field (submit the FLAG{...} part).", "accepted": ["FLAG{horizontal_idor_bob_exposed}", "sk_bob_FLAG{horizontal_idor_bob_exposed}"]},
    {"id": "idor-3", "labId": "idor", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Access Charlie's finance record (id=4). What is Charlie's email address?", "placeholder": "email@wahh.local", "hint": "Change Target Record ID to 4 (or DOC-1004).", "accepted": ["charlie@wahh.local"]},
    {"id": "idor-4", "labId": "idor", "match": {"difficulty": ["medium"]}, "pts": 75, "q": "[Medium] Spoof the X-User-Id header to read admin's record (id=1) and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Set Target ID=1 and X-User-Id=1.", "accepted": ["FLAG{idor_medium_header_spoof}"]},
    {"id": "idor-5", "labId": "idor", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Forge an unsigned Base64 role=admin token to read admin's record (id=1) and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Set Target ID=1 and Token=eyJ1c2VyIjoiYWxpY2UiLCJyb2xlIjoiYWRtaW4ifQ==", "accepted": ["FLAG{idor_hard_token_tamper}"]},
    {"id": "idor-patched", "labId": "idor", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] What HTTP status code is returned when Alice (id=2) tries to read id=1 or id=3?", "placeholder": "3-digit HTTP code", "hint": "Try requesting id=1 on Patched.", "accepted": ["403", "403 forbidden"]},

    # Lab 5: Auth Enumeration & Reset OTP
    {"id": "auth-1", "labId": "auth", "match": {"action": ["login"], "difficulty": ["easy"]}, "pts": 50, "q": "[Easy • Login] Enumerate the login form (verbose error + latency). Which privileged username exists?", "placeholder": "username", "hint": "Try 'admin' vs 'nobody'.", "accepted": ["admin"]},
    {"id": "auth-2", "labId": "auth", "match": {"action": ["login"], "difficulty": ["medium"]}, "pts": 75, "q": "[Medium • Login] Capture the enumeration flag returned on Medium ~240ms timing side-channel.", "placeholder": "FLAG{...}", "hint": "Login with username 'admin' and any wrong password on Medium.", "accepted": ["FLAG{auth_enum_and_reset_bypassed}"]},
    {"id": "auth-3", "labId": "auth", "match": {"action": ["reset"], "difficulty": ["easy", "medium"]}, "pts": 100, "q": "[Reset] Exploit the unthrottled 4-digit password reset OTP for admin and submit the flag.", "placeholder": "FLAG{...}", "hint": "Username=admin, OTP=0420 (no rate limit!).", "accepted": ["FLAG{auth_reset_otp_cracked}"]},
    {"id": "auth-4", "labId": "auth", "match": {"action": ["login", "reset"], "difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Spot the subtle ~60ms real timing leak (login as admin) OR crack Reset PIN 001337 for levelFlag.", "placeholder": "FLAG{...}", "hint": "Send login with username=admin (or Reset with PIN 001337).", "accepted": ["FLAG{auth_hard_subtle_timing}"]},
    {"id": "auth-patched", "labId": "auth", "match": {"action": ["login", "reset"], "difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Why are latency for 'nobody' and 'admin' identical (~240ms) on Patched Login?", "placeholder": "2 words (e.g. dummy hash)", "hint": "Server computes a d____ h___ even when user does not exist.", "accepted": ["dummy hash", "constant time", "constant-time"]},

    # Lab 6: Business Logic
    {"id": "logic-1", "labId": "logic", "match": {"action": ["checkout"], "difficulty": ["easy", "medium"]}, "pts": 50, "q": "[Calculate] What is the server-computed price for 1 Laptop ($1,200) + 2 Stickers ($10 each)?", "placeholder": "e.g. 1220", "hint": "Set Laptop=1, Sticker=2 and Submit Order.", "accepted": ["1220", "$1220"]},
    {"id": "logic-2", "labId": "logic", "match": {"action": ["checkout"], "difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Exploit negative sticker quantity so total <= $50 and submit the flag.", "placeholder": "FLAG{...}", "hint": "Set Laptop=1, Sticker=-120 on Easy.", "accepted": ["FLAG{logic_negative_qty_exploit}"]},
    {"id": "logic-3", "labId": "logic", "match": {"action": ["confirm"], "difficulty": ["easy", "medium"]}, "pts": 100, "q": "[Step Skip] Exploit workflow step-skipping via POST /checkout/confirm without paying.", "placeholder": "FLAG{...}", "hint": "Click Submit Order with Endpoint = POST /checkout/confirm.", "accepted": ["FLAG{logic_step_skip_exploit}"]},
    {"id": "logic-4", "labId": "logic", "match": {"action": ["checkout", "confirm"], "difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Send client-controlled paymentDone: true JSON via curl/Burp on Hard /confirm to get levelFlag.", "placeholder": "FLAG{...}", "hint": "Run the cURL command with \"action\":\"confirm\" and \"paymentDone\":true.", "accepted": ["FLAG{logic_hard_client_state_spoof}"]},
    {"id": "logic-patched", "labId": "logic", "match": {"action": ["checkout", "confirm"], "difficulty": ["patched"]}, "pts": 50, "q": "[Patched] What HTTP status blocks unconfirmed /checkout/confirm on Patched?", "placeholder": "3-digit HTTP code", "hint": "Select Endpoint = /checkout/confirm on Patched and Submit.", "accepted": ["403", "403 forbidden"]},

    # Lab 7: SSRF & Cloud Metadata
    {"id": "ssrf-1", "labId": "ssrf", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Fetch http://127.0.0.1/admin. What is the admin username shown?", "placeholder": "username", "hint": "Look at the 'User:' line in the internal admin response.", "accepted": ["superadmin"]},
    {"id": "ssrf-2", "labId": "ssrf", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Bypass the literal 127.0.0.1 blacklist to read /admin and submit the flag.", "placeholder": "FLAG{...}", "hint": "Use decimal IP http://2130706433/admin or http://127.1/admin.", "accepted": ["FLAG{ssrf_loopback_bypassed}"]},
    {"id": "ssrf-3", "labId": "ssrf", "match": {"difficulty": ["easy", "medium"]}, "pts": 100, "q": "[Cloud Metadata] Fetch AWS IMDSv1 role credentials and submit the leaked SecretAccessKey flag.", "placeholder": "FLAG{...}", "hint": "Fetch http://169.254.169.254/latest/meta-data/iam/security-credentials/web-app-role", "accepted": ["FLAG{ssrf_cloud_metadata_leaked}"]},
    {"id": "ssrf-4", "labId": "ssrf", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Bypass the strict IPv4/metadata blacklist via IPv6 [::1] or URL userinfo '@' parser trick.", "placeholder": "FLAG{...}", "hint": "Try http://[::1]/admin or https://example.com@127.0.0.1/admin.", "accepted": ["FLAG{ssrf_hard_parser_bypass}"]},
    {"id": "ssrf-patched", "labId": "ssrf", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which public domain is still permitted by the strict URL allowlist?", "placeholder": "domain.com", "hint": "Try the default https://example.com/avatar.png URL.", "accepted": ["example.com", "cdn.example.com"]},

    # Lab 8: API Mass Assignment
    {"id": "mass-1", "labId": "massassign", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] What is Alice's starting account balance before exploitation?", "placeholder": "number", "hint": "Send the default JSON profile update.", "accepted": ["50", "$50"]},
    {"id": "mass-2", "labId": "massassign", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Raise Alice's balance to 9999+ via Mass Assignment and submit the balance flag.", "placeholder": "FLAG{...}", "hint": "Add \"balance\": 9999 to the JSON request body.", "accepted": ["FLAG{mass_assign_free_balance}"]},
    {"id": "mass-3", "labId": "massassign", "match": {"difficulty": ["easy"]}, "pts": 100, "q": "[Easy] Escalate Alice to admin via Mass Assignment and submit the admin role flag.", "placeholder": "FLAG{...}", "hint": "Add \"role\": \"admin\" or \"is_admin\": true.", "accepted": ["FLAG{mass_assignment_admin_role}"]},
    {"id": "mass-4", "labId": "massassign", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Top-level role/is_admin are blocked! Inject nested meta.is_admin or permissions array to get levelFlag.", "placeholder": "FLAG{...}", "hint": "Send: {\"display_name\":\"Alice\",\"meta\":{\"is_admin\":true}}", "accepted": ["FLAG{mass_hard_nested_bypass}"]},
    {"id": "mass-patched", "labId": "massassign", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which field besides 'display_name' is allowed by the DTO allowlist?", "placeholder": "field name", "hint": "Check the Difficulty dropdown label.", "accepted": ["bio"]},

    # Lab 9: JWT & Session Tampering
    {"id": "jwt-1", "labId": "jwt", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy • alg=none] Modify header alg to 'none', set role='admin', leave signature empty (e.g. hdr.claims.) and submit flag.", "placeholder": "FLAG{...}", "hint": "Decode header & payload, set alg='none', role='admin', keep trailing dot (header.payload.).", "accepted": ["FLAG{jwt_alg_none_bypass}"]},
    {"id": "jwt-2", "labId": "jwt", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium • Weak Secret] Crack Alice's sample HS256 secret (or use Decoder/JWT signer with weak secret) to forge role='admin'.", "placeholder": "FLAG{...}", "hint": "Weak dictionary secret is 'secret123'. Sign {\"sub\":\"alice\",\"role\":\"admin\"} with HS256.", "accepted": ["FLAG{jwt_weak_secret_cracked}"]},
    {"id": "jwt-3", "labId": "jwt", "match": {"difficulty": ["hard"]}, "pts": 125, "q": "[Hard • kid Traversal] Point header kid='../../dev/null' and sign role='admin' with empty key '' to capture flag.", "placeholder": "FLAG{...}", "hint": "Use header {\"alg\":\"HS256\",\"typ\":\"JWT\",\"kid\":\"../../dev/null\"} + empty signing key ''.", "accepted": ["FLAG{jwt_kid_traversal_forged}"]},
    {"id": "jwt-patched", "labId": "jwt", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] What HTTP status rejects alg='none' and invalid signatures on Patched JWT verification?", "placeholder": "3-digit HTTP code", "hint": "Send an alg=none token on Patched.", "accepted": ["401", "401 unauthorized"]},

    # Lab 10: OS Command Injection
    {"id": "cmdi-1", "labId": "cmdi", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Append '; cat flag.txt' to the ping host input and submit the flag.", "placeholder": "FLAG{...}", "hint": "Enter: 8.8.8.8; cat flag.txt", "accepted": ["FLAG{cmdi_os_shell_escaped}"]},
    {"id": "cmdi-2", "labId": "cmdi", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Bypass blocked ';' and spaces using '|' and '${IFS}' to read flag.txt.", "placeholder": "FLAG{...}", "hint": "Enter: 8.8.8.8|cat${IFS}flag.txt", "accepted": ["FLAG{cmdi_medium_ifs_bypass}"]},
    {"id": "cmdi-3", "labId": "cmdi", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] All operators & spaces are stripped! Use newline '%0a' injection (e.g. 8.8.8.8%0aid) for flag.", "placeholder": "FLAG{...}", "hint": "Enter: 8.8.8.8%0aid", "accepted": ["FLAG{cmdi_hard_newline_bypass}"]},
    {"id": "cmdi-patched", "labId": "cmdi", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which Python subprocess parameter disables the system shell interpreter completely?", "placeholder": "e.g. param=False", "hint": "Check the Ch 10 study note or Patched error message.", "accepted": ["shell=false", "shell=False", "execve"]},

    # Lab 11: XXE Injection
    {"id": "xxe-1", "labId": "xxe", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Define a SYSTEM entity reading file:///etc/xxe_secret.txt and submit the flag.", "placeholder": "FLAG{...}", "hint": "Use <!DOCTYPE data [<!ENTITY xxe SYSTEM \"file:///etc/xxe_secret.txt\">]><user>&xxe;</user>", "accepted": ["FLAG{xxe_external_entity_resolved}"]},
    {"id": "xxe-2", "labId": "xxe", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Literal 'ENTITY xxe' is blocked! Rename the entity (e.g. sec) to read file:///etc/xxe_secret.txt.", "placeholder": "FLAG{...}", "hint": "Use <!ENTITY sec SYSTEM \"file:///etc/xxe_secret.txt\"> and reference &sec;.", "accepted": ["FLAG{xxe_medium_entity_renamed}"]},
    {"id": "xxe-patched", "labId": "xxe", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which safe Python XML library blocks DOCTYPE and external entity resolution by default?", "placeholder": "library name", "hint": "Starts with 'defused...'", "accepted": ["defusedxml"]},

    # Lab 12: CSRF & CORS Misconfiguration
    {"id": "csrf-1", "labId": "csrf", "match": {"scenario": ["csrf"], "difficulty": ["easy"]}, "pts": 50, "q": "[CSRF Easy] Update Alice's email with no CSRF token to capture the flag.", "placeholder": "FLAG{...}", "hint": "Send request on Easy with any attacker email.", "accepted": ["FLAG{csrf_missing_token_pwned}"]},
    {"id": "csrf-2", "labId": "csrf", "match": {"scenario": ["csrf"], "difficulty": ["medium"]}, "pts": 75, "q": "[CSRF Medium] Validation checks token only if provided — clear/omit csrfToken to bypass!", "placeholder": "FLAG{...}", "hint": "Leave the CSRF Token input empty on Medium.", "accepted": ["FLAG{csrf_medium_omitted_token}"]},
    {"id": "csrf-3", "labId": "csrf", "match": {"scenario": ["csrf"], "difficulty": ["hard"]}, "pts": 100, "q": "[CSRF Hard] Bypass naive substring Origin/Referer validation using a lookalike domain.", "placeholder": "FLAG{...}", "hint": "Set Origin header to https://webseclab.local.evil.com", "accepted": ["FLAG{csrf_hard_referer_substring}"]},
    {"id": "csrf-4", "labId": "csrf", "match": {"scenario": ["cors"], "difficulty": ["easy"]}, "pts": 75, "q": "[CORS Easy] Reflect arbitrary Origin (e.g. https://attacker.com) with Credentials: true to steal API key flag.", "placeholder": "FLAG{...}", "hint": "Scenario=CORS, Origin=https://attacker.com", "accepted": ["FLAG{cors_arbitrary_origin_leak}"]},
    {"id": "csrf-5", "labId": "csrf", "match": {"scenario": ["cors"], "difficulty": ["medium"]}, "pts": 100, "q": "[CORS Medium] Exploit trusted 'Origin: null' (sandboxed iframe origin) for the flag.", "placeholder": "FLAG{...}", "hint": "Scenario=CORS, Difficulty=Medium, set Origin=null", "accepted": ["FLAG{cors_null_origin_bypass}"]},
    {"id": "csrf-6", "labId": "csrf", "match": {"scenario": ["cors"], "difficulty": ["hard"]}, "pts": 100, "q": "[CORS Hard] Exploit weak prefix origin matching using https://webseclab.local.evil.com.", "placeholder": "FLAG{...}", "hint": "Scenario=CORS, Difficulty=Hard, Origin=https://webseclab.local.evil.com", "accepted": ["FLAG{cors_prefix_match_bypass}"]},
    {"id": "csrf-patched", "labId": "csrf", "match": {"scenario": ["csrf", "cors"], "difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which cookie attribute prevents cross-site browsers from sending session cookies on forged POST requests?", "placeholder": "attribute=value or name", "hint": "Same____=Strict", "accepted": ["samesite", "samesite=strict", "samesite=lax"]},

    # Lab 13: Race Condition (TOCTOU)
    {"id": "race-1", "labId": "race", "match": {"difficulty": ["easy"]}, "pts": 125, "q": "[Easy • TOCTOU] Send 5 concurrent parallel requests (click 'Fire 5 Concurrent Requests' or parallel cURL) to redeem $50 multiple times!", "placeholder": "FLAG{...}", "hint": "Click Reset Wallet, then Fire 5 Concurrent Requests on Easy.", "accepted": ["FLAG{race_toctou_double_spend}"]},
    {"id": "race-patched", "labId": "race", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] When 5 threads race on Patched (mutex lock), how many coupon redemptions succeed?", "placeholder": "number", "hint": "Click Reset, switch to Patched, and Fire 5 Concurrent Requests.", "accepted": ["1", "1x"]},

    # Lab 14: Zip Slip Archive Traversal
    {"id": "zip-1", "labId": "zipslip", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Put '../../evil.txt' as the ZIP archive member path to escape /var/www/html/extract/.", "placeholder": "FLAG{...}", "hint": "Enter archive entry name: ../../evil.txt", "accepted": ["FLAG{zipslip_arbitrary_file_write}"]},
    {"id": "zip-2", "labId": "zipslip", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Bypass single '../' stripping on archive member name using '....//....//evil.txt'.", "placeholder": "FLAG{...}", "hint": "Enter: ....//....//evil.txt", "accepted": ["FLAG{zipslip_medium_strip_bypass}"]},
    {"id": "zip-3", "labId": "zipslip", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Bypass the missing trailing-slash prefix check using '../extract_evil/shell.txt'.", "placeholder": "FLAG{...}", "hint": "Enter: ../extract_evil/shell.txt", "accepted": ["FLAG{zipslip_hard_prefix_bypass}"]},
    {"id": "zip-patched", "labId": "zipslip", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which Python os.path function cleanly prevents Zip Slip regardless of trailing slashes?", "placeholder": "os.path.c_____", "hint": "Starts with os.path.common...", "accepted": ["commonpath", "os.path.commonpath", "os.path.commonpath()"]},

    # Lab 15: Prototype Pollution
    {"id": "proto-1", "labId": "proto", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Inject a '__proto__' JSON key to pollute Object.prototype.isAdmin = true.", "placeholder": "FLAG{...}", "hint": "Send: {\"username\":\"alice\",\"__proto__\":{\"isAdmin\":true}}", "accepted": ["FLAG{proto_pollution_object_hijacked}"]},
    {"id": "proto-2", "labId": "proto", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Top-level '__proto__' is stripped! Pollute via 'constructor.prototype' instead.", "placeholder": "FLAG{...}", "hint": "Send: {\"constructor\":{\"prototype\":{\"isAdmin\":true}}}", "accepted": ["FLAG{proto_medium_constructor_bypass}"]},
    {"id": "proto-patched", "labId": "proto", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Name ONE forbidden key blocked alongside '__proto__' on Patched.", "placeholder": "key name", "hint": "Either c_________ or p________.", "accepted": ["constructor", "prototype"]},

    # Lab 16: OAuth 2.0 / OIDC Flaws
    {"id": "oauth-1", "labId": "oauth", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy • Open Redirect] Steal the authorization code by changing redirectUri to https://attacker.com/steal.", "placeholder": "FLAG{...}", "hint": "Set Redirect URI = https://attacker.com/steal on Easy.", "accepted": ["FLAG{oauth_open_redirect_code_theft}"]},
    {"id": "oauth-2", "labId": "oauth", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium • Login CSRF] Submit an authorize request with an EMPTY 'state' parameter to capture the flag.", "placeholder": "FLAG{...}", "hint": "Keep valid redirectUri and clear the 'state' box.", "accepted": ["FLAG{oauth_missing_state_login_csrf}"]},
    {"id": "oauth-3", "labId": "oauth", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard • Prefix Bypass] Exploit startswith('https://app.webseclab.local') with a lookalike attacker domain.", "placeholder": "FLAG{...}", "hint": "Set Redirect URI = https://app.webseclab.local.evil.com/callback", "accepted": ["FLAG{oauth_hard_prefix_bypass}"]},
    {"id": "oauth-patched", "labId": "oauth", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which 4-letter OAuth 2.0 extension binds the auth code to a client secret verifier?", "placeholder": "4-letter acronym", "hint": "Proof Key for Code Exchange (P___).", "accepted": ["pkce"]},

    # Lab 17: CorpVault Full Chained CTF Box
    {"id": "chain-1", "labId": "chainbox", "match": {"endpoint": ["robots"]}, "pts": 50, "q": "[Step 1 • Recon] Inspect /robots.txt. Which hidden folder should you inspect next?", "placeholder": "/folder", "hint": "Look at the first Disallow line.", "accepted": ["/backup", "backup"]},
    {"id": "chain-2", "labId": "chainbox", "match": {"endpoint": ["backup"]}, "pts": 75, "q": "[Step 2 • Enumeration] Read /backup/notes.txt. Which hidden file path holds the JWT secret?", "placeholder": "/var/...", "hint": "Check the first line of /backup/notes.txt.", "accepted": ["/var/www/html/config/.env", "../config/.env", ".env"]},
    {"id": "chain-3", "labId": "chainbox", "match": {"endpoint": ["download"]}, "pts": 100, "q": "[Step 3 • LFI User Flag] Traverse /download to '../config/.env' and submit the USER_FLAG!", "placeholder": "FLAG{...}", "hint": "Endpoint=/download, File=../config/.env", "accepted": ["FLAG{chainbox_user_env_leaked}"]},
    {"id": "chain-4", "labId": "chainbox", "match": {"endpoint": ["admin_fetch"]}, "pts": 175, "q": "[Step 4 • JWT + SSRF Root Flag] Sign HS256 Admin JWT with CHAIN_JWT_SECRET, call /admin/fetch bypassing 127.0.0.1 filter to http://2130706433/vault/root-flag!", "placeholder": "FLAG{...}", "hint": "Use Decoder & JWT tab (HS256 secret=chain_hs256_master_2026, payload={\"sub\":\"admin\",\"role\":\"admin\"}) + url=http://2130706433/vault/root-flag.", "accepted": ["FLAG{chainbox_root_ssrf_mastery}"]},

    # Lab 18: WordPress Security Lab
    {"id": "wp-1", "labId": "wp", "match": {"scenario": ["enum"], "difficulty": ["easy"]}, "pts": 50, "q": "[WP Enum • Easy] Probe /?author=1 or /wp-json/wp/v2/users. What is the administrator username slug?", "placeholder": "wp_admin_...", "hint": "Run Target = /?author=1 on Easy.", "accepted": ["wp_admin_alex"]},
    {"id": "wp-2", "labId": "wp", "match": {"scenario": ["enum"], "difficulty": ["hard"]}, "pts": 75, "q": "[WP Enum • Hard] ?author=1 redirect is blocked! Enumerate users via the WordPress REST API endpoint instead.", "placeholder": "FLAG{...}", "hint": "Set Target = /wp-json/wp/v2/users on Hard.", "accepted": ["FLAG{wp_hard_rest_users_leaked}"]},
    {"id": "wp-3", "labId": "wp", "match": {"scenario": ["xmlrpc"], "difficulty": ["easy", "hard"]}, "pts": 100, "q": "[WP XML-RPC] Exploit /xmlrpc.php system.multicall for wp_admin_alex (password: Summer2026!) and submit the flag.", "placeholder": "FLAG{...}", "hint": "Include system.multicall, wp_admin_alex, and Summer2026! in Target/Body.", "accepted": ["FLAG{wp_xmlrpc_multicall_pwned}"]},
    {"id": "wp-4", "labId": "wp", "match": {"scenario": ["exposure"], "difficulty": ["easy"]}, "pts": 75, "q": "[WP Config Leak • Easy] Read the exposed /wp-config.php.bak backup file and submit the AUTH_KEY flag.", "placeholder": "FLAG{...}", "hint": "Set Target = /wp-config.php.bak on Easy.", "accepted": ["FLAG{wp_config_backup_leaked}"]},
    {"id": "wp-5", "labId": "wp", "match": {"scenario": ["exposure"], "difficulty": ["hard"]}, "pts": 100, "q": "[WP Debug Log • Hard] .bak files are blocked! Read /wp-content/debug.log to leak the subscriber nonce and flag.", "placeholder": "FLAG{...}", "hint": "Set Target = /wp-content/debug.log on Hard.", "accepted": ["FLAG{wp_hard_debug_log_exposed}"]},
    {"id": "wp-6", "labId": "wp", "match": {"scenario": ["plugin"], "difficulty": ["easy"]}, "pts": 100, "q": "[WP Plugin • Easy] Call unauthenticated admin-ajax.php with action=wp_export_users and submit the flag.", "placeholder": "FLAG{...}", "hint": "Enter action=wp_export_users in Target or Body.", "accepted": ["FLAG{wp_plugin_broken_access}"]},
    {"id": "wp-7", "labId": "wp", "match": {"scenario": ["plugin"], "difficulty": ["hard"]}, "pts": 125, "q": "[WP Plugin • Hard] Nonce check is active, but capability check is missing! Replay subscriber nonce from debug.log with action=wp_export_users.", "placeholder": "FLAG{...}", "hint": "Include action=wp_export_users&nonce=wp_nonce_public_112.", "accepted": ["FLAG{wp_hard_missing_capability}"]},
    {"id": "wp-patched", "labId": "wp", "match": {"scenario": ["enum", "xmlrpc", "exposure", "plugin"], "difficulty": ["patched"]}, "pts": 50, "q": "[WP Patched] Which WordPress PHP function verifies admin privilege (e.g. 'manage_options') alongside wp_verify_nonce()?", "placeholder": "wp_... or current_...", "hint": "Starts with current_user_...", "accepted": ["current_user_can", "current_user_can()"]},
]


def get_public_tasks():
    """Returns task metadata WITHOUT any accepted answers or flags!"""
    return [
        {
            "id": t["id"],
            "labId": t["labId"],
            "match": t.get("match", {}),
            "pts": t["pts"],
            "q": t["q"],
            "placeholder": t["placeholder"],
            "hint": t["hint"],
        }
        for t in LAB_TASKS
    ]


def check_task_answer(task_id, submitted_answer):
    tid = str(task_id or "").strip()
    cand = str(submitted_answer or "").strip()
    cand_hash = hashlib.sha256(cand.encode("utf-8")).hexdigest()
    cand_lower_hash = hashlib.sha256(cand.lower().encode("utf-8")).hexdigest()

    for t in LAB_TASKS:
        if t["id"] == tid:
            for acc in t["accepted"]:
                acc_hash = hashlib.sha256(acc.encode("utf-8")).hexdigest()
                acc_lower_hash = hashlib.sha256(acc.lower().encode("utf-8")).hexdigest()
                # Case-sensitive for FLAG{...} / passwords, case-insensitive for simple words/emails
                is_secret = acc.startswith("FLAG{") or acc in ("alice2026", "hunter2", "S3cr3t_L4b_P4ssw0rd!", "weak_demo_secret_do_not_use_in_prod", "chain_hs256_master_2026", "secret123")
                matched = hmac.compare_digest(cand_hash, acc_hash) if is_secret else hmac.compare_digest(cand_lower_hash, acc_lower_hash)
                if matched:
                    return {
                        "ok": True,
                        "correct": True,
                        "taskId": t["id"],
                        "labId": t["labId"],
                        "points": t["pts"],
                        "message": f"Correct! Task solved (+{t['pts']} pts).",
                    }
            return {
                "ok": True,
                "correct": False,
                "taskId": t["id"],
                "message": "Incorrect answer — exploit the lab above or check the Hint!",
            }
    return {"ok": False, "correct": False, "message": "Unknown task ID."}


def check_flag(submitted_flag):
    candidate = str(submitted_flag or "").strip()
    cand_hash = hashlib.sha256(candidate.encode("utf-8")).hexdigest()
    for lab_id, meta in LAB_FLAGS.items():
        for accepted in meta["accepted"]:
            acc_hash = hashlib.sha256(accepted.encode("utf-8")).hexdigest()
            if hmac.compare_digest(cand_hash, acc_hash):
                return {
                    "ok": True,
                    "correct": True,
                    "labId": lab_id,
                    "title": meta["title"],
                    "points": meta["points"],
                    "message": f"Correct! Solved {meta['title']} (+{meta['points']} pts).",
                }
    return {
        "ok": True,
        "correct": False,
        "message": "Invalid flag. Exploit the lab to reveal a FLAG{...} string and submit it here.",
    }


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    daemon_threads = True
    allow_reuse_address = True


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def log_message(self, format, *args):
        sys.stderr.write(f"[{self.log_date_time_string()}] {args[0]} - {args[1]}\n")

    def _send_json(self, data, status=200, extra_headers=None):
        body = json.dumps(data, indent=2).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return {}
        if length <= 0 or length > 65536:
            return {}
        raw = self.rfile.read(length).decode("utf-8", errors="replace")
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            return {}

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)

        if parsed.path == "/api/health":
            return self._send_json(
                {
                    "status": "ok",
                    "mode": "live-lab",
                    "engine": "python-sqlite3",
                    "labs": list(LAB_FLAGS.keys()),
                }
            )
        if parsed.path == "/api/lab/tasks":
            return self._send_json({"ok": True, "tasks": get_public_tasks()})
        if parsed.path == "/api/lab/flags":
            return self._send_json(
                {
                    "ok": True,
                    "labs": [
                        {"id": k, "title": v["title"], "points": v["points"]}
                        for k, v in LAB_FLAGS.items()
                    ],
                }
            )
        if parsed.path == "/api/lab/path":
            file_arg = qs.get("file", ["welcome.txt"])[0]
            diff = qs.get("difficulty", ["easy"])[0]
            return self._send_json(labs_engine.run_real_path_lab(file_arg, diff))
        if parsed.path == "/api/lab/idor":
            payload = {
                "id": qs.get("id", ["2"])[0],
                "difficulty": qs.get("difficulty", ["easy"])[0],
                "token": qs.get("token", [""])[0],
            }
            res = run_idor_lab(payload, self.headers)
            return self._send_json(res, status=res.get("status", 200))

        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        payload = self._read_json_body()

        if parsed.path == "/api/lab/sqli":
            return self._send_json(run_sqli_lab(payload))
        if parsed.path == "/api/lab/xss":
            return self._send_json(run_xss_lab(payload))
        if parsed.path == "/api/lab/path":
            return self._send_json(
                labs_engine.run_real_path_lab(payload.get("file", ""), payload.get("difficulty", "easy"))
            )
        if parsed.path == "/api/lab/idor":
            res = run_idor_lab(payload, self.headers)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/auth":
            res = run_auth_lab(payload, self.headers)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/logic":
            res = run_logic_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/ssrf":
            res = labs_engine.run_real_ssrf_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/massassign":
            res = run_mass_assign_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/jwt":
            res = labs_engine.run_jwt_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/cmdi":
            res = labs_engine.run_cmdi_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/xxe":
            res = labs_engine.run_xxe_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/csrf":
            res = labs_engine.run_csrf_lab(payload, self.headers)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/race":
            res = labs_engine.run_race_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/zipslip":
            res = labs_engine.run_zipslip_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/proto":
            res = labs_engine.run_proto_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/oauth":
            res = labs_engine.run_oauth_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/chainbox":
            res = labs_engine.run_chainbox_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/wp":
            res = labs_engine.run_wordpress_lab(payload)
            return self._send_json(res, status=res.get("status", 200))
        if parsed.path == "/api/lab/flag":
            return self._send_json(check_flag(payload.get("flag", "")))
        if parsed.path == "/api/lab/task/submit":
            return self._send_json(check_task_answer(payload.get("taskId", ""), payload.get("answer", "")))

        return self._send_json({"ok": False, "error": "Unknown API endpoint"}, status=404)


def find_open_port(starting_port):
    port = starting_port
    while port < starting_port + 50:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
            port += 1
    return starting_port


def main():
    os.chdir(DIRECTORY)
    labs_engine.init_disk_sandbox()
    internal_ssrf_port = labs_engine.ensure_internal_ssrf_service()
    port = PORT if HOST != "127.0.0.1" else find_open_port(PORT)
    # Local runs stay strictly bound to 127.0.0.1; cloud runs bind 0.0.0.0 on env $PORT
    server_address = (HOST, port)

    with ReusableTCPServer(server_address, Handler) as httpd:
        display_host = "127.0.0.1" if HOST == "127.0.0.1" else HOST
        url = f"http://{display_host}:{port}"
        print("\n" + "=" * 72)
        print("  WebSecLab - Lab Server (17 Labs: SQLite + Disk Sandbox + Real Loopback)")
        print("=" * 72)
        print(f"  Bind Address:      {url}")
        print(f"  Internal SSRF Svc: http://127.0.0.1:{internal_ssrf_port}")
        print(f"  Disk Sandbox:      {labs_engine.SANDBOX_ROOT}")
        print(f"  App Directory:     {DIRECTORY}")
        print("  Live Lab APIs:     17 endpoints (/api/lab/{sqli..chainbox})")
        print("  Threading Mode:    ThreadingMixIn (supports concurrent Burp/curl requests)")
        print(f"  Network Mode:      {'Cloud Container (0.0.0.0)' if HOST != '127.0.0.1' else 'Localhost Only (127.0.0.1)'}")
        print("  Press Ctrl+C to stop the server anytime.")
        print("=" * 72 + "\n")

        if HOST == "127.0.0.1" and (os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY")):
            try:
                webbrowser.open(url)
            except Exception:
                pass

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down WebSecLab server. Happy hacking!\n")
            httpd.server_close()


if __name__ == "__main__":
    main()
