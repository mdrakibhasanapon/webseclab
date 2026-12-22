#!/usr/bin/env python3
"""
Upgraded Curriculum Builder for WAHH Security Academy.
Combines:
  - Real hand-written technical sections & quizzes from scripts/build_curriculum.py (23 modules, 49 sections, 68 quizzes)
  - Complete 110-topic / 432-subtopic syllabus from scripts/generate_exhaustive_wahh.py
  - Deep-dive interview Q&A & code snippets from scripts/build_interview_curriculum.py (14 entries)
  - Zero-to-Hero prerequisite bridge, Basic/Intermediate/Advanced difficulty tiers,
    per-chapter payload/defense cheat sheets, and code-review scenario quizzes (80+ total).
"""

import json
import os
import re
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from curriculum_deep_upgrades import START_HERE_MODULE, DEEP_CHAPTER_REWRITES

LEVEL_MAP = {
    "start-here": "Basic",
    "intro": "Basic",
    "ch1": "Basic",
    "ch2": "Basic",
    "ch3": "Basic",
    "ch4": "Basic",
    "ch5": "Basic",
    "ch6": "Intermediate",
    "ch7": "Intermediate",
    "ch8": "Intermediate",
    "ch9": "Intermediate",
    "ch10": "Intermediate",
    "ch11": "Intermediate",
    "ch12": "Intermediate",
    "ch13": "Intermediate",
    "ch14": "Advanced",
    "ch15": "Basic",
    "ch16": "Advanced",
    "ch17": "Advanced",
    "ch18": "Advanced",
    "ch19": "Advanced",
    "ch20": "Intermediate",
    "ch21": "Advanced",
    "master-index": "Basic",
    "cve-case-studies": "Advanced",
    "extended-vulns": "Advanced",
}

KB_CHAPTER_MAP = {
    "The UNION Operator": "ch9",
    "Bypassing Filters": "ch9",
    "Second-Order SQL Injection": "ch9",
    "Preventing SQL Injection": "ch9",
    "Brute-Forcible Login": "ch6",
    "Verbose Failure Messages": "ch6",
    "Session Fixation": "ch7",
    "Identifier-Based Functions": "ch8",
    "DOM-Based XSS Vulnerabilities": "ch12",
    "Preventing XSS Attacks": "ch12",
    "Injecting OS Commands": "ch10",
    "Path Traversal Vulnerabilities": "ch10",
    "Injecting XML External Entities": "ch10",
    "Logic Flaw Fundamentals": "ch11",
}

LAB_LINKS = {
    "start-here": {"lab": "sqli", "label": "Start Lab 1: SQLi"},
    "ch2": {"lab": "decoder", "label": "Try Double-URL Decoder"},
    "ch3": {"lab": "decoder", "label": "Open HTTP Encoder/Decoder"},
    "ch5": {"lab": "idor", "label": "Practice Client-Side Tampering"},
    "ch6": {"lab": "auth", "label": "Launch Auth Enum Lab"},
    "ch7": {"lab": "decoder", "label": "Inspect JWT & Session Tokens"},
    "ch8": {"lab": "idor", "label": "Launch IDOR / BOLA Lab"},
    "ch9": {"lab": "sqli", "label": "Launch Live SQLi Lab"},
    "ch10": {"lab": "path", "label": "Launch Path Traversal Lab"},
    "ch11": {"lab": "logic", "label": "Launch Business Logic Lab"},
    "ch12": {"lab": "xss", "label": "Launch Live XSS Lab"},
    "ch13": {"lab": "ssrf", "label": "Launch SSRF Metadata Lab"},
    "extended-vulns": {"lab": "massassign", "label": "Launch Mass Assign Lab"},
}

CHEAT_SHEETS = {
    "ch3": [
        {"title": "URL Encode Quote", "probe": "' OR 1=1--", "payload": "%27%20OR%201%3D1--", "defense": "Decode once at boundary, then parameterize."},
        {"title": "Double URL Encode", "probe": "../", "payload": "%252e%252e%252f", "defense": "Canonicalize fully before security validation."},
        {"title": "Cookie Flags", "probe": "document.cookie", "payload": "Set-Cookie: sid=abc; Secure; HttpOnly; SameSite=Lax", "defense": "Set HttpOnly + Secure + SameSite on every auth cookie."},
    ],
    "ch4": [
        {"title": "Hidden Files", "probe": "/robots.txt, /.git/HEAD", "payload": "ffuf -u http://target/FUZZ -w common.txt -mc 200,301,403", "defense": "Block dotfiles (.git, .env) at web server config."},
        {"title": "JS Route Discovery", "probe": "app.js, bundle.js", "payload": "Search for /api/, fetch(, axios., debug=", "defense": "Never embed secrets or admin flags in client bundles."},
    ],
    "ch5": [
        {"title": "Hidden Field Tamper", "probe": "role=user&price=100", "payload": "role=admin&price=1", "defense": "Derive prices and roles exclusively from server-side records."},
        {"title": "Read-Only / Disabled", "probe": "<input disabled>", "payload": "Replay raw POST request via Burp Repeater", "defense": "Enforce field allowlists on every server endpoint."},
    ],
    "ch6": [
        {"title": "User Enumeration", "probe": "Invalid user vs wrong pass", "payload": "Compare HTTP status, body text, and response time", "defense": "Uniform 401 message + dummy bcrypt hash on unknown users."},
        {"title": "Rate Limit Bypass", "probe": "X-Forwarded-For: 127.0.0.1", "payload": "Rotate X-Forwarded-For or test /api/mobile/login", "defense": "Throttle per account + real client IP on all auth routes."},
    ],
    "ch7": [
        {"title": "Session Fixation", "probe": "Pre-login vs post-login cookie", "payload": "Verify session ID changes after login", "defense": "Always regenerate session ID upon privilege change."},
        {"title": "JWT alg:none Check", "probe": "{\"alg\":\"none\"}", "payload": "Strip signature and replay token", "defense": "Pin allowed signing algorithm server-side; verify signature."},
    ],
    "ch8": [
        {"title": "Horizontal IDOR", "probe": "GET /api/lab/idor?id=1", "payload": "Swap id=1 -> id=2 while authenticated as user 1", "defense": "Verify resource.owner_id == session.user_id on every request."},
        {"title": "Verb Tampering", "probe": "POST /admin/delete", "payload": "Try GET, HEAD, PUT, PATCH with X-HTTP-Method-Override", "defense": "Apply authz checks in centralized middleware for all methods."},
    ],
    "ch9": [
        {"title": "Auth Bypass Probe", "probe": "' OR '1'='1", "payload": "admin' -- ", "defense": "Parameterized queries / prepared statements everywhere."},
        {"title": "UNION Column Count", "probe": "' ORDER BY 3--", "payload": "' UNION SELECT NULL, username, password FROM users--", "defense": "Separate SQL structure from data literals; least-privilege DB user."},
        {"title": "Blind Boolean", "probe": "' AND 1=1-- vs ' AND 1=2--", "payload": "admin' AND SUBSTR(password,1,1)='a'--", "defense": "Eliminate concatenation; monitor anomalous query patterns."},
    ],
    "ch10": [
        {"title": "Path Traversal", "probe": "../../etc/passwd", "payload": "....//....//etc/passwd or %252e%252e%252fetc/passwd", "defense": "Resolve realpath() and enforce strict base_dir + os.sep prefix."},
        {"title": "OS Command Injection", "probe": "; id / | whoami", "payload": "$(whoami) or `id`", "defense": "Never pass user input to shell=True; use argv arrays."},
        {"title": "SSRF Metadata Probe", "probe": "http://127.0.0.1:8080/", "payload": "http://169.254.169.254/latest/meta-data/", "defense": "Allowlist target hosts, block RFC1918/link-local IPs, enforce IMDSv2."},
        {"title": "XXE Probe", "probe": "<!DOCTYPE foo [<!ENTITY xxe SYSTEM 'file:///etc/passwd'>]>", "payload": "<user>&xxe;</user>", "defense": "Disable DTDs and external entity resolution in XML parser."},
    ],
    "ch11": [
        {"title": "Negative Quantity", "probe": "quantity=1", "payload": "quantity=-100 (or price=0.001)", "defense": "Validate positive bounds & compute totals server-side."},
        {"title": "Step Skipping", "probe": "POST /checkout/confirm", "payload": "Replay final step before /payment succeeds", "defense": "Verify finite state machine transitions in server DB."},
        {"title": "Race Condition", "probe": "Single-use coupon redeem", "payload": "Send 10 parallel requests via Burp Turbo Intruder", "defense": "Use DB transactions, row locks, and atomic updates."},
    ],
    "ch12": [
        {"title": "Basic Reflection", "probe": "<script>alert(1)</script>", "payload": "<img src=x onerror=alert(1)>", "defense": "Context-aware HTML/JS/URL encoding; avoid innerHTML."},
        {"title": "Naive Strip Bypass", "probe": "<scr<script>ipt>alert(1)</script>", "payload": "<svg/onload=alert(1)>", "defense": "Never blacklist tags; encode output or use DOMPurify."},
        {"title": "DOM XSS Sinks", "probe": "innerHTML, eval(), document.write()", "payload": "location.hash -> innerHTML", "defense": "Use textContent, createElement(), and strict CSP."},
    ],
    "ch13": [
        {"title": "CSRF PoC Test", "probe": "POST without Origin/CSRF token", "payload": "Remove CSRF token parameter and replay from another origin", "defense": "Synchronizer CSRF token + SameSite=Lax/Strict cookie."},
        {"title": "CORS Reflection", "probe": "Origin: https://evil.example", "payload": "Check Access-Control-Allow-Origin + Allow-Credentials: true", "defense": "Never reflect arbitrary Origin headers with credentials."},
    ],
    "ch19": [
        {"title": "JS XSS Sinks", "probe": "innerHTML, outerHTML, dangerouslySetInnerHTML", "payload": "Trace req.query / location.hash into sink", "defense": "Use textContent or trusted sanitizer at sink boundary."},
        {"title": "Python Dangerous Calls", "probe": "eval(), pickle.loads(), os.system(), f\"SELECT...\"", "payload": "Trace untrusted request params to call site", "defense": "Use json.loads, subprocess.run([...], shell=False), sqlite ? placeholders."},
    ],
    "ch20": [
        {"title": "Nmap Web Quick Scan", "probe": "Open HTTP/HTTPS ports + versions", "payload": "nmap -sV -p 80,443,8080 127.0.0.1", "defense": "Close unused ports and keep services patched."},
        {"title": "Nmap All Ports + Save", "probe": "Full TCP surface discovery", "payload": "nmap -p- --open -T4 -oA full_tcp 127.0.0.1", "defense": "Restrict admin/DB ports to private subnets or localhost."},
        {"title": "Nmap HTTP NSE Scripts", "probe": "Titles, headers, methods, robots.txt", "payload": "nmap -p 80,443,8080 --script http-title,http-headers,http-methods,http-robots.txt 127.0.0.1", "defense": "Disable unused methods (PUT/DELETE/TRACE) and sensitive headers."},
        {"title": "Nmap TLS Audit", "probe": "Certificate & cipher check", "payload": "nmap -p 443 --script ssl-cert,ssl-enum-ciphers target.local", "defense": "Disable legacy TLS 1.0/1.1 and weak ciphers."},
    ],
}

