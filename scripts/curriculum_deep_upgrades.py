"""
Zero-to-Hero Beginner Crash Course (Module -1: Start Here)
+ Deep Technical Rewrites for Chapters 13 through 21.
"""

START_HERE_MODULE = {
    "id": "start-here",
    "number": -1,
    "title": "Start Here: Zero-to-Hero Beginner Guide",
    "subtitle": "HTML, JS, SQL, HTTP, Terminal & Simple Glossary (For Absolute Beginners)",
    "icon": "rocket",
    "category": "Orientation",
    "level": "Basic",
    "readingTime": "25 min",
    "overview": (
        "Starting from zero? No problem! This beginner crash course explains how the web works, "
        "HTML/JS/SQL basics, terminal and curl commands, and a simple plain-English glossary — "
        "so you can easily understand every chapter from Chapter 1 onward."
    ),
    "topics": [
        {
            "title": "Absolute Beginner Foundations",
            "subtopics": [
                "How the Web Works (Restaurant Analogy)",
                "HTML & DOM Basics (Why XSS Works)",
                "JavaScript & DevTools Console",
                "SQL Basics (Why SQL Injection Works)",
                "Linux Terminal & cURL Essentials",
                "Simple Security Glossary (Easy English)",
            ],
        }
    ],
    "cheatSheet": [
        {"title": "Inspect Network", "probe": "Press F12 in Browser", "payload": "Open Network tab -> click any request", "defense": "Always check Headers, Payload, and Response."},
        {"title": "Basic cURL GET", "probe": "Terminal HTTP test", "payload": "curl -v http://127.0.0.1:8080/api/health", "defense": "Shows raw HTTP status, headers, and JSON body."},
        {"title": "Basic cURL POST", "probe": "Send JSON body", "payload": "curl -X POST -H \"Content-Type: application/json\" -d '{\"id\":2}' http://127.0.0.1:8080/api/lab/idor", "defense": "Core way to test APIs without a browser."},
        {"title": "Basic SQL", "probe": "Read rows from table", "payload": "SELECT username, role FROM users WHERE id = 1;", "defense": "Learn SELECT/WHERE/AND/OR/UNION before SQLi."},
    ],
    "sections": [
        {
            "id": "start-web-analogy",
            "title": "How the Web Works (Simple Restaurant Analogy)",
            "content": """
### Imagine a Restaurant:
* **You (Browser / Client)**: Customer who orders food.
* **Waiter (HTTP Request / Response)**: Carries your order to the kitchen and brings back food.
* **Kitchen (Web Server / Backend)**: Prepares your data using code (Python, PHP, Node.js).
* **Storage Room (Database / SQL)**: Keeps users, passwords, products, and orders.

```
[ Browser (You) ]  --- HTTP Request ("GET /profile?id=2") --->  [ Server (Kitchen) ]
                   <-- HTTP Response (200 OK, Alice's data) --         |
                                                               [ Database (SQL) ]
```

**The Core Idea of Web Hacking:**
You control the waiter (the HTTP request)! If you change `id=2` to `id=1` on the order slip (IDOR), or write extra instructions that confuse the chef (SQL Injection), and the kitchen does not check it — a **security bug** happens!

### First Step: HTTP Status Codes (Must Memorize)
| Code | Simple Meaning |
|:---|:---|
| `200 OK` | Request succeeded, server returned data. |
| `301 / 302` | Redirect — go to another URL. |
| `400 Bad Request` | Your input format was wrong. |
| `401 Unauthorized` | Server does not know WHO you are (please log in). |
| `403 Forbidden` | Server knows who you are, but says NO (not allowed!). |
| `404 Not Found` | That page or file does not exist. |
| `500 Server Error` | Backend crashed (often reveals bugs or database errors!). |
""",
            "keyTakeaways": [
                "HTTP is just plain text messages between your browser and a server — anyone can edit them.",
                "Never confuse `401` (not logged in) with `403` (logged in, not permitted).",
            ],
        },
        {
            "id": "start-html-js",
            "title": "HTML, DOM & JavaScript in 5 Minutes (Why XSS Happens)",
            "content": """
### What is HTML?
HTML builds the structure of a web page using **tags**:
```html
<h1>Welcome, Alice!</h1>
<input type="text" name="search" value="laptop">
<a href="https://example.com">Click Here</a>
```

### What is JavaScript (JS)?
JavaScript makes the page **interactive** — it runs **inside the user's browser**:
```html
<script>
  alert("Hello from JavaScript!");
</script>
```

### Why Does XSS Happen?
Suppose a website greets you with `<h1>Welcome, [YOUR NAME]</h1>`.
If you type `Alice`, the browser sees:
`<h1>Welcome, Alice</h1>` (safe text).

If the website pastes your input **without escaping `<` and `>`**, and you type `<script>alert(1)</script>`, the browser cannot tell what is the site's HTML and what is your input — so it **runs your JavaScript**! That's **Cross-Site Scripting (XSS)**.

### Try It Right Now (Safe!)
1. Press `F12` in your browser → open the **Console** tab.
2. Type `document.title` and hit Enter → you just read the page's DOM!
3. Type `2 + 2` → JavaScript runs right in your browser.
""",
            "keyTakeaways": [
                "XSS happens whenever user input is treated as HTML/JavaScript code instead of plain text.",
                "Press `F12` (DevTools) often — Network & Console tabs are your #1 free hacking tools.",
            ],
        },
        {
            "id": "start-sql-basics",
            "title": "SQL Basics in 5 Minutes (Why SQL Injection Happens)",
            "content": """
### What is a Database Table?
Think of an Excel sheet named **`users`**:
| id | username | password | role |
|:---|:---|:---|:---|
| 1 | admin | secret123 | admin |
| 2 | alice | alice2026 | user |

### 4 SQL Queries You Must Know
```sql
-- 1. Read all columns for a user
SELECT * FROM users WHERE username = 'alice';

-- 2. Check BOTH conditions (AND)
SELECT * FROM users WHERE username = 'alice' AND password = 'alice2026';

-- 3. Combine two SELECT queries (UNION — same number of columns!)
SELECT title, price FROM products
UNION
SELECT username, role FROM users;

-- 4. Comments in SQLite / MySQL ignore the rest of the line
SELECT * FROM users WHERE username = 'admin' -- ' AND password = 'wrong';
```

### Why Does SQL Injection (SQLi) Happen?
If a developer builds a query by **gluing strings together** (`"... WHERE username = '" + userInput + "'"`), an attacker's single quote `'` closes the text early and `--` comments out the password check!
**Fix**: Always use **Parameterized Queries** (`WHERE username = ?`) so the database never runs user text as SQL commands.
""",
            "keyTakeaways": [
                "Single quote `'` breaks out of SQL text strings; `--` comments out the rest of the line.",
                "Practice this immediately inside **Live Labs → Lab 1: SQL Injection**!",
            ],
        },
        {
            "id": "start-terminal-curl",
            "title": "Terminal, cURL & Your First Lab Practice Loop",
            "content": """
### 6 Basic Terminal Commands (Windows PowerShell / Linux)
| Command | What It Does |
|:---|:---|
| `ls` (or `dir`) | List files in the current folder |
| `cd folder` | Move into a folder |
| `cat file.txt` | Print text inside a file |
| `pwd` | Show which folder you are currently inside |
| `python server.py` | Start this academy's local lab server |
| `curl -s http://...` | Send a raw HTTP request & print the response |

### Your Beginner Practice Checklist (Start Easy!)
1. Start the server: `python server.py` and open `http://127.0.0.1:8080`.
2. Go to **Live Labs** tab → solve **Lab 1 (SQLi)** on Easy → copy the `FLAG{...}` string.
3. Paste it into the **CTF Flag Submission** box at the top of Live Labs to earn your first **+100 pts**!
4. Next, try **Lab 4 (IDOR)**, **Lab 3 (Path Traversal)**, **Lab 2 (XSS)**, and then the harder labs (`Auth`, `Logic`, `SSRF`, `Mass Assignment`).
5. Use **Hint 1 → Hint 2** before clicking **Solution** — struggling for 2 minutes builds real memory!
""",
            "keyTakeaways": [
                "Don't just read — run every lab on Easy → Medium → Hard → Patched to see both the attack and the fix.",
                "Use the CTF Flag Scoreboard in Live Labs to track your real hands-on progress (0/8 → 8/8).",
            ],
        },
        {
            "id": "start-glossary",
            "title": "Friendly Beginner Glossary (Simple English)",
            "content": """
| Term | Easy Explanation |
|:---|:---|
| **Vulnerability** | A mistake (flaw) in code or settings that lets someone misuse a website. |
| **Exploit / Payload** | The input or trick used to trigger a bug (for example, `' OR 1=1--`). |
| **Authentication (AuthN)** | Checking **WHO** you are (logging in with a username, password, or MFA). |
| **Authorization (AuthZ)** | Checking **WHAT** you are allowed to do (admin vs. normal user). |
| **Cookie / Session** | A small token saved in your browser that remembers you are logged in. |
| **Parameter** | A value sent inside a request (for example, in `?id=2`, `id` is the parameter). |
| **Sanitization / Encoding** | Turning risky characters (`<`, `>`, `'`) into safe plain text. |
| **Canonicalization** | Converting an encoded path or text (like `%2e%2e%2f`) into its real final form (`../`). |
| **Proxy (Burp Suite)** | A tool between your browser and the server that lets you pause and edit requests. |
| **CVSS Score** | A rating of how serious a bug is (`0.0` low to `9.0–10.0` critical). |
| **CVE** | The official ID number for a known public security bug (for example, `CVE-2024-4577`). |
| **Remediation / Patch** | The official update or safe code fix that closes a bug. |
""",
            "keyTakeaways": [
                "Whenever you hit an unfamiliar word in later chapters, press `Ctrl + K` to search it here.",
                "Once you finish this module, move straight to **Ch 1 → Ch 2 → Ch 3** using the Basic filter!",
            ],
        },
    ],
    "quiz": [
        {
            "id": "q-start-1",
            "question": "In the Restaurant analogy, which HTTP status code means 'I know who you are (logged in), but you are NOT allowed to enter the admin kitchen'?",
            "options": [
                "`200 OK`",
                "`401 Unauthorized`",
                "`403 Forbidden`",
                "`404 Not Found`",
            ],
            "correctIndex": 2,
            "explanation": "`401` means unauthenticated (missing/invalid login). `403 Forbidden` means authenticated, but lacking permission (authorization failure).",
            "difficulty": "Easy",
        },
        {
            "id": "q-start-2",
            "question": "Which SQL symbol ignores the rest of the query line in SQLite/MySQL (commonly used to skip password checks in SQLi)?",
            "options": [
                "`//`",
                "`--`",
                "`<>`",
                "`&&`",
            ],
            "correctIndex": 1,
            "explanation": "`--` starts a single-line SQL comment, causing the database to ignore trailing conditions like `AND password = '...'`.",
            "difficulty": "Easy",
        },
        {
            "id": "q-start-3",
            "question": "Why does Cross-Site Scripting (XSS) happen when a website reflects user input directly into HTML?",
            "options": [
                "Because HTTPS is turned off",
                "Because the browser cannot distinguish the website's own HTML/JS tags from unescaped user input",
                "Because SQL databases execute HTML",
                "Because cookies are too long",
            ],
            "correctIndex": 1,
            "explanation": "If `<`, `>`, and quotes are not encoded, the browser parses injected markup/scripts as real code inside the page.",
            "difficulty": "Easy",
        },
        {
            "id": "q-start-4",
            "question": "What is the main difference between Authentication and Authorization?",
            "options": [
                "Authentication checks WHO you are; Authorization checks WHAT you are allowed to do",
                "Authentication runs in CSS; Authorization runs in HTML",
                "They mean the exact same thing",
                "Authorization only checks password length",
            ],
            "correctIndex": 0,
            "explanation": "Authentication proves identity (login). Authorization verifies permissions on every requested resource and action.",
            "difficulty": "Easy",
        },
    ],
}


