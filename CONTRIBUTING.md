# Contributing to WebSecLab 🛡️

Thank you for helping make **WebSecLab** a better, completely free, beginner-to-advanced web security academy! Contributions of all kinds — new labs, clearer study notes, quiz questions, UI improvements, and bug fixes — are welcome.

---

## 1. Quick Local Setup

```bash
# 1. Fork the repository on GitHub, then clone your fork
git clone https://github.com/<your-username>/webseclab.git
cd webseclab

# 2. Start the zero-dependency local server
python server.py
```

Open **http://127.0.0.1:8080** in your browser. Everything runs strictly on `127.0.0.1` using Python's standard library + SQLite3.

---

## 2. How to Contribute

### A. Adding a New Hands-On Security Lab
1. **Backend Sandbox Logic ([labs_engine.py](labs_engine.py)):**
   * Write a clean, strictly sandboxed handler `run_<lab>_lab(payload)`.
   * **Safety Rule:** Never run unvalidated `subprocess(..., shell=True)`, never read/write outside `SANDBOX_ROOT` (`lab_sandbox/` or `/tmp/webseclab_sandbox`), and never send outbound network requests to external internet hosts.
2. **Route & Tasks ([server.py](server.py)):**
   * Register `POST /api/lab/<id>` in `Handler.do_POST` and add the entry to `LAB_FLAGS`.
   * Add mode-matched questions to `LAB_TASKS` with `"match": {...}` filters (including a `"patched"` verification check!).
3. **Sync Client Task Hashes (Mandatory!):**
   ```bash
   python scripts/sync_tasks.py
   ```
   This updates `TASK_CATALOG` inside [js/app.js](js/app.js) with **SHA-256 hashes only** — never paste plaintext `FLAG{...}` strings into client JS!
4. **Frontend UI ([js/app.js](js/app.js)):**
   * Add the lab metadata to `LAB_META`, map its chapter in `MODULE_LAB_MAP`, and add its declarative definition card to `CUSTOM_LAB_DEFS`.
   * Update the total counts in [index.html](index.html) (`statFlags`, `flagScorePill`, scoreboard description) and [README.md](README.md).

### B. Improving Study Notes, Cheat Sheets, or Quizzes ([js/curriculum.js](js/curriculum.js))
* Write in **clear, beginner-friendly plain English** (explain *why* a bug happens, *how* to bypass Easy → Medium → Hard filters, and *how* to patch it safely).
* Validate JSON/JS syntax with `node --check js/curriculum.js`.

### C. UI / CSS Fixes ([css/styles.css](css/styles.css), [index.html](index.html))
* Always escape untrusted/user strings using `escapeHtml()` or `.textContent` — never interpolate untrusted input into `.innerHTML`.
* Test across both light (`cyan`/`emerald`/`amber`/`purple`) and `dark` themes.

---

## 3. Pre-Pull-Request Verification (Required)

Before opening a Pull Request, run the automated test suite locally:

```bash
python scripts/verify_project.py
```

This checks:
* Python & Node.js syntax
* Zero plaintext lab flags in `js/app.js`, `js/curriculum.js`, or `/api/lab/tasks`
* Exact sync between `server.py` (`LAB_TASKS`) and `js/app.js` (`TASK_CATALOG`)
* End-to-end execution of all labs and every task verifier on an isolated test port

---

## 4. Pull Request Workflow

1. Create a feature branch: `git checkout -b feat/my-new-lab`
2. Keep changes focused and well-documented.
3. Run `python scripts/verify_project.py` and confirm all checks pass.
4. Open a Pull Request against `main` using our PR template — GitHub Actions CI will run automatically!
