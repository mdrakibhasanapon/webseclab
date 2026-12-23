#!/usr/bin/env python3
"""
WebSecLab Engines (Phase 1 Real Sandboxes + Phase 2 Labs 9-16 + Phase 3 Chained CTF Box).
Zero third-party dependencies — 100% Python stdlib, strictly localhost/sandbox-bound.
"""

import base64
import hashlib
import hmac
import http.server
import io
import json
import os
import posixpath
import re
import socketserver
import tempfile
import threading
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _resolve_sandbox_root():
    if os.environ.get("SANDBOX_DIR"):
        return os.environ["SANDBOX_DIR"]
    preferred = os.path.join(BASE_DIR, "lab_sandbox")
    if os.access(BASE_DIR, os.W_OK):
        return preferred
    return os.path.join(tempfile.gettempdir(), "webseclab_sandbox")


SANDBOX_ROOT = _resolve_sandbox_root()

# ---------------------------------------------------------------------------
# Phase 1: Real Disk Sandbox (Path Traversal, XXE, CmdI, Zip Slip)
# ---------------------------------------------------------------------------

SANDBOX_FILES = {
    "/etc/passwd": (
        "root:x:0:0:root:/root:/bin/bash\n"
        "www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\n"
        "alice:x:1001:1001:Alice:/home/alice:/bin/bash\n"
        "bob:x:1002:1002:Bob:/home/bob:/bin/bash\n"
        "FLAG{virtual_etc_passwd_exfiltrated}\n"
    ),
    "/etc/shadow": (
        "root:$6$demo$NotARealHashJustTrainingData.01:19800:0:99999:7:::\n"
        "FLAG{sensitive_system_file_read}\n"
    ),
    "/etc/hostname": "webseclab-sandbox-01\n",
    "/etc/xxe_secret.txt": "XXE_SECRET=FLAG{xxe_external_entity_resolved}\n",
    "/var/www/html/uploads/welcome.txt": "Welcome to WebSecLab public uploads folder!\nTry reading other files safely.\n",
    "/var/www/html/uploads/report.txt": "Q4 Public Summary: Total active learners = 1,420.\n",
    "/var/www/html/uploads/flag.txt": "CMD_SANDBOX_FLAG=FLAG{cmdi_os_shell_escaped}\n",
    "/var/www/html/config/.env": (
        "APP_ENV=training\n"
        "DB_HOST=127.0.0.1\n"
        "DB_USER=wahh_app\n"
        "DB_PASS=S3cr3t_L4b_P4ssw0rd!\n"
        "JWT_SECRET=weak_demo_secret_do_not_use_in_prod\n"
        "CHAIN_JWT_SECRET=chain_hs256_master_2026\n"
    ),
    "/var/www/html/uploads_private/flag.txt": (
        "SECRET_ADMIN_FILE\n"
        "FLAG{trailing_slash_prefix_bypass_mastered}\n"
        "Note: '/var/www/html/uploads_private' starts with '/var/www/html/uploads' when trailing '/' is omitted!\n"
    ),
    "/var/www/html/robots.txt": (
        "User-agent: *\n"
        "Disallow: /backup\n"
        "Disallow: /download?file=welcome.txt\n"
        "Disallow: /admin/fetch\n"
    ),
    "/var/www/html/backup/notes.txt": (
        "Reminder: Do not deploy .env to /var/www/html/config/.env!\n"
        "Internal Vault Service runs on http://127.0.0.1/vault/root-flag (Admin JWT required via /admin/fetch).\n"
    ),
    "/var/www/html/wp/readme.html": (
        "WordPress 6.7.1 — Open Source Publishing Platform\n"
        "Active Plugins: quick-export 1.2.4, classic-xmlrpc\n"
    ),
    "/var/www/html/wp/wp-config.php.bak": (
        "<?php\n"
        "define( 'DB_NAME', 'wp_prod' );\n"
        "define( 'DB_USER', 'wp_db_user' );\n"
        "define( 'DB_PASSWORD', 'WpPr0d_S3cr3t!' );\n"
        "define( 'AUTH_KEY', 'FLAG{wp_config_backup_leaked}' );\n"
    ),
    "/var/www/html/wp/wp-content/debug.log": (
        "[23-Dec-2026 02:10:04 UTC] PHP Warning: Undefined array key in /wp-content/plugins/quick-export/export.php\n"
        "[23-Dec-2026 02:10:05 UTC] Nonce issued for subscriber role: wp_nonce_public_112 | Secret: FLAG{wp_hard_debug_log_exposed}\n"
    ),
}


def init_disk_sandbox():
    """Create the real local sandbox filesystem inside ./lab_sandbox/ safely."""
    for posix_rel, content in SANDBOX_FILES.items():
        rel_parts = [p for p in posix_rel.split("/") if p]
        target = os.path.join(SANDBOX_ROOT, *rel_parts)
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, "w", encoding="utf-8") as fh:
            fh.write(content)


def read_sandbox_file(canonical_posix):
    """Read a real file inside SANDBOX_ROOT from its normalized POSIX path."""
    norm = posixpath.normpath("/" + str(canonical_posix or "").lstrip("/"))
    rel_parts = [p for p in norm.split("/") if p]
    candidate = os.path.realpath(os.path.join(SANDBOX_ROOT, *rel_parts))
    root_real = os.path.realpath(SANDBOX_ROOT)
    if candidate != root_real and not candidate.startswith(root_real + os.sep):
        return None
    if not os.path.isfile(candidate):
        return None
    with open(candidate, "r", encoding="utf-8", errors="replace") as fh:
        return fh.read()