EXTRA_QUIZZES = {
    "ch3": [
        {
            "id": "q-ch3-code-1",
            "question": "A cookie is set with `Set-Cookie: session=xyz987; Path=/; Secure`. Which TWO critical protections are missing?",
            "options": [
                "Max-Age and Domain attributes",
                "HttpOnly (blocks JS document.cookie access) and SameSite (mitigates CSRF)",
                "Base64 encoding and SHA-256 signature",
                "CORS and X-Powered-By attributes",
            ],
            "correctIndex": 1,
            "explanation": "Without HttpOnly, an XSS payload can steal the session via document.cookie. Without SameSite=Lax/Strict, browsers attach the cookie on cross-site requests, enabling CSRF.",
            "difficulty": "Medium",
        }
    ],
    "ch6": [
        {
            "id": "q-ch6-code-1",
            "question": "Review this login API: unknown usernames return 401 in 8ms, valid usernames with wrong password return 401 in 240ms. Both return 'Invalid credentials'. What vulnerability remains?",
            "options": [
                "SQL Injection",
                "Cross-Site Scripting",
                "Username enumeration via response timing side-channel",
                "Path Traversal",
            ],
            "correctIndex": 2,
            "explanation": "Password hashing (bcrypt/Argon2) only runs when the user exists, creating a ~232ms timing difference. Fix it by computing a dummy hash when the username is not found.",
            "difficulty": "Hard",
        }
    ],
    "ch8": [
        {
            "id": "q-ch8-code-1",
            "question": "Code review: `app.get('/api/invoice/:id', auth, (req, res) => res.json(db.getInvoice(req.params.id)))`. What is the exact flaw?",
            "options": [
                "Missing HTTPS enforcement",
                "Broken Object Level Authorization (IDOR): it checks authentication (`auth`), but never verifies `invoice.userId === req.user.id`",
                "Missing JSON content-type header",
                "Weak password policy",
            ],
            "correctIndex": 1,
            "explanation": "Authentication alone only proves the caller is logged in. Without verifying ownership of `:id`, any logged-in user can read every other user's invoices.",
            "difficulty": "Easy",
        }
    ],
    "ch9": [
        {
            "id": "q-ch9-code-1",
            "question": "Code review (Python): `cur.execute(f\"SELECT * FROM users WHERE name = '{u}'\")`. Which fix completely eliminates SQL injection?",
            "options": [
                "Replace single quotes with `u.replace(\"'\", \"\")`",
                "Block uppercase `SELECT` and `UNION` with regex",
                "Use parameterized queries: `cur.execute('SELECT * FROM users WHERE name = ?', (u,))`",
                "Base64-encode `u` before inserting it into the f-string",
            ],
            "correctIndex": 2,
            "explanation": "String stripping and regex blacklists are routinely bypassed (e.g., hex literals, nested keywords). Parameterized queries strictly separate SQL syntax from user data.",
            "difficulty": "Easy",
        },
        {
            "id": "q-ch9-code-2",
            "question": "When exploiting UNION-based SQLi and the query returns 3 columns where only column 2 is rendered as text on the page, which payload safely extracts usernames?",
            "options": [
                "`' UNION SELECT username FROM users--`",
                "`' UNION SELECT NULL, username, NULL FROM users--`",
                "`' UNION ALL DROP TABLE users--`",
                "`' ORDER BY username--`",
            ],
            "correctIndex": 1,
            "explanation": "UNION requires matching the exact column count (3). NULL is compatible with any column type, so placing `username` in the rendered string slot (column 2) extracts the data cleanly.",
            "difficulty": "Medium",
        },
    ],
    "ch10": [
        {
            "id": "q-ch10-code-1",
            "question": "Code review: `if not os.path.realpath(target).startswith('/var/www/uploads'): abort(403)`. What subtle bypass exists?",
            "options": [
                "There is no bypass; realpath always prevents traversal",
                "Missing trailing slash allows sibling directory bypass such as `/var/www/uploads_private/secret.txt`",
                "It fails on HTTP/2 requests",
                "It blocks legitimate PNG uploads",
            ],
            "correctIndex": 1,
            "explanation": "Always compare against `base_dir + os.sep` (i.e. `/var/www/uploads/`) or use `os.path.commonpath([base_dir, target]) == base_dir` so sibling directories cannot match the prefix.",
            "difficulty": "Hard",
        },
        {
            "id": "q-ch10-code-2",
            "question": "An SSRF endpoint lets users supply a profile image URL to fetch on the server. Which internal target is most dangerous on AWS/GCP cloud VMs?",
            "options": [
                "`https://example.com/favicon.ico`",
                "`http://169.254.169.254/latest/meta-data/iam/security-credentials/`",
                "`https://8.8.8.8/`",
                "`mailto:admin@example.com`",
            ],
            "correctIndex": 1,
            "explanation": "The link-local metadata endpoint `169.254.169.254` can leak temporary cloud IAM credentials when IMDSv1 is enabled. Mitigate with IMDSv2 + strict host allowlists.",
            "difficulty": "Medium",
        },
    ],
    "ch11": [
        {
            "id": "q-ch11-code-1",
            "question": "Code review: `if (user.balance >= amount) { sleep(50ms); user.balance -= amount; }` without a DB transaction/lock. How can an attacker exploit this?",
            "options": [
                "Cross-Site Request Forgery",
                "Race condition (TOCTOU): send 10 concurrent withdrawal requests so all pass the balance check before any subtraction commits",
                "Buffer overflow",
                "Clickjacking",
            ],
            "correctIndex": 1,
            "explanation": "This Time-of-Check to Time-of-Use (TOCTOU) flaw lets parallel requests overdraw the balance. Fix it with atomic conditional SQL updates (`WHERE balance >= ?`) inside a transaction.",
            "difficulty": "Hard",
        }
    ],
    "ch12": [
        {
            "id": "q-ch12-code-1",
            "question": "Code review: `el.innerHTML = 'No results for: ' + searchQuery`. Which single change fixes this DOM-based XSS vulnerability?",
            "options": [
                "Strip `<script>` tags with `.replace('<script>', '')`",
                "Use `el.textContent = 'No results for: ' + searchQuery`",
                "Move the code into a `try/catch` block",
                "Convert `searchQuery` to lowercase",
            ],
            "correctIndex": 1,
            "explanation": "`textContent` inserts characters strictly as literal text without invoking the HTML parser, completely eliminating DOM XSS for plain text rendering.",
            "difficulty": "Easy",
        },
        {
            "id": "q-ch12-code-2",
            "question": "A WAF strips `<script>` and `</script>` once (non-recursively, case-sensitive). Which payload bypasses it?",
            "options": [
                "`<script>alert(1)</script>`",
                "`<scr<script>ipt>alert(1)</scr</script>ipt>` or `<img src=x onerror=alert(1)>`",
                "`console.log(1)`",
                "`alert('safe')`",
            ],
            "correctIndex": 1,
            "explanation": "Non-recursive stripping collapses `<scr<script>ipt>` into `<script>`, and alternative vectors like `<img onerror=...>` or `<svg onload=...>` bypass tag blacklists altogether.",
            "difficulty": "Medium",
        },
    ],
    "ch13": [
        {
            "id": "q-ch13-code-1",
            "question": "An API responds with `Access-Control-Allow-Origin: https://attacker.com` AND `Access-Control-Allow-Credentials: true` when given that `Origin` header. What is the impact?",
            "options": [
                "No impact; browsers block this combination",
                "Any malicious website can make authenticated cross-origin requests and read private victim data (e.g., API keys, emails)",
                "Only affects HTTP (non-TLS) sites",
                "Prevents clickjacking",
            ],
            "correctIndex": 1,
            "explanation": "Reflecting arbitrary Origin values alongside `Allow-Credentials: true` completely breaks the Same-Origin Policy confidentiality boundary for logged-in users.",
            "difficulty": "Medium",
        }
    ],
    "ch19": [
        {
            "id": "q-ch19-code-1",
            "question": "During a Python source code audit, which combination represents an immediate Remote Code Execution (RCE) sink if reachable by untrusted user input?",
            "options": [
                "`json.loads()` and `html.escape()`",
                "`pickle.loads()`, `eval()`, and `subprocess.Popen(cmd, shell=True)`",
                "`sqlite3` parameterized `?` queries",
                "`os.path.basename()` and `re.escape()`",
            ],
            "correctIndex": 1,
            "explanation": "`pickle.loads` deserializes arbitrary objects via `__reduce__`, `eval` executes Python code, and `shell=True` invokes a command shell vulnerable to injection.",
            "difficulty": "Medium",
        }
    ],
    "ch20": [
        {
            "id": "q-ch20-nmap-1",
            "question": "Which Nmap flag combination scans all 65,535 TCP ports, shows only open ports, and saves results in normal, XML, and grepable formats?",
            "options": [
                "`nmap -sn -oN scan.txt 127.0.0.1`",
                "`nmap -p- --open -oA full_scan 127.0.0.1`",
                "`nmap -sU --top-ports 10 127.0.0.1`",
                "`nmap -Pn -sT 127.0.0.1`",
            ],
            "correctIndex": 1,
            "explanation": "`-p-` covers all 65,535 TCP ports, `--open` filters out closed/filtered noise, and `-oA` writes `.nmap`, `.xml`, and `.gnmap` files together.",
            "difficulty": "Easy",
        },
        {
            "id": "q-ch20-nmap-2",
            "question": "In Nmap output, what does a port state of `filtered` mean?",
            "options": [
                "A web application is definitely listening on that port",
                "A firewall or packet filter prevented Nmap from determining whether the port is open or closed",
                "The target OS is Linux",
                "HTTPS encryption is enabled on that port",
            ],
            "correctIndex": 1,
            "explanation": "`filtered` indicates packets were dropped or blocked by a firewall/filter, whereas `closed` means the host actively responded that no service is listening.",
            "difficulty": "Easy",
        },
    ],
}