DEEP_CHAPTER_REWRITES = {
    "ch13": [
        {
            "id": "ch13-csrf-deep",
            "title": "Cross-Site Request Forgery (CSRF) — Attack & Defense",
            "content": """
### How CSRF Actually Works
Browsers automatically attach **cookies** (like session IDs) to every request going to `bank.example`, even when the request originates from `evil.example`.

```html
<!-- Victim visits evil.example while logged into bank.example -->
<form action="https://bank.example/transfer" method="POST" id="f">
  <input type="hidden" name="to" value="attacker">
  <input type="hidden" name="amount" value="5000">
</form>
<script>document.getElementById('f').submit();</script>
```

### Why It Succeeds
1. State-changing action relies **only** on cookies for authentication.
2. No unpredictable anti-CSRF token bound to the user's session.
3. Cookie lacks `SameSite=Lax` or `SameSite=Strict`.

### 3-Layer Defense
1. **Synchronizer Anti-CSRF Token**: Generate a CSPRNG token per session, embed in forms/headers (`X-CSRF-Token`), verify with constant-time compare (`hmac.compare_digest`).
2. **`SameSite` Cookies**: `Set-Cookie: sid=...; Secure; HttpOnly; SameSite=Lax` (or `Strict` for banking/admin).
3. **Origin / Referer Check**: Reject state-changing requests whose `Origin` does not match your allowlist. *(Also verify JSON APIs enforce `Content-Type: application/json` + CORS.)*
""",
            "keyTakeaways": [
                "Test CSRF by deleting the token parameter completely, sending an empty value, or swapping tokens from a second account.",
                "GET requests must NEVER change server state (transfers, deletes, email updates).",
            ],
        },
        {
            "id": "ch13-cors-clickjacking",
            "title": "CORS Misconfigurations, Clickjacking & Open Redirects",
            "content": """
### 1. CORS (Cross-Origin Resource Sharing) Flaws
**Same-Origin Policy (SOP)** blocks `evil.example` from reading `api.bank.example` responses — unless CORS headers explicitly relax it!
```http
# CRITICAL MISCONFIGURATION (reflects arbitrary Origin with credentials!)
Origin: https://evil.example
--->
Access-Control-Allow-Origin: https://evil.example
Access-Control-Allow-Credentials: true
```
* **Common Bypasses**:
  - Weak regex: `target.com.evil.com` or `eviltarget.com` matches `target.com`.
  - Allowing `Origin: null` (achievable from sandboxed `<iframe>`!).
* **Secure Fix**: Exact allowlist comparison against full origin (`scheme + host + port`). Never use `Allow-Credentials: true` with reflected or `null` origins.

### 2. Clickjacking (UI Redressing)
Attacker loads your page inside an invisible `<iframe>` (`opacity: 0`) aligned over a decoy button ("Win Free Prize!"). Clicking triggers your victim's real button (e.g., "Delete Account").
* **Fix**: Send both modern CSP and legacy header:
```http
Content-Security-Policy: frame-ancestors 'none';
X-Frame-Options: DENY
```

### 3. Open Redirects
Redirect endpoints like `/login?next=https://evil.example` enable realistic phishing and OAuth `redirect_uri` token theft.
* **Fix**: Allowlist relative paths starting with a single `/` (reject `//evil.example` and `\\\\evil.example`) or map redirect targets via server-side IDs.
""",
            "keyTakeaways": [
                "CORS is NOT a firewall — it only controls whether JavaScript on another origin can *read* the response.",
                "Always check `Origin: null` and prefix/suffix regex bugs when auditing CORS.",
            ],
        },
        {
            "id": "ch13-postmessage-sop",
            "title": "WebSockets, postMessage & Client-Side State Attacks",
            "content": """
### Cross-Window Messaging (`window.postMessage`)
Modern SPAs and embedded widgets communicate across iframes using `postMessage`.
```javascript
// VULNERABLE: never checks event.origin + writes to innerHTML!
window.addEventListener('message', (e) => {
  document.getElementById('chat').innerHTML = e.data;
});

// SECURE: strict origin check + safe textContent!
window.addEventListener('message', (e) => {
  if (e.origin !== 'https://trusted.example') return;
  document.getElementById('chat').textContent = String(e.data);
});
```

### Cross-Site WebSocket Hijacking (CSWSH)
WebSocket handshakes (`Upgrade: websocket`) are exempt from SOP preflight and send cookies automatically. If the server does not verify the `Origin` header on handshake, a malicious site can open an authenticated WebSocket on the victim's behalf.
* **Fix**: Strictly validate `Origin` during the HTTP Upgrade handshake and include a CSRF token in the handshake or initial auth frame.
""",
            "keyTakeaways": [
                "Every `postMessage` listener must validate `event.origin` AND use safe DOM sinks (`textContent`).",
                "Always validate the `Origin` header on WebSocket upgrade requests.",
            ],
        },
    ],
    "ch14": [
        {
            "id": "ch14-intruder-modes",
            "title": "Burp Intruder Attack Modes & Real-World Workflows",
            "content": """
### Choosing the Right Attack Mode
| Mode | Payload Sets | How Positions Fill | Best Real-World Use Case |
|:---|:---|:---|:---|
| **Sniper** | 1 | Inserts each payload into ONE position at a time | Fuzzing parameters, IDOR enumeration (`id=1..500`), single-user password guess |
| **Battering Ram** | 1 | Inserts the SAME payload into ALL positions simultaneously | Testing duplicate parameters or matching fields |
| **Pitchfork** | Multiple | Iterates payload sets in **parallel** (row 1+row 1, row 2+row 2) | Known `username:password` pairs (credential stuffing) or CSRF token pairing |
| **Cluster Bomb** | Multiple | Tests **every combination** (Cartesian product) | Small username list × common password list |

### Spotting Interesting Responses (Not Just Status Code!)
Never sort Intruder results by HTTP status alone — always inspect:
1. **Response Length** (a 12-byte difference often means valid username or true blind SQLi!).
2. **Response Time** (timing side-channel for bcrypt enumeration or time-based blind SQLi).
3. **Grep - Match / Grep - Extract** (extract CSRF tokens, error keywords, or `FLAG{`).

### Handling CSRF Tokens & Sessions Automatically
When fuzzing a protected endpoint, configure **Burp Session Handling Rules + Macros**:
1. Macro runs `GET /form` to grab a fresh CSRF token.
2. Session rule automatically injects that token into the next Intruder/Repeater request.
""",
            "keyTakeaways": [
                "Pitchfork runs lists side-by-side; Cluster Bomb tests every possible combination.",
                "Always watch response length and response time — not just HTTP 200 vs 403.",
            ],
        },
        {
            "id": "ch14-rate-limit-testing",
            "title": "Bypassing Naive Automation Defenses & Safe Fuzzing",
            "content": """
### Responsible Fuzzing Principles
* Always stay inside **authorized scope** and throttle requests (`threads=1–5`) so you do not cause Denial of Service (DoS) on staging or production systems.
* Run destructive tests (`DELETE`, password resets, payment calls) only on dedicated test accounts.

### Common Weak Defenses Audited in Penetration Tests
* **IP-only rate limits** fooled by spoofed `X-Forwarded-For` headers (only when the reverse proxy trusts client-supplied headers!).
* **Alternative endpoints** (`/api/mobile/login`, `/api/v2/auth`) lacking the throttling applied to `/login`.
* **Case/whitespace variations** bypassing naive WAF signature rules.

### Hardening Checklist
* Derive real client IP only from trusted upstream proxies.
* Enforce **per-account** + **per-IP** throttling inside a centralized gateway (Redis token bucket).
* Add CAPTCHA / step-up verification after repeated failures.
""",
            "keyTakeaways": [
                "Rate limiting must protect every authentication route consistently — including mobile and legacy APIs.",
                "Always throttle fuzzers responsibly to avoid accidental DoS.",
            ],
        },
    ],
    "ch15": [
        {
            "id": "ch15-info-leaks",
            "title": "High-Impact Information Disclosure Sources",
            "content": """
### Where Sensitive Secrets Accidentally Leak
| Leak Source | Example Exposed Path / Signal | Impact |
|:---|:---|:---|
| **Exposed `.git/` folder** | `/.git/HEAD`, `/.git/config` | Full source code + commit history + hardcoded keys |
| **Environment / Config backups** | `/.env`, `/config.php.bak`, `/.DS_Store` | DB passwords, JWT secrets, cloud API keys |
| **Verbose Stack Traces** | HTTP `500` with Python/Java/PHP trace | Internal file paths, ORM queries, library versions |
| **Source Maps in Production** | `/static/app.js.map` | Unminified frontend code, hidden API routes, comments |
| **Debug / Health Endpoints** | `/actuator/env`, `/phpinfo.php`, `/metrics` | Environment variables, internal IPs, memory dumps |
| **Server / Framework Headers** | `Server: Apache/2.4.49`, `X-Powered-By: PHP/8.1` | Fast CVE targeting |

### Real-World Audit Command (Safe Read-Only Check)
```bash
# Inspect response headers without modifying anything
curl -sI http://127.0.0.1:8080/
```

### Prevention & Hardening
* Deny all dotfiles (`.git`, `.env`, `.htaccess`) at the web server layer (`location ~ /\\. { deny all; }`).
* Turn off debug mode (`DEBUG=False`, `display_errors=Off`) and strip `.map` source maps from production builds.
* Return generic error pages with a random correlation ID; log full stack traces internally.
""",
            "keyTakeaways": [
                "A single exposed `.env` or `.git/` directory turns a 'Low' info leak into full server compromise.",
                "Always check production JS bundles and `.map` files for hidden endpoints and forgotten secrets.",
            ],
        },
        {
            "id": "ch15-error-oracle",
            "title": "Error Messages as Attack Oracles",
            "content": """
### Turning Tiny Differences into Intelligence
Attackers rarely need a huge banner error — even subtle differences leak truth:
* **SQL errors**: Reveal DB engine (`SQLite`, `MySQL`, `PostgreSQL`) and column counts.
* **Padding / crypto errors**: Distinct decryption error vs. invalid data error enables padding oracle attacks.
* **User/Email existence**: "Email already registered" vs "Verification email sent" enables account enumeration.
* **Redirect/Timing**: `10ms` vs `250ms` reveals whether a user exists (practice this in **Live Labs → Lab 5**!).

### Remediation
* Standardize error messages, HTTP status codes, and response timing across sensitive branches.
* Monitor `404`/`500` error spikes to detect active reconnaissance early.
""",
            "keyTakeaways": [
                "Uniform errors + constant timing close side-channel enumeration leaks.",
                "Try **Live Labs → Lab 5: Auth Enumeration** to experience both verbose and timing leaks firsthand.",
            ],
        },
    ],
    "ch16": [
        {
            "id": "ch16-memory-classes",
            "title": "Native Memory Bugs Behind Web Runtimes (C / C++ / PHP / Nginx)",
            "content": """
### Why Web Hackers Still Care About Memory Safety
Web apps sit on top of native C/C++ engines (PHP, Apache, Nginx, OpenSSL, ImageMagick, libxml2). Remember the recent 2026 PHP CVEs in Module 23 — they were **memory corruption** bugs!

| Vulnerability Class | Simple Root Cause | Real-World Consequence |
|:---|:---|:---|
| **Stack Buffer Overflow** | Copying unbounded input into fixed-size stack buffer | Overwrites return address → crash or control-flow hijack |
| **Heap Overflow / UAF** | Writing past heap chunk or using memory after `free()` | Corrupts object pointers/vtables → RCE (e.g. PHP session UAF) |
| **Format String Bug** | Passing user input as format (`printf(user_input)`) | Leaks stack memory (`%x`/`%p`) or writes memory (`%n`) |
| **Integer Overflow / Sign Bug** | `size = count * item_size` wraps past `INT_MAX` | Allocates tiny buffer, then copies huge data → heap overflow |

### Modern Compiler & OS Defenses
* **ASLR** (randomizes memory addresses), **DEP/NX** (marks stack non-executable), **Stack Canaries** (detects overflow before `ret`), **PIE**, and **RELRO**.
* **Best Fix**: Write memory-safe languages where feasible (Rust, Go, managed runtimes) or fuzz C/C++ parsers continuously with ASan/libFuzzer.
""",
            "keyTakeaways": [
                "Even if your Python/PHP app code is clean, a memory bug inside ImageMagick, OpenSSL, or PHP core compromises the host.",
                "ASLR + NX + Stack Canaries raise exploitation difficulty, but patching the underlying bug is the only real fix.",
            ],
        },
        {
            "id": "ch16-audit-patterns",
            "title": "Spotting Dangerous Native Calls & Unsafe Parsers",
            "content": """
### High-Risk C Functions to Flag in Reviews
```c
// DANGEROUS: no bounds checking!
strcpy(dst, src);   // use strlcpy / snprintf
sprintf(buf, fmt);  // use snprintf(buf, sizeof(buf), "%s", src)
gets(buf);          // removed in C11 — never use!
printf(user_str);   // ALWAYS printf("%s", user_str)
```
### Parser Attack Surface in Web Apps
* Image processing uploads (ImageMagick, libwebp, Ghostscript)
* PDF/Office conversion libraries
* Compression/archive parsers (`zlib`, `tar`)
* **Defense**: Process untrusted media files inside isolated, non-privileged sandboxes/containers with strict CPU, memory, and seccomp limits!
""",
            "keyTakeaways": [
                "Always isolate native media/PDF/image converters in sandboxed workers with minimal permissions.",
                "Replace unbounded C string functions (`strcpy`, `sprintf`, `gets`) with bounds-checked equivalents.",
            ],
        },
    ],
    "ch17": [
        {
            "id": "ch17-tiers-trust",
            "title": "Multi-Tier Architectures, Trust Boundaries & Microservices",
            "content": """
### Where Real Breaches Happen: Broken Trust Between Tiers
```
[ Internet ] --> [ CDN / WAF ] --> [ Reverse Proxy / API Gateway ] --> [ App Tier ] --> [ Internal Services / DB ]
```
Every arrow is a **trust boundary** where assumptions break:
* **WAF Bypass**: Attacker hits the **origin server IP directly** (discovered via historical DNS or TLS cert logs), skipping Cloudflare/WAF completely!
* **Implicit Internal Trust**: Internal microservice trusts `X-User-Role: admin` or `X-Forwarded-For` assuming only the gateway can reach it — until SSRF hits the internal service directly!
* **Multi-Tenant Leaks**: Shared database lacks `tenant_id` scoping on one query, leaking Company A's invoices to Company B.

### Cloud & Metadata Security
* **AWS IMDSv1** (`http://169.254.169.254/...`): Any SSRF can steal temporary IAM credentials.
* **Fix**: Enforce **IMDSv2** (requires a `PUT` token header), strict egress firewalling, and **Zero Trust mTLS** between microservices.
""",
            "keyTakeaways": [
                "Always lock down origin servers so traffic is accepted ONLY from your CDN/load balancer.",
                "Practice internal trust & cloud metadata attacks safely in **Live Labs → Lab 7: SSRF Sandbox**!",
            ],
        },
        {
            "id": "ch17-least-priv",
            "title": "Segregation, Least Privilege & Defense-in-Depth",
            "content": """
### Practical Architecture Checklist
1. **Separate DB Users**: The public web app should never connect as `root` / `sa` / `postgres` superuser — remove `FILE` / `xp_cmdshell` privileges.
2. **Scoped IAM Roles**: Each microservice gets access only to its own bucket/table, never `*` wildcard permissions.
3. **Network Segmentation**: Databases and Redis caches sit in private subnets with zero public IPs.
4. **Centralized Auth Context**: Verify cryptographically signed JWT/session tokens inside services — never trust plain headers (`x-middleware-subrequest`, `X-User-Id`).
""",
            "keyTakeaways": [
                "Least privilege turns a catastrophic RCE or SQLi into a contained, low-blast-radius incident.",
                "Defense-in-depth assumes every outer layer (WAF, gateway, middleware) will eventually be bypassed.",
            ],
        },
    ],
    "ch18": [
        {
            "id": "ch18-app-servers",
            "title": "Attacking Application Servers & Reverse Proxy Normalization",
            "content": """
### 1. Proxy vs. Backend Path Normalization Desync
When Nginx sits in front of Tomcat, Gunicorn, Node, or PHP, tiny differences in URL parsing break ACLs!
```
Proxy rule:   Deny requests starting with /admin
Client sends: /static/../admin/panel    OR   /admin;/panel   OR   /%61dmin
Proxy checks: Doesn't literally start with "/admin" -> FORWARDS!
Backend sees: Normalizes to /admin/panel -> ALLOWS ACCESS!
```
* **Classic Example**: Nginx `alias` missing a trailing slash (`/static` → `/var/www/static/`) allows `/static../etc/passwd`!

### 2. Dangerous HTTP Methods & Default Consoles
* **`PUT` / `DELETE`**: May allow uploading webshells or deleting files if WebDAV/handlers are enabled.
* **`TRACE`**: Historically enables Cross-Site Tracing (XST) echoing headers/cookies.
* **Default Admin Consoles**: Tomcat Manager (`/manager/html`), Jenkins, phpMyAdmin, Spring Actuator, or default credentials (`admin:admin`).
""",
            "keyTakeaways": [
                "Always normalize URLs at a single canonical layer and block `..`, semicolons (`;`), and encoded slashes consistently.",
                "Disable unused HTTP methods (`PUT`, `DELETE`, `TRACE`) and restrict admin consoles to VPN/internal networks.",
            ],
        },
        {
            "id": "ch18-hardening",
            "title": "Server Hardening Checklist (Nginx / Apache / Docker)",
            "content": """
### Quick Hardening Wins
1. **Run Non-Root**: Container & app worker processes must run as an unprivileged user (`USER appuser`).
2. **Nginx Trailing Slash Hygiene**: Always match trailing slashes on `location` and `alias` directives.
3. **Strip Internal Headers at Perimeter**: Clear client-supplied `X-Forwarded-For` / `x-middleware-subrequest` / `X-Original-URL` before forwarding internally.
4. **Disable Directory Listing**: `autoindex off;` (Nginx), `Options -Indexes` (Apache).
5. **Security Headers Baseline**:
```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
```
""",
            "keyTakeaways": [
                "Containerizing as non-root + stripping untrusted edge headers eliminates whole classes of server takeovers.",
                "Audit every `alias`, `proxy_pass`, and default admin endpoint during deployment.",
            ],
        },
    ],
    "ch19": [
        {
            "id": "ch19-taint-analysis",
            "title": "Static Source Code Review: Source-to-Sink Taint Analysis",
            "content": """
### The Core Formula of Security Code Review
Every injection or access-control bug is a broken path from an untrusted **Source** to a dangerous **Sink** without proper **Sanitization / Validation / Authz**:
```
[ Source (Untrusted Input) ]  --->  [ Missing / Weak Guard ]  --->  [ Dangerous Sink (Execution) ]
```

| Language | Common Sources | High-Risk Sinks |
|:---|:---|:---|
| **Python** | `request.args`, `request.json`, `request.headers` | `eval()`, `exec()`, `pickle.loads()`, `os.system()`, `subprocess(..., shell=True)`, `f"SELECT {x}"` |
| **JavaScript / Node** | `req.query`, `req.body`, `location.hash`, `window.name` | `innerHTML`, `outerHTML`, `eval()`, `Function()`, `dangerouslySetInnerHTML`, `child_process.exec()` |
| **PHP** | `$_GET`, `$_POST`, `$_COOKIE`, `$_SERVER['HTTP_*']` | `eval()`, `system()`, `include($x)`, `unserialize()`, `mysql_query("..." . $x)` |
| **Java** | `getParameter()`, `getHeader()`, `@RequestBody` | `Statement.executeQuery()`, `Runtime.exec()`, `ObjectInputStream.readObject()`, SpEL |

### 4-Step Fast Audit Strategy
1. **Start from Sinks** (grep for `eval`, `exec`, `innerHTML`, `SELECT`, `unserialize`).
2. **Trace backwards** to verify whether an attacker can influence the value.
3. **Check Auth/Authz middleware** on every route handler (look for missing ownership checks!).
4. **Verify config files** (`DEBUG`, CORS, cookie flags, hardcoded secrets, lockfiles).
""",
            "keyTakeaways": [
                "Trace backwards from dangerous sinks — it is 10x faster than reading an entire codebase line by line.",
                "Always pair manual code review with SAST (Semgrep, CodeQL) and dependency scanning (SCA).",
            ],
        },
        {
            "id": "ch19-secure-diffs",
            "title": "Side-by-Side Vulnerable vs. Fixed Patterns",
            "content": """
```python
# 1. Command Injection
os.system(f"ping -c 1 {host}")                                # VULNERABLE
subprocess.run(["ping", "-c", "1", host], shell=False)        # SECURE (argv list)

# 2. Unsafe Deserialization
obj = pickle.loads(user_bytes)                                # VULNERABLE (RCE)
obj = json.loads(user_text)                                   # SECURE (data only)

# 3. Path Traversal (missing slash bug!)
assert real.startswith("/var/www/uploads")                    # VULNERABLE (/uploads_secret)
assert os.path.commonpath([base, real]) == base               # SECURE

# 4. SSRF / Open File
urllib.request.urlopen(user_url)                              # VULNERABLE
# Allowlist hostnames + block private/link-local IPs + disable redirects to internal ranges
```
""",
            "keyTakeaways": [
                "Memorize the 4 high-impact sink replacements: `?` placeholders, `shell=False` argv arrays, `json.loads`, and `commonpath`.",
            ],
        },
    ],
    "ch20": [
        {
            "id": "ch20-toolkit",
            "title": "The Web App Hacker's Essential Toolkit (Free & Open Source)",
            "content": """
| Category | Tool | What You Use It For |
|:---|:---|:---|
| **Intercepting Proxy** | **Burp Suite Community** / **OWASP ZAP** | Intercept, modify, replay HTTP requests (Proxy, Repeater, Decoder, Intruder) |
| **Content Discovery** | **`ffuf`** / **`feroxbuster`** / **`gobuster`** | Discover hidden directories, API routes, parameters, and virtual hosts |
| **SQLi Verification** | **`sqlmap`** | Automated SQLi confirmation & extraction *(authorized labs only!)* |
| **Recon & Tech Fingerprinting** | **`httpx`**, **`subfinder`**, **`Wappalyzer`** | Map live subdomains, HTTP headers, frameworks, and status codes |
| **Static Analysis / Secrets** | **`Semgrep`**, **`gitleaks`**, **`trivy`** | Find source-code sinks, leaked secrets, and vulnerable packages |
| **Browser DevTools** | **Chrome/Firefox `F12`** | Inspect DOM, JS sources, Network calls, LocalStorage, Cookies, CSP errors |

### Example Authorized Lab Workflow (`ffuf` + `curl`)
```bash
# Discover hidden routes on your local lab (authorized target)
ffuf -u http://127.0.0.1:8080/FUZZ -w wordlist.txt -mc 200,301,403

# Inspect headers & status with curl
curl -sI http://127.0.0.1:8080/
```
""",
            "keyTakeaways": [
                "Master Burp Repeater + Browser DevTools + `curl` first — automated tools never replace manual logic testing.",
                "Never point scanners like `sqlmap` or `ffuf` at any system without explicit written permission.",
            ],
        },
        {
            "id": "ch20-custom-scripts",
            "title": "Automating Small Checks with Python",
            "content": """
### Why Every Serious Pentester Writes Small Python Scripts
Automated scanners miss custom auth flows, multi-step logic bugs, and bespoke encodings. A 15-line Python script lets you:
* Test 100 IDOR IDs with two user tokens side-by-side and compare JSON lengths.
* Detect timing side-channels (`time.perf_counter()`) reliably across repeated samples.
* Verify patch fixes automatically in CI regression tests!

```python
import urllib.request, time
start = time.perf_counter()
with urllib.request.urlopen("http://127.0.0.1:8080/api/health") as r:
    body = r.read().decode()
print(f"Status: {r.status}, Elapsed: {(time.perf_counter()-start)*1000:.1f}ms")
```
""",
            "keyTakeaways": [
                "Learning basic Python `requests` / `urllib` doubles your speed in bug bounties and AppSec engineering.",
            ],
        },
        {
            "id": "ch20-nmap-guide",
            "title": "Nmap: Basic to Advanced Scanning Guide (Authorized Labs Only)",
            "content": """
> **Authorization Rule:** Only scan systems you own or have written permission to test (for example, `127.0.0.1`, your home lab, or approved CTF/test networks).

### 1. Basic Nmap Scans (Finding Open Ports)
Nmap checks which network ports are open on a target host and what programs run behind them.
```bash
# Scan default top 1,000 TCP ports on your local lab
nmap 127.0.0.1

# Scan common web ports only (fast)
nmap -p 80,443,8000,8080,8443 127.0.0.1

# Scan a port range or all 65,535 TCP ports
nmap -p 1-1000 127.0.0.1
nmap -p- 127.0.0.1

# Host discovery only (check which hosts are alive, no port scan)
nmap -sn 192.168.1.0/24

# Skip ping check (useful when firewalls block ICMP ping)
nmap -Pn -p 80,443,8080 127.0.0.1
```

### 2. Understanding Port States
| State | Simple Meaning |
|:---|:---|
| **`open`** | A service is actively accepting connections on this port. |
| **`closed`** | Host replied, but no service is listening on this port. |
| **`filtered`** | A firewall or packet filter blocked Nmap from knowing if the port is open. |

### 3. Intermediate Scans (Versions, OS & Saving Reports)
```bash
# Detect service names and exact versions (helps match known CVEs)
nmap -sV -p 80,443,8080 127.0.0.1

# Run version detection + default safe scripts + OS guess + traceroute
nmap -A -p 80,443,8080 127.0.0.1

# TCP Connect scan (works without admin/root) vs. SYN stealth scan (needs root/admin)
nmap -sT -p 80,443 127.0.0.1
nmap -sS -p 80,443 127.0.0.1

# Check common UDP ports (slower than TCP)
nmap -sU --top-ports 20 127.0.0.1

# Timing templates: T0 (slowest) to T5 (fastest; T3 default, T4 good for local labs)
nmap -T4 -sV -p 8080 127.0.0.1

# Save results in normal, XML, grepable, or ALL 3 formats at once
nmap -sV -p 80,443,8080 -oA web_scan 127.0.0.1
```

### 4. Advanced Web Recon & NSE Scripts
Nmap includes the **Nmap Scripting Engine (NSE)** with hundreds of built-in scripts for web servers, TLS, and misconfigurations.
```bash
# Show only open ports with reason and verbose progress
nmap --open --reason -v -p- 127.0.0.1

# Grab HTTP page title, headers, allowed methods, and robots.txt
nmap -p 80,443,8080 --script http-title,http-headers,http-methods,http-robots.txt 127.0.0.1

# Check TLS certificate details and supported cipher suites
nmap -p 443 --script ssl-cert,ssl-enum-ciphers target.local

# Run all default safe scripts
nmap -sC -sV -p 80,443,8080 127.0.0.1

# Adjust version detection thoroughness (0 = light, 9 = deep)
nmap -sV --version-intensity 7 -p 8080 127.0.0.1

# Scan multiple targets from a text file (one host per line)
nmap -iL lab_targets.txt -p 80,443,8080 -oN report.txt
```

### 5. Defensive Takeaway (How to Protect Your Server)
* Close every unused port at the host firewall (`ufw`, `nftables`, Windows Firewall, or Cloud Security Groups).
* Keep database ports (`3306`, `5432`, `6379`, `27017`) bound to `127.0.0.1` or private subnets — never public Internet.
* Patch exposed services promptly because `-sV` reveals versions that attackers cross-check against CVEs.
* Alert on rapid multi-port connection spikes in IDS/firewall logs.
""",
            "keyTakeaways": [
                "Always combine `-p` + `-sV` + `--script http-title,http-headers` for fast, clean authorized web recon.",
                "Never scan any target without explicit permission — practice on `127.0.0.1` or your own lab.",
                "Save every engagement scan with `-oA <name>` so you can review or parse XML results later.",
            ],
        },
    ],
    "ch21": [
        {
            "id": "ch21-13-phases",
            "title": "The Complete 13-Phase Web Penetration Testing Methodology",
            "content": """
| Phase | Name | Primary Goal & Output |
|:---|:---|:---|
| **1** | **Map the Application** | Spider routes, enumerate hidden files/JS APIs, document every parameter & user role. |
| **2** | **Analyze the Application** | Identify tech stack, auth/session model, trust boundaries, and data entry points. |
| **3** | **Test Client-Side Controls** | Tamper hidden fields, disabled inputs, cookies, and client validation via proxy. |
| **4** | **Test Authentication** | Enumeration, timing leaks, brute-force/rate limits, password reset, MFA bypass. |
| **5** | **Test Session Management** | Token entropy, cookie flags (`HttpOnly/Secure/SameSite`), fixation, logout invalidation, JWT. |
| **6** | **Test Access Controls** | Test EVERY endpoint with Account A, Account B, and Unauthenticated (IDOR/BOLA/vertical). |
| **7** | **Test Input-Based Flaws** | SQLi, NoSQLi, CMDi, Path Traversal, XXE, SSRF, SSTI, XSS (reflected/stored/DOM). |
| **8** | **Test Function-Specific Flaws** | File uploads, exports (CSV/PDF), emails, redirects, GraphQL, WebSockets, OAuth/SAML. |
| **9** | **Test Logic Flaws** | Multi-step skipping, negative quantities/prices, rounding, race conditions (TOCTOU). |
| **10** | **Test Shared Hosting / App Server** | Proxy normalization, dangerous HTTP methods, default consoles, exposed `.git`/`.env`. |
| **11** | **Test Miscellaneous & Headers** | CORS, CSRF, Clickjacking, CSP, HSTS, Cache Poisoning/Deception, TLS config. |
| **12** | **Source Code / Dependency Review** | Taint analysis (if white-box), SBOM/SCA (`Dependency Confusion`), hardcoded secrets. |
| **13** | **Chain & Report Findings** | Combine minor bugs into impact chains; write clear reproduction + remediation report! |
""",
            "keyTakeaways": [
                "Consistency beats brilliance: use a repeatable checklist so you never skip authz or logic checks.",
                "Always test access control with at least TWO low-privilege accounts + ONE admin account.",
            ],
        },
        {
            "id": "ch21-reporting",
            "title": "Writing Professional Vulnerability Reports (That Actually Get Fixed)",
            "content": """
### Anatomy of a High-Quality Report
1. **Title**: Clear, specific (*"Horizontal IDOR in `/api/invoice/:id` Exposes Other Users' Billing Data"*).
2. **Severity (CVSS 3.1 / 4.0)**: Realistic score + business impact (not hype!).
3. **Affected Asset & Endpoint**: Exact URL, HTTP method, parameter, and version.
4. **Root Cause**: 2–3 sentences explaining *why* the bug exists.
5. **Minimal Reproduction Steps**: Numbered steps + redacted request/response showing proof of impact (use your own test accounts!).
6. **Remediation Recommendation**: Concrete code/config fix + verification test so engineers can close it fast.
7. **Executive Summary**: One short paragraph for non-technical leadership explaining risk in business terms.
""",
            "keyTakeaways": [
                "A clear, minimal PoC with a concrete code fix gets triaged, rewarded, and patched faster than a vague dump.",
                "Never access or store real users' private data beyond the absolute minimum proof of impact.",
            ],
        },
    ],
}
