# WebSecLab 🛡️
### Interactive Web Security Labs, OWASP Top 10 & AppSec Academy *(Basic → Advanced)*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Modules](https://img.shields.io/badge/Modules-27%20Modules-blueviolet.svg)](#complete-curriculum-coverage)
[![Sections](https://img.shields.io/badge/Technical%20Sections-75%20Hand--Written-success.svg)](#complete-curriculum-coverage)
[![Quiz Bank](https://img.shields.io/badge/Quiz%20Bank-106%20Questions-orange.svg)](#key-capabilities)
[![Live Labs](https://img.shields.io/badge/CTF%20Labs-18%20Live%20Labs-red.svg)](#key-capabilities)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Zero Dependencies](https://img.shields.io/badge/Backend-Python%20%2B%20SQLite3-teal.svg)](#quick-start)

A self-contained, zero-dependency web application security academy designed to take learners from **zero prerequisites** (HTTP, cookies, JWT, DevTools, Burp setup) through **intermediate exploitation** and **advanced auditing & architecture**, backed by **17 real SQLite, disk-sandbox, internal-HTTP, and chained CTF labs**.

---

## Quick Start

### Option 1: Run Locally with Live SQLite & Sandbox Labs (Recommended)
```bash
cd webseclab
python server.py
```
Then open **http://127.0.0.1:8080** in your browser.
Locally, `server.py` binds strictly to `127.0.0.1` (localhost only). On cloud hosts (`PORT` / `HOST=0.0.0.0` / `SPACE_ID` / `RENDER`), it automatically listens on `0.0.0.0:$PORT`.

### Option 2: Free Full-Stack Cloud Hosting (All 17 Labs Live!)
* **Render.com (Free Tier — Zero Config via `render.yaml`):**
  1. Push this folder to a GitHub repository.
  2. On Render, click **New + → Web Service** (or **Blueprint**), connect your repo (`python -u server.py`), choose **Free Plan**, and deploy!
* **Hugging Face Spaces (Free Docker Tier — 2 vCPU / 16 GB RAM):**
  1. Create a new Space selecting **Docker → Blank**, upload/push all files (including `Dockerfile`).
  2. HF automatically builds and runs port `7860` with all 17 live labs active!

### Option 3: Static / Offline Mode
You can also open `index.html` directly (Study Notes, Quizzes, Grand Exam, Decoder/JWT Forge, and offline simulator run in-browser; Labs 9–17 require `server.py`).

### Rebuild Curriculum Data
To regenerate `js/curriculum.js` from the source scripts:
```bash
python scripts/build_upgraded_curriculum.py
```

---

## Complete Curriculum Coverage

- **26 Modules** organized into 3 clear learning tracks:
  - **Basic Track:** **Start Here: Zero-to-Hero Beginner Guide** (Restaurant HTTP analogy, HTML/JS/SQL basics, terminal/curl, plain-English glossary), Intro, Ch 1–5, Ch 15, Master Vulnerability Index
  - **Intermediate Track:** Ch 6–13 (Auth, Sessions, IDOR, SQLi, CMDi, Path Traversal, XXE, SSRF, Logic, XSS, CSRF, CORS), Ch 20
  - **Advanced Track:** Ch 14 (Burp Automation), Ch 16–19 (Native Memory, Architecture, App Servers, Source Code Review), Ch 21 (13-Phase Methodology), **Module 23: Real-World CVE Case Studies (2024–2026)**, **Module 24: Extended & Modern Web Vulnerabilities (Low → Critical)**
- **75 Technical Sections** with deep-dive rewrites across Ch 13–21, **Nmap Basic-to-Advanced** & **Kali Linux Essential Commands / Pentesting CLI Cheatsheet** (Ch 20), real HTTP requests, vulnerable vs. fixed code, interview Q&A, 2024–2026 CVE root-cause analyses, and 24 extended modern vulnerability classes (0 boilerplate templates)
- **116 Topics & 460 Subtopics** syllabus map + **46 Quick Cheat-Sheet Entries** + **106 Assessment Questions**

---

## Key Capabilities

* **17 Live Hands-On CTF Labs (`server.py` + `labs_engine.py`, zero external dependencies) + Scoreboard:**
  1. **SQL Injection (`/api/lab/sqli`):** Real in-memory SQLite3 engine (`login`, `union`, `blind` across **Easy / Medium / Hard / Patched**).
  2. **XSS Reflection, Context & CSP (`/api/lab/xss`):** Filter bypass across **HTML body / Attribute / JS string** contexts + isolated iframe sandbox execution.
  3. **Path Traversal (`/api/lab/path`):** Real sandboxed disk directory (`lab_sandbox/`) with `.env`, `/etc/passwd`, and sibling prefix bypass (`uploads_private/flag.txt`).
  4. **IDOR / Access Control (`/api/lab/idor`):** Horizontal & vertical access control (`X-User-Id` header tamper, unsigned Base64 role token tamper, patched session check).
  5. **Auth Enumeration & Reset (`/api/lab/auth`):** Verbose errors, real bcrypt latency timing (`8ms` vs `242ms`, `60ms` Hard leak), reset OTP rate-limit (`X-Forwarded-For` bypass).
  6. **Business Logic (`/api/lab/logic`):** Negative-quantity cart manipulation, `/checkout/confirm` step-skipping, client-controlled `paymentDone` JSON bypass.
  7. **SSRF & Cloud Metadata (`/api/lab/ssrf`):** Real background internal loopback HTTP microservice (`127.0.0.1`, decimal `2130706433`, `[::1]`, `example.com@127.0.0.1`, `169.254.169.254`).
  8. **API Mass Assignment (`/api/lab/massassign`):** JSON auto-binding (`balance`, `role`) + nested `meta.is_admin` bypass vs. explicit DTO allowlist.
  9. **JWT & Session Tampering (`/api/lab/jwt`):** `alg=none`, weak HS256 dictionary secret, `kid=../../dev/null` traversal + built-in WebCrypto JWT Forge.
  10. **OS Command Injection (`/api/lab/cmdi`):** Safe diagnostic sandbox (`;`, `|` + `${IFS}`, `%0a` newline) vs. `shell=False`.
  11. **XML External Entity / XXE (`/api/lab/xxe`):** ElementTree + sandboxed entity resolver vs. `defusedxml`.
  12. **CSRF & CORS Misconfiguration (`/api/lab/csrf`):** Empty CSRF token, Origin substring, arbitrary/null/prefix CORS leaks, `SameSite=Strict`.
  13. **Race Condition / TOCTOU (`/api/lab/race`):** Real multi-threaded 5-thread concurrent coupon exploit vs. mutex lock.
  14. **Zip Slip (`/api/lab/zipslip`):** Real in-memory `zipfile.ZipFile` extraction traversal vs. `os.path.commonpath()`.
  15. **Prototype Pollution (`/api/lab/proto`):** Recursive merge polluting `__proto__` and `constructor.prototype`.
  16. **OAuth 2.0 / OIDC (`/api/lab/oauth`):** Open `redirect_uri`, empty `state` Login CSRF, prefix bypass, PKCE.
  17. **CorpVault Full Chained CTF Box (`/api/lab/chainbox`):** Recon (`/robots.txt`) → `/backup` → LFI (`.env`) → HS256 JWT Forge → SSRF Root Flag.
  18. **WordPress Security Lab (`/api/lab/wp`):** User enumeration (`/?author=1`, `/wp-json/wp/v2/users`), `xmlrpc.php` `system.multicall` brute force, `wp-config.php.bak` & `debug.log` leaks, and plugin `admin-ajax.php` missing `current_user_can()` checks.
  * **89 Dynamic TryHackMe-Style Room Tasks (6,900 pts):** Questions dynamically filter to match the currently selected `Scenario` / `Context` / `Action` × `Difficulty` pair (including `Patched` verification checks across every lab) — with server-side SHA-256 verification (`/api/lab/task/submit`) and zero plaintext flags/passwords in client JS!
* **Guided Hints & cURL Commands:** Progressive `Hint 1 -> Hint 2 -> Solution` controls plus ready-to-copy `curl` commands for practicing with Burp Suite.
* **Built-in Decoder / Encoder & JWT Inspector:** URL, Double-URL, Base64, Hex, and HTML entity encode/decode with chaining, plus local JWT decoding and security checks (`alg: none`, missing `exp`, sensitive claims).
* **Real Timed Grand Exam:** Choose **25 (15 min)**, **45 (30 min)**, or **60 (45 min)** questions from the 100-question bank with live countdown timer, chapter-wise accuracy breakdown, full answer review, and downloadable HTML certificate (80%+).
* **XSS-Safe UI & Progress Persistence:** All dynamic content is escaped via `escapeHtml()` / `textContent`, 5 synchronized themes (including dark mode), `localStorage` auto-save, JSON export/import backup, and global search (`Ctrl + K`).

---

## Keyboard Shortcuts

| Shortcut | Action |
|:---|:---|
| `Ctrl + K` or `/` | Open Global Search |
| `J` / `N` | Navigate to Next Module |
| `K` / `P` | Navigate to Previous Module |
| `M` | Toggle Current Module as Completed |
| `Esc` | Close Modal / Search Overlay |

---

## Contributing

Contributions are welcome! Anyone can contribute new sandboxed labs, study notes, quizzes, or bug fixes:

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
2. Fork the repository, create a branch, and make your changes.
3. If you add/edit tasks in `server.py`, sync client SHA-256 hashes automatically:
   ```bash
   python scripts/sync_tasks.py
   ```
4. Verify syntax, secret safety, and all 18 labs + 89 task verifiers before opening a PR:
   ```bash
   python scripts/verify_project.py
   ```

---

## Author & Credits

* Original platform by **Team NullX / rahatsahriarrafi**, based on *The Web Application Hacker's Handbook (2nd Edition)* by Dafydd Stuttard & Marcus Pinto.
* Released under the [MIT License](LICENSE).