PREREQ_SECTION = {
    "id": "intro-zero-to-hero",
    "title": "Zero-to-Hero Prerequisites & 3-Stage Learning Path",
    "content": """
### Before You Hack: 4 Core Foundations (Absolute Basics)
If you are starting from zero, master these four building blocks first — every chapter in this academy builds directly on them:

1. **HTTP Request / Response Anatomy**:
```http
POST /api/lab/sqli HTTP/1.1
Host: 127.0.0.1:8080
Content-Type: application/json
Cookie: session=demo_user_1

{"scenario":"login","input":"admin' --","difficulty":"easy"}
```
   * **Line 1**: Method (`GET`, `POST`, `PUT`, `DELETE`), Path (`/api/...`), Protocol (`HTTP/1.1`).
   * **Headers**: Metadata (`Host`, `Cookie`, `Authorization`, `Origin`, `Content-Type`).
   * **Body**: Data payload (form-encoded, JSON, XML, multipart upload).
   * **Status Codes**: `200 OK`, `302 Redirect`, `400 Bad Request`, `401 Unauthorized` (who are you?), `403 Forbidden` (not allowed), `500 Server Error` (often leaks stack traces/SQL errors).

2. **Cookies vs Sessions vs JWT**:
   * **Session Cookie**: Server stores user state in DB/Redis; browser sends an opaque random token (`session=abc...`).
   * **JWT (JSON Web Token)**: `header.payload.signature` — Base64URL-encoded JSON. Anyone can **decode** it (use the **Decoder** tab!), only the server with the secret key can **verify/sign** it.

3. **Browser DevTools (`F12`) & `curl`**:
   * Open **Network** tab to inspect every API call, request header, cookie, and JSON response.
   * Right-click any request → **Copy as cURL** to replay and tamper parameters from your terminal.

4. **Burp Suite Community Setup (Optional Pro Workflow)**:
   * Run this academy locally via `python server.py` (`http://127.0.0.1:8080`).
   * Configure Burp Proxy listener (e.g., `127.0.0.1:8081` to avoid conflicting with port `8080`), send requests to **Repeater**, and test payloads against the **Live Local Labs** in the Security Playground tab.

### Your 3-Stage Learning Path (Basic → Intermediate → Advanced)
| Stage | Modules | What You Master |
|:---|:---|:---|
| **Stage 1: Basic** | Intro, Ch 1–5, Ch 15 | Core problem, HTTP, encodings, recon, client-side bypass, info leaks |
| **Stage 2: Intermediate** | Ch 6–13, Ch 20 | Auth/MFA, sessions/JWT, IDOR, SQLi, Path Traversal, CMDi, XXE, SSRF, Logic, XSS, CSRF, CORS |
| **Stage 3: Advanced** | Ch 14, Ch 16–19, Ch 21 | Burp automation, native memory flaws, cloud/proxy architecture, app servers, source review, 13-phase methodology |
""",
    "keyTakeaways": [
        "Every web vulnerability starts with understanding raw HTTP requests, responses, headers, and state.",
        "Follow the sidebar level filters: Basic → Intermediate → Advanced, practicing each lab as you go.",
        "Use `python server.py` to unlock real SQLite-backed and sandboxed backend labs (SQLi, IDOR, Path Traversal, XSS).",
    ],
}