def run_real_path_lab(raw_input, difficulty="easy"):
    """Real disk-backed Path Traversal lab using SANDBOX_ROOT + real os.path checks."""
    init_disk_sandbox()
    raw_input = str(raw_input or "")
    difficulty = str(difficulty or "easy").lower()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    base_dir = "/var/www/html/uploads/"
    filter_desc = "None (real disk reads in lab_sandbox/)"
    working = raw_input

    if difficulty == "medium":
        working = working.replace("../", "")
        filter_desc = "Single non-recursive strip of '../' (bypass: ....// or %2e%2e%2f)"
    elif difficulty == "hard":
        working = urllib.parse.unquote(working)
        filter_desc = "Single URL-decode + startsWith('/var/www/html/uploads') missing trailing slash"
    elif difficulty == "patched":
        filter_desc = "Recursive URL-decode + realpath() + strict '/var/www/html/uploads/' trailing-slash check"

    decoded = urllib.parse.unquote(working)
    if difficulty == "patched":
        prev = None
        while decoded != prev:
            prev = decoded
            decoded = urllib.parse.unquote(decoded)
        decoded = decoded.replace("\\", "/")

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

    content = None if blocked else read_sandbox_file(canonical)
    escaped = not canonical.startswith("/var/www/html/uploads/")
    level_flag = "FLAG{path_medium_strip_bypass}" if (escaped and not blocked and content is not None and difficulty == "medium") else None

    return {
        "ok": True,
        "mode": "live-real-sandbox-fs",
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


# ---------------------------------------------------------------------------
# Phase 1: Real Internal Loopback HTTP Microservice for SSRF & Chain Box
# ---------------------------------------------------------------------------

class _InternalServiceHandler(http.server.BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        return  # Silence noisy internal sub-service access logs

    def _reply(self, status, body, ctype="text/plain; charset=utf-8"):
        raw = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        p = urllib.parse.urlparse(self.path).path
        qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        mode = qs.get("diff", ["easy"])[0]
        if p == "/admin":
            flag_line = "FLAG{ssrf_hard_parser_bypass}" if mode == "hard" else "FLAG{ssrf_loopback_bypassed}"
            self._reply(200, (
                "INTERNAL ADMIN PANEL (real 127.0.0.1 service)\n"
                "User: superadmin\n"
                "Status: Debug Console Enabled\n"
                f"{flag_line}\n"
            ))
        elif p == "/latest/meta-data/":
            self._reply(200, "ami-id\nhostname\niam/\nlocal-ipv4")
        elif p == "/latest/meta-data/iam/security-credentials/":
            self._reply(200, "web-app-role")
        elif p == "/latest/meta-data/iam/security-credentials/web-app-role":
            self._reply(200, json.dumps({
                "Code": "Success",
                "Type": "AWS-HMAC",
                "AccessKeyId": "ASIATEMPWAHH9920DEMO",
                "SecretAccessKey": "FLAG{ssrf_cloud_metadata_leaked}",
                "Token": "IQoJb3JpZ2luX2VjEC4aCXVzLWVhc3QtMS...",
            }, indent=2), "application/json; charset=utf-8")
        elif p == "/vault/root-flag":
            self._reply(200, json.dumps({
                "service": "internal-vault",
                "rootFlag": "FLAG{chainbox_root_ssrf_mastery}",
                "secretNote": "Congratulations! You chained Recon -> LFI (.env) -> JWT Forge -> SSRF!",
            }, indent=2), "application/json; charset=utf-8")
        elif p == "/avatar.png":
            self._reply(200, "(Safe external image fetched: 200 OK, 14KB PNG)")
        else:
            self._reply(404, f"Internal Service 404: unknown path '{p}'")


class _InternalTCPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    allow_reuse_address = True
    daemon_threads = True


_INTERNAL_LOCK = threading.Lock()
_INTERNAL_PORT = None


def ensure_internal_ssrf_service():
    """Start the real localhost-only internal HTTP service on an ephemeral loopback port."""
    global _INTERNAL_PORT
    with _INTERNAL_LOCK:
        if _INTERNAL_PORT is not None:
            return _INTERNAL_PORT
        srv = _InternalTCPServer(("127.0.0.1", 0), _InternalServiceHandler)
        _INTERNAL_PORT = srv.server_address[1]
        t = threading.Thread(target=srv.serve_forever, daemon=True)
        t.start()
        return _INTERNAL_PORT


def _is_loopback_or_metadata_host(host):
    h = (host or "").strip().lower().strip("[]")
    if h in ("localhost", "127.0.0.1", "127.1", "2130706433", "0x7f000001", "0177.0.0.1", "::1", "169.254.169.254"):
        return True
    if h.startswith("127."):
        return True
    return False


def run_real_ssrf_lab(payload):
    """Real TCP/HTTP internal request SSRF lab."""
    internal_port = ensure_internal_ssrf_service()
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
            "message": "Only http:// and https:// URLs are permitted.",
        }

    if difficulty == "medium" and host in ("localhost", "127.0.0.1"):
        return {
            "ok": True,
            "status": 403,
            "blocked": True,
            "exploited": False,
            "message": "Medium blacklist blocked literal 'localhost' and '127.0.0.1'. Try decimal IP (2130706433), short IP (127.1), or 169.254.169.254!",
        }

    if difficulty == "hard":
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
        # Proper parser + disallow userinfo '@' trick
        if parsed.username or parsed.password or host not in allowed_hosts:
            return {
                "ok": True,
                "status": 403,
                "blocked": True,
                "exploited": False,
                "message": f"Patched allowlist rejected '{host}'. Only approved CDN domains (example.com) without userinfo/private DNS are allowed.",
            }

    # Route real HTTP request to our local internal service if targeting loopback/metadata/example demo
    req_path = parsed.path or "/"
    if _is_loopback_or_metadata_host(host) or (host in ("example.com", "cdn.example.com") and req_path == "/avatar.png"):
        target_url = f"http://127.0.0.1:{internal_port}{req_path}?diff={difficulty}"
        try:
            with urllib.request.urlopen(target_url, timeout=2.0) as resp:
                status = resp.status
                body = resp.read().decode("utf-8", errors="replace")
        except urllib.error.HTTPError as err:
            status = err.code
            body = err.read().decode("utf-8", errors="replace")
        except Exception as exc:
            return {"ok": True, "status": 502, "blocked": False, "exploited": False, "message": str(exc), "responseBody": ""}

        exploited = "FLAG{" in body
        return {
            "ok": True,
            "status": status,
            "blocked": False,
            "exploited": exploited,
            "internalEndpoint": f"127.0.0.1:{internal_port}{req_path}",
            "responseBody": body,
            "message": (
                f"SSRF Exploited! Real local HTTP fetch to 127.0.0.1:{internal_port}{req_path} succeeded!"
                if exploited
                else f"Safe allowlisted fetch completed (HTTP {status} from local CDN mock)."
            ),
        }

    return {
        "ok": True,
        "status": 404,
        "blocked": False,
        "exploited": False,
        "responseBody": "",
        "message": f"Target '{url}' is blocked from outbound internet access. Test http://127.0.0.1/admin, http://2130706433/admin, http://[::1]/admin, or http://169.254.169.254/latest/meta-data/iam/security-credentials/web-app-role",
    }


# ---------------------------------------------------------------------------
# Phase 2 Labs (Labs 9 - 16)
# ---------------------------------------------------------------------------

def _b64u_enc(data_bytes):
    return base64.urlsafe_b64encode(data_bytes).rstrip(b"=").decode("ascii")


def _b64u_dec(text):
    pad = "=" * ((4 - len(text) % 4) % 4)
    return base64.urlsafe_b64decode(text + pad)


def sign_hs256_jwt(header_obj, payload_obj, secret):
    h_b64 = _b64u_enc(json.dumps(header_obj, separators=(",", ":")).encode("utf-8"))
    p_b64 = _b64u_enc(json.dumps(payload_obj, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{h_b64}.{p_b64}".encode("ascii")
    sig = _b64u_enc(hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest())
    return f"{h_b64}.{p_b64}.{sig}"


WEAK_JWT_SECRET = "secret123"
SAMPLE_ALICE_JWT = sign_hs256_jwt(
    {"alg": "HS256", "typ": "JWT"},
    {"sub": "alice", "role": "user", "iat": 1700000000},
    WEAK_JWT_SECRET,
)


def run_jwt_lab(payload):
    """Lab 9: Real JWT verification & attack lab (alg=none, weak secret, kid path)."""
    difficulty = str(payload.get("difficulty", "easy")).lower()
    token = str(payload.get("token", "")).strip() or SAMPLE_ALICE_JWT
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    parts = token.split(".")
    if len(parts) != 3:
        return {"ok": True, "status": 400, "exploited": False, "message": "Invalid JWT structure (must have 3 dot-separated parts).", "sampleAliceJwt": SAMPLE_ALICE_JWT}

    try:
        hdr = json.loads(_b64u_dec(parts[0]).decode("utf-8"))
        claims = json.loads(_b64u_dec(parts[1]).decode("utf-8"))
    except Exception as exc:
        return {"ok": True, "status": 400, "exploited": False, "message": f"Base64/JSON decode failed: {exc}", "sampleAliceJwt": SAMPLE_ALICE_JWT}

    alg = str(hdr.get("alg", ""))
    role = str(claims.get("role", "user")).lower()
    signing_input = f"{parts[0]}.{parts[1]}".encode("ascii")
    sig_verified = False
    reason = ""

    if difficulty == "easy":
        if alg.lower() == "none":
            sig_verified = True
            reason = "Vulnerable JWT verifier accepted alg='none' with empty signature!"
        else:
            expected = _b64u_enc(hmac.new(WEAK_JWT_SECRET.encode("utf-8"), signing_input, hashlib.sha256).digest())
            sig_verified = hmac.compare_digest(parts[2], expected)
            reason = "HS256 signature checked." if sig_verified else "Signature invalid (try alg='none'!)."
    elif difficulty == "medium":
        if alg != "HS256":
            return {"ok": True, "status": 401, "exploited": False, "header": hdr, "claims": claims, "sampleAliceJwt": SAMPLE_ALICE_JWT, "message": "Rejected: only HS256 permitted. Try cracking weak secret ('secret123')!"}
        expected = _b64u_enc(hmac.new(WEAK_JWT_SECRET.encode("utf-8"), signing_input, hashlib.sha256).digest())
        sig_verified = hmac.compare_digest(parts[2], expected)
        reason = "Valid HS256 signature verified with weak secret!" if sig_verified else "Bad HS256 signature. Hint: crack the sample token's weak dictionary secret."
    elif difficulty == "hard":
        kid = str(hdr.get("kid", ""))
        if kid == "/dev/null" or "../dev/null" in kid:
            key = b""
            expected = _b64u_enc(hmac.new(key, signing_input, hashlib.sha256).digest())
            sig_verified = hmac.compare_digest(parts[2], expected)
            reason = "kid path traversal loaded empty key from /dev/null!" if sig_verified else "kid=/dev/null selected, but signature must be HMAC-SHA256 with empty key ''."
        else:
            strong = b"9f8a7c6b5e4d3f2a1b0c9d8e7f6a5b4c3d2e1f0"
            expected = _b64u_enc(hmac.new(strong, signing_input, hashlib.sha256).digest())
            sig_verified = hmac.compare_digest(parts[2], expected)
            reason = "Strong secret checked." if sig_verified else "Invalid signature. Try setting header kid='../../dev/null' and signing with empty key ''!"
    else:  # patched
        if alg != "HS256":
            return {"ok": True, "status": 401, "exploited": False, "header": hdr, "claims": claims, "sampleAliceJwt": SAMPLE_ALICE_JWT, "message": "Patched: Rejected non-HS256 algorithm (alg=none blocked)."}
        kid = str(hdr.get("kid", ""))
        if kid and not re.fullmatch(r"[a-zA-Z0-9_-]{1,24}", kid):
            return {"ok": True, "status": 401, "exploited": False, "header": hdr, "claims": claims, "sampleAliceJwt": SAMPLE_ALICE_JWT, "message": "Patched: Rejected invalid 'kid' key identifier."}
        strong = b"9f8a7c6b5e4d3f2a1b0c9d8e7f6a5b4c3d2e1f0"
        expected = _b64u_enc(hmac.new(strong, signing_input, hashlib.sha256).digest())
        sig_verified = hmac.compare_digest(parts[2], expected)
        reason = "Patched JWT verified cleanly." if sig_verified else "Patched: Invalid signature rejected cleanly (401 Unauthorized)."

    exploited = sig_verified and role == "admin"
    flag = None
    if exploited:
        flag = {
            "easy": "FLAG{jwt_alg_none_bypass}",
            "medium": "FLAG{jwt_weak_secret_cracked}",
            "hard": "FLAG{jwt_kid_traversal_forged}",
        }.get(difficulty)

    return {
        "ok": True,
        "status": 200 if sig_verified else 401,
        "difficulty": difficulty,
        "exploited": exploited,
        "header": hdr,
        "claims": claims,
        "flag": flag,
        "sampleAliceJwt": SAMPLE_ALICE_JWT,
        "message": f"ADMIN JWT ACCEPTED! {reason}" if exploited else reason,
    }


def _eval_sandbox_cmd(cmd_name):
    cmd = cmd_name.strip()
    if cmd == "id":
        return "uid=33(www-data) gid=33(www-data) groups=33(www-data)"
    if cmd == "whoami":
        return "www-data"
    if cmd == "hostname":
        return (read_sandbox_file("/etc/hostname") or "webseclab").strip()
    if cmd.startswith("cat "):
        arg = cmd[4:].strip()
        target = "/var/www/html/uploads/flag.txt" if arg in ("flag.txt", "/var/www/html/uploads/flag.txt") else arg
        txt = read_sandbox_file(target)
        return txt if txt is not None else f"cat: {arg}: No such file or directory"
    if cmd == "ls":
        return "flag.txt  report.txt  welcome.txt"
    return f"sh: {cmd.split()[0] if cmd else ''}: command allowed in sandbox -> try id, whoami, ls, or cat flag.txt"


def run_cmdi_lab(payload):
    """Lab 10: Safe sandboxed OS Command Injection lab (Easy/Medium/Hard/Patched)."""
    init_disk_sandbox()
    raw = str(payload.get("host", "8.8.8.8")).strip()
    difficulty = str(payload.get("difficulty", "easy")).lower()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    if difficulty == "patched":
        if not re.fullmatch(r"[a-zA-Z0-9.-]{1,64}", raw):
            return {"ok": True, "status": 400, "blocked": True, "exploited": False, "message": "Patched: Strict hostname regex + subprocess shell=False blocked shell delimiters!", "output": ""}
        return {"ok": True, "status": 200, "blocked": False, "exploited": False, "message": "Patched: Safe execve(argv, shell=False) executed.", "output": f"PING {raw} (sandbox): 64 bytes icmp_seq=1 ttl=64 time=1.2ms"}

    # Decode %0a for Hard newline testing
    working = raw.replace("%0a", "\n").replace("%0A", "\n")

    if difficulty == "medium":
        if ";" in working or " " in working:
            return {"ok": True, "status": 403, "blocked": True, "exploited": False, "message": "Medium filter blocked ';' and spaces! Bypass with '|' + '${IFS}' (e.g., 8.8.8.8|cat${IFS}flag.txt).", "output": ""}
    elif difficulty == "hard":
        for bad in (";", "|", "&", "$", "(", ")", "`", " "):
            if bad in working:
                return {"ok": True, "status": 403, "blocked": True, "exploited": False, "message": "Hard filter blocked ; | & $ ( ) ` and spaces! Try newline injection (%0a or \\n) e.g., 8.8.8.8%0aid", "output": ""}

    # Expand ${IFS} and split shell separators cleanly in Python emulator (NO OS shell spawned!)
    expanded = working.replace("${IFS}", " ")
    segments = [s.strip() for s in re.split(r"[;&|\n]+", expanded) if s.strip()]
    base_host = segments[0] if segments else "8.8.8.8"
    out_lines = [f"PING {base_host.split()[0]} (198.51.100.10): 56 data bytes", "64 bytes: icmp_seq=1 time=2.1 ms"]

    injected = len(segments) > 1
    injected_outputs = []
    for extra in segments[1:]:
        # Handle bash brace expansion like {cat,flag.txt}
        m_brace = re.fullmatch(r"\{([a-zA-Z0-9_./,-]+)\}", extra)
        if m_brace:
            extra = m_brace.group(1).replace(",", " ")
        res = _eval_sandbox_cmd(extra)
        injected_outputs.append(res)
        out_lines.append(res)

    joined = "\n".join(injected_outputs)
    flag = None
    if injected:
        if difficulty == "easy" and ("www-data" in joined or "FLAG{" in joined):
            flag = "FLAG{cmdi_os_shell_escaped}"
        elif difficulty == "medium":
            flag = "FLAG{cmdi_medium_ifs_bypass}"
        elif difficulty == "hard":
            flag = "FLAG{cmdi_hard_newline_bypass}"

    return {
        "ok": True,
        "status": 200,
        "difficulty": difficulty,
        "exploited": injected,
        "flag": flag,
        "output": "\n".join(out_lines),
        "message": f"OS Command Injection Exploited! Extra shell command executed." if injected else "Normal ping output (append command delimiters to inject).",
    }


def run_xxe_lab(payload):
    """Lab 11: Real XML parser + controlled SANDBOX_ROOT external entity resolver."""
    init_disk_sandbox()
    xml_body = str(payload.get("xml", "")).strip()
    difficulty = str(payload.get("difficulty", "easy")).lower()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    has_doctype = bool(re.search(r"<!DOCTYPE\b", xml_body, re.I))
    if difficulty == "patched" and has_doctype:
        return {"ok": True, "status": 400, "blocked": True, "exploited": False, "message": "Patched (defusedxml / disallow-doctype-decl): DOCTYPE and external entities are completely disabled!", "parsedData": None}

    if difficulty == "medium" and re.search(r"<!ENTITY\s+xxe\b", xml_body, re.I):
        return {"ok": True, "status": 403, "blocked": True, "exploited": False, "message": "Medium naive WAF blocked literal 'ENTITY xxe'! Rename the entity (e.g., <!ENTITY sec SYSTEM 'file:///etc/xxe_secret.txt'>).", "parsedData": None}

    # Extract SYSTEM entity declarations before stripping DOCTYPE for ElementTree
    entities = {}
    for m in re.finditer(r'<!ENTITY\s+([a-zA-Z0-9_-]+)\s+SYSTEM\s+["\']([^"\']+)["\']\s*>', xml_body, re.I):
        entities[m.group(1)] = m.group(2)

    cleaned_xml = re.sub(r"<!DOCTYPE\s+\w+\s*\[[\s\S]*?\]>", "", xml_body, flags=re.I).strip()
    # Replace &name; temporarily with placeholder tokens before ET parse
    placeholders = {}
    for name, uri in entities.items():
        token = f"__XXE_ENT_{name}__"
        cleaned_xml = cleaned_xml.replace(f"&{name};", token)
        placeholders[token] = uri

    try:
        root = ET.fromstring(cleaned_xml)
    except ET.ParseError as exc:
        return {"ok": True, "status": 400, "blocked": False, "exploited": False, "message": f"XML Parse Error: {exc}", "parsedData": None}

    parsed = {}
    resolved_files = []
    for elem in root.iter():
        txt = (elem.text or "").strip()
        for tok, uri in placeholders.items():
            if tok in txt:
                if uri.startswith("file://"):
                    fpath = uri[7:]
                    fcontent = read_sandbox_file(fpath)
                    replacement = fcontent if fcontent is not None else f"[File not found in sandbox: {fpath}]"
                    txt = txt.replace(tok, replacement)
                    resolved_files.append(fpath)
                else:
                    txt = txt.replace(tok, f"[Blocked scheme: {uri}]")
        if txt:
            parsed[elem.tag] = txt

    exploited = len(resolved_files) > 0
    level_flag = None
    if exploited:
        if difficulty == "medium":
            level_flag = "FLAG{xxe_medium_entity_renamed}"
        elif difficulty == "easy":
            level_flag = "FLAG{xxe_external_entity_resolved}"

    return {
        "ok": True,
        "status": 200,
        "difficulty": difficulty,
        "exploited": exploited,
        "resolvedFiles": resolved_files,
        "parsedData": parsed,
        "flag": level_flag,
        "message": f"XXE Exploited! Resolved external file(s): {', '.join(resolved_files)}" if exploited else "XML parsed safely (no external SYSTEM entities resolved).",
    }


def run_csrf_lab(payload, headers):
    """Lab 12: CSRF & CORS Misconfiguration lab."""
    scenario = str(payload.get("scenario", "csrf")).lower()
    difficulty = str(payload.get("difficulty", "easy")).lower()
    origin = str(payload.get("origin", headers.get("Origin", ""))).strip()
    csrf_token = str(payload.get("csrfToken", "")).strip()
    new_email = str(payload.get("email", "attacker@evil.com")).strip()
    valid_token = "csrf_tok_alice_98765"

    if scenario not in ("csrf", "cors"):
        scenario = "csrf"
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    if scenario == "csrf":
        if difficulty == "easy":
            return {
                "ok": True, "status": 200, "scenario": "csrf", "difficulty": "easy", "exploited": True,
                "emailUpdatedTo": new_email, "flag": "FLAG{csrf_missing_token_pwned}",
                "message": f"CSRF Exploited! Server changed Alice's email to '{new_email}' without requiring any CSRF token.",
            }
        if difficulty == "medium":
            # Flaw: verifies csrfToken ONLY when submitted (omitting csrfToken parameter skips validation!)
            if csrf_token and csrf_token != valid_token:
                return {"ok": True, "status": 403, "scenario": "csrf", "difficulty": "medium", "exploited": False, "message": "Medium: Invalid csrfToken value! Hint: what happens if you DELETE/omit csrfToken completely?"}
            if not csrf_token:
                return {
                    "ok": True, "status": 200, "scenario": "csrf", "difficulty": "medium", "exploited": True,
                    "emailUpdatedTo": new_email, "flag": "FLAG{csrf_medium_omitted_token}",
                    "message": f"CSRF Bypassed! Server skipped validation when csrfToken was omitted -> email changed to '{new_email}'!",
                }
            return {"ok": True, "status": 200, "scenario": "csrf", "difficulty": "medium", "exploited": False, "message": "Valid owner request (with real token)."}
        if difficulty == "hard":
            # Flaw: checks Referer/Origin only for substring 'webseclab.local'
            if origin and "webseclab.local" in origin and origin != "https://webseclab.local":
                return {
                    "ok": True, "status": 200, "scenario": "csrf", "difficulty": "hard", "exploited": True,
                    "emailUpdatedTo": new_email, "flag": "FLAG{csrf_hard_referer_substring}",
                    "message": f"CSRF Hard Bypassed! Origin/Referer '{origin}' passed naive substring check!",
                }
            if origin == "https://webseclab.local" and csrf_token == valid_token:
                return {"ok": True, "status": 200, "scenario": "csrf", "difficulty": "hard", "exploited": False, "message": "Legitimate same-site request."}
            return {"ok": True, "status": 403, "scenario": "csrf", "difficulty": "hard", "exploited": False, "message": "Hard: Blocked! Origin must contain 'webseclab.local' (e.g., https://webseclab.local.evil.com)."}
        # Patched CSRF
        if csrf_token == valid_token and origin == "https://webseclab.local":
            return {"ok": True, "status": 200, "scenario": "csrf", "difficulty": "patched", "exploited": False, "message": "Patched: Verified SameSite=Strict + exact Origin + per-session CSRF token."}
        return {"ok": True, "status": 403, "scenario": "csrf", "difficulty": "patched", "exploited": False, "message": "Patched: Blocked! Exact Origin + cryptographic CSRF token required (403 Forbidden)."}

    # CORS Misconfiguration Scenario
    trusted = "https://webseclab.local"
    if difficulty == "easy":
        if origin and origin != trusted:
            return {
                "ok": True, "status": 200, "scenario": "cors", "difficulty": "easy", "exploited": True,
                "responseHeaders": {"Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true"},
                "leakedAccountData": {"user": "alice", "apiKey": "FLAG{cors_arbitrary_origin_leak}"},
                "flag": "FLAG{cors_arbitrary_origin_leak}",
                "message": f"CORS Exploited! Server reflected attacker Origin '{origin}' with Allow-Credentials: true!",
            }
        return {"ok": True, "status": 200, "scenario": "cors", "difficulty": "easy", "exploited": False, "message": "Send a cross-origin header like Origin: https://attacker.com to test reflection."}
    if difficulty == "medium":
        if origin.lower() == "null":
            return {
                "ok": True, "status": 200, "scenario": "cors", "difficulty": "medium", "exploited": True,
                "responseHeaders": {"Access-Control-Allow-Origin": "null", "Access-Control-Allow-Credentials": "true"},
                "flag": "FLAG{cors_null_origin_bypass}",
                "message": "CORS Exploited! Server whitelisted Origin: null (exploitable via sandboxed iframe)!",
            }
        return {"ok": True, "status": 403, "scenario": "cors", "difficulty": "medium", "exploited": False, "message": "Medium rejected arbitrary domains, but forgot sandboxed iframes send Origin: null!"}
    if difficulty == "hard":
        if origin.startswith(trusted) and origin != trusted:
            return {
                "ok": True, "status": 200, "scenario": "cors", "difficulty": "hard", "exploited": True,
                "responseHeaders": {"Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true"},
                "flag": "FLAG{cors_prefix_match_bypass}",
                "message": f"CORS Prefix Bypass! '{origin}' starts with 'https://webseclab.local' and leaked sensitive data!",
            }
        return {"ok": True, "status": 403, "scenario": "cors", "difficulty": "hard", "exploited": False, "message": "Hard: Prefix check active! Try Origin: https://webseclab.local.evil.com."}
    # Patched CORS
    if origin == trusted:
        return {"ok": True, "status": 200, "scenario": "cors", "difficulty": "patched", "exploited": False, "responseHeaders": {"Access-Control-Allow-Origin": trusted, "Access-Control-Allow-Credentials": "true"}, "message": "Patched: Exact origin match allowed safely."}
    return {"ok": True, "status": 403, "scenario": "cors", "difficulty": "patched", "exploited": False, "responseHeaders": {}, "message": f"Patched: Rejected untrusted Origin '{origin}' (403 Forbidden)."}


_RACE_LOCK = threading.Lock()
_RACE_STATE = {"balance": 100, "redeemed": 0}


def run_race_lab(payload):
    """Lab 13: Real multi-threaded Race Condition / TOCTOU lab."""
    action = str(payload.get("action", "redeem")).lower()
    difficulty = str(payload.get("difficulty", "easy")).lower()
    if difficulty not in ("easy", "patched"):
        difficulty = "easy"

    if action == "reset":
        with _RACE_LOCK:
            _RACE_STATE["balance"] = 100
            _RACE_STATE["redeemed"] = 0
        return {"ok": True, "status": 200, "balance": 100, "redeemed": 0, "exploited": False, "message": "Wallet reset to $100 (0 coupons redeemed)."}

    if action == "status":
        with _RACE_LOCK:
            bal = _RACE_STATE["balance"]
            red = _RACE_STATE["redeemed"]
        return {"ok": True, "status": 200, "balance": bal, "redeemed": red, "exploited": red > 1, "message": f"Current Balance: ${bal} | Redeemed: {red}x"}

    if action == "burst":
        # Convenience trigger from UI that fires 5 real concurrent worker threads against redeem()
        results = []
        barrier = threading.Barrier(5)

        def worker():
            try:
                barrier.wait(timeout=1.5)
            except Exception:
                pass
            results.append(run_race_lab({"action": "redeem", "difficulty": difficulty}))

        threads = [threading.Thread(target=worker) for _ in range(5)]
        for t in threads:
            t.start()
        for t in threads:
            t.join()

        with _RACE_LOCK:
            bal = _RACE_STATE["balance"]
            red = _RACE_STATE["redeemed"]
        exploited = red > 1
        return {
            "ok": True,
            "status": 200,
            "difficulty": difficulty,
            "threadsFired": 5,
            "balance": bal,
            "redeemed": red,
            "exploited": exploited,
            "flag": "FLAG{race_toctou_double_spend}" if exploited else None,
            "message": (
                f"RACE EXPLOITED! 5 concurrent threads redeemed a 1-time $50 coupon {red} times (Balance: ${bal})!"
                if exploited
                else f"Atomic Lock Protected! Only {red} redemption succeeded across 5 parallel threads (Balance: ${bal})."
            ),
        }

    # Single redeem request (also exploitable via real concurrent curl/Burp requests!)
    if difficulty == "patched":
        with _RACE_LOCK:
            if _RACE_STATE["redeemed"] >= 1:
                return {"ok": True, "status": 409, "balance": _RACE_STATE["balance"], "redeemed": _RACE_STATE["redeemed"], "exploited": False, "message": "Patched (Mutex Lock): Coupon already redeemed!"}
            _RACE_STATE["redeemed"] += 1
            _RACE_STATE["balance"] += 50
            return {"ok": True, "status": 200, "balance": _RACE_STATE["balance"], "redeemed": _RACE_STATE["redeemed"], "exploited": False, "message": "Redeemed coupon once ($+50)."}

    # Easy (TOCTOU gap!): check before sleep, mutate after sleep without mutex!
    if _RACE_STATE["redeemed"] >= 1:
        return {"ok": True, "status": 409, "balance": _RACE_STATE["balance"], "redeemed": _RACE_STATE["redeemed"], "exploited": _RACE_STATE["redeemed"] > 1, "message": "Coupon already redeemed."}
    time.sleep(0.15)  # Real TOCTOU race window!
    _RACE_STATE["redeemed"] += 1
    _RACE_STATE["balance"] += 50
    red = _RACE_STATE["redeemed"]
    bal = _RACE_STATE["balance"]
    exploited = red > 1
    return {
        "ok": True,
        "status": 200,
        "balance": bal,
        "redeemed": red,
        "exploited": exploited,
        "flag": "FLAG{race_toctou_double_spend}" if exploited else None,
        "message": f"TOCTOU Race! Balance=${bal} (redeemed {red}x)." if exploited else f"Redeemed once (${bal}). Send 5 parallel requests simultaneously to win the race!",
    }


def run_zipslip_lab(payload):
    """Lab 14: Real Python zipfile in-memory archive builder + Zip Slip / File Upload validator."""
    entry_name = str(payload.get("entryName", "avatar.png")).strip()
    difficulty = str(payload.get("difficulty", "easy")).lower()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    # Build a real ZIP archive in memory containing the user-supplied entryName
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(entry_name or "empty.txt", "<?php /* uploaded_payload */ ?>")
    buf.seek(0)

    extract_dir = "/var/www/html/extract/"
    with zipfile.ZipFile(buf, "r") as zf:
        member = zf.namelist()[0]

    working = member
    if difficulty == "medium":
        working = working.replace("../", "")

    resolved = posixpath.normpath(extract_dir + working)
    blocked = False
    reason = ""

    if difficulty == "hard":
        # Vulnerable prefix check missing trailing slash!
        if not resolved.startswith("/var/www/html/extract"):
            blocked = True
            reason = f"Hard prefix check blocked '{resolved}' (must start with '/var/www/html/extract')."
    elif difficulty == "patched":
        # Strict commonpath check (with trailing slash equivalent)
        clean_base = posixpath.normpath(extract_dir)
        if not (resolved == clean_base or resolved.startswith(clean_base + "/")):
            blocked = True
            reason = f"Patched os.path.commonpath() blocked archive entry '{member}' -> '{resolved}'!"

    escaped = (not blocked) and not resolved.startswith("/var/www/html/extract/")
    flag = None
    if escaped:
        flag = {
            "easy": "FLAG{zipslip_arbitrary_file_write}",
            "medium": "FLAG{zipslip_medium_strip_bypass}",
            "hard": "FLAG{zipslip_hard_prefix_bypass}",
        }.get(difficulty)

    return {
        "ok": True,
        "status": 403 if blocked else 200,
        "difficulty": difficulty,
        "zipMember": member,
        "resolvedDestination": resolved,
        "blocked": blocked,
        "exploited": escaped,
        "flag": flag,
        "message": (
            f"ZIP SLIP EXPLOITED! Real archive member '{member}' escaped extract dir -> '{resolved}'!"
            if escaped
            else (reason or f"Safely extracted inside '{resolved}'.")
        ),
    }


def run_proto_lab(payload):
    """Lab 15: JavaScript Prototype Pollution (recursive merge gadget simulator)."""
    difficulty = str(payload.get("difficulty", "easy")).lower()
    raw_json = str(payload.get("body", "{}")).strip()
    if difficulty not in ("easy", "medium", "patched"):
        difficulty = "easy"

    try:
        user_obj = json.loads(raw_json)
        if not isinstance(user_obj, dict):
            raise ValueError("JSON root must be an object")
    except Exception as exc:
        return {"ok": True, "status": 400, "exploited": False, "message": f"Invalid JSON: {exc}"}

    prototype_state = {"isAdmin": False, "role": "guest"}
    target_user = {"username": "alice", "theme": "cyan"}
    blocked_keys = []

    def vulnerable_merge(dst, src):
        for k, v in src.items():
            if difficulty == "medium" and k == "__proto__":
                blocked_keys.append(k)
                continue
            if difficulty == "patched" and k in ("__proto__", "constructor", "prototype"):
                blocked_keys.append(k)
                continue
            if k == "__proto__" and isinstance(v, dict):
                prototype_state.update(v)
            elif k == "constructor" and isinstance(v, dict) and isinstance(v.get("prototype"), dict):
                prototype_state.update(v["prototype"])
            elif isinstance(v, dict) and isinstance(dst.get(k), dict):
                vulnerable_merge(dst[k], v)
            else:
                dst[k] = v

    vulnerable_merge(target_user, user_obj)
    polluted = bool(prototype_state.get("isAdmin") is True or str(prototype_state.get("role", "")).lower() == "admin")
    flag = None
    if polluted:
        flag = "FLAG{proto_medium_constructor_bypass}" if difficulty == "medium" else "FLAG{proto_pollution_object_hijacked}"

    return {
        "ok": True,
        "status": 200,
        "difficulty": difficulty,
        "exploited": polluted,
        "objectPrototype": prototype_state,
        "mergedUser": target_user,
        "blockedKeys": blocked_keys,
        "flag": flag,
        "message": (
            f"PROTOTYPE POLLUTED! Object.prototype now inherits isAdmin={prototype_state.get('isAdmin')}, role={prototype_state.get('role')}!"
            if polluted
            else (f"Patched/Blocked keys {blocked_keys}: Object.prototype stayed clean." if blocked_keys else "No prototype pollution detected (pollute Object.prototype.isAdmin=true).")
        ),
    }


def run_oauth_lab(payload):
    """Lab 16: OAuth 2.0 / OIDC Flow Flaws (Open redirect_uri, missing state, prefix bypass)."""
    difficulty = str(payload.get("difficulty", "easy")).lower()
    redirect_uri = str(payload.get("redirectUri", "https://app.webseclab.local/callback")).strip()
    state_param = str(payload.get("state", "")).strip()
    if difficulty not in ("easy", "medium", "hard", "patched"):
        difficulty = "easy"

    legit_prefix = "https://app.webseclab.local/callback"
    parsed = urllib.parse.urlparse(redirect_uri)
    host = (parsed.hostname or "").lower()
    auth_code = "oa_code_victim_99182"

    if difficulty == "easy":
        if host and host != "app.webseclab.local":
            return {
                "ok": True, "status": 302, "difficulty": "easy", "exploited": True,
                "redirectLocation": f"{redirect_uri}?code={auth_code}",
                "flag": "FLAG{oauth_open_redirect_code_theft}",
                "message": f"OAuth Code Stolen! IdP redirected victim + code={auth_code} to attacker host '{host}'!",
            }
        return {"ok": True, "status": 200, "difficulty": "easy", "exploited": False, "message": "Normal callback. Change redirect_uri to https://attacker.com/steal!"}

    if difficulty == "medium":
        if host != "app.webseclab.local":
            return {"ok": True, "status": 400, "difficulty": "medium", "exploited": False, "message": "Medium checks redirect_uri host, BUT ignores missing 'state'! Clear the state field to trigger Login CSRF."}
        if not state_param:
            return {
                "ok": True, "status": 302, "difficulty": "medium", "exploited": True,
                "redirectLocation": f"{redirect_uri}?code={auth_code}",
                "flag": "FLAG{oauth_missing_state_login_csrf}",
                "message": "Login CSRF Exploited! Missing 'state' parameter allows attacker to force victim into attacker's OAuth session!",
            }
        return {"ok": True, "status": 200, "difficulty": "medium", "exploited": False, "message": "State present. Clear the 'state' input to test Login CSRF!"}

    if difficulty == "hard":
        # Flaw: checks startswith('https://app.webseclab.local') without ending slash!
        if redirect_uri.startswith("https://app.webseclab.local") and host != "app.webseclab.local":
            return {
                "ok": True, "status": 302, "difficulty": "hard", "exploited": True,
                "redirectLocation": f"{redirect_uri}?code={auth_code}",
                "flag": "FLAG{oauth_hard_prefix_bypass}",
                "message": f"Hard Redirect Prefix Bypass! '{redirect_uri}' started with allowed origin, leaking code={auth_code} to '{host}'!",
            }
        return {"ok": True, "status": 400, "difficulty": "hard", "exploited": False, "message": "Hard prefix check active! Try https://app.webseclab.local.evil.com/callback!"}

    # Patched
    if redirect_uri == legit_prefix and len(state_param) >= 8:
        return {"ok": True, "status": 200, "difficulty": "patched", "exploited": False, "message": "Patched: Exact redirect_uri allowlist + strong cryptographic state + PKCE verified!"}
    return {"ok": True, "status": 400, "difficulty": "patched", "exploited": False, "message": "Patched: Rejected invalid redirect_uri or missing state/PKCE (400 Bad Request)."}


# ---------------------------------------------------------------------------
# Phase 3: Full Chained CTF Box ("CorpVault Box")
# ---------------------------------------------------------------------------

CHAIN_JWT_SECRET = "chain_hs256_master_2026"


def run_chainbox_lab(payload):
    """
    Lab 17: Multi-step Realistic Target ('CorpVault Box'):
      1) robots -> reveals /backup & /download
      2) backup -> /backup/notes.txt reveals .env + internal vault hint
      3) download (file=...) -> Path Traversal reads ../config/.env -> CHAIN_JWT_SECRET + User Flag!
      4) admin_fetch (token=... & url=...) -> Verifies HS256 Admin JWT signed with CHAIN_JWT_SECRET,
         then runs internal SSRF against http://127.0.0.1/vault/root-flag (with literal 127.0.0.1 filter!) -> Root Flag!
    """
    init_disk_sandbox()
    internal_port = ensure_internal_ssrf_service()

    endpoint = str(payload.get("endpoint", "robots")).lower()
    file_arg = str(payload.get("file", "welcome.txt")).strip()
    token = str(payload.get("token", "")).strip()
    url_arg = str(payload.get("url", "")).strip()

    if endpoint == "robots":
        body = read_sandbox_file("/var/www/html/robots.txt") or ""
        return {"ok": True, "status": 200, "endpoint": "/robots.txt", "exploited": False, "output": body, "message": "Discovered hidden paths in /robots.txt! Check /backup next."}

    if endpoint == "backup":
        body = read_sandbox_file("/var/www/html/backup/notes.txt") or ""
        return {"ok": True, "status": 200, "endpoint": "/backup/notes.txt", "exploited": False, "output": body, "message": "Found admin developer note referencing /var/www/html/config/.env & internal vault!"}

    if endpoint == "download":
        combined = "/var/www/html/uploads/" + file_arg
        canonical = posixpath.normpath(combined)
        content = read_sandbox_file(canonical)
        if canonical == "/var/www/html/config/.env" and content:
            return {
                "ok": True, "status": 200, "endpoint": "/download", "canonicalPath": canonical, "exploited": True,
                "userFlag": "FLAG{chainbox_user_env_leaked}",
                "output": content + "\nUSER_FLAG=FLAG{chainbox_user_env_leaked}\n",
                "message": "STEP 2 SOLVED (User Flag)! Leaked CHAIN_JWT_SECRET! Next, forge an HS256 JWT with role='admin' and hit /admin/fetch!",
            }
        return {
            "ok": True, "status": 200 if content else 404, "endpoint": "/download", "canonicalPath": canonical, "exploited": False,
            "output": content or f"404 Not Found: {canonical}",
            "message": "Read file from /download. Try traversing out to ../config/.env!",
        }

    if endpoint == "admin_fetch":
        if not token:
            sample = sign_hs256_jwt({"alg": "HS256", "typ": "JWT"}, {"sub": "guest", "role": "user"}, CHAIN_JWT_SECRET)
            return {"ok": True, "status": 401, "endpoint": "/admin/fetch", "exploited": False, "output": "", "sampleGuestJwt": sample, "message": "401 Unauthorized: Admin HS256 Bearer JWT required! Forge {\"sub\":\"admin\",\"role\":\"admin\"} using the secret from .env."}
        parts = token.split(".")
        if len(parts) != 3:
            return {"ok": True, "status": 401, "endpoint": "/admin/fetch", "exploited": False, "output": "", "message": "401 Invalid JWT format."}
        try:
            hdr = json.loads(_b64u_dec(parts[0]).decode("utf-8"))
            claims = json.loads(_b64u_dec(parts[1]).decode("utf-8"))
        except Exception:
            return {"ok": True, "status": 401, "endpoint": "/admin/fetch", "exploited": False, "output": "", "message": "401 Malformed JWT."}
        if hdr.get("alg") != "HS256":
            return {"ok": True, "status": 401, "endpoint": "/admin/fetch", "exploited": False, "output": "", "message": "401 Only HS256 allowed."}
        expected = _b64u_enc(hmac.new(CHAIN_JWT_SECRET.encode("utf-8"), f"{parts[0]}.{parts[1]}".encode("ascii"), hashlib.sha256).digest())
        if not hmac.compare_digest(parts[2], expected) or str(claims.get("role", "")).lower() != "admin":
            return {"ok": True, "status": 403, "endpoint": "/admin/fetch", "exploited": False, "output": "", "message": "403 Forbidden: Valid Admin HS256 JWT (signed with CHAIN_JWT_SECRET, role='admin') required!"}

        # Admin verified! Now execute SSRF fetch against internal vault with literal localhost/127.0.0.1 filter!
        parsed_u = urllib.parse.urlparse(url_arg)
        h = (parsed_u.hostname or "").lower()
        if h in ("localhost", "127.0.0.1"):
            return {"ok": True, "status": 403, "endpoint": "/admin/fetch", "exploited": False, "output": "", "message": "Admin JWT accepted! Now bypass SSRF filter (127.0.0.1/localhost blocked -> use 2130706433 or [::1]) targeting /vault/root-flag!"}
        if parsed_u.scheme in ("http", "https") and _is_loopback_or_metadata_host(h):
            target = f"http://127.0.0.1:{internal_port}{parsed_u.path or '/'}"
            try:
                with urllib.request.urlopen(target, timeout=2.0) as resp:
                    body = resp.read().decode("utf-8", errors="replace")
            except urllib.error.HTTPError as err:
                body = err.read().decode("utf-8", errors="replace")
            exploited = "FLAG{chainbox_root_ssrf_mastery}" in body
            return {
                "ok": True, "status": 200, "endpoint": "/admin/fetch", "exploited": exploited, "output": body,
                "message": "BOX PWNED! Full Kill Chain Complete (Recon -> LFI -> JWT Forge -> SSRF Root Flag)!" if exploited else "Admin SSRF executed, try path /vault/root-flag!",
            }
        return {"ok": True, "status": 400, "endpoint": "/admin/fetch", "exploited": False, "output": "", "message": "Admin JWT verified! Provide an internal URL like http://2130706433/vault/root-flag or http://[::1]/vault/root-flag."}

    return {"ok": True, "status": 400, "exploited": False, "output": "", "message": "Choose endpoint: robots, backup, download, or admin_fetch."}


# ---------------------------------------------------------------------------
# Lab 18: WordPress Security Lab (Enum, XML-RPC, Debug/Backup Exposure, Plugin AJAX)
# ---------------------------------------------------------------------------

def run_wordpress_lab(payload):
    """Lab 18: Real-world WordPress pentesting & hardening sandbox."""
    init_disk_sandbox()
    scenario = str(payload.get("scenario", "enum")).lower()
    difficulty = str(payload.get("difficulty", "easy")).lower()
    target = str(payload.get("target", "")).strip()
    body = str(payload.get("body", "")).strip()

    if scenario not in ("enum", "xmlrpc", "exposure", "plugin"):
        scenario = "enum"
    if difficulty not in ("easy", "hard", "patched"):
        difficulty = "easy"

    if scenario == "enum":
        path_val = target or "/?author=1"
        if difficulty == "patched":
            return {
                "ok": True, "status": 401, "scenario": "enum", "difficulty": "patched", "exploited": False,
                "output": json.dumps({"code": "rest_user_cannot_view", "message": "Sorry, you are not allowed to list users."}, indent=2),
                "message": "Patched: ?author=N redirects disabled and /wp-json/wp/v2/users restricted to admins (HTTP 401).",
            }
        if "?author=" in path_val:
            if difficulty == "hard":
                return {
                    "ok": True, "status": 403, "scenario": "enum", "difficulty": "hard", "exploited": False,
                    "output": "HTTP/1.1 403 Forbidden (Security plugin blocked ?author=N archive redirect)",
                    "message": "Hard: ?author=1 redirect blocked! Try the WordPress REST API endpoint: /wp-json/wp/v2/users",
                }
            return {
                "ok": True, "status": 302, "scenario": "enum", "difficulty": "easy", "exploited": True,
                "flag": "FLAG{wp_user_enum_exposed}",
                "output": "HTTP/1.1 302 Found\nLocation: https://wp.webseclab.local/author/wp_admin_alex/\nFLAG{wp_user_enum_exposed}",
                "message": "User Enumerated via ?author=1 redirect! Found administrator slug: wp_admin_alex.",
            }
        if "/wp-json/wp/v2/users" in path_val:
            flag_val = "FLAG{wp_hard_rest_users_leaked}" if difficulty == "hard" else "FLAG{wp_user_enum_exposed}"
            users = [
                {"id": 1, "name": "Alex (Administrator)", "slug": "wp_admin_alex", "flag": flag_val},
                {"id": 2, "name": "Sara (Editor)", "slug": "editor_sara"},
            ]
            return {
                "ok": True, "status": 200, "scenario": "enum", "difficulty": difficulty, "exploited": True,
                "flag": flag_val,
                "output": json.dumps(users, indent=2),
                "message": "REST API User Enumeration succeeded! Exposed admin slug 'wp_admin_alex'.",
            }
        return {"ok": True, "status": 404, "exploited": False, "output": "", "message": "Try /?author=1 or /wp-json/wp/v2/users"}

    if scenario == "xmlrpc":
        if difficulty == "patched":
            return {
                "ok": True, "status": 403, "scenario": "xmlrpc", "difficulty": "patched", "exploited": False,
                "output": "HTTP/1.1 403 Forbidden — XML-RPC disabled via filter('xmlrpc_enabled', '__return_false') / Nginx deny.",
                "message": "Patched: /xmlrpc.php blocked completely (HTTP 403).",
            }
        text_in = (target + "\n" + body)
        is_multicall = "system.multicall" in text_in
        has_creds = "wp_admin_alex" in text_in and "Summer2026!" in text_in
        if difficulty == "hard" and not is_multicall:
            return {
                "ok": True, "status": 429, "scenario": "xmlrpc", "difficulty": "hard", "exploited": False,
                "output": "HTTP/1.1 429 Too Many Requests — Single wp-login / wp.getUsersBlogs call throttled!",
                "message": "Hard: Single login call throttled! Wrap multiple guesses inside system.multicall on /xmlrpc.php.",
            }
        if has_creds and (difficulty == "easy" or is_multicall):
            return {
                "ok": True, "status": 200, "scenario": "xmlrpc", "difficulty": difficulty, "exploited": True,
                "flag": "FLAG{wp_xmlrpc_multicall_pwned}",
                "output": "<methodResponse><params><param><value><boolean>1</boolean> Logged in as wp_admin_alex | FLAG{wp_xmlrpc_multicall_pwned}</value></param></params></methodResponse>",
                "message": "XML-RPC Brute-Force / Multicall Amplification succeeded for wp_admin_alex!",
            }
        return {
            "ok": True, "status": 403, "scenario": "xmlrpc", "difficulty": difficulty, "exploited": False,
            "output": "<fault><value><string>Incorrect username or password (try wp_admin_alex / Summer2026! inside system.multicall)</string></value></fault>",
            "message": "XML-RPC accepted request (not rate-limited for multicall!), send wp_admin_alex + Summer2026!.",
        }

    if scenario == "exposure":
        if difficulty == "patched":
            return {
                "ok": True, "status": 403, "scenario": "exposure", "difficulty": "patched", "exploited": False,
                "output": "HTTP/1.1 403 Forbidden — .bak/.log files denied by web server rules and WP_DEBUG_LOG set to false.",
                "message": "Patched: Backup configs and debug logs cannot be downloaded publicly (403 Forbidden).",
            }
        rel = "/" + (target or "/readme.html").lstrip("/")
        if difficulty == "hard" and (".bak" in rel or "wp-config" in rel):
            return {
                "ok": True, "status": 403, "scenario": "exposure", "difficulty": "hard", "exploited": False,
                "output": "HTTP/1.1 403 Forbidden (.bak & wp-config* blocked by Nginx rule)",
                "message": "Hard: .bak files are blocked! Check WordPress debug output file: /wp-content/debug.log",
            }
        content = read_sandbox_file("/var/www/html/wp" + rel)
        if content is None:
            return {"ok": True, "status": 404, "exploited": False, "output": "", "message": f"404 Not Found: '{rel}'. Try /readme.html, /wp-config.php.bak, or /wp-content/debug.log."}
        exploited = "FLAG{" in content
        return {
            "ok": True, "status": 200, "scenario": "exposure", "difficulty": difficulty, "exploited": exploited,
            "output": content,
            "message": f"Sensitive WordPress file exposed ({rel})!" if exploited else f"Fingerprinted WordPress file ({rel}). Check /wp-config.php.bak or /wp-content/debug.log!",
        }

    # Scenario: plugin (admin-ajax.php broken access control / missing current_user_can)
    combined = target + "&" + body
    is_export = "wp_export_users" in combined
    has_nonce = "wp_nonce_public_112" in combined
    if difficulty == "patched":
        return {
            "ok": True, "status": 403, "scenario": "plugin", "difficulty": "patched", "exploited": False,
            "output": json.dumps({"success": False, "error": "Forbidden: current_user_can('manage_options') failed!"}, indent=2),
            "message": "Patched: Plugin verified BOTH wp_verify_nonce() AND current_user_can('manage_options') (HTTP 403).",
        }
    if not is_export:
        return {"ok": True, "status": 400, "exploited": False, "output": "", "message": "Specify plugin AJAX action=wp_export_users."}
    if difficulty == "hard" and not has_nonce:
        return {
            "ok": True, "status": 403, "scenario": "plugin", "difficulty": "hard", "exploited": False,
            "output": "HTTP/1.1 403 Forbidden — Missing wp_verify_nonce() token! (Check /wp-content/debug.log for subscriber nonce!)",
            "message": "Hard: Plugin checks CSRF nonce, but does NOT check current_user_can('manage_options')! Supply nonce=wp_nonce_public_112.",
        }
    flag_val = "FLAG{wp_hard_missing_capability}" if difficulty == "hard" else "FLAG{wp_plugin_broken_access}"
    return {
        "ok": True, "status": 200, "scenario": "plugin", "difficulty": difficulty, "exploited": True,
        "flag": flag_val,
        "output": json.dumps({
            "success": True,
            "exportedUsers": [{"user": "wp_admin_alex", "email": "alex@wp.webseclab.local", "role": "administrator"}],
            "flag": flag_val,
        }, indent=2),
        "message": "Plugin Broken Access Control Exploited! Exported site admins without administrator capability!",
    }
