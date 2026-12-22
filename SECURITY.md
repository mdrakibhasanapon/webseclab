# Security & Sandbox Policy

## Educational Purpose & Sandbox Scope

**WebSecLab** provides intentionally vulnerable endpoints (SQLi, XSS, Path Traversal, IDOR, SSRF, CMDi, XXE, etc.) strictly for **defensive training and authorized local practice**.

* **Localhost Binding:** When run locally (`python server.py`), the server binds exclusively to `127.0.0.1`.
* **No Real Host RCE or Host File Access:** Path traversal, Zip Slip, XXE, and OS Command Injection labs operate strictly against isolated directories (`SANDBOX_ROOT`) or safe Python emulators — never against host operating system files or arbitrary shell execution.
* **No Outbound Internet SSRF:** SSRF labs target a localhost-bound ephemeral internal test service (`127.0.0.1:0`), never external or cloud infrastructure.

## Reporting Unintended Platform Vulnerabilities

If you discover an **unintended security vulnerability** in WebSecLab itself — for example:
* Stored/Reflected XSS in the main UI (`js/app.js` outside the isolated `iframe sandbox` in Lab 2)
* A sandbox escape in `labs_engine.py` allowing reads/writes outside `SANDBOX_ROOT`
* Arbitrary code execution in `server.py`
* Plaintext lab flags leaked inside client-side files

Please **do not exploit or disclose it publicly**. Report it responsibly via a private **GitHub Security Advisory** or reach out to the maintainer with minimal reproduction steps so it can be patched quickly.