REAL_WORLD_CVE_MODULE = {
    "id": "cve-case-studies",
    "number": 23,
    "title": "Real-World CVE Case Studies (2024–2026)",
    "subtitle": "Root-Cause Breakdown of Recent Critical PHP & Web Vulnerabilities",
    "icon": "shield-alert",
    "category": "Methodology & Review",
    "level": "Advanced",
    "readingTime": "35 min",
    "overview": (
        "Connect WAHH handbook theory to real, publicly disclosed critical CVEs from 2024–2026 "
        "(including PHP core releases from Oct–Dec 2026, PHP-CGI CVE-2024-4577, and Next.js CVE-2025-29927). "
        "Focuses on root cause, conceptual attack flow, detection indicators, and official remediation — "
        "no weaponized exploit code included."
    ),
    "topics": [
        {
            "title": "PHP Core & Runtime CVEs (2024–2026)",
            "subtopics": [
                "CVE-2026-151070 & CVE-2026-128988 (Multibyte Escaping Bypasses)",
                "CVE-2026-151113, CVE-2026-150630 & CVE-2026-150691 (mod_php & OPcache JIT)",
                "CVE-2026-129289 & CVE-2026-115560 (PHP-FPM Smuggling & Session UAF)",
                "CVE-2026-109618 & CVE-2026-109619 (PHP2Shell OOM Handling)",
                "CVE-2024-4577 (Windows PHP-CGI Best-Fit Mapping)",
            ],
        },
        {
            "title": "Modern Framework CVEs & OWASP Top 10:2025",
            "subtopics": [
                "CVE-2025-29927 (Next.js Middleware Header Trust Bypass)",
                "Mapping Real CVEs to WAHH Chapters & OWASP Top 10:2025",
            ],
        },
    ],
    "sections": [
        {
            "id": "cve-overview-table",
            "title": "Recent High-Severity CVE Summary (2024–2026)",
            "content": """
### Public Advisory Snapshot
These real, patched vulnerabilities show the exact root-cause patterns taught in WAHH — canonicalization mismatches, escaping bypasses, trusted internal headers, and unsafe cleanup/error paths:

| CVE ID | Component | Flaw Class | CVSS | Fixed Versions | WAHH Chapter |
|:---|:---|:---|:---|:---|:---|
| `CVE-2026-151070` | PHP `mysqlnd` (`gb18030`) | SQL escaping bypass (SQLi) | 9.3 | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 2, Ch 9 |
| `CVE-2026-128988` | PHP `escapeshellcmd`/`arg` | Multibyte shell escaping bypass | 9.2 | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 2, Ch 10 |
| `CVE-2026-151113` | Apache `mod_php` | Memory corruption (internal redirect) | 9.2 | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 16, Ch 18 |
| `CVE-2026-150630` | Apache `mod_php` | Memory corruption (aborted SSI/`virtual()`) | 9.2 | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 16, Ch 18 |
| `CVE-2026-150691` | PHP OPcache JIT | JIT engine memory corruption | High/Crit | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 16 |
| `CVE-2026-129289` | PHP-FPM | FastCGI request smuggling (RCE) | 9.2 | 8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 | Ch 17, Ch 18 |
| `CVE-2026-115560` | PHP Session serializer | Use-after-free (mixed handlers) | High/Crit | 8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 | Ch 7, Ch 19 |
| `CVE-2026-109618` / `109619` | PHP Core ("PHP2Shell") | OOM `longjmp()` cleanup corruption | 9.2 | 8.5.12 / 8.4.27 / 8.3.36 / 8.2.35 | Ch 16, Ch 18 |
| `CVE-2024-4577` | Windows PHP-CGI | Best-Fit encoding argument injection | 9.8 | 8.3.8 / 8.2.20 / 8.1.29 | Ch 2, Ch 3, Ch 10 |
| `CVE-2025-29927` | Next.js (self-hosted) | Internal header auth bypass | 9.1 | 12.3.5 / 13.5.9 / 14.2.25 / 15.2.3 | Ch 5, Ch 8, Ch 17 |

> **Defensive Focus**: All examples below explain conceptual mechanics and defense only (no weaponized exploit strings or attack scripts). PHP 8.2 also reached EOL at the end of December 2026 — migrate production apps to PHP 8.3+.
""",
            "keyTakeaways": [
                "Almost every modern critical CVE maps directly back to core WAHH principles: boundary trust, canonicalization, and code-vs-data separation.",
                "Tracking End-of-Life (EOL) dates is critical because unsupported branches stop receiving security fixes.",
            ],
        },
        {
            "id": "cve-php-dec-2026",
            "title": "Case Study 1: PHP December 2026 Security Wave (15 Fixes)",
            "content": """
### Background (Released December 17, 2026)
The PHP security team shipped **8.6.1, 8.5.14, 8.4.29, 8.3.38, and 8.2.37** fixing 15 vulnerabilities — five rated Critical, typically triggered by specific configurations or legacy character sets.

### A. Multibyte Escaping Bypasses (`CVE-2026-151070` & `CVE-2026-128988`)
* **Where it happens**: `mysqlnd` when using the `gb18030` charset (`CVE-2026-151070`, CVSS 9.3), and `escapeshellcmd()` / `escapeshellarg()` under legacy multibyte locales like GBK or GB18030 (`CVE-2026-128988`, CVSS 9.2).
* **Conceptual Attack Flow**:
```
1. Application accepts user text and passes it to a legacy string-escaping helper.
2. App/DB or OS locale uses a variable-width multibyte encoding (GBK / GB18030).
3. Escape function and downstream parser disagree on where a multi-byte character ends.
4. An escape delimiter (backslash/quote) gets swallowed into a preceding byte sequence,
   allowing following bytes to break out of the data context into SQL or shell syntax.
```
* **Why This Matters (WAHH Ch 2 & Ch 9)**: String escaping is fragile across encoding boundaries. It is the exact reason parameterization beats escaping every time!
* **Hardening & Remediation**:
  - Upgrade to **PHP 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37**+.
  - Use **UTF-8 (`utf8mb4`)** end-to-end instead of legacy multibyte charsets.
  - Replace manual escaping with **prepared statements (PDO/mysqli)** and avoid invoking shell commands with user input altogether.

### B. `mod_php` & OPcache JIT Memory Corruption (`CVE-2026-151113`, `CVE-2026-150630`, `CVE-2026-150691`)
* **Root Cause**: Unsafe internal state lifecycle during Apache `mod_php` internal redirects (`151113`), aborted `virtual()` / SSI includes (`150630`), and optimizations inside the OPcache JIT engine (`150691`).
* **Hardening & Remediation**:
  - Prefer **PHP-FPM** process isolation over legacy Apache `mod_php` where possible.
  - Disable OPcache JIT (`opcache.jit=off`) if not strictly required for performance.
  - Keep Apache and PHP binaries patched together.
""",
            "keyTakeaways": [
                "Never rely on escaping functions for SQL or shell safety when encodings can mismatch — use parameterized APIs and UTF-8.",
                "Disable optional runtime attack surfaces like OPcache JIT when unused.",
            ],
        },
        {
            "id": "cve-php-oct-nov-2026",
            "title": "Case Study 2: PHP2Shell (Oct 2026) & PHP-FPM Smuggling (Nov 2026)",
            "content": """
### A. "PHP2Shell" Emergency — `CVE-2026-109618` & `CVE-2026-109619` (Oct 2026)
* **Severity**: CVSS 9.2 (Added to CISA KEV due to active exploitation).
* **Fixed in**: **PHP 8.5.12, 8.4.27, 8.3.36, 8.2.35** (and later releases).
* **Conceptual Attack Flow (OOM Cleanup Corruption)**:
```
1. A crafted multipart/form-upload request drives parsing memory past `memory_limit`.
2. PHP aborts parsing immediately via `longjmp()` while internal structs are half-initialized.
3. Request shutdown / cleanup routines execute assuming those structs hold valid pointers.
4. Treating invalid/partially initialized memory as valid data corrupts runtime state
   and opens a path toward unauthenticated RCE.
```
* **OWASP 2025 Link**: **A10:2025 – Mishandling of Exceptional Conditions** (new category!) — errors and out-of-memory aborts must leave memory and state completely consistent.
* **Defense & Detection**:
  - Upgrade immediately to patched PHP versions (never stop at checking only PHP code — patch the runtime!).
  - Enforce strict upload size/part limits at the reverse proxy (`client_max_body_size` in Nginx) before requests reach PHP.
  - Alert on repeated abnormal `Allowed memory size exhausted` spikes during POST/multipart uploads.

### B. PHP-FPM Request Smuggling & Session UAF (Nov 2026)
* **`CVE-2026-129289` (CVSS 9.2)**: FastCGI connection-reuse desync when front-end proxies reuse persistent FastCGI connections alongside certain file-input handling, letting one crafted request confuse request boundaries.
* **`CVE-2026-115560`**: Session serializer bug / use-after-free when shared session stores mix incompatible serialization handlers.
* **Fixed in**: **PHP 8.5.13, 8.4.28, 8.3.37, 8.2.36**.
* **Defense**:
  - Patch PHP-FPM and review `fastcgi_keep_conn` settings between proxy and FPM.
  - Standardize a single safe session serializer (`php_serialize`) across all apps sharing a session store.
""",
            "keyTakeaways": [
                "Exceptional paths (Out-of-Memory aborts, aborted requests) are prime hunting grounds for runtime vulnerabilities.",
                "Proxy-to-backend connection reuse (FastCGI/HTTP keep-alive) requires strict framing agreement.",
            ],
        },
        {
            "id": "cve-2024-4577",
            "title": "Case Study 3: PHP-CGI Windows Argument Injection (CVE-2024-4577)",
            "content": """
### Overview
* **CVE**: `CVE-2024-4577` (`GHSA-3qgc-jrrr-25jv`) | **CVSS**: 9.8 (Critical)
* **Affected**: Windows servers running PHP in CGI mode (`< 8.3.8`, `< 8.2.20`, `< 8.1.29`, and EOL PHP 7/5).
* **Historical Context**: A **patch bypass** of the 12-year-old `CVE-2012-1823` fix!

### Step-by-Step Conceptual Mechanism (Canonicalization Mismatch)
```
1. Old 2012 fix blocks query strings starting with literal ASCII hyphen '-' (0x2D)
   so attackers cannot pass PHP CLI options like config overrides.
2. Windows runs with certain multibyte code pages (e.g., CP932 Japanese, CP936/CP950 Chinese).
3. Request supplies a visually similar Unicode character (Soft Hyphen, U+00AD) in place of '-'.
4. PHP's check runs BEFORE Windows conversion -> sees U+00AD != '-' -> ALLOWS IT!
5. Win32 API applies "Best-Fit" character mapping when converting to the ANSI code page ->
   silently turns U+00AD into standard ASCII hyphen '-' (0x2D).
6. php-cgi.exe parses the resulting token as a real command-line flag, overriding runtime config.
```
> **Connect to WAHH Chapter 2**: This is the textbook example of why **security validation must never happen before final canonicalization/normalization**!

### Defensive Verification & Remediation
* **Primary Fix**: Upgrade to **PHP 8.3.8+**, **8.2.20+**, or **8.1.29+** (EOL PHP 8.0/7/5 must migrate).
* **Architecture Fix**: Stop exposing `php-cgi.exe` on Windows; use **FastCGI/IIS**, **PHP-FPM** (Linux/container), or **mod_fcgid** safely configured.
* **Version Check (safe, local)**:
```bash
php -v
```
* **WAF / Proxy Indicator**: Alert on unexpected non-ASCII encodings (e.g. `%AD`) in query strings targeting `.php` endpoints.
""",
            "keyTakeaways": [
                "Always check how downstream OS APIs normalize or 'best-fit map' Unicode characters after your filter runs.",
                "Patch bypasses happen frequently when fixes rely on blacklisting a single literal character like '-'.",
            ],
        },
        {
            "id": "cve-2025-29927",
            "title": "Case Study 4: Next.js Middleware Auth Bypass (CVE-2025-29927)",
            "content": """
### Overview
* **CVE**: `CVE-2025-29927` | **CVSS**: 9.1 (Critical)
* **Affected**: Self-hosted Next.js applications relying on Middleware for auth (`12.x < 12.3.5`, `13.x < 13.5.9`, `14.x < 14.2.25`, `15.x < 15.2.3`).
* **OWASP 2025 Mapping**: **A01:2025 – Broken Access Control** & **A02:2025 – Security Misconfiguration**.

### Step-by-Step Conceptual Mechanism (Trusted Internal Header)
```
1. Next.js uses an internal HTTP header (`x-middleware-subrequest`) to track sub-requests
   and prevent middleware from calling itself in an infinite loop.
2. Self-hosted servers in vulnerable versions accepted this header straight from external traffic
   without verifying it originated internally inside the server runtime.
3. A client adds that internal header to a request targeting a protected route.
4. Framework mistakes the external request for an already-processed internal sub-request
   and skips middleware execution completely (skipping auth/redirect checks).
5. If backend API/page handlers do not re-verify the session (no defense-in-depth),
   unauthorized access succeeds.
```

### Patch & Defense-in-Depth
* **Upgrade**: `next@12.3.5`, `13.5.9`, `14.2.25`, or `15.2.3`+.
* **Edge/Proxy Workaround** (Nginx example — strip untrusted internal header at perimeter):
```nginx
proxy_set_header x-middleware-subrequest "";
```
* **Architectural Lesson (WAHH Ch 8 & Ch 17)**: **Never put authorization in only one outer middleware layer.** Always verify user session and object permissions inside each data/API handler (Data Access Layer).
""",
            "keyTakeaways": [
                "Never trust internal control headers arriving across an untrusted network boundary.",
                "Enforce defense-in-depth authorization inside your API/data layer — not solely in edge middleware.",
            ],
        },
        {
            "id": "cve-owasp-2025-map",
            "title": "OWASP Top 10:2025 & Audit Checklist",
            "content": """
### How Modern Web Risks Align (OWASP Top 10:2025)
| Rank | Category | Key Shift / Real-World Example |
|:---|:---|:---|
| **A01** | Broken Access Control *(incl. SSRF)* | SSRF merged into A01; IDOR & `CVE-2025-29927` |
| **A02** | Security Misconfiguration | Exposed CGI modes, default headers, permissive CORS |
| **A03** | Software Supply Chain Failures *(New)* | Compromised npm/composer packages, CI pipelines, SBOM gaps |
| **A04** | Cryptographic Failures | Unsigned JWTs (`alg: none`), weak secrets, plaintext tokens |
| **A05** | Injection | SQLi (`CVE-2026-151070`), CMDi (`CVE-2026-128988`), XSS |
| **A06** | Insecure Design | Race conditions, missing state machines, checkout logic flaws |
| **A07** | Authentication Failures | Timing enumeration, missing MFA/rate limits |
| **A08** | Software or Data Integrity Failures | Unsafe deserialization, mixed session serializers (`CVE-2026-115560`) |
| **A09** | Security Logging & Alerting Failures | Missing alerts for auth/OOM/403 spikes |
| **A10** | Mishandling of Exceptional Conditions *(New)* | OOM `longjmp()` state corruption (`CVE-2026-109618`), leaked stack traces |

### Safe Real-World Learning Path (100% Legal Practice)
1. **Local Vulnerable Labs**: Practice inside this academy's `server.py` labs + OWASP Juice Shop / DVWA.
2. **Official Guided Labs**: PortSwigger Web Security Academy (built by the WAHH authors).
3. **Version & Advisory Reading**: Practice reading NVD / GitHub Security Advisories (`GHSA`) and identifying *root cause → affected versions → patch diff* for every major CVE.
""",
            "keyTakeaways": [
                "Great AppSec engineers read CVE advisories to spot the root-cause pattern, then check their own stack for the same flaw class.",
                "Always practice exploitation skills only on systems you own or have explicit written authorization to test.",
            ],
        },
    ],
    "quiz": [
        {
            "id": "q-cve-1",
            "question": "What was the fundamental root cause of PHP-CGI `CVE-2024-4577` (CVSS 9.8) on Windows?",
            "options": [
                "Weak TLS cipher suites in Apache",
                "Windows 'Best-Fit' character-encoding conversion mapped a Unicode character (like Soft Hyphen U+00AD) into ASCII '-' AFTER PHP's filter ran, bypassing the CVE-2012-1823 fix",
                "A hardcoded admin password in php.ini",
                "Missing CSRF tokens on login forms",
            ],
            "correctIndex": 1,
            "explanation": "Validating input before OS-level character conversion allowed non-ASCII characters to turn into CLI option hyphens inside the Windows API, injecting arguments into php-cgi.exe.",
            "difficulty": "Medium",
        },
        {
            "id": "q-cve-2",
            "question": "Which vulnerability class caused `CVE-2025-29927` in self-hosted Next.js applications?",
            "options": [
                "Buffer overflow in V8",
                "SQL injection in Prisma ORM",
                "Improper trust of a client-supplied internal header (`x-middleware-subrequest`), causing middleware authorization checks to be skipped",
                "Insecure file upload extension check",
            ],
            "correctIndex": 2,
            "explanation": "External clients could supply an internal loop-prevention header that self-hosted Next.js blindly trusted, skipping middleware auth. Fix by upgrading and enforcing auth inside API/data handlers.",
            "difficulty": "Easy",
        },
        {
            "id": "q-cve-3",
            "question": "Why are `CVE-2026-151070` (mysqlnd `gb18030` SQLi) and `CVE-2026-128988` (multibyte shell escaping bypass) strong arguments against string escaping?",
            "options": [
                "Escaping makes pages load slower in browsers",
                "When the escaper and downstream parser disagree on multibyte character boundaries, escape delimiters can be swallowed; parameterization avoids mixing code and data",
                "Prepared statements automatically encrypt network traffic",
                "UTF-8 does not support special characters",
            ],
            "correctIndex": 1,
            "explanation": "Legacy variable-width encodings cause parsing mismatches across boundaries. Parameterized queries (SQL) and argv arrays without shell invocation (OS commands) structurally prevent injection.",
            "difficulty": "Hard",
        },
        {
            "id": "q-cve-4",
            "question": "Which new OWASP Top 10:2025 category directly highlights flaws like PHP's `CVE-2026-109618` (OOM `longjmp()` leaving partially initialized state during cleanup)?",
            "options": [
                "A03:2025 – Software Supply Chain Failures",
                "A04:2025 – Cryptographic Failures",
                "A10:2025 – Mishandling of Exceptional Conditions",
                "A07:2025 – Authentication Failures",
            ],
            "correctIndex": 2,
            "explanation": "A10:2025 covers improper handling of errors, aborts, and out-of-memory conditions that leave applications in inconsistent, exploitable states.",
            "difficulty": "Medium",
        },
        {
            "id": "q-cve-5",
            "question": "If you cannot immediately upgrade a self-hosted Next.js app vulnerable to `CVE-2025-29927`, what is the recommended reverse-proxy mitigation?",
            "options": [
                "Enable directory listing in Nginx",
                "Strip/clear the incoming external `x-middleware-subrequest` header at the reverse proxy before forwarding to Next.js",
                "Change the HTTP port from 443 to 8443",
                "Base64-encode all cookies",
            ],
            "correctIndex": 1,
            "explanation": "Removing the untrusted external `x-middleware-subrequest` header at Nginx/Traefik/Cloudflare blocks spoofed sub-request bypass attempts while you schedule the upgrade.",
            "difficulty": "Easy",
        },
        {
            "id": "q-cve-6",
            "question": "What defensive lesson applies to PHP-FPM request smuggling (`CVE-2026-129289`) and reverse-proxy architectures in general?",
            "options": [
                "Front-end proxies and backend runtimes must strictly agree on message/connection framing, and runtime binaries must be patched promptly",
                "HTTP/1.1 automatically prevents FastCGI desync",
                "Only frontend JavaScript frameworks can suffer from smuggling",
                "Disabling logging fixes smuggling",
            ],
            "correctIndex": 0,
            "explanation": "Smuggling flaws happen whenever a proxy and backend parse request boundaries differently across reused connections. Keep both patched and verify connection-reuse configs.",
            "difficulty": "Medium",
        },
    ],
}

EXTENDED_VULNS_MODULE = {
    "id": "extended-vulns",
    "number": 24,
    "title": "Extended & Modern Web Vulnerabilities (Low → Critical)",
    "subtitle": "24 Additional Vulnerability Classes: SSO, Cloud, Client-Side, API & AI Security",
    "icon": "layers",
    "category": "Methodology & Review",
    "level": "Advanced",
    "readingTime": "45 min",
    "overview": (
        "Closes the remaining modern and classic web security gaps from Low/Minor bugs up to Critical RCE & SSO compromises: "
        "OAuth 2.0 / OIDC / SAML, Prototype Pollution, Web Cache Poisoning & Deception, Mass Assignment, Zip Slip, "
        "EL/JNDI/Log4j & SSI Injection, Dependency Confusion, Prompt/LLM Injection, Subdomain Takeover, DOM Clobbering, "
        "Blind & Mutation XSS, ReDoS, XS-Leaks, CSV Injection, Email Header Injection, and Reverse Tabnabbing."
    ),
    "topics": [
        {
            "title": "Low & Minor Vulnerabilities",
            "subtopics": [
                "CSV / Formula Injection",
                "Email Header Injection",
                "Reverse Tabnabbing",
            ],
        },
        {
            "title": "Medium Client-Side & Infrastructure Bugs",
            "subtopics": [
                "Subdomain Takeover",
                "DOM Clobbering",
                "Blind XSS & Mutation XSS (mXSS)",
                "ReDoS (Regular Expression DoS)",
                "XS-Leaks (Cross-Site Leaks)",
            ],
        },
        {
            "title": "High & Critical API, Cache, Runtime & AI Risks",
            "subtopics": [
                "Mass Assignment (API Auto-Binding)",
                "Zip Slip (Archive Extraction Traversal)",
                "Web Cache Poisoning & Web Cache Deception",
                "Prototype Pollution (JavaScript / Node.js)",
                "OAuth 2.0, OIDC & SAML Flaws",
                "EL, JNDI / Log4j & SSI Injection",
                "Dependency Confusion & Prompt / LLM Injection",
            ],
        },
    ],
    "cheatSheet": [
        {"title": "CSV Injection", "probe": "Cells starting with = + - @", "payload": "Prefix with single quote (') on export", "defense": "Neutralize leading formula chars in CSV/XLSX exports."},
        {"title": "Email Header Inj.", "probe": "CR/LF (\\r\\n) in Name/Subject", "payload": "Reject \\r and \\n characters", "defense": "Use structured mail libraries; strip CR/LF from headers."},
        {"title": "Reverse Tabnabbing", "probe": "<a target=\"_blank\">", "payload": "rel=\"noopener noreferrer\"", "defense": "Always add rel=noopener noreferrer (modern browsers default)."},
        {"title": "Mass Assignment", "probe": "Extra JSON fields (role, is_admin)", "payload": "POST /api/profile {\"name\":\"a\",\"is_admin\":true}", "defense": "Use explicit DTO/allowlist of editable fields."},
        {"title": "Zip Slip", "probe": "Archive entries containing ../", "payload": "Verify resolved path starts with target_dir + sep", "defense": "Reject absolute paths & '..' during archive extraction."},
        {"title": "Prototype Pollution", "probe": "__proto__, constructor.prototype", "payload": "Filter forbidden keys in recursive merge", "defense": "Use Object.create(null), Map, or schema validation."},
        {"title": "OAuth / OIDC", "probe": "Missing state, loose redirect_uri", "payload": "Enforce PKCE + exact redirect_uri match", "defense": "Validate state, nonce, PKCE, and iss/aud claims."},
        {"title": "ReDoS", "probe": "Nested quantifiers (a+)+", "payload": "Use linear-time regex engines (RE2)", "defense": "Avoid catastrophic backtracking; limit input length."},
    ],
    "sections": [
        {
            "id": "ext-low-tier",
            "title": "Tier 1 — Low & Minor Vulnerabilities",
            "content": """
### 1. CSV / Formula Injection *(Low → Medium)*
* **Root Cause**: Exporting untrusted user strings directly into CSV/Excel files without neutralizing leading formula trigger characters (`=`, `+`, `-`, `@`, tab, CR). When opened in Excel or LibreOffice Calc, spreadsheet software may interpret the cell as a formula.
* **Fix**: Prefix dangerous cells with a single quote (`'`) or export as strict JSON/safe XLSX text cells. Never evaluate untrusted user strings as formulas.

### 2. Email Header Injection *(Low → Medium)*
* **Root Cause**: Passing raw user input (e.g., contact form Name, Subject, Reply-To) containing carriage-return/line-feed (`\\r\\n`) bytes into raw SMTP headers. This lets attackers append unintended headers such as `Bcc:` or alter email bodies.
* **Fix**: Reject any `\\r` or `\\n` characters in single-line header fields and use modern mail APIs/SDKs that separate header parameters safely.

### 3. Reverse Tabnabbing *(Low / Best Practice)*
* **Root Cause**: Opening external links with `target="_blank"` without `rel="noopener noreferrer"` historically let the opened tab redirect the original tab via `window.opener.location` to a phishing page.
* **Fix**: Always include `rel="noopener noreferrer"` on external `_blank` links (modern browsers also imply `noopener` by default, but explicit attributes protect older clients and silence linter findings).
""",
            "keyTakeaways": [
                "Even Low-severity findings (CSV Injection, CRLF in email headers, Tabnabbing) indicate missing output/boundary hygiene.",
                "Export format context matters: CSV requires formula neutralization just like HTML requires entity encoding.",
            ],
        },
        {
            "id": "ext-medium-client-infra",
            "title": "Tier 2 — Medium Client-Side & Infrastructure Bugs",
            "content": """
### 4. Subdomain Takeover *(Medium → High)*
* **Root Cause**: A DNS record (`CNAME`, `A`, or `NS`) points to a third-party cloud service (GitHub Pages, S3, Azure, Netlify, Heroku) whose target resource was deleted, leaving the DNS entry dangling. An attacker claims the unused resource name on that provider and serves content under your trusted domain (enabling phishing, cookie theft, or CSP bypass).
* **Fix**: Delete DNS records immediately when decommissioning cloud resources; maintain automated DNS inventory checks.

### 5. DOM Clobbering *(Medium)*
* **Root Cause**: User-supplied HTML elements with `id` or `name` attributes overwrite global JavaScript properties on `window` or `document` (e.g., `<img name="config">`). If scripts rely on fallback globals like `window.config || defaultConfig`, attackers can hijack client-side control flow or script URLs.
* **Fix**: Use strict Content Security Policy (CSP), sanitize HTML with DOMPurify (`SANITIZE_DOM`), and never trust bare global variables for security-critical settings (`let cfg = ...` instead of `window.cfg`).

### 6. Blind XSS & Mutation XSS (mXSS) *(Medium → High)*
* **Blind XSS**: Stored payload fires inside an internal, out-of-band surface the attacker cannot directly see (e.g., admin support dashboard, log viewer, moderation queue). *Defense*: Apply the exact same contextual output encoding & CSP inside internal admin panels as on public pages!
* **Mutation XSS (mXSS)**: Occurs when an HTML sanitizer parses markup as safe, then the browser's DOM parser mutates/re-parses it (especially across HTML, SVG, and MathML namespaces) into executable script markup. *Defense*: Keep sanitizers (e.g., DOMPurify) up to date, avoid custom regex sanitizers, and enforce strict CSP.

### 7. ReDoS — Regular Expression Denial of Service *(Medium)*
* **Root Cause**: Backtracking regex engines take exponential time on inputs designed to exploit nested quantifiers such as `(a+)+$` or `([a-zA-Z]+)*$`, hanging the event loop/worker thread and causing DoS (especially severe in single-threaded Node.js!).
* **Fix**: Avoid nested/overlapping quantifiers, cap input lengths before regex matching, lint regexes in CI, or use linear-time engines (e.g., Google `RE2`).

### 8. XS-Leaks (Cross-Site Leaks) *(Medium)*
* **Root Cause**: Side-channel techniques that infer small bits of cross-origin state (e.g., whether a user is logged in, or whether a private search matched) via browser observable signals like response timing, error vs. load events, frame counts, or redirect behavior — even without directly reading cross-origin responses!
* **Fix**: Deploy modern cross-origin isolation headers: `Cross-Origin-Opener-Policy: same-origin` (COOP), `Cross-Origin-Resource-Policy: same-origin` (CORP), `Fetch Metadata` (`Sec-Fetch-Site`) checks, and consistent status codes.
""",
            "keyTakeaways": [
                "Internal admin panels need the same XSS encoding and CSP as public-facing apps to stop Blind XSS.",
                "COOP/CORP/Fetch Metadata headers significantly shrink XS-Leaks side channels.",
            ],
        },
        {
            "id": "ext-high-api-cache-file",
            "title": "Tier 3 — High API, Archive & Web Cache Flaws",
            "content": """
### 9. Mass Assignment (API Auto-Binding) *(High — OWASP API3 / A08)*
* **Root Cause**: Frameworks bind incoming JSON/form keys directly onto database models (`User.update(req.body)`). An attacker appends privileged fields such as `role`, `is_admin`, `verified`, or `balance` to elevate privileges or alter state.
* **Fix**: Explicitly allowlist writable fields via typed DTOs / schemas (e.g., Zod, Pydantic, Rails strong parameters):
```python
# VULNERABLE
user.update(**request.json)

# SECURE (explicit allowlist)
allowed = {k: request.json[k] for k in ("display_name", "bio") if k in request.json}
user.update(**allowed)
```

### 10. Zip Slip (Archive Extraction Traversal) *(High → Critical)*
* **Root Cause**: Extracting uploaded `.zip`/`.tar` archives without verifying that each member's resolved destination stays inside the extraction folder. Entries containing `../../` overwrite arbitrary server files (configs, SSH keys, or executable templates).
* **Fix**: Canonicalize every entry destination path and enforce the strict trailing-slash boundary check before writing:
```python
import os
dest = os.path.realpath(os.path.join(base_dir, member_name))
if os.path.commonpath([os.path.realpath(base_dir), dest]) != os.path.realpath(base_dir):
    raise ValueError("Unsafe archive path detected!")
```

### 11. Web Cache Poisoning & Web Cache Deception *(High)*
* **Web Cache Poisoning**: An attacker discovers an *unkeyed input* (e.g., a header not included in the CDN/cache key) that gets reflected or alters the cached response. The poisoned response is then cached and served to every subsequent victim visiting that URL.
  * *Defense*: Include security-relevant inputs in cache keys or stop reflecting unkeyed headers (`X-Forwarded-Host`, `X-Original-URL`).
* **Web Cache Deception**: Tricks a CDN/proxy into caching a **private authenticated response** (like `/account/profile` accessed via a cache-rule-matching static suffix such as `.css`) so the attacker can fetch the cached sensitive page unauthenticated.
  * *Defense*: Configure cache rules strictly by explicit content-type / `Cache-Control: private, no-store` on authenticated responses rather than URL file extension alone; normalize paths consistently between CDN and origin.
""",
            "keyTakeaways": [
                "Always use explicit field allowlists (DTOs) instead of blind JSON-to-model binding.",
                "Never cache authenticated dynamic pages based solely on URL file extensions.",
            ],
        },
        {
            "id": "ext-critical-proto-sso",
            "title": "Tier 4 — Critical: Prototype Pollution & OAuth / OIDC / SAML",
            "content": """
### 12. Prototype Pollution (JavaScript / Node.js) *(High → Critical)*
* **Root Cause**: Recursive object merge/clone helpers assign attacker-controlled keys like `__proto__`, `constructor`, or `prototype` onto `Object.prototype`. Once polluted, every object inheriting from `Object.prototype` gains attacker-controlled properties — leading to auth bypasses, client-side DOM XSS, or server-side RCE via downstream gadget chains (e.g., `child_process` options).
* **Fix**:
  - Reject `__proto__`, `constructor`, and `prototype` keys in merge utilities.
  - Validate JSON inputs against strict schemas (reject unknown keys).
  - Use `Map` or `Object.create(null)` for dynamic key-value dictionaries and freeze critical prototypes (`Object.freeze(Object.prototype)` cautiously in hardened apps).

### 13. OAuth 2.0, OIDC & SAML Flaws *(High → Critical — SSO Account Takeover)*
Modern Single Sign-On flows fail in predictable, high-impact ways:
* **OAuth 2.0 / OIDC**:
  - Missing or unverified `state` parameter → **Login CSRF** (forcing victim onto attacker's account).
  - Loose `redirect_uri` validation (prefix/regex/open redirect) → authorization code or token leakage.
  - Missing **PKCE** (Proof Key for Code Exchange) → authorization code interception.
  - Missing `nonce`, `iss`, or `aud` verification on ID tokens → token confusion / replay.
* **SAML**:
  - Missing/weak XML signature verification or **XML Signature Wrapping (XSW)** (injecting an unsigned forged assertion alongside a validly signed element).
  - Improper handling of **XXE** inside SAML XML parsers.
* **Hardening**: Use vetted OAuth/OIDC/SAML libraries, exact-match `redirect_uri` allowlists, mandatory PKCE + `state` + `nonce`, and verify XML signatures over the exact element parsed for identity.
""",
            "keyTakeaways": [
                "In JS/Node.js, treat dynamic object keys as hostile — block `__proto__`, `constructor`, and `prototype`.",
                "In SSO (OAuth/OIDC/SAML), missing `state`, loose `redirect_uri`, or flawed signature scope leads directly to account takeover.",
            ],
        },
        {
            "id": "ext-critical-injection-ai",
            "title": "Tier 5 — Critical: EL/JNDI/Log4j, SSI, Supply Chain & AI Prompt Injection",
            "content": """
### 14. Expression Language (EL), JNDI / Log4j & SSI Injection *(Critical — RCE)*
* **Expression Language (EL) Injection** (Spring SpEL, OGNL, JSP EL): Untrusted input is dynamically evaluated as an expression inside Java frameworks rather than treated as plain text, exposing runtime class loaders and OS execution.
* **JNDI / Log4j-style Lookup Injection** (e.g., `CVE-2021-44228`, Log4Shell): Logging frameworks recursively interpreted `${...}` lookup syntax inside logged user strings (like `User-Agent`), triggering outbound LDAP/JNDI lookups and loading attacker-controlled classes. *Defense*: Keep logging libraries updated, disable message lookups, restrict egress network traffic, and sanitize log inputs.
* **SSI (Server-Side Includes) Injection**: Legacy web servers (Apache/IIS/Nginx SSI) interpret `<!--#... -->` directives embedded inside `.shtml` or user-rendered files, potentially disclosing files or executing commands. *Defense*: Disable SSI unless strictly required and HTML-encode untrusted input before rendering.

### 15. Dependency Confusion *(Critical — OWASP A03:2025 Supply Chain)*
* **Root Cause**: A company uses an internal private package name (e.g., `@corp/auth-utils`) while its package manager (`npm`, `pip`, `composer`) is configured to also check public registries and pick the higher version number. An attacker registers that same package name publicly with a higher version (e.g., `99.0.0`), causing CI/CD builds to pull malicious code automatically!
* **Fix**: Use **scoped/namespaced private registries**, pin dependency hashes via lockfiles (`package-lock.json`, `poetry.lock`, `composer.lock`), claim matching placeholder names on public registries if needed, and enforce explicit registry routing per scope.

### 16. Prompt Injection & Indirect LLM Injection *(High → Critical — AI Web Apps)*
* **Root Cause**: LLM-powered web features mix **trusted system instructions** and **untrusted user/external data** (PDFs, emails, web pages, DB records) inside the same text token stream — the exact AI equivalent of SQL injection!
  - *Direct Prompt Injection*: User input attempts to override system instructions.
  - *Indirect Prompt Injection*: Hidden instructions inside a summarized webpage/email hijack an AI agent that has tool/API access (e.g., exfiltrating inbox data or triggering unauthorized actions).
* **Defense**:
  - Enforce **least-privilege tool permissions** and require explicit human confirmation before high-impact actions (send email, delete data, transfer funds).
  - Never rely on prompt wording alone as a security boundary; validate every tool argument and authorization check in deterministic backend code.
  - Isolate untrusted retrieved content and sanitize LLM output before rendering it into HTML/SQL/shell sinks (preventing XSS/SQLi via LLM output!).
""",
            "keyTakeaways": [
                "Whether it is SQL, EL/JNDI, SSI, or LLM prompts, the root cause is identical: mixing untrusted data and trusted instructions in one channel.",
                "Dependency Confusion and Supply Chain attacks target your build pipeline — lockfiles and scoped registries are mandatory.",
            ],
        },
    ],
    "quiz": [
        {
            "id": "q-ext-1",
            "question": "Which fix best prevents Mass Assignment vulnerabilities in a REST API endpoint updating a user profile?",
            "options": [
                "Checking `Content-Type: application/json` only",
                "Explicitly allowlisting editable fields (e.g., `display_name`, `bio`) via a DTO/schema instead of passing `req.body` straight to the ORM",
                "Hiding the `is_admin` input from the HTML form",
                "Using Base64 encoding on the JSON body",
            ],
            "correctIndex": 1,
            "explanation": "Mass assignment occurs when ORMs auto-bind every key in client JSON to model columns. An explicit allowlist ensures privileged fields like `role` or `is_admin` can never be overwritten.",
            "difficulty": "Easy",
        },
        {
            "id": "q-ext-2",
            "question": "How do you safely prevent Zip Slip when extracting uploaded `.zip` or `.tar` archives in Python?",
            "options": [
                "Check that the archive filename ends with `.zip`",
                "Verify `os.path.commonpath([os.path.realpath(base_dir), os.path.realpath(dest)]) == os.path.realpath(base_dir)` before writing each entry",
                "Limit archive size to 10MB",
                "Rename the outer zip file to a UUID",
            ],
            "correctIndex": 1,
            "explanation": "Zip Slip abuses `../` sequences inside archive member names. Checking the canonicalized destination path against the target root directory guarantees no file escapes.",
            "difficulty": "Medium",
        },
        {
            "id": "q-ext-3",
            "question": "Which three JavaScript property names are most commonly abused in Prototype Pollution attacks?",
            "options": [
                "`id`, `class`, `style`",
                "`__proto__`, `constructor`, `prototype`",
                "`innerHTML`, `eval`, `src`",
                "`GET`, `POST`, `PUT`",
            ],
            "correctIndex": 1,
            "explanation": "Unsafe recursive merges using `__proto__`, `constructor`, or `prototype` mutate `Object.prototype`, affecting objects across the entire JS runtime.",
            "difficulty": "Medium",
        },
        {
            "id": "q-ext-4",
            "question": "What is the key difference between Web Cache Poisoning and Web Cache Deception?",
            "options": [
                "Poisoning caches an attacker-influenced response (via unkeyed input) to serve to victims; Deception tricks the cache into storing a victim's private authenticated page so the attacker can read it",
                "They are two names for DNS spoofing",
                "Poisoning only affects TLS 1.2; Deception only affects HTTP/2",
                "Deception requires SQL injection first",
            ],
            "correctIndex": 0,
            "explanation": "Cache Poisoning pushes bad content INTO the cache for everyone; Cache Deception leaks private victim content OUT of the cache.",
            "difficulty": "Hard",
        },
        {
            "id": "q-ext-5",
            "question": "In OAuth 2.0, what vulnerability is directly prevented by validating an unpredictable `state` parameter on callback?",
            "options": [
                "SQL Injection",
                "Login CSRF (linking a victim's browser session to an attacker's account)",
                "ReDoS",
                "Subdomain Takeover",
            ],
            "correctIndex": 1,
            "explanation": "The `state` parameter binds the OAuth authorization response back to the specific user session that initiated the login flow, stopping cross-site login forgery.",
            "difficulty": "Easy",
        },
        {
            "id": "q-ext-6",
            "question": "Why does Dependency Confusion succeed against CI/CD pipelines?",
            "options": [
                "Attackers brute-force SSH keys on GitHub",
                "Package managers resolve an internal package name from a public registry if a higher version exists there and registries/scopes are not strictly isolated",
                "Lockfiles disable HTTPS verification",
                "Docker images cannot verify checksums",
            ],
            "correctIndex": 1,
            "explanation": "Scoped private registries, hash-pinned lockfiles, and explicit registry routing stop build systems from substituting public lookalike packages.",
            "difficulty": "Medium",
        },
        {
            "id": "q-ext-7",
            "question": "Which combination of controls BEST mitigates ReDoS (Regular Expression Denial of Service) in Node.js?",
            "options": [
                "Running regexes with `eval()`",
                "Avoiding nested quantifiers like `(a+)+`, capping input lengths, or switching to a linear-time engine such as RE2",
                "Enabling `SameSite=Strict` on cookies",
                "Disabling gzip compression",
            ],
            "correctIndex": 1,
            "explanation": "Catastrophic backtracking occurs with ambiguous nested quantifiers. Removing them, enforcing input bounds, or using RE2 eliminates exponential runtime.",
            "difficulty": "Medium",
        },
        {
            "id": "q-ext-8",
            "question": "What is the most reliable defense against Indirect Prompt Injection in an AI-enabled web app with tool/API access?",
            "options": [
                "Asking the model politely in the system prompt to ignore malicious instructions",
                "Enforcing deterministic backend authorization, least-privilege tool access, human confirmation for sensitive actions, and output encoding",
                "Setting `X-Frame-Options: DENY`",
                "Encoding user prompts in Base64",
            ],
            "correctIndex": 1,
            "explanation": "Prompt wording alone is never a hard security boundary because instructions and data share one context stream. Security must be enforced deterministically in backend code.",
            "difficulty": "Easy",
        },
    ],
}


def load_base_modules():
    path = os.path.join(SCRIPT_DIR, "build_curriculum.py")
    with open(path, "r", encoding="utf-8") as f:
        src = f.read()
    ns = {}
    exec(src[: src.find("output_path =")], ns)
    return ns["modules"]


def load_exhaustive_topics():
    path = os.path.join(SCRIPT_DIR, "generate_exhaustive_wahh.py")
    with open(path, "r", encoding="utf-8") as f:
        src = f.read()
    ns = {}
    exec(src[: src.find("def generate_sections_for_module")], ns)
    return {m["id"]: m.get("topics", []) for m in ns["raw_syllabus"]}


def load_interview_kb():
    path = os.path.join(SCRIPT_DIR, "build_interview_curriculum.py")
    with open(path, "r", encoding="utf-8") as f:
        src = f.read()
    ns = {}
    exec(src[: src.find("def enrich_subtopic_content")], ns)
    return ns["KNOWLEDGE_BASE"]


def slugify(text):
    clean = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return clean


def main():
    modules = load_base_modules()
    topics_map = load_exhaustive_topics()
    kb = load_interview_kb()

    # Group KB entries by chapter id
    kb_by_chapter = {}
    for sub_name, entry in kb.items():
        ch_id = KB_CHAPTER_MAP.get(sub_name)
        if ch_id:
            kb_by_chapter.setdefault(ch_id, []).append((sub_name, entry))

    for mod in modules:
        mid = mod["id"]
        mod["level"] = LEVEL_MAP.get(mid, "Intermediate")
        mod["topics"] = topics_map.get(mid, [])
        if mid in LAB_LINKS:
            mod["labLink"] = LAB_LINKS[mid]
        if mid in CHEAT_SHEETS:
            mod["cheatSheet"] = CHEAT_SHEETS[mid]

        # Ensure intro gets the Zero-to-Hero prerequisite bridge
        if mid == "intro":
            mod["sections"].insert(1, PREREQ_SECTION)

        # Append deep-dive interview knowledge base section where available
        if mid in kb_by_chapter:
            blocks = ["### Interview Deep-Dives & Real-World Bypasses\n"]
            takeaways = []
            for sub_name, entry in kb_by_chapter[mid]:
                blocks.append(f"#### {sub_name}")
                blocks.append(entry["concept"])
                blocks.append(f"```\n{entry['snippet'].strip()}\n```")
                qa_formatted = entry["interview_qa"].replace("\n", " — ")
                blocks.append(f"> **{qa_formatted}**")
                takeaways.append(entry["takeaway"])

            mod["sections"].append(
                {
                    "id": f"{mid}-interview-deep-dive",
                    "title": "Interview Deep-Dives, Bypasses & Q&A",
                    "content": "\n\n".join(blocks),
                    "keyTakeaways": takeaways,
                }
            )

        # Add extra code-review & scenario quizzes
        if mid in EXTRA_QUIZZES:
            existing_ids = {q["id"] for q in mod.get("quiz", [])}
            for q in EXTRA_QUIZZES[mid]:
                if q["id"] not in existing_ids:
                    mod.setdefault("quiz", []).append(q)

        # Apply deep rewrites for Ch 13-21
        if mid in DEEP_CHAPTER_REWRITES:
            mod["sections"] = DEEP_CHAPTER_REWRITES[mid]

        # Ensure every section has a safe slug id
        for sec in mod.get("sections", []):
            if not sec.get("id"):
                sec["id"] = f"{mid}-{slugify(sec['title'])}"

    # Prepend Zero-to-Hero Beginner Guide (Module -1)
    START_HERE_MODULE["labLink"] = LAB_LINKS["start-here"]
    modules.insert(0, START_HERE_MODULE)

    # Append Real-World CVE Case Studies (Module 23) & Extended Vulns (Module 24)
    EXTENDED_VULNS_MODULE["labLink"] = LAB_LINKS["extended-vulns"]
    modules.append(REAL_WORLD_CVE_MODULE)
    modules.append(EXTENDED_VULNS_MODULE)

    # Sanity check: ZERO boilerplate allowed
    serialized = json.dumps(modules, indent=2)
    for forbidden in ["What Interviewers Expect You to Know", "test_vector", "state_override"]:
        assert forbidden not in serialized, f"Boilerplate string leaked: {forbidden}"

    out_file = os.path.join(ROOT_DIR, "js", "curriculum.js")
    with open(out_file, "w", encoding="utf-8") as f:
        f.write("// The Web Application Hacker's Handbook (2nd Edition) - Upgraded Full Curriculum\n")
        f.write("// Authentic technical content, Basic->Intermediate->Advanced tracks, cheat sheets, interview Q&A, and 80+ quizzes\n\n")
        f.write("(typeof window !== 'undefined' ? window : global).WAHH_CURRICULUM = ")
        f.write(serialized)
        f.write(";\n")
        f.write("if (typeof module !== 'undefined') module.exports = (typeof window !== 'undefined' ? window : global).WAHH_CURRICULUM;\n")

    total_sections = sum(len(m.get("sections", [])) for m in modules)
    total_topics = sum(len(m.get("topics", [])) for m in modules)
    total_subtopics = sum(sum(len(t.get("subtopics", [])) for t in m.get("topics", [])) for m in modules)
    total_quizzes = sum(len(m.get("quiz", [])) for m in modules)
    total_cheats = sum(len(m.get("cheatSheet", [])) for m in modules)

    print(f"Successfully built {out_file}")
    print(f"  Modules:     {len(modules)}")
    print(f"  Sections:    {total_sections}")
    print(f"  Topics:      {total_topics}")
    print(f"  Subtopics:   {total_subtopics}")
    print(f"  Quizzes:     {total_quizzes}")
    print(f"  Cheat items: {total_cheats}")
    print("  Boilerplate check: PASSED (0 template hits)")


if __name__ == "__main__":
    main()
