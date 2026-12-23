/**
 * WebSecLab - Interactive Web Security Labs & AppSec Academy
 * - XSS-safe DOM rendering with escapeHtml()
 * - Basic -> Intermediate -> Advanced track filtering
 * - Live local SQLite / Virtual-FS lab integration (with offline simulator fallback)
 * - Guided Hints, cURL generator, Decoder/Encoder & JWT Inspector
 * - Real Timed Grand Exam (25 / 45 / 60 Q) with weak-area breakdown, review & certificate
 */

(function () {
  'use strict';

  const state = {
    currentModuleId: 'start-here',
    activeTab: 'notes',
    categoryFilter: 'all',
    levelFilter: 'all',
    completed: JSON.parse(localStorage.getItem('wahh_completed') || '[]'),
    bookmarks: JSON.parse(localStorage.getItem('wahh_bookmarks') || '[]'),
    quizResults: JSON.parse(localStorage.getItem('wahh_quiz_results') || '{}'),
    notes: JSON.parse(localStorage.getItem('wahh_notes') || '{}'),
    solvedTasks: JSON.parse(localStorage.getItem('wahh_tasks') || '{}'),
    theme: localStorage.getItem('wahh_theme') || 'cyan',
    liveBackend: false,
    examState: null,
    examTimerId: null
  };

  const LAB_META = [
    { id: 'sqli', label: '1. SQLi', studyMod: 'ch9', studyLabel: 'Ch 9: SQLi Notes' },
    { id: 'xss', label: '2. XSS', studyMod: 'ch12', studyLabel: 'Ch 12: XSS Notes' },
    { id: 'path', label: '3. Path', studyMod: 'ch10', studyLabel: 'Ch 10: Path Notes' },
    { id: 'idor', label: '4. IDOR', studyMod: 'ch8', studyLabel: 'Ch 8: IDOR Notes' },
    { id: 'auth', label: '5. Auth', studyMod: 'ch6', studyLabel: 'Ch 6: Auth Notes' },
    { id: 'logic', label: '6. Logic', studyMod: 'ch11', studyLabel: 'Ch 11: Logic Notes' },
    { id: 'ssrf', label: '7. SSRF', studyMod: 'ch17', studyLabel: 'Ch 17: SSRF / Arch' },
    { id: 'massassign', label: '8. MassAssign', studyMod: 'extended-vulns', studyLabel: 'Ext: Mass Assignment' },
    { id: 'jwt', label: '9. JWT', studyMod: 'ch7', studyLabel: 'Ch 7: JWT & Sessions' },
    { id: 'cmdi', label: '10. CmdI', studyMod: 'ch10', studyLabel: 'Ch 10: OS CmdI' },
    { id: 'xxe', label: '11. XXE', studyMod: 'ch10', studyLabel: 'Ch 10: XXE Notes' },
    { id: 'csrf', label: '12. CSRF/CORS', studyMod: 'ch13', studyLabel: 'Ch 13: CSRF & CORS' },
    { id: 'race', label: '13. Race', studyMod: 'ch11', studyLabel: 'Ch 11: Race Condition' },
    { id: 'zipslip', label: '14. ZipSlip', studyMod: 'extended-vulns', studyLabel: 'Ext: Zip Slip' },
    { id: 'proto', label: '15. Proto', studyMod: 'extended-vulns', studyLabel: 'Ext: Proto Pollution' },
    { id: 'oauth', label: '16. OAuth', studyMod: 'extended-vulns', studyLabel: 'Ext: OAuth / OIDC' },
    { id: 'chainbox', label: '17. CorpVault Box', studyMod: 'ch21', studyLabel: 'Ch 21: Attack Chain' },
    { id: 'wp', label: '18. WordPress', studyMod: 'wp-security', studyLabel: 'Mod 25: WordPress' }
  ];

  const LEVEL_ORDER = { Basic: 0, Intermediate: 1, Advanced: 2 };

  function getOrderedModules() {
    const modules = [...(window.WAHH_CURRICULUM || [])];
    return modules.sort((a, b) => {
      const la = LEVEL_ORDER[a.level] ?? 1;
      const lb = LEVEL_ORDER[b.level] ?? 1;
      if (la !== lb) return la - lb;
      return (a.number ?? 0) - (b.number ?? 0);
    });
  }

  // 89 TryHackMe-style dynamic room tasks — ZERO plaintext flags/passwords in client JS!
  const TASK_CATALOG = [{"id": "sqli-1", "labId": "sqli", "match": {"scenario": ["login"], "difficulty": ["easy"]}, "pts": 50, "q": "[Easy \u2022 Auth Bypass] Bypass the login query as admin. What is admin's email address?", "placeholder": "e.g. name@domain.local", "hint": "Use admin' --  in Auth Bypass (Easy).", "hashes": [{"h": "a1e82e428cdbb97f45ee0611c9388a3d9c9c19b0f5ab0a00b29c3b7dc6015c92", "cs": false}]}, {"id": "sqli-2", "labId": "sqli", "match": {"scenario": ["union"], "difficulty": ["easy"]}, "pts": 50, "q": "[Easy \u2022 UNION] Dump Alice's password from the users table.", "placeholder": "alice's password", "hint": "Run: ' UNION SELECT username,password,role FROM users-- ", "hashes": [{"h": "a33d87b3b595e4d4eab47db8cc499cbc13c3b1e909e10f7537d6b6257f1a270d", "cs": true}]}, {"id": "sqli-3", "labId": "sqli", "match": {"scenario": ["union"], "difficulty": ["easy"]}, "pts": 50, "q": "[Easy \u2022 UNION] Dump Bob's password from the users table.", "placeholder": "bob's password", "hint": "Same UNION query reveals every row in users.", "hashes": [{"h": "f52fbd32b2b3b86ff88ef6c490628285f482af15ddcb29541f94bcf526a3f6c7", "cs": true}]}, {"id": "sqli-4", "labId": "sqli", "match": {"scenario": ["union"], "difficulty": ["easy"]}, "pts": 100, "q": "[Easy \u2022 UNION] Extract admin's secret flag from the password column.", "placeholder": "FLAG{...}", "hint": "Look at admin's row in the password column (strip 'Adm1n!_').", "hashes": [{"h": "086f1690f396f3cdab81e1f89ea0cee646b37a99366770599b949ee8b71d1924", "cs": true}, {"h": "c8c72f6200442185374991267c71edcfe7e007d7c6095ef3987adc91e079b7a5", "cs": false}]}, {"id": "sqli-5", "labId": "sqli", "match": {"scenario": ["union"], "difficulty": ["easy"]}, "pts": 100, "q": "[Easy \u2022 Full DB Dump] Discover the hidden table via sqlite_master and retrieve its secret flag.", "placeholder": "FLAG{...}", "hint": "Run: ' UNION SELECT name,sql,type FROM sqlite_master WHERE type='table'--  then dump the secrets table!", "hashes": [{"h": "c009006b9221908fe7e2c0f49f96bfe4e80082d17d0dd1709e04156060830544", "cs": true}]}, {"id": "sqli-6", "labId": "sqli", "match": {"scenario": ["login", "union"], "difficulty": ["medium"]}, "pts": 75, "q": "[Medium] Bypass the single '--' & ' OR ' strip filter and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Auth Bypass: admin' -- --  | UNION: ' UNION SELECT username,password,role FROM users-- -- ", "hashes": [{"h": "e1e794f261ec97b8001d20d8e3436223c3307d2dad259037d4ba96ac4881decd", "cs": true}]}, {"id": "sqli-7", "labId": "sqli", "match": {"scenario": ["login", "union"], "difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Bypass the space + keyword stripper and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Login: admin'-- | UNION: '/**/UNIUNIONON/**/SELSELECTECT/**/username,password,role/**/FROM/**/users/**/WHERE/**/1=1--", "hashes": [{"h": "ed9b79a12f5b2ad74b3e19a7ab640405b68ca017f29eff842b9a43f1b583e0e5", "cs": true}]}, {"id": "sqli-8", "labId": "sqli", "match": {"scenario": ["blind"], "difficulty": ["easy", "medium", "hard"]}, "pts": 100, "q": "[Blind Boolean] Trigger a TRUE boolean injection in Blind Boolean SQLi and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Run: admin' AND 1=1-- (Medium/Hard: use lowercase 'and' or /**/ comments).", "hashes": [{"h": "76b5af977e50620a8e753d09896b04b35d7dabbdd05ceb8c69cedd52e882eb5d", "cs": true}]}, {"id": "sqli-patched", "labId": "sqli", "match": {"scenario": ["login", "union", "blind"], "difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Try your previous exploit payloads \u2014 what SQL mechanism uses '?' placeholders to stop injection?", "placeholder": "2-word defense name", "hint": "Starts with 'Parameterized...' or 'Prepared...'", "hashes": [{"h": "6614723e63a33d9e328e99e5815f1ddd3e81d405b291033d4ad220481fea3f35", "cs": false}, {"h": "e1cfedde8445fea9ad1327e9c3d1a8b5d3a4d131621994846325aa9c53d47b88", "cs": false}, {"h": "ef4da95ed347f0bdd0aa94cd3903faf427cef9d8e92fc8137f1222add6b16e96", "cs": false}, {"h": "fae60eefb2da839840d670d73305614527299eee1270a8500e30eaedf5ad7036", "cs": false}]}, {"id": "xss-1", "labId": "xss", "match": {"mode": ["none", "naive"], "context": ["html"]}, "pts": 50, "q": "[HTML Body] Bypass the filter in HTML Body context and capture the flag.", "placeholder": "FLAG{...}", "hint": "Use nested tags like <scr<script>ipt>alert(1)</scr</script>ipt> or <img src=x onerror=alert(1)>.", "hashes": [{"h": "b4b8d1ff00b36a01fac94a3a71b76891c47ccfcbdf3b5ec729f86a7276a4fe1a", "cs": true}, {"h": "f5e87e161c48495aeafabe0011dd6b148e95d6b83990a086d5668b9cec13d2e5", "cs": true}]}, {"id": "xss-2", "labId": "xss", "match": {"mode": ["none", "naive"], "context": ["attr"]}, "pts": 75, "q": "[HTML Attribute] Break out of the quoted attribute value and capture the flag.", "placeholder": "FLAG{...}", "hint": "Close the double quote first: \" onmouseover=alert(1) x=\"", "hashes": [{"h": "05681213e18b79a80a34ed00e79c72c93f12d65169254513f8efdaaf50c48be4", "cs": true}]}, {"id": "xss-3", "labId": "xss", "match": {"mode": ["none", "naive"], "context": ["js"]}, "pts": 75, "q": "[JS String] Break out of the JavaScript string literal and capture the flag.", "placeholder": "FLAG{...}", "hint": "Close the string and comment out the rest: \";alert(1);//", "hashes": [{"h": "10fbba1f1a5a2158fc29853364077056b6e5ab8a567d3373fb0ddeea039ced38", "cs": true}]}, {"id": "xss-4", "labId": "xss", "match": {"mode": ["hard"], "context": ["html", "attr", "js"]}, "pts": 100, "q": "[Hard] Bypass the Hard filter (strips <script, onerror, onload) and submit the flag.", "placeholder": "FLAG{...}", "hint": "HTML: <svg/onmouseover=alert(1)> | Attr: \" onmouseover=alert(1) x=\" | JS: \";alert(1);//", "hashes": [{"h": "1d60c755ac24dcf4be040050091e7c0e582ea41e5cc0ef0041cccca097a866b0", "cs": true}]}, {"id": "xss-patched", "labId": "xss", "match": {"mode": ["secure"], "context": ["html", "attr", "js"]}, "pts": 50, "q": "[Patched] Which 3-letter browser security header adds defense-in-depth alongside context encoding?", "placeholder": "3-letter header acronym", "hint": "Short for Content-Security-Policy.", "hashes": [{"h": "438ced67d76cf3c3bf3e9781a9640ab685b2c877f7cc93b6758cc641efd51bc6", "cs": false}, {"h": "2dc4fe8df48a18feb58d6e473331454e6d32b81525482be2a8bde96d29c88465", "cs": false}]}, {"id": "path-1", "labId": "path", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Read /etc/passwd on Easy. Submit the flag inside.", "placeholder": "FLAG{...}", "hint": "Use ../../../../etc/passwd", "hashes": [{"h": "cf0c8119770cd5e861cc2e0220b31fc5538682f0567bbd68e01f52d87e7be516", "cs": true}]}, {"id": "path-2", "labId": "path", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy \u2022 Config Leak] Read /var/www/html/config/.env. What is DB_PASS?", "placeholder": "DB_PASS value", "hint": "Try ../config/.env", "hashes": [{"h": "464c308d9aea878561766408364dea9e12e0c93292f3b1e9e2bfdb7e1c169cfc", "cs": true}]}, {"id": "path-3", "labId": "path", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy \u2022 Config Leak] From the same .env file, what is JWT_SECRET?", "placeholder": "JWT_SECRET value", "hint": "Check the last line of ../config/.env", "hashes": [{"h": "a7bca4a2acb067b6ad5fbae0873544bc23c08527774b85acee182dbe43791247", "cs": true}]}, {"id": "path-5", "labId": "path", "match": {"difficulty": ["medium"]}, "pts": 75, "q": "[Medium] Bypass the single '../' strip on Medium to read /etc/passwd and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Use nested traversal: ....//....//....//....//etc/passwd", "hashes": [{"h": "2042c4cb092ca50f0d50345d93af69fdd1d3b397dc9a3bf4046df43612e9c9a7", "cs": true}]}, {"id": "path-4", "labId": "path", "match": {"difficulty": ["hard"]}, "pts": 75, "q": "[Hard Prefix Bug] On Hard (missing trailing slash), read uploads_private/flag.txt.", "placeholder": "FLAG{...}", "hint": "Use ../uploads_private/flag.txt", "hashes": [{"h": "9ea0566771d85279050674fa6fa95fa0357a9ddebe12f6ff311b099d16996dab", "cs": true}]}, {"id": "path-patched", "labId": "path", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which single character missing at the end of '/var/www/html/uploads' caused the Hard bypass?", "placeholder": "1 character", "hint": "Trailing ... (forward slash)", "hashes": [{"h": "8a5edab282632443219e051e4ade2d1d5bbc671c781051bf1437897cbdfea0f1", "cs": false}, {"h": "939d59d1285efa522f3964451c00cbfea1e22d19a6769b9aa00317fecd681e93", "cs": false}, {"h": "c47478a2d165ef93ec3286e65db1eb765f0b235626b275cdb87ce658ae83c8ce", "cs": false}, {"h": "a7446bafc53e4bc04b391031194efbc061d3dafc5078e3cf17965a2e3e79bdce", "cs": false}]}, {"id": "idor-1", "labId": "idor", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Access Bob's record (id=3). What is Bob's email address?", "placeholder": "email@wahh.local", "hint": "Change Target Record ID from 2 to 3.", "hashes": [{"h": "9b5fac5bd80b3e3cca02d2248253597fa6cc99b5ef4e7104d34f05c77e5802c9", "cs": false}]}, {"id": "idor-2", "labId": "idor", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Extract Bob's secret API key flag.", "placeholder": "FLAG{...}", "hint": "Look at Bob's api_key field (submit the FLAG{...} part).", "hashes": [{"h": "75bc8b645ff24488d3b90c8a223f17c700e8217af8f09ebe7507b81e72c2dea2", "cs": true}, {"h": "f01103dbea1b0b0b19f27e55ec8874af41b13552d2f1e9c1ac9f5a7bd1aed655", "cs": false}]}, {"id": "idor-3", "labId": "idor", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Access Charlie's finance record (id=4). What is Charlie's email address?", "placeholder": "email@wahh.local", "hint": "Change Target Record ID to 4 (or DOC-1004).", "hashes": [{"h": "145e42656e4dfe4799f638932643a8e1518d1aaf2bbe40e0838c892461407d5d", "cs": false}]}, {"id": "idor-4", "labId": "idor", "match": {"difficulty": ["medium"]}, "pts": 75, "q": "[Medium] Spoof the X-User-Id header to read admin's record (id=1) and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Set Target ID=1 and X-User-Id=1.", "hashes": [{"h": "5947447ac980d45244448fa72a49e8f6df6b6518142d222c506830ac4ad3ddd8", "cs": true}]}, {"id": "idor-5", "labId": "idor", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Forge an unsigned Base64 role=admin token to read admin's record (id=1) and submit the levelFlag.", "placeholder": "FLAG{...}", "hint": "Set Target ID=1 and Token=eyJ1c2VyIjoiYWxpY2UiLCJyb2xlIjoiYWRtaW4ifQ==", "hashes": [{"h": "89ee826f48949947b326f639695440e3305b4b7251fdc0521d1ab18c6796bcec", "cs": true}]}, {"id": "idor-patched", "labId": "idor", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] What HTTP status code is returned when Alice (id=2) tries to read id=1 or id=3?", "placeholder": "3-digit HTTP code", "hint": "Try requesting id=1 on Patched.", "hashes": [{"h": "d26eae87829adde551bf4b852f9da6b8c3c2db9b65b8b68870632a2db5f53e00", "cs": false}, {"h": "0f9acc04dbac5096b11f6f3b16188ffd8e9ec18a1f6408015285454581080cf9", "cs": false}]}, {"id": "auth-1", "labId": "auth", "match": {"action": ["login"], "difficulty": ["easy"]}, "pts": 50, "q": "[Easy \u2022 Login] Enumerate the login form (verbose error + latency). Which privileged username exists?", "placeholder": "username", "hint": "Try 'admin' vs 'nobody'.", "hashes": [{"h": "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918", "cs": false}]}, {"id": "auth-2", "labId": "auth", "match": {"action": ["login"], "difficulty": ["medium"]}, "pts": 75, "q": "[Medium \u2022 Login] Capture the enumeration flag returned on Medium ~240ms timing side-channel.", "placeholder": "FLAG{...}", "hint": "Login with username 'admin' and any wrong password on Medium.", "hashes": [{"h": "a782a5ee3868aa4c9814d8b81831bafc07b125464c04c656635714e76ba08c90", "cs": true}]}, {"id": "auth-3", "labId": "auth", "match": {"action": ["reset"], "difficulty": ["easy", "medium"]}, "pts": 100, "q": "[Reset] Exploit the unthrottled 4-digit password reset OTP for admin and submit the flag.", "placeholder": "FLAG{...}", "hint": "Username=admin, OTP=0420 (no rate limit!).", "hashes": [{"h": "364165e7634fe65775088accdd64aaad4825a41174a5bc29e170397fccb64818", "cs": true}]}, {"id": "auth-4", "labId": "auth", "match": {"action": ["login", "reset"], "difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Spot the subtle ~60ms real timing leak (login as admin) OR crack Reset PIN 001337 for levelFlag.", "placeholder": "FLAG{...}", "hint": "Send login with username=admin (or Reset with PIN 001337).", "hashes": [{"h": "9827053220c0537ef1ae09f025accf81e51a4ee673eb79d8e8c9980b7ed76bfe", "cs": true}]}, {"id": "auth-patched", "labId": "auth", "match": {"action": ["login", "reset"], "difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Why are latency for 'nobody' and 'admin' identical (~240ms) on Patched Login?", "placeholder": "2 words (e.g. dummy hash)", "hint": "Server computes a d____ h___ even when user does not exist.", "hashes": [{"h": "dda44f026eff86dd7cec8c0d48a321f87c12c7b7f57e08d28f4c77e07316069a", "cs": false}, {"h": "d96f320231d6db03753f336583a65dd1ac1dd6834e6e5dcd9dc4d23db057b91b", "cs": false}, {"h": "bfda72dcadbbe9fae0d128b2cf7a27064f1b7c51ed6f92763465ab2a470cc2ce", "cs": false}]}, {"id": "logic-1", "labId": "logic", "match": {"action": ["checkout"], "difficulty": ["easy", "medium"]}, "pts": 50, "q": "[Calculate] What is the server-computed price for 1 Laptop ($1,200) + 2 Stickers ($10 each)?", "placeholder": "e.g. 1220", "hint": "Set Laptop=1, Sticker=2 and Submit Order.", "hashes": [{"h": "f79b8977720743f5e7c8b5b2e3813a8a4cc9aacd97eb20fcf41a7169e66ec1b9", "cs": false}, {"h": "22445a3474c96f5fe9bef2976840bc746362f87764e5d8de8e3a2d03357518f9", "cs": false}]}, {"id": "logic-2", "labId": "logic", "match": {"action": ["checkout"], "difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Exploit negative sticker quantity so total <= $50 and submit the flag.", "placeholder": "FLAG{...}", "hint": "Set Laptop=1, Sticker=-120 on Easy.", "hashes": [{"h": "5f7b38e9fa53481a59c941f533ee006453dbb904bb14c1e72bce04e7c4cdd39a", "cs": true}]}, {"id": "logic-3", "labId": "logic", "match": {"action": ["confirm"], "difficulty": ["easy", "medium"]}, "pts": 100, "q": "[Step Skip] Exploit workflow step-skipping via POST /checkout/confirm without paying.", "placeholder": "FLAG{...}", "hint": "Click Submit Order with Endpoint = POST /checkout/confirm.", "hashes": [{"h": "227e3e7a3f8fc8662d6f3e0eda61a55d6c871259936219f1c8c1271bfb6f099a", "cs": true}]}, {"id": "logic-4", "labId": "logic", "match": {"action": ["checkout", "confirm"], "difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Send client-controlled paymentDone: true JSON via curl/Burp on Hard /confirm to get levelFlag.", "placeholder": "FLAG{...}", "hint": "Run the cURL command with \"action\":\"confirm\" and \"paymentDone\":true.", "hashes": [{"h": "c091f5ebb6bc1c4ede9fd702a7be136433beb26f5ef8ec6ede0a9a8184641a3d", "cs": true}]}, {"id": "logic-patched", "labId": "logic", "match": {"action": ["checkout", "confirm"], "difficulty": ["patched"]}, "pts": 50, "q": "[Patched] What HTTP status blocks unconfirmed /checkout/confirm on Patched?", "placeholder": "3-digit HTTP code", "hint": "Select Endpoint = /checkout/confirm on Patched and Submit.", "hashes": [{"h": "d26eae87829adde551bf4b852f9da6b8c3c2db9b65b8b68870632a2db5f53e00", "cs": false}, {"h": "0f9acc04dbac5096b11f6f3b16188ffd8e9ec18a1f6408015285454581080cf9", "cs": false}]}, {"id": "ssrf-1", "labId": "ssrf", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Fetch http://127.0.0.1/admin. What is the admin username shown?", "placeholder": "username", "hint": "Look at the 'User:' line in the internal admin response.", "hashes": [{"h": "186cf774c97b60a1c106ef718d10970a6a06e06bef89553d9ae65d938a886eae", "cs": false}]}, {"id": "ssrf-2", "labId": "ssrf", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Bypass the literal 127.0.0.1 blacklist to read /admin and submit the flag.", "placeholder": "FLAG{...}", "hint": "Use decimal IP http://2130706433/admin or http://127.1/admin.", "hashes": [{"h": "d16903d220c08d53899142f115eeb696ffc26b6e84f6145c0b1fa2aef22c6ab5", "cs": true}]}, {"id": "ssrf-3", "labId": "ssrf", "match": {"difficulty": ["easy", "medium"]}, "pts": 100, "q": "[Cloud Metadata] Fetch AWS IMDSv1 role credentials and submit the leaked SecretAccessKey flag.", "placeholder": "FLAG{...}", "hint": "Fetch http://169.254.169.254/latest/meta-data/iam/security-credentials/web-app-role", "hashes": [{"h": "7b2536803f689d29bb8478e0dbc9321a26b203240b32638d602686d3c9cf35f9", "cs": true}]}, {"id": "ssrf-4", "labId": "ssrf", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Bypass the strict IPv4/metadata blacklist via IPv6 [::1] or URL userinfo '@' parser trick.", "placeholder": "FLAG{...}", "hint": "Try http://[::1]/admin or https://example.com@127.0.0.1/admin.", "hashes": [{"h": "90a8b267fdc402af80763aebd05ab3553506be6347284c4c93bacb068c288899", "cs": true}]}, {"id": "ssrf-patched", "labId": "ssrf", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which public domain is still permitted by the strict URL allowlist?", "placeholder": "domain.com", "hint": "Try the default https://example.com/avatar.png URL.", "hashes": [{"h": "a379a6f6eeafb9a55e378c118034e2751e682fab9f2d30ab13d2125586ce1947", "cs": false}, {"h": "86d4f6f3a1c7d8c871432512aaa93c292436486db7d299e7d362a3fd23b71fd0", "cs": false}]}, {"id": "mass-1", "labId": "massassign", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] What is Alice's starting account balance before exploitation?", "placeholder": "number", "hint": "Send the default JSON profile update.", "hashes": [{"h": "1a6562590ef19d1045d06c4055742d38288e9e6dcd71ccde5cee80f1d5a774eb", "cs": false}, {"h": "a4bb5df8e940d605f1da0c93c8d6085681c561a9edd47904da0c8bbf59ef97dd", "cs": false}]}, {"id": "mass-2", "labId": "massassign", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Raise Alice's balance to 9999+ via Mass Assignment and submit the balance flag.", "placeholder": "FLAG{...}", "hint": "Add \"balance\": 9999 to the JSON request body.", "hashes": [{"h": "a2422575636fac404ad578da896db9458b537ced051782c544585c82b5cd0be5", "cs": true}]}, {"id": "mass-3", "labId": "massassign", "match": {"difficulty": ["easy"]}, "pts": 100, "q": "[Easy] Escalate Alice to admin via Mass Assignment and submit the admin role flag.", "placeholder": "FLAG{...}", "hint": "Add \"role\": \"admin\" or \"is_admin\": true.", "hashes": [{"h": "a742bad513450538ba89e9ca5cde19e4c2ceb6fbad48aa4b703d0d5b18e70b19", "cs": true}]}, {"id": "mass-4", "labId": "massassign", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Top-level role/is_admin are blocked! Inject nested meta.is_admin or permissions array to get levelFlag.", "placeholder": "FLAG{...}", "hint": "Send: {\"display_name\":\"Alice\",\"meta\":{\"is_admin\":true}}", "hashes": [{"h": "142e1dcbdc6874140b3312be2c9bc8df1d12770b162e1779ecc1265ea6c2d34d", "cs": true}]}, {"id": "mass-patched", "labId": "massassign", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which field besides 'display_name' is allowed by the DTO allowlist?", "placeholder": "field name", "hint": "Check the Difficulty dropdown label.", "hashes": [{"h": "0532018263446433469480bac5ab768a7e036aee50f3ea63cd5f77b48ac19a87", "cs": false}]}, {"id": "jwt-1", "labId": "jwt", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy \u2022 alg=none] Modify header alg to 'none', set role='admin', leave signature empty (e.g. hdr.claims.) and submit flag.", "placeholder": "FLAG{...}", "hint": "Decode header & payload, set alg='none', role='admin', keep trailing dot (header.payload.).", "hashes": [{"h": "fce9476dc71b862973abfa2a5f537fb6563ecefd5be79947cc4a3df43f2c539d", "cs": true}]}, {"id": "jwt-2", "labId": "jwt", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium \u2022 Weak Secret] Crack Alice's sample HS256 secret (or use Decoder/JWT signer with weak secret) to forge role='admin'.", "placeholder": "FLAG{...}", "hint": "Weak dictionary secret is 'secret123'. Sign {\"sub\":\"alice\",\"role\":\"admin\"} with HS256.", "hashes": [{"h": "3fd60da7a9a5711cf4f220ceca08d8fd90681b6435e2cab6069290bf0b02ad13", "cs": true}]}, {"id": "jwt-3", "labId": "jwt", "match": {"difficulty": ["hard"]}, "pts": 125, "q": "[Hard \u2022 kid Traversal] Point header kid='../../dev/null' and sign role='admin' with empty key '' to capture flag.", "placeholder": "FLAG{...}", "hint": "Use header {\"alg\":\"HS256\",\"typ\":\"JWT\",\"kid\":\"../../dev/null\"} + empty signing key ''.", "hashes": [{"h": "c76243cc987dbfbe4acbd87500280dbd32f10e662abecd8a816e8177165c921e", "cs": true}]}, {"id": "jwt-patched", "labId": "jwt", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] What HTTP status rejects alg='none' and invalid signatures on Patched JWT verification?", "placeholder": "3-digit HTTP code", "hint": "Send an alg=none token on Patched.", "hashes": [{"h": "dcaadad1cfce437735b81ab025f776e5857e48558c47f6960e6a5f2595664a85", "cs": false}, {"h": "b5fec5ed093ee75e8977211a76da8035bdac21b70b94beaecd381800927421bc", "cs": false}]}, {"id": "cmdi-1", "labId": "cmdi", "match": {"difficulty": ["easy"]}, "pts": 50, "q": "[Easy] Append '; cat flag.txt' to the ping host input and submit the flag.", "placeholder": "FLAG{...}", "hint": "Enter: 8.8.8.8; cat flag.txt", "hashes": [{"h": "30914beab610357c6a5f09b7da9c4e42f2866b4d67687f8ee9f0f2b018e5deab", "cs": true}]}, {"id": "cmdi-2", "labId": "cmdi", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Bypass blocked ';' and spaces using '|' and '${IFS}' to read flag.txt.", "placeholder": "FLAG{...}", "hint": "Enter: 8.8.8.8|cat${IFS}flag.txt", "hashes": [{"h": "307602256c5092dd3c0c8dedb0c902ce83d644cda6bea841b114d1026a6b5a1c", "cs": true}]}, {"id": "cmdi-3", "labId": "cmdi", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] All operators & spaces are stripped! Use newline '%0a' injection (e.g. 8.8.8.8%0aid) for flag.", "placeholder": "FLAG{...}", "hint": "Enter: 8.8.8.8%0aid", "hashes": [{"h": "85109631b8042ff54ab27aa50aa3c790d65e757c842164f3ebcc3640238b0707", "cs": true}]}, {"id": "cmdi-patched", "labId": "cmdi", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which Python subprocess parameter disables the system shell interpreter completely?", "placeholder": "e.g. param=False", "hint": "Check the Ch 10 study note or Patched error message.", "hashes": [{"h": "809ce5638db5d5ffc241f8c134dc1f65d1bc66b3b771b597d02328f6b37d3384", "cs": false}, {"h": "809ce5638db5d5ffc241f8c134dc1f65d1bc66b3b771b597d02328f6b37d3384", "cs": false}, {"h": "c51dfa6da243a9404de5b82f973b0785f60308852954118e6c498d9643ff1bd2", "cs": false}]}, {"id": "xxe-1", "labId": "xxe", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Define a SYSTEM entity reading file:///etc/xxe_secret.txt and submit the flag.", "placeholder": "FLAG{...}", "hint": "Use <!DOCTYPE data [<!ENTITY xxe SYSTEM \"file:///etc/xxe_secret.txt\">]><user>&xxe;</user>", "hashes": [{"h": "f901e743375ae66d8f9cd708ad4a8c3b673f1ff0eba0436dd5a12b1185944404", "cs": true}]}, {"id": "xxe-2", "labId": "xxe", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Literal 'ENTITY xxe' is blocked! Rename the entity (e.g. sec) to read file:///etc/xxe_secret.txt.", "placeholder": "FLAG{...}", "hint": "Use <!ENTITY sec SYSTEM \"file:///etc/xxe_secret.txt\"> and reference &sec;.", "hashes": [{"h": "5c9b389377e66544e47bf2476e98f0f38261410f225c2e949b36e11da78a47ef", "cs": true}]}, {"id": "xxe-patched", "labId": "xxe", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which safe Python XML library blocks DOCTYPE and external entity resolution by default?", "placeholder": "library name", "hint": "Starts with 'defused...'", "hashes": [{"h": "8018460bcbbfee4b69f0e3a3cf6d1b89e0fb9429d45231eddc41b73b649c3efa", "cs": false}]}, {"id": "csrf-1", "labId": "csrf", "match": {"scenario": ["csrf"], "difficulty": ["easy"]}, "pts": 50, "q": "[CSRF Easy] Update Alice's email with no CSRF token to capture the flag.", "placeholder": "FLAG{...}", "hint": "Send request on Easy with any attacker email.", "hashes": [{"h": "2326f7380e1a47e55618fcc0b5e1530e5f4e5173fe3d1b34ca6458a2c22de66d", "cs": true}]}, {"id": "csrf-2", "labId": "csrf", "match": {"scenario": ["csrf"], "difficulty": ["medium"]}, "pts": 75, "q": "[CSRF Medium] Validation checks token only if provided \u2014 clear/omit csrfToken to bypass!", "placeholder": "FLAG{...}", "hint": "Leave the CSRF Token input empty on Medium.", "hashes": [{"h": "fe4f28bf3f6a86b9c4e1ce514d74f3d3a5a1630b94b81d1e2248f42955032c36", "cs": true}]}, {"id": "csrf-3", "labId": "csrf", "match": {"scenario": ["csrf"], "difficulty": ["hard"]}, "pts": 100, "q": "[CSRF Hard] Bypass naive substring Origin/Referer validation using a lookalike domain.", "placeholder": "FLAG{...}", "hint": "Set Origin header to https://webseclab.local.evil.com", "hashes": [{"h": "b169129e56e6d78bb6c24cbd283bb15bbcc48ebcb1beda21d4ba84b15cf0b7dd", "cs": true}]}, {"id": "csrf-4", "labId": "csrf", "match": {"scenario": ["cors"], "difficulty": ["easy"]}, "pts": 75, "q": "[CORS Easy] Reflect arbitrary Origin (e.g. https://attacker.com) with Credentials: true to steal API key flag.", "placeholder": "FLAG{...}", "hint": "Scenario=CORS, Origin=https://attacker.com", "hashes": [{"h": "4bf4c6943e62271c164aed28175e9822129c25eff3957043ae7225889dbae87c", "cs": true}]}, {"id": "csrf-5", "labId": "csrf", "match": {"scenario": ["cors"], "difficulty": ["medium"]}, "pts": 100, "q": "[CORS Medium] Exploit trusted 'Origin: null' (sandboxed iframe origin) for the flag.", "placeholder": "FLAG{...}", "hint": "Scenario=CORS, Difficulty=Medium, set Origin=null", "hashes": [{"h": "9ed55a637da97e9d7f84d6a4a6035ea687402f2b611f9f8064f7aeafadf9d2d7", "cs": true}]}, {"id": "csrf-6", "labId": "csrf", "match": {"scenario": ["cors"], "difficulty": ["hard"]}, "pts": 100, "q": "[CORS Hard] Exploit weak prefix origin matching using https://webseclab.local.evil.com.", "placeholder": "FLAG{...}", "hint": "Scenario=CORS, Difficulty=Hard, Origin=https://webseclab.local.evil.com", "hashes": [{"h": "b7c1641f5b62f01deff2829c9f4c08826f170e135febcadc852cac2d4cc8760d", "cs": true}]}, {"id": "csrf-patched", "labId": "csrf", "match": {"scenario": ["csrf", "cors"], "difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which cookie attribute prevents cross-site browsers from sending session cookies on forged POST requests?", "placeholder": "attribute=value or name", "hint": "Same____=Strict", "hashes": [{"h": "3edbd67a4e33cd9d9d30d7e8e2e915f1557deb987a1e3f5b4dc29fffc67a2a09", "cs": false}, {"h": "57658206d48a25d2a57a3ef106ba7231c057110dbf0c78259c2f7b512e95c329", "cs": false}, {"h": "d569fe0de281c395f4f14a55436da674d7cae32c290fc9a71ccd47088492b468", "cs": false}]}, {"id": "race-1", "labId": "race", "match": {"difficulty": ["easy"]}, "pts": 125, "q": "[Easy \u2022 TOCTOU] Send 5 concurrent parallel requests (click 'Fire 5 Concurrent Requests' or parallel cURL) to redeem $50 multiple times!", "placeholder": "FLAG{...}", "hint": "Click Reset Wallet, then Fire 5 Concurrent Requests on Easy.", "hashes": [{"h": "0172263995e3d857d7a8bba047c476fb914a95cd0f8cc5d1974845e1e2437d43", "cs": true}]}, {"id": "race-patched", "labId": "race", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] When 5 threads race on Patched (mutex lock), how many coupon redemptions succeed?", "placeholder": "number", "hint": "Click Reset, switch to Patched, and Fire 5 Concurrent Requests.", "hashes": [{"h": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b", "cs": false}, {"h": "a048e640908046be06e00eab37742b5d5ff80964af58cfd22f7cb2de4dfe375f", "cs": false}]}, {"id": "zip-1", "labId": "zipslip", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Put '../../evil.txt' as the ZIP archive member path to escape /var/www/html/extract/.", "placeholder": "FLAG{...}", "hint": "Enter archive entry name: ../../evil.txt", "hashes": [{"h": "f6b1bb586f50c352fce16304acb7592491ed870015a1f892754b7b0c42dea8dc", "cs": true}]}, {"id": "zip-2", "labId": "zipslip", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Bypass single '../' stripping on archive member name using '....//....//evil.txt'.", "placeholder": "FLAG{...}", "hint": "Enter: ....//....//evil.txt", "hashes": [{"h": "63c4ddecb86642fa8642e7071eaf20f3b90d76c831b5b111e04a7d57c5b092ed", "cs": true}]}, {"id": "zip-3", "labId": "zipslip", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard] Bypass the missing trailing-slash prefix check using '../extract_evil/shell.txt'.", "placeholder": "FLAG{...}", "hint": "Enter: ../extract_evil/shell.txt", "hashes": [{"h": "bceff2c63b06cc3b0313da2c161db5516adc8a4157ffbda4bf6dd2d383b9933c", "cs": true}]}, {"id": "zip-patched", "labId": "zipslip", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which Python os.path function cleanly prevents Zip Slip regardless of trailing slashes?", "placeholder": "os.path.c_____", "hint": "Starts with os.path.common...", "hashes": [{"h": "7665251ebb9aac2a32db5f5bed9b5bfc70836441794a8eb420e5ab23510dc0d0", "cs": false}, {"h": "1ea596d4e67dcb72778062ab7a9e38d559d40fdcbe7606f673c33d447fd58cfc", "cs": false}, {"h": "eaf522e14e78183a73e5f14e8da44c4655587e402207ab3977a399339144d98e", "cs": false}]}, {"id": "proto-1", "labId": "proto", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy] Inject a '__proto__' JSON key to pollute Object.prototype.isAdmin = true.", "placeholder": "FLAG{...}", "hint": "Send: {\"username\":\"alice\",\"__proto__\":{\"isAdmin\":true}}", "hashes": [{"h": "b3501d4633e25b565245bcbdb80473b67f07298a5000eda4e721a00bf6a6f26b", "cs": true}]}, {"id": "proto-2", "labId": "proto", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium] Top-level '__proto__' is stripped! Pollute via 'constructor.prototype' instead.", "placeholder": "FLAG{...}", "hint": "Send: {\"constructor\":{\"prototype\":{\"isAdmin\":true}}}", "hashes": [{"h": "3b06ce392ff0311df25ac29de6f31b8a6b1b7db6bd5d2df068fe021ae855584a", "cs": true}]}, {"id": "proto-patched", "labId": "proto", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Name ONE forbidden key blocked alongside '__proto__' on Patched.", "placeholder": "key name", "hint": "Either c_________ or p________.", "hashes": [{"h": "e3c1703abf8a6b3df04dd30e184fe02bb6724f46830b544562ff083169371068", "cs": false}, {"h": "b34563e2ebeb771708ba0648c9385383f61cc11e86af6076848433059c14b2df", "cs": false}]}, {"id": "oauth-1", "labId": "oauth", "match": {"difficulty": ["easy"]}, "pts": 75, "q": "[Easy \u2022 Open Redirect] Steal the authorization code by changing redirectUri to https://attacker.com/steal.", "placeholder": "FLAG{...}", "hint": "Set Redirect URI = https://attacker.com/steal on Easy.", "hashes": [{"h": "842d37a074b46b42b89c2890a8089b4c307fe386d97b5c9a084e54db00a9b5cb", "cs": true}]}, {"id": "oauth-2", "labId": "oauth", "match": {"difficulty": ["medium"]}, "pts": 100, "q": "[Medium \u2022 Login CSRF] Submit an authorize request with an EMPTY 'state' parameter to capture the flag.", "placeholder": "FLAG{...}", "hint": "Keep valid redirectUri and clear the 'state' box.", "hashes": [{"h": "1a53935e1b5efbbb6b9dbe06f3d0e244200906658bf579d3da7822b528b8cf60", "cs": true}]}, {"id": "oauth-3", "labId": "oauth", "match": {"difficulty": ["hard"]}, "pts": 100, "q": "[Hard \u2022 Prefix Bypass] Exploit startswith('https://app.webseclab.local') with a lookalike attacker domain.", "placeholder": "FLAG{...}", "hint": "Set Redirect URI = https://app.webseclab.local.evil.com/callback", "hashes": [{"h": "84f6fccc7895eaba82d86f4ac67806748dcf9c007ba53d26da487af543f152dd", "cs": true}]}, {"id": "oauth-patched", "labId": "oauth", "match": {"difficulty": ["patched"]}, "pts": 50, "q": "[Patched] Which 4-letter OAuth 2.0 extension binds the auth code to a client secret verifier?", "placeholder": "4-letter acronym", "hint": "Proof Key for Code Exchange (P___).", "hashes": [{"h": "ca74bea00c269f053d5ac8df6f09be5b1e86f973195de3fd98e4a1e9838ce8e0", "cs": false}]}, {"id": "chain-1", "labId": "chainbox", "match": {"endpoint": ["robots"]}, "pts": 50, "q": "[Step 1 \u2022 Recon] Inspect /robots.txt. Which hidden folder should you inspect next?", "placeholder": "/folder", "hint": "Look at the first Disallow line.", "hashes": [{"h": "2d5dec6656d6fc02f6b56c2bb8262d7ca0d658cbd3a1f6ccd70ec7bb02454b76", "cs": false}, {"h": "54d00d867758cef816bc4685f58e327b949712b07ebd17c3485f3ffc9e9f5133", "cs": false}]}, {"id": "chain-2", "labId": "chainbox", "match": {"endpoint": ["backup"]}, "pts": 75, "q": "[Step 2 \u2022 Enumeration] Read /backup/notes.txt. Which hidden file path holds the JWT secret?", "placeholder": "/var/...", "hint": "Check the first line of /backup/notes.txt.", "hashes": [{"h": "9145bcd29c6f1f734b56196d4a0fe85be63f1bee66b11f7fbbeb784b873f87b0", "cs": false}, {"h": "b2b68fe3fa894276324d93acbf458f78f0d953d998cbd123bcd4a4193e1398e3", "cs": false}, {"h": "e9cbb0224c4a3d23a6019ba557e0cd568c1ad5e1582ff1e335fb7d99b7a1055d", "cs": false}]}, {"id": "chain-3", "labId": "chainbox", "match": {"endpoint": ["download"]}, "pts": 100, "q": "[Step 3 \u2022 LFI User Flag] Traverse /download to '../config/.env' and submit the USER_FLAG!", "placeholder": "FLAG{...}", "hint": "Endpoint=/download, File=../config/.env", "hashes": [{"h": "bfb68940aa3bd72116267420cd9f0f004be297012da950c4ae8b1a00d3edecda", "cs": true}]}, {"id": "chain-4", "labId": "chainbox", "match": {"endpoint": ["admin_fetch"]}, "pts": 175, "q": "[Step 4 \u2022 JWT + SSRF Root Flag] Sign HS256 Admin JWT with CHAIN_JWT_SECRET, call /admin/fetch bypassing 127.0.0.1 filter to http://2130706433/vault/root-flag!", "placeholder": "FLAG{...}", "hint": "Use Decoder & JWT tab (HS256 secret=chain_hs256_master_2026, payload={\"sub\":\"admin\",\"role\":\"admin\"}) + url=http://2130706433/vault/root-flag.", "hashes": [{"h": "44be0692188721139642c30aa9ed6eb6313ccf94b48bce02f337f5c47cd65800", "cs": true}]}, {"id": "wp-1", "labId": "wp", "match": {"scenario": ["enum"], "difficulty": ["easy"]}, "pts": 50, "q": "[WP Enum \u2022 Easy] Probe /?author=1 or /wp-json/wp/v2/users. What is the administrator username slug?", "placeholder": "wp_admin_...", "hint": "Run Target = /?author=1 on Easy.", "hashes": [{"h": "cc66b7f9a301744dce3f20205a758cfb802f246f7d3fe207c72565e75ca24938", "cs": false}]}, {"id": "wp-2", "labId": "wp", "match": {"scenario": ["enum"], "difficulty": ["hard"]}, "pts": 75, "q": "[WP Enum \u2022 Hard] ?author=1 redirect is blocked! Enumerate users via the WordPress REST API endpoint instead.", "placeholder": "FLAG{...}", "hint": "Set Target = /wp-json/wp/v2/users on Hard.", "hashes": [{"h": "bc0f937f89df999e7f8eeb657ec4ff324f0698a9a5bd2941f91d3f6d97881558", "cs": true}]}, {"id": "wp-3", "labId": "wp", "match": {"scenario": ["xmlrpc"], "difficulty": ["easy", "hard"]}, "pts": 100, "q": "[WP XML-RPC] Exploit /xmlrpc.php system.multicall for wp_admin_alex (password: Summer2026!) and submit the flag.", "placeholder": "FLAG{...}", "hint": "Include system.multicall, wp_admin_alex, and Summer2026! in Target/Body.", "hashes": [{"h": "568d61627fd5d67c201c48a26d7701b13613bc233c59eb6972ffd31e3b3f2c81", "cs": true}]}, {"id": "wp-4", "labId": "wp", "match": {"scenario": ["exposure"], "difficulty": ["easy"]}, "pts": 75, "q": "[WP Config Leak \u2022 Easy] Read the exposed /wp-config.php.bak backup file and submit the AUTH_KEY flag.", "placeholder": "FLAG{...}", "hint": "Set Target = /wp-config.php.bak on Easy.", "hashes": [{"h": "22bc0b7dfbd1528b93a13276b31dbceb856018add9e086c0dffa499c872e9d06", "cs": true}]}, {"id": "wp-5", "labId": "wp", "match": {"scenario": ["exposure"], "difficulty": ["hard"]}, "pts": 100, "q": "[WP Debug Log \u2022 Hard] .bak files are blocked! Read /wp-content/debug.log to leak the subscriber nonce and flag.", "placeholder": "FLAG{...}", "hint": "Set Target = /wp-content/debug.log on Hard.", "hashes": [{"h": "0faeb44100ba239f8e9d987fc44913780654132185e13846e9df7386d1d106fd", "cs": true}]}, {"id": "wp-6", "labId": "wp", "match": {"scenario": ["plugin"], "difficulty": ["easy"]}, "pts": 100, "q": "[WP Plugin \u2022 Easy] Call unauthenticated admin-ajax.php with action=wp_export_users and submit the flag.", "placeholder": "FLAG{...}", "hint": "Enter action=wp_export_users in Target or Body.", "hashes": [{"h": "198a9a455fa64516f5410701713829b3620969634405bde17e49fdbd8d9d4d87", "cs": true}]}, {"id": "wp-7", "labId": "wp", "match": {"scenario": ["plugin"], "difficulty": ["hard"]}, "pts": 125, "q": "[WP Plugin \u2022 Hard] Nonce check is active, but capability check is missing! Replay subscriber nonce from debug.log with action=wp_export_users.", "placeholder": "FLAG{...}", "hint": "Include action=wp_export_users&nonce=wp_nonce_public_112.", "hashes": [{"h": "0ebef6072358ab24d70726ce26086a6edf485176f35a72f2efc1086e68986191", "cs": true}]}, {"id": "wp-patched", "labId": "wp", "match": {"scenario": ["enum", "xmlrpc", "exposure", "plugin"], "difficulty": ["patched"]}, "pts": 50, "q": "[WP Patched] Which WordPress PHP function verifies admin privilege (e.g. 'manage_options') alongside wp_verify_nonce()?", "placeholder": "wp_... or current_...", "hint": "Starts with current_user_...", "hashes": [{"h": "5f91ee21055064311b19e3a851c6270fc841c9dbebd570b3c8636557695fda6d", "cs": false}, {"h": "3ff000acd0c4be924eb6d58f90e39ed61aa537329149538fc38214a9393b2179", "cs": false}]}];

  async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Safe HTML escaping helper (prevents DOM XSS across search, quizzes, labs, exam)
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function levelClass(level) {
    const l = String(level || 'Intermediate').toLowerCase();
    if (l === 'basic') return 'level-basic';
    if (l === 'advanced') return 'level-advanced';
    return 'level-intermediate';
  }

  // XSS-safe Markdown-to-HTML parser
  function renderMarkdown(md) {
    if (!md) return '';

    // 1. Stash code blocks before escaping so they keep formatting
    const codeBlocks = [];
    let text = String(md).trim().replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, function (_, lang, code) {
      const idx = codeBlocks.length;
      const safeLang = escapeHtml(lang || '');
      const safeCode = escapeHtml(code.trim());
      codeBlocks.push(`<pre><button class="copy-code-btn" onclick="copySnippet(this)" type="button">Copy</button><code class="language-${safeLang}">${safeCode}</code></pre>`);
      return `\n\n@@CODEBLOCK_${idx}@@\n\n`;
    });

    // 2. Escape raw HTML in prose (prevents accidental tags or XSS from content)
    text = escapeHtml(text);

    // 3. Inline code
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');

    // 4. Tables (works with or without leading newline)
    text = text.replace(/(?:^|\n)\|(.+)\|\n\|[-:| ]+\|\n((?:\|.*\|(?:\n|$))*)/g, function (_, header, rows) {
      const ths = header.split('|').filter(c => c.trim()).map(c => `<th>${c.trim()}</th>`).join('');
      const trs = rows.trim().split('\n').filter(Boolean).map(row => {
        const tds = row.split('|').filter(c => c.trim()).map(c => `<td>${c.trim()}</td>`).join('');
        return `<tr>${tds}</tr>`;
      }).join('');
      return `\n\n<div style="overflow-x:auto;"><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>\n\n`;
    });

    // 5. Blockquotes (escaped '>')
    text = text.replace(/^&gt;\s*(.+)$/gm, '<blockquote>$1</blockquote>');

    // 6. Headers
    text = text.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
    text = text.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    text = text.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    text = text.replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // 7. Bold & Italics
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>');

    // 8. Unordered lists
    text = text.replace(/^\s*[\*\-]\s+(.*$)/gim, '<li>$1</li>');
    text = text.replace(/((?:<li>.*<\/li>\s*)+)/g, '<ul>$1</ul>');

    // 9. Ordered lists
    text = text.replace(/^\s*\d+\.\s+(.*$)/gim, '<oli>$1</oli>');
    text = text.replace(/((?:<oli>.*<\/oli>\s*)+)/g, function (match) {
      return '<ol>' + match.replace(/<\/?oli>/g, tag => tag === '<oli>' ? '<li>' : '</li>') + '</ol>';
    });

    // 10. Paragraphs
    const blocks = text.split(/\n{2,}/);
    let html = blocks.map(block => {
      block = block.trim();
      if (!block) return '';
      if (/^@@CODEBLOCK_\d+@@$/.test(block)) return block;
      if (block.startsWith('<h') || block.startsWith('<ul') || block.startsWith('<ol') ||
          block.startsWith('<div') || block.startsWith('<table') || block.startsWith('<blockquote')) {
        return block;
      }
      return `<p>${block.replace(/\n/g, '<br>')}</p>`;
    }).join('\n');

    // 11. Restore code blocks
    codeBlocks.forEach((cb, idx) => {
      html = html.replace(`@@CODEBLOCK_${idx}@@`, cb);
    });

    return html;
  }

  window.copySnippet = function (btn) {
    const pre = btn.closest('pre');
    const code = pre ? pre.querySelector('code') : null;
    const text = code ? code.innerText : '';
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.innerText;
      btn.innerText = 'Copied!';
      btn.style.background = 'var(--accent)';
      btn.style.color = '#fff';
      setTimeout(() => {
        btn.innerText = orig;
        btn.style.background = '';
        btn.style.color = '';
      }, 1600);
    }).catch(() => {});
  };

  function copyRawText(text, btn) {
    navigator.clipboard.writeText(text).then(() => {
      if (!btn) return;
      const orig = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = orig; }, 1400);
    }).catch(() => {});
  }

  function getCurrentModule() {
    const mods = window.WAHH_CURRICULUM || [];
    return mods.find(m => m.id === state.currentModuleId) || mods[0];
  }

  function saveState() {
    localStorage.setItem('wahh_completed', JSON.stringify(state.completed));
    localStorage.setItem('wahh_bookmarks', JSON.stringify(state.bookmarks));
    localStorage.setItem('wahh_quiz_results', JSON.stringify(state.quizResults));
    localStorage.setItem('wahh_notes', JSON.stringify(state.notes));
    localStorage.setItem('wahh_tasks', JSON.stringify(state.solvedTasks));
    localStorage.setItem('wahh_theme', state.theme);
    updateProgressStats();
  }

  function updateProgressStats() {
    const modules = window.WAHH_CURRICULUM || [];
    const total = modules.length;
    const completedCount = state.completed.filter(id => modules.some(m => m.id === id)).length;
    const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;

    const fillEl = document.getElementById('headerProgressFill');
    const barEl = document.getElementById('headerProgressBar');
    const textEl = document.getElementById('headerProgressText');
    const statComp = document.getElementById('statCompleted');
    const statQuiz = document.getElementById('statQuizzes');
    const statFlags = document.getElementById('statFlags');

    if (fillEl) fillEl.style.width = `${pct}%`;
    if (barEl) barEl.setAttribute('aria-valuenow', String(pct));
    if (textEl) textEl.textContent = `${pct}%`;
    if (statComp) statComp.textContent = `${completedCount}/${total}`;

    let passedCount = 0;
    Object.values(state.quizResults).forEach(res => {
      if (res && res.passed) passedCount++;
    });
    if (statQuiz) statQuiz.textContent = `${passedCount}/${total}`;

    const solvedCount = TASK_CATALOG.filter(t => Boolean(state.solvedTasks[t.id])).length;
    if (statFlags) statFlags.textContent = `${solvedCount}/${TASK_CATALOG.length}`;
  }

  const MODULE_LAB_MAP = {
    'start-here': 'sqli',
    'ch5': 'idor',
    'ch6': 'auth',
    'ch7': 'jwt',
    'ch8': 'idor',
    'ch9': 'sqli',
    'ch10': ['path', 'cmdi', 'xxe'],
    'ch11': ['logic', 'race'],
    'ch12': 'xss',
    'ch13': 'csrf',
    'ch17': 'ssrf',
    'ch21': 'chainbox',
    'extended-vulns': ['massassign', 'zipslip', 'proto', 'oauth'],
    'wp-security': 'wp'
  };

  const DECODER_MODULES = new Set([
    'ch3', 'ch7', 'ch8', 'ch21'
  ]);

  const activeModuleLabChoice = {};

  function getModuleLabs(modId) {
    const val = MODULE_LAB_MAP[modId];
    if (!val) return [];
    return Array.isArray(val) ? val : [val];
  }

  function getSelectedModuleLab(modId) {
    const list = getModuleLabs(modId);
    if (!list.length) return null;
    if (activeModuleLabChoice[modId] && list.includes(activeModuleLabChoice[modId])) {
      return activeModuleLabChoice[modId];
    }
    return list[0];
  }

  const EXAM_MODULES = new Set([
    'intro', 'ch21', 'master-index', 'cve-case-studies', 'extended-vulns'
  ]);

  let applyLabFocusFn = null;

  function getAllowedTabs(mod) {
    const tabs = ['notes'];
    if ((mod.quiz || []).length > 0) tabs.push('quiz');
    if (getModuleLabs(mod.id).length > 0) tabs.push('playground');
    if (DECODER_MODULES.has(mod.id)) tabs.push('decoder');
    tabs.push('mynotes');
    if (EXAM_MODULES.has(mod.id)) tabs.push('exam');
    return tabs;
  }

  function renderModuleLabsBar(mod) {
    const bar = document.getElementById('moduleLabsBar');
    if (!bar) return;
    const labs = mod ? getModuleLabs(mod.id) : [];
    if (labs.length <= 1) {
      bar.style.display = 'none';
      bar.innerHTML = '';
      return;
    }
    const current = getSelectedModuleLab(mod.id);
    bar.style.display = 'flex';
    bar.innerHTML = `<span style="font-size:0.78rem;color:var(--text-dim);font-weight:700;text-transform:uppercase;letter-spacing:0.04em;">Module Labs:</span>` +
      labs.map(id => {
        const meta = LAB_META.find(l => l.id === id);
        const lTasks = TASK_CATALOG.filter(t => t.labId === id);
        const lDone = lTasks.filter(t => Boolean(state.solvedTasks[t.id])).length;
        const active = id === current ? 'active' : '';
        return `<button type="button" class="module-lab-pill ${active}" data-mod-lab="${escapeHtml(id)}">${escapeHtml(meta ? meta.label : id)} (${lDone}/${lTasks.length})</button>`;
      }).join('');
    bar.querySelectorAll('.module-lab-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-mod-lab');
        activeModuleLabChoice[mod.id] = chosen;
        if (applyLabFocusFn) applyLabFocusFn(chosen, false);
        renderModuleLabsBar(mod);
        updateWorkspaceTabs(mod);
      });
    });
  }

  function updateWorkspaceTabs(mod) {
    const allowed = getAllowedTabs(mod);
    const labIds = getModuleLabs(mod.id);
    const labId = getSelectedModuleLab(mod.id);
    const labLabelEl = document.getElementById('labTabLabel');
    const labCountEl = document.getElementById('labTabCount');

    document.querySelectorAll('.tab-btn').forEach(btn => {
      const t = btn.getAttribute('data-tab');
      btn.style.display = allowed.includes(t) ? '' : 'none';
    });

    if (labIds.length > 0 && labLabelEl && labCountEl) {
      const meta = LAB_META.find(l => l.id === labId);
      const tasks = TASK_CATALOG.filter(t => labIds.includes(t.labId));
      const done = tasks.filter(t => Boolean(state.solvedTasks[t.id])).length;
      labLabelEl.textContent = labIds.length > 1 ? `Labs (${labIds.length})` : (meta ? `Lab: ${meta.label.replace(/^\d+\.\s*/, '')}` : 'Live Lab');
      labCountEl.textContent = `${done}/${tasks.length}`;
      labCountEl.style.display = 'inline-block';
    } else if (labLabelEl && labCountEl) {
      labLabelEl.textContent = 'Live Labs';
      labCountEl.style.display = 'none';
    }

    if (!allowed.includes(state.activeTab)) {
      switchTab('notes');
    } else if (state.activeTab === 'playground' && labId && applyLabFocusFn) {
      renderModuleLabsBar(mod);
      applyLabFocusFn(labId, false);
    }
  }

  function switchTab(targetTab, resetScroll = true) {
    state.activeTab = targetTab;
    document.querySelectorAll('.tab-btn').forEach(b => {
      const isMatch = b.getAttribute('data-tab') === targetTab;
      b.classList.toggle('active', isMatch);
      b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.toggle('active', pane.id === `pane-${targetTab}`);
    });
    if (resetScroll) {
      const mainContent = document.getElementById('mainContent');
      if (mainContent) mainContent.scrollTop = 0;
    }
    if (targetTab === 'playground' && applyLabFocusFn) {
      const mod = getCurrentModule();
      renderModuleLabsBar(mod);
      const mappedLab = mod ? getSelectedModuleLab(mod.id) : null;
      if (mappedLab) applyLabFocusFn(mappedLab, false);
    }
    refreshIcons();
  }

  function renderSidebar() {
    const container = document.getElementById('modulesNavList');
    if (!container) return;

    const modules = getOrderedModules();
    const filtered = modules.filter(m => {
      const catOk = state.categoryFilter === 'all' || m.category === state.categoryFilter;
      const lvlOk = state.levelFilter === 'all' || m.level === state.levelFilter;
      return catOk && lvlOk;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="padding: 1.5rem 1rem; font-size: 0.85rem; color: var(--text-dim); text-align: center;">
          <p style="margin-bottom: 0.75rem;">No modules match both filters.</p>
          <button type="button" class="btn-secondary" id="resetSidebarFiltersBtn" style="margin: 0 auto; font-size: 0.78rem;">Reset Filters</button>
        </div>
      `;
      const rfBtn = document.getElementById('resetSidebarFiltersBtn');
      if (rfBtn) {
        rfBtn.addEventListener('click', () => {
          state.levelFilter = 'all';
          state.categoryFilter = 'all';
          document.querySelectorAll('.level-pill').forEach(p => p.classList.toggle('active', p.getAttribute('data-level') === 'all'));
          const catSel = document.getElementById('categoryFilterSelect');
          if (catSel) catSel.value = 'all';
          renderSidebar();
        });
      }
      return;
    }

    const stageCounts = {};
    filtered.forEach(m => {
      const lv = m.level || 'Intermediate';
      stageCounts[lv] = (stageCounts[lv] || 0) + 1;
    });

    const stageMeta = {
      Basic: { title: 'Stage 1 • Basic', cls: 'stage-basic' },
      Intermediate: { title: 'Stage 2 • Intermediate', cls: 'stage-intermediate' },
      Advanced: { title: 'Stage 3 • Advanced', cls: 'stage-advanced' }
    };

    let lastLevel = null;
    const htmlParts = [];

    filtered.forEach(m => {
      const lvl = m.level || 'Intermediate';
      if (lvl !== lastLevel) {
        lastLevel = lvl;
        const sm = stageMeta[lvl] || { title: lvl, cls: 'stage-intermediate' };
        htmlParts.push(`<div class="sidebar-stage-header ${sm.cls}"><span>${sm.title}</span><span>${stageCounts[lvl]}</span></div>`);
      }

      const isActive = m.id === state.currentModuleId;
      const isCompleted = state.completed.includes(m.id);
      const isBookmarked = state.bookmarks.includes(m.id);
      const quizRes = state.quizResults[m.id];
      const hasScore = quizRes && typeof quizRes.score === 'number';
      const numDisplay = m.number === -1 ? 'Start' : (m.number === 0 ? 'Intro' : (m.number === 22 ? 'Index' : (m.number === 23 ? 'CVE' : (m.number === 24 ? 'Ext' : `Ch ${m.number}`))));

      htmlParts.push(`
        <div class="module-nav-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}" data-id="${escapeHtml(m.id)}" role="button" tabindex="0">
          <div class="nav-item-left">
            <span class="module-num">${numDisplay}</span>
            <div class="module-title-wrap">
              <strong>${escapeHtml(m.title.replace(/^Chapter \d+:\s*/, ''))}</strong>
              <div class="nav-item-meta-row">
                <span class="mini-level ${levelClass(lvl)}">${escapeHtml(lvl)}</span>
                <span>${escapeHtml(m.readingTime)}</span>
              </div>
            </div>
          </div>
          <div class="nav-item-badges">
            ${isBookmarked ? '<span title="Bookmarked" style="color:var(--accent-warning);font-size:0.75rem;">★</span>' : ''}
            ${hasScore ? `<span class="quiz-score-badge" title="Quiz score">${quizRes.score}/${quizRes.total}</span>` : ''}
            <span class="check-indicator" title="Completed">✓</span>
          </div>
        </div>
      `);
    });

    container.innerHTML = htmlParts.join('');

    container.querySelectorAll('.module-nav-item').forEach(item => {
      const go = () => navigateToModule(item.getAttribute('data-id'));
      item.addEventListener('click', go);
      item.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go();
        }
      });
    });

    const activeNav = container.querySelector('.module-nav-item.active');
    if (activeNav) activeNav.scrollIntoView({ block: 'nearest' });
  }

  function navigateToModule(id) {
    state.currentModuleId = id;
    renderSidebar();
    renderCurrentModule();
    saveState();

    const mainContent = document.getElementById('mainContent');
    if (mainContent) mainContent.scrollTop = 0;

    const sidebar = document.getElementById('appSidebar');
    if (sidebar) sidebar.classList.remove('open');
  }

  function renderCurrentModule() {
    const mod = getCurrentModule();
    if (!mod) return;

    const bannerCategory = document.getElementById('bannerCategory');
    const bannerLevel = document.getElementById('bannerLevel');
    const bannerReadTime = document.getElementById('bannerReadTime');
    const bannerTitle = document.getElementById('bannerTitle');
    const bannerSubtitle = document.getElementById('bannerSubtitle');
    const bannerOverview = document.getElementById('bannerOverview');
    const bannerLabBtn = document.getElementById('bannerLabBtn');
    const bannerLabBtnText = document.getElementById('bannerLabBtnText');
    const markCompleteBtn = document.getElementById('markCompleteBtn');
    const markCompleteText = document.getElementById('markCompleteBtnText');
    const bookmarkBtn = document.getElementById('bookmarkBtn');
    const bookmarkBtnText = document.getElementById('bookmarkBtnText');

    if (bannerCategory) bannerCategory.textContent = mod.category;
    if (bannerLevel) {
      bannerLevel.textContent = mod.level || 'Intermediate';
      bannerLevel.className = `level-badge ${levelClass(mod.level)}`;
    }
    if (bannerReadTime) bannerReadTime.textContent = `${mod.readingTime} read`;
    if (bannerTitle) bannerTitle.textContent = mod.title;
    if (bannerSubtitle) bannerSubtitle.textContent = mod.subtitle;
    if (bannerOverview) bannerOverview.textContent = mod.overview;

    if (bannerLabBtn && bannerLabBtnText) {
      if (mod.labLink) {
        bannerLabBtn.style.display = 'inline-flex';
        bannerLabBtnText.textContent = mod.labLink.label;
        bannerLabBtn.onclick = () => {
          if (mod.labLink.lab === 'decoder') {
            switchTab('decoder');
          } else {
            activeModuleLabChoice[mod.id] = mod.labLink.lab;
            switchTab('playground');
            if (applyLabFocusFn) applyLabFocusFn(mod.labLink.lab, true);
          }
        };
      } else {
        bannerLabBtn.style.display = 'none';
      }
    }

    const isCompleted = state.completed.includes(mod.id);
    if (markCompleteBtn && markCompleteText) {
      if (isCompleted) {
        markCompleteBtn.style.background = 'var(--bg-card)';
        markCompleteBtn.style.color = 'var(--accent)';
        markCompleteBtn.style.borderColor = 'var(--accent)';
        markCompleteText.textContent = 'Completed ✓';
      } else {
        markCompleteBtn.style.background = 'var(--accent)';
        markCompleteBtn.style.color = '#fff';
        markCompleteBtn.style.borderColor = 'var(--accent)';
        markCompleteText.textContent = 'Mark Complete';
      }
    }

    const isBookmarked = state.bookmarks.includes(mod.id);
    if (bookmarkBtn && bookmarkBtnText) {
      if (isBookmarked) {
        bookmarkBtn.style.borderColor = 'var(--accent-warning)';
        bookmarkBtn.style.color = 'var(--accent-warning)';
        bookmarkBtnText.textContent = 'Bookmarked ★';
      } else {
        bookmarkBtn.style.borderColor = 'var(--border-subtle)';
        bookmarkBtn.style.color = 'var(--text-main)';
        bookmarkBtnText.textContent = 'Bookmark';
      }
    }

    renderStudyNotes(mod);
    renderQuiz(mod);
    updateWorkspaceTabs(mod);

    const notesArea = document.getElementById('userChapterNotes');
    if (notesArea) notesArea.value = state.notes[mod.id] || '';

    const quizCountEl = document.getElementById('quizTabCount');
    if (quizCountEl) quizCountEl.textContent = (mod.quiz || []).length;

    refreshIcons();
  }

  function renderStudyNotes(mod) {
    const container = document.getElementById('notesContainer');
    if (!container) return;

    if (!mod.sections || mod.sections.length === 0) {
      container.innerHTML = `<div style="padding: 2rem; color: var(--text-dim);">No study notes available for this section.</div>`;
      return;
    }

    // Technical Sections (rendered first to discover real anchor targets)
    const sectionIds = mod.sections.map(s => s.id);
    const sectionsHtml = mod.sections.map((sec, idx) => {
      const parsedContent = renderMarkdown(sec.content);
      const takeaways = (sec.keyTakeaways || []).map(t => `<li>${escapeHtml(t)}</li>`).join('');
      return `
        <article class="section-block" id="${escapeHtml(sec.id)}">
          <h2>${idx + 1}. ${escapeHtml(sec.title)}</h2>
          <div class="section-body">${parsedContent}</div>
          ${takeaways ? `
            <div class="takeaways-box">
              <h4><i data-lucide="check-circle" style="width:16px;"></i> Key Takeaways &amp; Defense Rules</h4>
              <ul>${takeaways}</ul>
            </div>
          ` : ''}
        </article>
      `;
    }).join('');

    // Cheat Sheet Card (if available)
    let cheatHtml = '';
    if (mod.cheatSheet && mod.cheatSheet.length > 0) {
      cheatHtml = `
        <div class="cheat-sheet-card">
          <h3><i data-lucide="zap" style="width: 18px; color: var(--accent-warning);"></i> Quick Payload &amp; Defense Cheat Sheet</h3>
          <div style="overflow-x:auto;">
            <table>
              <thead>
                <tr><th>Check</th><th>Probe</th><th>Example Payload / Bypass</th><th>Primary Defense</th></tr>
              </thead>
              <tbody>
                ${mod.cheatSheet.map((item, i) => `
                  <tr>
                    <td><strong>${escapeHtml(item.title)}</strong></td>
                    <td><code>${escapeHtml(item.probe)}</code></td>
                    <td><code>${escapeHtml(item.payload)}</code> <button class="cheat-copy-btn" data-cheat-idx="${i}" type="button">Copy</button></td>
                    <td>${escapeHtml(item.defense)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // Syllabus Explorer Card
    const topics = mod.topics || [];
    const totalSubtopics = topics.reduce((acc, t) => acc + (t.subtopics ? t.subtopics.length : 0), 0);
    const fallbackSecId = sectionIds[0] || '';
    const explorerHtml = topics.length > 0 ? `
      <div class="syllabus-explorer-card">
        <div class="syllabus-explorer-header">
          <div>
            <h3><i data-lucide="list-tree" style="width: 18px; color: var(--accent);"></i> Official Handbook Syllabus Map</h3>
            <p><strong>${topics.length}</strong> Topics • <strong>${totalSubtopics}</strong> Subtopics • Click any chip to jump to notes</p>
          </div>
          <span class="coverage-badge">${escapeHtml(mod.level || 'Intermediate')} Track</span>
        </div>
        <div class="syllabus-topics-grid">
          ${topics.map((top, tIdx) => `
            <div class="syllabus-topic-block">
              <h5>${tIdx + 1}. ${escapeHtml(top.title)}</h5>
              <div class="subtopics-pill-wrap">
                ${(top.subtopics || []).map(sub => {
                  const slug = slugify(sub);
                  return `<a href="#sub-${slug}" class="subtopic-chip" data-sub-slug="${slug}" data-fallback-sec="${escapeHtml(fallbackSecId)}">• ${escapeHtml(sub)}</a>`;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    container.innerHTML = sectionsHtml + cheatHtml + explorerHtml;

    // Bind cheat-sheet copy buttons safely (no inline string injection)
    container.querySelectorAll('.cheat-copy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-cheat-idx'), 10);
        if (mod.cheatSheet && mod.cheatSheet[idx]) {
          copyRawText(mod.cheatSheet[idx].payload, btn);
        }
      });
    });

    // Wire syllabus chip links with proper whitespace slug matching & fallback scroll
    container.querySelectorAll('.subtopic-chip').forEach(chip => {
      chip.addEventListener('click', e => {
        e.preventDefault();
        const slug = chip.getAttribute('data-sub-slug');
        const slugWords = slug.split('-').filter(w => w.length > 2);
        const headings = Array.from(container.querySelectorAll('.section-block h2, .section-body h3, .section-body h4'));
        let target = headings.find(h => {
          const hs = slugify(h.textContent);
          return hs.includes(slug) || slug.includes(hs);
        });
        if (!target && slugWords.length > 0) {
          let bestScore = 0;
          headings.forEach(h => {
            const hs = slugify(h.textContent);
            const score = slugWords.filter(w => hs.includes(w)).length;
            if (score > bestScore) { bestScore = score; target = h; }
          });
          if (bestScore < 2) target = null;
        }
        if (!target) {
          const fallbackId = chip.getAttribute('data-fallback-sec');
          target = document.getElementById(fallbackId);
        }
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function renderQuiz(mod) {
    const container = document.getElementById('quizCardsList');
    const chapterTitleEl = document.getElementById('quizChapterTitle');
    if (!container) return;

    if (chapterTitleEl) chapterTitleEl.textContent = `${mod.title} - Assessment Quiz`;

    const quizzes = mod.quiz || [];
    if (quizzes.length === 0) {
      container.innerHTML = `<div style="padding: 2rem; color: var(--text-dim);">No quiz available for this module.</div>`;
      return;
    }

    const saved = state.quizResults[mod.id] || { answers: {} };

    container.innerHTML = quizzes.map((q, qIndex) => {
      const chosenIdx = saved.answers ? saved.answers[q.id] : undefined;
      const isAnswered = typeof chosenIdx === 'number';
      const letters = ['A', 'B', 'C', 'D'];

      return `
        <div class="quiz-card" data-qid="${escapeHtml(q.id)}" data-correct="${q.correctIndex}">
          <div class="quiz-card-header">
            <span class="q-number">QUESTION ${qIndex + 1} OF ${quizzes.length}</span>
            <span class="q-diff">${escapeHtml(q.difficulty || 'Intermediate')}</span>
          </div>
          <div class="q-question-text">${renderInlineCode(q.question)}</div>
          <div class="q-options-list">
            ${q.options.map((opt, optIndex) => {
              let optClass = '';
              if (isAnswered) {
                if (optIndex === q.correctIndex) optClass = 'correct';
                else if (optIndex === chosenIdx) optClass = 'incorrect';
              }
              return `
                <div class="q-option ${optClass}" data-opt="${optIndex}" role="button" tabindex="0">
                  <span class="option-marker">${letters[optIndex]}</span>
                  <span>${renderInlineCode(opt)}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="quiz-explanation-box ${isAnswered ? 'visible' : ''}">
            <h5>Explanation</h5>
            <p>${renderInlineCode(q.explanation)}</p>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.quiz-card').forEach(card => {
      const qid = card.getAttribute('data-qid');
      const correctIdx = parseInt(card.getAttribute('data-correct'), 10);
      const explanationBox = card.querySelector('.quiz-explanation-box');

      card.querySelectorAll('.q-option').forEach(optEl => {
        const handleSelect = () => {
          const selectedIdx = parseInt(optEl.getAttribute('data-opt'), 10);
          if (!state.quizResults[mod.id]) {
            state.quizResults[mod.id] = { answers: {}, score: 0, total: quizzes.length, passed: false };
          }
          state.quizResults[mod.id].answers[qid] = selectedIdx;

          let score = 0;
          quizzes.forEach(item => {
            if (state.quizResults[mod.id].answers[item.id] === item.correctIndex) score++;
          });
          state.quizResults[mod.id].score = score;
          state.quizResults[mod.id].total = quizzes.length;
          state.quizResults[mod.id].passed = (score / quizzes.length) >= 0.65;

          card.querySelectorAll('.q-option').forEach((el, idx) => {
            el.classList.remove('selected', 'correct', 'incorrect');
            if (idx === correctIdx) el.classList.add('correct');
            else if (idx === selectedIdx) el.classList.add('incorrect');
          });
          if (explanationBox) explanationBox.classList.add('visible');

          saveState();
          renderSidebar();
        };

        optEl.addEventListener('click', handleSelect);
        optEl.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleSelect();
          }
        });
      });
    });
  }

  // Safely escape text and allow backtick `code` formatting
  function renderInlineCode(str) {
    return escapeHtml(str).replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  // ---------------------------------------------------------------------------
  // Live Backend Detection + 4 Hands-On Security Labs (with offline fallback)
  // ---------------------------------------------------------------------------
  async function detectLiveBackend() {
    const titleEl = document.getElementById('labModeTitle');
    const descEl = document.getElementById('labModeDesc');
    const badgeEl = document.getElementById('labModeBadge');

    if (window.location.protocol === 'file:') {
      state.liveBackend = false;
      if (titleEl) titleEl.textContent = 'Offline Simulator Mode (file://)';
      if (descEl) descEl.innerHTML = 'Run <code>python server.py</code> and open <code>http://127.0.0.1:8080</code> for real SQLite &amp; virtual-FS lab APIs (usable with curl / Burp Suite).';
      if (badgeEl) {
        badgeEl.className = 'lab-status-pill pill-neutral';
        badgeEl.textContent = 'Offline Simulator';
      }
      return;
    }

    try {
      const resp = await fetch('/api/health', { cache: 'no-store' });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.mode === 'live-lab') {
          state.liveBackend = true;
          if (titleEl) titleEl.textContent = 'Live Local Lab Backend Connected (Python + SQLite3)';
          if (descEl) descEl.innerHTML = 'Labs execute real SQL queries against in-memory SQLite and an isolated virtual POSIX filesystem. Bound strictly to <code>127.0.0.1</code>.';
          if (badgeEl) {
            badgeEl.className = 'lab-status-pill pill-success';
            badgeEl.textContent = 'Live Backend Active';
          }
          return;
        }
      }
    } catch (_) {}

    state.liveBackend = false;
    if (titleEl) titleEl.textContent = 'Static Hosting / Offline Simulator Mode';
    if (descEl) descEl.innerHTML = 'Labs are running via safe client-side simulation. Run <code>python server.py</code> locally to unlock real SQLite execution &amp; cURL/Burp endpoints.';
    if (badgeEl) {
      badgeEl.className = 'lab-status-pill pill-neutral';
      badgeEl.textContent = 'Offline Simulator';
    }
  }

  function renderTableHtml(rows) {
    if (!rows || rows.length === 0) return '';
    const cols = Object.keys(rows[0]);
    return `
      <div style="overflow-x:auto;">
        <table class="lab-rows-table">
          <thead><tr>${cols.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
          <tbody>
            ${rows.map(r => `<tr>${cols.map(c => `<td>${escapeHtml(r[c])}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // Hint Accordion: opening one hint/solution closes sibling panels in the same lab
  function setupHints() {
    document.querySelectorAll('.hint-bar').forEach(bar => {
      const buttons = bar.querySelectorAll('.hint-btn');
      const panels = bar.querySelectorAll('.hint-panel');
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-hint-target');
          const panel = document.getElementById(id);
          if (!panel) return;
          const willOpen = !panel.classList.contains('open');
          panels.forEach(p => p.classList.remove('open'));
          buttons.forEach(b => b.classList.remove('open'));
          if (willOpen) {
            panel.classList.add('open');
            btn.classList.add('open');
          }
        });
      });
    });
  }

  const CUSTOM_LAB_DEFS = [
    {
      id: 'jwt',
      title: 'Lab 9: JWT & Session Tampering',
      badge: 'Mod 7 Sessions',
      levelClass: 'level-intermediate',
      endpoint: '/api/lab/jwt',
      desc: 'Inspect, tamper, and re-sign JWTs (use <strong>Decoder &amp; JWT → JWT Forge</strong> to craft tokens cleanly!).',
      dropdowns: [
        { id: 'jwtDifficultySelect', key: 'difficulty', label: 'Defense Difficulty', options: [
          ['easy', 'Easy (Accepts alg=none unsigned)'],
          ['medium', 'Medium (Weak HS256 secret: secret123)'],
          ['hard', 'Hard (kid traversal -> ../../dev/null empty key)'],
          ['patched', 'Patched (Strict HS256 allowlist & sanitized kid)']
        ]}
      ],
      fields: [
        { id: 'jwtLabTokenInput', key: 'token', type: 'textarea', label: 'Bearer JWT Token (header.payload.signature)', value: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbGljZSIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzAwMDAwMDAwfQ.uCP84uHvufcq6IChEYhKnu62WnD16VZBSiF5qM1zLKM' }
      ],
      btnLabel: 'Verify Admin JWT'
    },
    {
      id: 'cmdi',
      title: 'Lab 10: OS Command Injection (Diagnostic Sandbox)',
      badge: 'Mod 10 Back-End',
      levelClass: 'level-intermediate',
      endpoint: '/api/lab/cmdi',
      desc: 'Safe Python diagnostic command sandbox simulating <code>ping -c 1 &lt;host&gt;</code> with progressive delimiter/whitespace filters.',
      dropdowns: [
        { id: 'cmdiDifficultySelect', key: 'difficulty', label: 'Defense Difficulty', options: [
          ['easy', 'Easy (Raw shell concatenation)'],
          ['medium', 'Medium (Blocks ; and spaces)'],
          ['hard', 'Hard (Blocks ; | & $ ( ) ` and spaces)'],
          ['patched', 'Patched (Strict hostname regex + shell=False)']
        ]}
      ],
      fields: [
        { id: 'cmdiHostInput', key: 'host', type: 'text', label: 'Target Host / IP', value: '8.8.8.8' }
      ],
      btnLabel: 'Run Diagnostic Ping'
    },
    {
      id: 'xxe',
      title: 'Lab 11: XML External Entity (XXE) Injection',
      badge: 'Mod 10 XML',
      levelClass: 'level-intermediate',
      endpoint: '/api/lab/xxe',
      desc: 'Submit XML stock-check payloads to Python’s XML parser + sandboxed file entity resolver targeting <code>/etc/xxe_secret.txt</code>.',
      dropdowns: [
        { id: 'xxeDifficultySelect', key: 'difficulty', label: 'Defense Difficulty', options: [
          ['easy', 'Easy (DOCTYPE & SYSTEM entities enabled)'],
          ['medium', 'Medium (Blocks literal ENTITY xxe)'],
          ['patched', 'Patched (defusedxml / disallow-doctype-decl)']
        ]}
      ],
      fields: [
        { id: 'xxeXmlInput', key: 'xml', type: 'textarea', label: 'XML Request Body', value: '<?xml version="1.0"?>\n<stockCheck><productId>101</productId></stockCheck>' }
      ],
      btnLabel: 'Parse XML Order'
    },
    {
      id: 'csrf',
      title: 'Lab 12: CSRF & CORS Misconfiguration',
      badge: 'Mod 13 Client-Side',
      levelClass: 'level-intermediate',
      endpoint: '/api/lab/csrf',
      desc: 'Test state-changing CSRF defenses (empty token, Origin substring bypass) and cross-origin CORS credential leaks.',
      dropdowns: [
        { id: 'csrfScenarioSelect', key: 'scenario', label: 'Scenario', options: [
          ['csrf', 'CSRF — Change Victim Account Email'],
          ['cors', 'CORS — Read Private Victim API Profile']
        ]},
        { id: 'csrfDifficultySelect', key: 'difficulty', label: 'Defense Difficulty', options: [
          ['easy', 'Easy (Missing token / Reflects any Origin)'],
          ['medium', 'Medium (Skips empty token / Trusts Origin: null)'],
          ['hard', 'Hard (Weak substring / prefix Origin check)'],
          ['patched', 'Patched (SameSite=Strict + exact Origin + token)']
        ]}
      ],
      fields: [
        { id: 'csrfEmailInput', key: 'email', type: 'text', label: 'New Email (CSRF Scenario)', value: 'attacker@evil.com' },
        { id: 'csrfTokenInput', key: 'csrfToken', type: 'text', label: 'CSRF Token (optional on Medium)', value: '' },
        { id: 'csrfOriginInput', key: 'origin', type: 'text', label: 'Request Origin Header (simulated)', value: 'https://attacker.com' }
      ],
      btnLabel: 'Send Cross-Origin Request'
    },
    {
      id: 'race',
      title: 'Lab 13: Race Condition (TOCTOU Wallet Coupon)',
      badge: 'Mod 11 Logic / Races',
      levelClass: 'level-intermediate',
      endpoint: '/api/lab/race',
      desc: 'Redeem a single-use <strong>$50</strong> coupon! Fire 5 concurrent worker threads to hit the 150ms TOCTOU window before state updates.',
      dropdowns: [
        { id: 'raceDifficultySelect', key: 'difficulty', label: 'Defense Difficulty', options: [
          ['easy', 'Easy (No lock — 150ms TOCTOU check-then-update window)'],
          ['patched', 'Patched (Mutex / DB row lock serializes threads)']
        ]}
      ],
      fields: [],
      btnLabel: 'Send Single Redeem',
      extraAction: { action: 'redeem', resetAction: 'reset', burstAction: 'burst', burstLabel: 'Fire 5 Concurrent Requests', resetLabel: 'Reset Wallet ($100)' }
    },
    {
      id: 'zipslip',
      title: 'Lab 14: Zip Slip (Archive Path Traversal)',
      badge: 'Ext Vulns',
      levelClass: 'level-advanced',
      endpoint: '/api/lab/zipslip',
      desc: 'Builds a real in-memory <code>zipfile.ZipFile</code> with your archive member name and extracts it against <code>/var/www/html/extract/</code>.',
      dropdowns: [
        { id: 'zipDifficultySelect', key: 'difficulty', label: 'Defense Difficulty', options: [
          ['easy', 'Easy (Extracts raw member path)'],
          ['medium', 'Medium (Strips ../ once)'],
          ['hard', 'Hard (Missing trailing slash prefix bug)'],
          ['patched', 'Patched (os.path.commonpath boundary check)']
        ]}
      ],
      fields: [
        { id: 'zipEntryInput', key: 'entryName', type: 'text', label: 'ZIP Archive Member Filename', value: 'avatar.png' }
      ],
      btnLabel: 'Upload & Extract ZIP'
    },
    {
      id: 'proto',
      title: 'Lab 15: Prototype Pollution (Recursive JSON Merge)',
      badge: 'Ext Critical',
      levelClass: 'level-advanced',
      endpoint: '/api/lab/proto',
      desc: 'Pollute <code>Object.prototype.isAdmin = true</code> through an insecure recursive object merge helper.',
      dropdowns: [
        { id: 'protoDifficultySelect', key: 'difficulty', label: 'Defense Difficulty', options: [
          ['easy', 'Easy (Unfiltered recursive merge)'],
          ['medium', 'Medium (Blocks __proto__, misses constructor.prototype)'],
          ['patched', 'Patched (Blocks __proto__, constructor, prototype)']
        ]}
      ],
      fields: [
        { id: 'protoBodyInput', key: 'body', type: 'textarea', label: 'Merge JSON Payload', value: '{"username": "alice", "theme": "cyan"}' }
      ],
      btnLabel: 'Merge Profile Preferences'
    },
    {
      id: 'oauth',
      title: 'Lab 16: OAuth 2.0 / OIDC Flow Flaws',
      badge: 'Ext SSO',
      levelClass: 'level-advanced',
      endpoint: '/api/lab/oauth',
      desc: 'Audit an OAuth authorization endpoint for open <code>redirect_uri</code> code leaks, missing <code>state</code> Login CSRF, and prefix bypasses.',
      dropdowns: [
        { id: 'oauthDifficultySelect', key: 'difficulty', label: 'Defense Difficulty', options: [
          ['easy', 'Easy (No redirect_uri host check)'],
          ['medium', 'Medium (Checks host, ignores missing state)'],
          ['hard', 'Hard (Weak startswith origin prefix check)'],
          ['patched', 'Patched (Exact redirect_uri + state + PKCE)']
        ]}
      ],
      fields: [
        { id: 'oauthRedirectInput', key: 'redirectUri', type: 'text', label: 'redirect_uri Parameter', value: 'https://app.webseclab.local/callback' },
        { id: 'oauthStateInput', key: 'state', type: 'text', label: 'state Parameter', value: 'csrf_state_9921' }
      ],
      btnLabel: 'Start OAuth Authorize'
    },
    {
      id: 'chainbox',
      title: 'Lab 17: CorpVault — Full Multi-Step Chained CTF Box',
      badge: 'Ch 21 Kill Chain',
      levelClass: 'level-advanced',
      endpoint: '/api/lab/chainbox',
      desc: 'TryHackMe-style box! Chain <strong>/robots.txt</strong> → <strong>/backup</strong> → <strong>/download (LFI .env)</strong> → <strong>Forge Admin JWT + SSRF (/admin/fetch)</strong>.',
      dropdowns: [
        { id: 'chainEndpointSelect', key: 'endpoint', label: 'Target Endpoint', options: [
          ['robots', 'GET /robots.txt (Step 1: Recon)'],
          ['backup', 'GET /backup/notes.txt (Step 2: Enum)'],
          ['download', 'GET /download?file=... (Step 3: LFI)'],
          ['admin_fetch', 'POST /admin/fetch (Step 4: Admin JWT + SSRF)']
        ]}
      ],
      fields: [
        { id: 'chainFileInput', key: 'file', type: 'text', label: 'file= Parameter (for /download)', value: 'welcome.txt' },
        { id: 'chainTokenInput', key: 'token', type: 'text', label: 'Admin Bearer JWT (for /admin/fetch)', value: '' },
        { id: 'chainUrlInput', key: 'url', type: 'text', label: 'url= Parameter (for /admin/fetch SSRF)', value: '' }
      ],
      btnLabel: 'Send Box Request'
    },
    {
      id: 'wp',
      title: 'Lab 18: WordPress Security Lab (Enum, XML-RPC, Leaks & Plugin AJAX)',
      badge: 'Mod 25 WordPress',
      levelClass: 'level-intermediate',
      endpoint: '/api/lab/wp',
      desc: 'Audit a simulated WordPress target: user enumeration, <code>xmlrpc.php</code> multicall brute-force, leaked backups/<code>debug.log</code>, and broken plugin AJAX access control.',
      dropdowns: [
        { id: 'wpScenarioSelect', key: 'scenario', label: 'Attack Surface Scenario', options: [
          ['enum', 'User Enumeration (?author=1 & /wp-json/wp/v2/users)'],
          ['xmlrpc', 'XML-RPC Abuse (POST /xmlrpc.php)'],
          ['exposure', 'Sensitive File Exposure (wp-config.php.bak / debug.log)'],
          ['plugin', 'Vulnerable Plugin AJAX (/wp-admin/admin-ajax.php)']
        ]},
        { id: 'wpDifficultySelect', key: 'difficulty', label: 'Hardening Level', options: [
          ['easy', 'Easy (Default / Unhardened WordPress)'],
          ['hard', 'Hard (Partial security plugin — REST/multicall/debug/nonce gaps)'],
          ['patched', 'Patched (REST blocked, XML-RPC disabled, logs denied, current_user_can)']
        ]}
      ],
      fields: [
        { id: 'wpTargetInput', key: 'target', type: 'text', label: 'Target Path / Action (e.g. /?author=1, /wp-json/wp/v2/users, /wp-config.php.bak, action=wp_export_users)', value: '/?author=1' },
        { id: 'wpBodyInput', key: 'body', type: 'textarea', label: 'XML-RPC / POST Body (optional)', value: '' }
      ],
      btnLabel: 'Probe WordPress Target'
    }
  ];

  function setupPlaygroundLabs() {
    const mount = document.getElementById('dynamicLabsMount');
    if (mount && !mount.dataset.built) {
      mount.dataset.built = '1';
      mount.innerHTML = CUSTOM_LAB_DEFS.map(def => {
        const dropsHtml = (def.dropdowns || []).map(d => `
          <div class="lab-input-group" style="margin:0;">
            <label for="${d.id}">${escapeHtml(d.label)}</label>
            <select id="${d.id}">
              ${d.options.map(o => `<option value="${escapeHtml(o[0])}">${escapeHtml(o[1])}</option>`).join('')}
            </select>
          </div>
        `).join('');
        const fieldsHtml = (def.fields || []).map(f => `
          <div class="lab-input-group">
            <label for="${f.id}">${escapeHtml(f.label)}</label>
            ${f.type === 'textarea'
              ? `<textarea id="${f.id}" rows="3">${escapeHtml(f.value)}</textarea>`
              : `<input type="text" id="${f.id}" value="${escapeHtml(f.value)}">`}
          </div>
        `).join('');
        const extraBtns = def.extraAction
          ? `<button class="btn-primary" id="dyn-burst-${def.id}" type="button" style="background:var(--accent-danger);">${escapeHtml(def.extraAction.burstLabel)}</button>
             <button class="btn-secondary" id="dyn-reset-${def.id}" type="button">${escapeHtml(def.extraAction.resetLabel)}</button>`
          : '';
        return `
          <div class="lab-card" id="lab-${def.id}" data-lab-id="${def.id}">
            <div class="lab-card-head">
              <h3><i data-lucide="terminal" style="color: var(--accent);"></i> ${escapeHtml(def.title)}</h3>
              <div class="lab-head-badges">
                <span class="lab-solved-badge" id="solved-badge-${def.id}">✓ SOLVED</span>
                <span class="level-badge ${def.levelClass}">${escapeHtml(def.badge)}</span>
              </div>
            </div>
            <p>${def.desc}</p>
            ${dropsHtml ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.75rem;margin-bottom:0.75rem;">${dropsHtml}</div>` : ''}
            ${fieldsHtml}
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.65rem;">
              <button class="btn-primary" id="dyn-run-${def.id}" type="button">${escapeHtml(def.btnLabel)}</button>
              ${extraBtns}
            </div>
            <div class="lab-output-box" aria-live="polite">
              <span class="lab-status-pill pill-neutral" id="dyn-pill-${def.id}">Ready</span>
              <div class="lab-meta-line" id="dyn-msg-${def.id}"></div>
              <pre class="lab-pre" id="dyn-out-${def.id}"></pre>
            </div>
            <details class="curl-details">
              <summary>Copy cURL / Burp Request</summary>
              <pre><button class="copy-code-btn" onclick="copySnippet(this)" type="button">Copy</button><code id="dyn-curl-${def.id}"></code></pre>
            </details>
            <div class="lab-tasks-section" id="tasks-${def.id}"></div>
          </div>
        `;
      }).join('');
    }

    setupHints();

    const origin = window.location.protocol.startsWith('http') ? window.location.origin : 'http://127.0.0.1:8080';

    // --- Lab 1: SQL Injection ---
    const sqliInput = document.getElementById('sqliInput');
    const sqliScenario = document.getElementById('sqliScenarioSelect');
    const sqliDiff = document.getElementById('sqliDifficultySelect');
    const sqliRunBtn = document.getElementById('sqliRunBtn');
    const sqliOutput = document.getElementById('sqliOutputQuery');
    const sqliFilterInfo = document.getElementById('sqliFilterInfo');
    const sqliPill = document.getElementById('sqliStatusPill');
    const sqliFeedback = document.getElementById('sqliResultFeedback');
    const sqliRowsWrap = document.getElementById('sqliRowsWrap');
    const sqliCurlCmd = document.getElementById('sqliCurlCmd');

    function updateSqliCurl() {
      if (!sqliCurlCmd) return;
      const body = JSON.stringify({
        scenario: sqliScenario.value,
        difficulty: sqliDiff.value,
        input: sqliInput.value
      });
      sqliCurlCmd.textContent = `curl -s -X POST ${origin}/api/lab/sqli -H "Content-Type: application/json" -d '${body.replace(/'/g, "'\\''")}'`;
    }

    async function runSqli() {
      if (!sqliInput || !sqliOutput) return;
      updateSqliCurl();
      const val = sqliInput.value;
      const scenario = sqliScenario.value;
      const difficulty = sqliDiff.value;

      if (state.liveBackend) {
        try {
          const resp = await fetch('/api/lab/sqli', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ scenario, difficulty, input: val })
          });
          const data = await resp.json();
          sqliFilterInfo.textContent = `Filter: ${data.filter}`;
          sqliOutput.textContent = data.query || '';
          sqliRowsWrap.innerHTML = renderTableHtml(data.rows);

          if (data.exploited) {
            sqliPill.className = 'lab-status-pill pill-danger';
            sqliPill.textContent = 'EXPLOITED! SQL Logic Compromised';
            const lf = data.levelFlag ? ` levelFlag: ${data.levelFlag}` : '';
            if (scenario === 'blind') {
              sqliFeedback.textContent = `Boolean Oracle returned: ${data.blindResult}. Injected condition evaluated TRUE!${lf}`;
            } else if (scenario === 'login') {
              sqliFeedback.textContent = `Admin login bypassed (${data.rows.length} row)!${lf} Switch Scenario to "UNION Data Extraction" to extract admin's password flag & hidden secrets table.`;
            } else {
              sqliFeedback.textContent = `Real SQLite returned ${data.rows.length} row(s) — check the table below!${lf}`;
            }
          } else if (data.error) {
            sqliPill.className = 'lab-status-pill pill-neutral';
            sqliPill.textContent = 'Query Error';
            sqliFeedback.textContent = data.error;
          } else if (scenario === 'blind') {
            sqliPill.className = 'lab-status-pill pill-success';
            sqliPill.textContent = 'Blind Response';
            sqliFeedback.textContent = data.blindResult || 'FALSE';
          } else {
            sqliPill.className = 'lab-status-pill pill-success';
            sqliPill.textContent = difficulty === 'patched' ? 'PATCHED (Parameterized)' : 'No Bypass Detected';
            sqliFeedback.textContent = difficulty === 'patched'
              ? 'Parameterized query bound your input strictly as a literal string.'
              : `Query executed safely (${(data.rows || []).length} row(s) returned).`;
          }
          return;
        } catch (_) {}
      }

      // Offline fallback simulation
      let filtered = val;
      if (difficulty === 'medium') filtered = val.replace(' OR ', ' ').replace('--', '');
      if (difficulty === 'hard') filtered = val.replace(/ /g, '').replace('SELECT', '').replace('UNION', '').replace('OR', '');

      sqliFilterInfo.textContent = `Mode: Offline Simulator (${difficulty})`;
      sqliRowsWrap.innerHTML = '';

      if (difficulty === 'patched') {
        sqliOutput.textContent = scenario === 'login'
          ? 'SELECT id, username, role FROM users WHERE username = ? AND password = ?'
          : 'SELECT title, description, price FROM products WHERE id = ?';
        sqliPill.className = 'lab-status-pill pill-success';
        sqliPill.textContent = 'PATCHED (Parameterized)';
        sqliFeedback.textContent = 'Input is bound as literal data; SQL logic cannot be altered.';
      } else if (scenario === 'login') {
        sqliOutput.textContent = `SELECT id, username, role FROM users WHERE username = '${filtered}' AND password = 'secretPassword123';`;
        const hit = filtered.includes("'") && (filtered.toLowerCase().includes('or') || filtered.includes('--') || filtered.includes('/*'));
        sqliPill.className = hit ? 'lab-status-pill pill-danger' : 'lab-status-pill pill-success';
        sqliPill.textContent = hit ? 'SQL Logic Altered (Simulated)' : 'No Bypass Detected';
        sqliFeedback.textContent = hit
          ? 'Authentication check bypassed! Run `python server.py` to execute this against real SQLite.'
          : 'Input stayed inside string literal.';
      } else {
        sqliOutput.textContent = `SELECT title, description, price FROM products WHERE id = '${filtered}';`;
        const hit = filtered.toLowerCase().includes('union') && filtered.toLowerCase().includes('select');
        sqliPill.className = hit ? 'lab-status-pill pill-danger' : 'lab-status-pill pill-success';
        sqliPill.textContent = hit ? 'UNION Injection Active (Simulated)' : 'Normal Query';
        sqliFeedback.textContent = hit
          ? 'UNION branch appended! Run `python server.py` to exfiltrate real rows from SQLite.'
          : 'Try injecting a UNION SELECT payload (use SQLite comments or bypass filters on Medium/Hard).';
      }
    }

    if (sqliRunBtn) sqliRunBtn.addEventListener('click', runSqli);
    if (sqliScenario) sqliScenario.addEventListener('change', runSqli);
    if (sqliDiff) sqliDiff.addEventListener('change', runSqli);
    if (sqliInput) sqliInput.addEventListener('keydown', e => { if (e.key === 'Enter') runSqli(); });

    // --- Lab 2: XSS Reflection, Context, CSP & Isolated Iframe Sandbox ---
    const xssInput = document.getElementById('xssInput');
    const xssMode = document.getElementById('xssModeSelect');
    const xssCtx = document.getElementById('xssContextSelect');
    const xssRunBtn = document.getElementById('xssRunBtn');
    const xssHtml = document.getElementById('xssRenderedHtml');
    const xssCsp = document.getElementById('xssCspHeader');
    const xssExec = document.getElementById('xssExecutionResult');
    const xssPill = document.getElementById('xssStatusPill');
    const xssCurlCmd = document.getElementById('xssCurlCmd');
    const xssSandboxBtn = document.getElementById('xssSandboxBtn');
    const xssSandboxStatus = document.getElementById('xssSandboxStatus');
    const xssSandboxFrame = document.getElementById('xssSandboxFrame');
    let lastXssSink = '';

    function updateXssCurl() {
      if (!xssCurlCmd) return;
      const body = JSON.stringify({ input: xssInput.value, mode: xssMode.value, context: xssCtx ? xssCtx.value : 'html' });
      xssCurlCmd.textContent = `curl -s -X POST ${origin}/api/lab/xss -H "Content-Type: application/json" -d '${body.replace(/'/g, "'\\''")}'`;
    }

    window.addEventListener('message', e => {
      if (e.data && e.data.type === 'wahh-xss-fired' && xssSandboxStatus) {
        xssSandboxStatus.style.color = '#f87171';
        xssSandboxStatus.textContent = `REAL BROWSER EXECUTION CONFIRMED inside isolated sandbox! (${e.data.msg})`;
      }
    });

    if (xssSandboxBtn && xssSandboxFrame) {
      xssSandboxBtn.addEventListener('click', () => {
        if (xssSandboxStatus) {
          xssSandboxStatus.style.color = '#94a3b8';
          xssSandboxStatus.textContent = 'Running payload in opaque null-origin sandbox...';
        }
        const trap = `<script>window.alert=function(m){parent.postMessage({type:'wahh-xss-fired',msg:String(m)},'*');};window.onerror=function(){};<\/script>`;
        xssSandboxFrame.srcdoc = `<!DOCTYPE html><html><body style="font-family:sans-serif;font-size:13px;padding:6px;margin:0;color:#0f172a;">${trap}${lastXssSink}</body></html>`;
      });
    }

    async function runXss() {
      if (!xssInput || !xssHtml) return;
      updateXssCurl();
      const raw = xssInput.value;
      const mode = xssMode.value;
      const context = xssCtx ? xssCtx.value : 'html';

      if (state.liveBackend) {
        try {
          const resp = await fetch('/api/lab/xss', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ input: raw, mode, context })
          });
          const data = await resp.json();
          lastXssSink = data.renderedHtml || '';
          xssCsp.textContent = `Context: ${context} | CSP: ${data.cspHeader} | Filter: ${data.filter}`;
          xssHtml.textContent = data.renderedHtml;
          if (data.executable) {
            xssPill.className = 'lab-status-pill pill-danger';
            xssPill.textContent = 'XSS Payload Executable!';
            xssExec.style.color = '#f87171';
            xssExec.textContent = `Bypass succeeded! Flag: ${data.flag || '(run server.py)'}`;
          } else if (mode === 'secure') {
            xssPill.className = 'lab-status-pill pill-success';
            xssPill.textContent = 'Securely Encoded + CSP';
            xssExec.style.color = '#34d399';
            xssExec.textContent = `Context-aware (${context}) encoding neutralized all dangerous characters; strict CSP adds defense-in-depth.`;
          } else {
            xssPill.className = 'lab-status-pill pill-success';
            xssPill.textContent = 'No Executable XSS Detected';
            xssExec.style.color = '#cbd5e1';
            xssExec.textContent = 'Match your breakout to the selected context (html, attr, or js) and bypass the filter.';
          }
          return;
        } catch (_) {}
      }

      // Offline fallback (ZERO plaintext flag in client JS!)
      let rendered = raw;
      if (mode === 'naive') rendered = raw.replace('<script>', '').replace('</script>', '');
      else if (mode === 'hard') rendered = raw.replace(/<script\b/i, '').replace('onerror', '').replace('onload', '');
      else if (mode === 'secure') {
        rendered = context === 'js'
          ? JSON.stringify(raw).slice(1, -1).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
          : raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      }
      const sink = context === 'html' ? `<div>${rendered}</div>` : (context === 'attr' ? `<input type="text" value="${rendered}">` : `<script>var user = "${rendered}";</script>`);
      lastXssSink = sink;
      const isDangerous = mode !== 'secure' && (
        context === 'html' ? (/<script[\s>/]/i.test(rendered) || /on\w+\s*=/i.test(rendered) || /javascript:/i.test(rendered)) :
        context === 'attr' ? (/"\s*on\w+\s*=/i.test(rendered) || /"\s*>\s*<(script|svg|img)/i.test(rendered)) :
        (/"\s*;/.test(rendered) || /<\/script>/i.test(rendered))
      );
      xssCsp.textContent = `Mode: Offline Simulator (${mode} / ${context})`;
      xssHtml.textContent = sink;
      xssPill.className = isDangerous ? 'lab-status-pill pill-danger' : 'lab-status-pill pill-success';
      xssPill.textContent = isDangerous ? 'XSS Payload Executable!' : (mode === 'secure' ? 'Securely Encoded' : 'Benign Output');
      xssExec.style.color = isDangerous ? '#f87171' : '#34d399';
      xssExec.textContent = isDangerous
        ? 'Bypass succeeded! Run python server.py to retrieve the live server flag.'
        : (mode === 'secure' ? 'Output encoded safely for this context.' : 'No executable breakout detected for this context.');
    }

    if (xssRunBtn) xssRunBtn.addEventListener('click', runXss);
    if (xssMode) xssMode.addEventListener('change', runXss);
    if (xssCtx) xssCtx.addEventListener('change', runXss);
    if (xssInput) xssInput.addEventListener('keydown', e => { if (e.key === 'Enter') runXss(); });

    // --- Lab 3: Path Traversal (XSS-safe + trailing slash fix!) ---
    const pathInput = document.getElementById('pathInput');
    const pathDiff = document.getElementById('pathDifficultySelect');
    const pathRunBtn = document.getElementById('pathRunBtn');
    const pathResolved = document.getElementById('pathResolved');
    const pathCanonical = document.getElementById('pathCanonical');
    const pathPill = document.getElementById('pathStatusPill');
    const pathResult = document.getElementById('pathResultText');
    const pathFileContent = document.getElementById('pathFileContent');
    const pathCurlCmd = document.getElementById('pathCurlCmd');

    function updatePathCurl() {
      if (!pathCurlCmd) return;
      pathCurlCmd.textContent = `curl -s "${origin}/api/lab/path?difficulty=${encodeURIComponent(pathDiff.value)}&file=${encodeURIComponent(pathInput.value)}"`;
    }

    function normalizePosix(rawPath) {
      const parts = rawPath.split('/');
      const stack = [];
      for (const p of parts) {
        if (!p || p === '.') continue;
        if (p === '..') { if (stack.length > 0) stack.pop(); }
        else stack.push(p);
      }
      return '/' + stack.join('/');
    }

    async function runPath() {
      if (!pathInput || !pathResolved) return;
      updatePathCurl();
      const raw = pathInput.value;
      const difficulty = pathDiff.value;

      if (state.liveBackend) {
        try {
          const resp = await fetch(`/api/lab/path?difficulty=${encodeURIComponent(difficulty)}&file=${encodeURIComponent(raw)}`);
          const data = await resp.json();
          pathResolved.textContent = data.combinedPath;
          pathCanonical.textContent = data.canonicalPath;

          if (data.blocked) {
            pathPill.className = 'lab-status-pill pill-success';
            pathPill.textContent = 'Blocked by Defense';
            pathResult.style.color = '#34d399';
            pathResult.textContent = data.blockReason;
            pathFileContent.style.display = 'none';
          } else if (data.escaped) {
            pathPill.className = 'lab-status-pill pill-danger';
            pathPill.textContent = 'Directory Traversal Exploited!';
            pathResult.style.color = '#f87171';
            // XSS-safe rendering using textContent!
            const lf = data.levelFlag ? ` | levelFlag: ${data.levelFlag}` : '';
            pathResult.textContent = `Escaped /var/www/html/uploads/ → ${data.canonicalPath}${lf}`;
            pathFileContent.style.display = 'block';
            pathFileContent.textContent = data.fileFound ? data.fileContent : '(File not in virtual FS — try ../../../etc/passwd, ../config/.env, or ../uploads_private/flag.txt)';
          } else {
            pathPill.className = 'lab-status-pill pill-success';
            pathPill.textContent = 'Contained in Uploads Dir';
            pathResult.style.color = '#34d399';
            pathResult.textContent = `Safely confined inside /var/www/html/uploads/ (try welcome.txt or report.txt).`;
            pathFileContent.style.display = data.fileFound ? 'block' : 'none';
            pathFileContent.textContent = data.fileContent || '';
          }
          return;
        } catch (_) {}
      }

      // Offline fallback (fixed trailing-slash bug & XSS-safe textContent!)
      let working = raw;
      if (difficulty === 'medium') working = working.replace('../', '');
      try { working = decodeURIComponent(working); } catch (_) {}
      const combined = `/var/www/html/uploads/${working}`;
      const canonical = normalizePosix(combined);
      pathResolved.textContent = combined;
      pathCanonical.textContent = canonical;
      pathFileContent.style.display = 'none';

      const inStrictDir = canonical === '/var/www/html/uploads' || canonical.startsWith('/var/www/html/uploads/');
      const inPrefixBugDir = canonical.startsWith('/var/www/html/uploads');

      if (difficulty === 'patched' && !inStrictDir) {
        pathPill.className = 'lab-status-pill pill-success';
        pathPill.textContent = 'Blocked (Patched Boundary)';
        pathResult.style.color = '#34d399';
        pathResult.textContent = `Blocked traversal outside /var/www/html/uploads/.`;
      } else if (difficulty === 'hard' && !inPrefixBugDir) {
        pathPill.className = 'lab-status-pill pill-success';
        pathPill.textContent = 'Blocked (Prefix Check)';
        pathResult.style.color = '#34d399';
        pathResult.textContent = `Prefix check blocked ${canonical}. Try a sibling directory like ../uploads_private/flag.txt!`;
      } else if (!inStrictDir) {
        pathPill.className = 'lab-status-pill pill-danger';
        pathPill.textContent = 'Directory Traversal Detected!';
        pathResult.style.color = '#f87171';
        pathResult.textContent = `Root directory escaped! Target resolved to: ${canonical}`;
      } else {
        pathPill.className = 'lab-status-pill pill-success';
        pathPill.textContent = 'Contained Inside Uploads Dir';
        pathResult.style.color = '#34d399';
        pathResult.textContent = `File safely confined to /var/www/html/uploads/.`;
      }
    }

    if (pathRunBtn) pathRunBtn.addEventListener('click', runPath);
    if (pathDiff) pathDiff.addEventListener('change', runPath);
    if (pathInput) pathInput.addEventListener('keydown', e => { if (e.key === 'Enter') runPath(); });

    // --- Lab 4: IDOR / Access Control ---
    const idorDiff = document.getElementById('idorDifficultySelect');
    const idorIdInput = document.getElementById('idorIdInput');
    const idorHeaderInput = document.getElementById('idorHeaderInput');
    const idorTokenInput = document.getElementById('idorTokenInput');
    const idorRunBtn = document.getElementById('idorRunBtn');
    const idorPill = document.getElementById('idorStatusPill');
    const idorNote = document.getElementById('idorDefenseNote');
    const idorOutput = document.getElementById('idorOutputJson');
    const idorCurlCmd = document.getElementById('idorCurlCmd');

    const OFFLINE_RECORDS = {
      1: { id: 1, owner: 'admin', role: 'admin', invoice: 'INV-1001 ($9,450.00)', api_key: '(run python server.py for live flag)' },
      2: { id: 2, owner: 'alice', role: 'user', invoice: 'INV-1002 ($49.00)', api_key: 'sk_alice_demo_key_2201' },
      3: { id: 3, owner: 'bob', role: 'user', invoice: 'INV-1003 ($320.00)', api_key: '(run python server.py for live flag)' },
      4: { id: 4, owner: 'charlie', role: 'finance', invoice: 'INV-1004 ($1,800.00)', api_key: 'sk_charlie_fin_key_4410' }
    };

    function updateIdorCurl() {
      if (!idorCurlCmd) return;
      idorCurlCmd.textContent = `curl -s "${origin}/api/lab/idor?difficulty=${encodeURIComponent(idorDiff.value)}&id=${encodeURIComponent(idorIdInput.value)}&token=${encodeURIComponent(idorTokenInput.value)}" -H "X-User-Id: ${idorHeaderInput.value}"`;
    }

    async function runIdor() {
      if (!idorIdInput) return;
      updateIdorCurl();
      const difficulty = idorDiff.value;
      const id = idorIdInput.value.trim();
      const headerUid = idorHeaderInput.value.trim();
      const token = idorTokenInput.value.trim();

      if (state.liveBackend) {
        try {
          const resp = await fetch('/api/lab/idor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-User-Id': headerUid },
            body: JSON.stringify({ difficulty, id, token })
          });
          const data = await resp.json();
          idorNote.textContent = data.defense || data.error || '';
          if (data.status === 200 && data.exploited) {
            idorPill.className = 'lab-status-pill pill-danger';
            idorPill.textContent = `200 OK — IDOR EXPLOITED (${data.record.owner})`;
            const outObj = data.levelFlag ? { ...data.record, levelFlag: data.levelFlag } : data.record;
            idorOutput.textContent = JSON.stringify(outObj, null, 2);
          } else if (data.status === 200) {
            idorPill.className = 'lab-status-pill pill-success';
            idorPill.textContent = '200 OK — Own Record (alice)';
            idorOutput.textContent = JSON.stringify(data.record, null, 2);
          } else {
            idorPill.className = 'lab-status-pill pill-success';
            idorPill.textContent = `${data.status || 403} Blocked`;
            idorOutput.textContent = data.error || 'Access denied.';
          }
          return;
        } catch (_) {}
      }

      // Offline fallback
      const numId = /^\d+$/.test(id) ? parseInt(id, 10) : (id.toUpperCase().startsWith('DOC-') ? parseInt(id.split('-')[1], 10) - 1000 : NaN);
      const rec = OFFLINE_RECORDS[numId];
      if (!rec) {
        idorPill.className = 'lab-status-pill pill-neutral';
        idorPill.textContent = '404 Not Found';
        idorNote.textContent = 'Try record ID 1, 2, 3, or 4.';
        idorOutput.textContent = '';
        return;
      }
      let allowed = false;
      if (difficulty === 'easy') allowed = true;
      else if (difficulty === 'medium') allowed = (headerUid === String(numId) || headerUid === '1');
      else if (difficulty === 'hard') {
        let role = 'user';
        try { role = JSON.parse(atob(token)).role || 'user'; } catch (_) {}
        allowed = (numId === 2 || role === 'admin');
      } else allowed = (numId === 2);

      idorNote.textContent = `Offline Simulator (${difficulty}) — session user is alice (id=2).`;
      if (!allowed) {
        idorPill.className = 'lab-status-pill pill-success';
        idorPill.textContent = '403 Forbidden';
        idorOutput.textContent = 'Access denied by authorization check.';
      } else if (numId !== 2) {
        idorPill.className = 'lab-status-pill pill-danger';
        idorPill.textContent = `200 OK — IDOR EXPLOITED (${rec.owner})`;
        idorOutput.textContent = JSON.stringify(rec, null, 2);
      } else {
        idorPill.className = 'lab-status-pill pill-success';
        idorPill.textContent = '200 OK — Own Record';
        idorOutput.textContent = JSON.stringify(rec, null, 2);
      }
    }

    if (idorRunBtn) idorRunBtn.addEventListener('click', runIdor);
    if (idorDiff) idorDiff.addEventListener('change', runIdor);

    // --- Lab 5: Auth Enumeration, Timing & Reset OTP ---
    const authAction = document.getElementById('authActionSelect');
    const authDiff = document.getElementById('authDifficultySelect');
    const authUser = document.getElementById('authUserInput');
    const authSecret = document.getElementById('authSecretInput');
    const authRunBtn = document.getElementById('authRunBtn');
    const authPill = document.getElementById('authStatusPill');
    const authTiming = document.getElementById('authTimingLine');
    const authOut = document.getElementById('authOutputBox');
    const authCurlCmd = document.getElementById('authCurlCmd');

    async function runAuth() {
      if (!authRunBtn) return;
      const payload = {
        action: authAction.value,
        difficulty: authDiff.value,
        username: authUser.value.trim(),
        password: authSecret.value,
        otp: authSecret.value.trim()
      };
      if (authCurlCmd) {
        authCurlCmd.textContent = `curl -s -w "\\nHTTP %{http_code} | time=%{time_total}s\\n" -X POST ${origin}/api/lab/auth -H "Content-Type: application/json" -d '${JSON.stringify(payload).replace(/'/g, "'\\''")}'`;
      }
      let data = null;
      if (state.liveBackend) {
        try {
          const resp = await fetch('/api/lab/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          data = await resp.json();
        } catch (_) {}
      }
      if (!data) {
        const u = payload.username.toLowerCase();
        const exists = u === 'admin' || u === 'alice';
        if (payload.action === 'login') {
          if (payload.difficulty === 'patched') data = { status: 401, timingMs: 240, message: 'Invalid credentials.', exploited: false };
          else if (!exists) data = { status: 401, timingMs: 8, message: payload.difficulty === 'easy' ? 'Error: User account does not exist.' : 'Invalid credentials.', exploited: false };
          else data = { status: 401, timingMs: 242, message: payload.difficulty === 'easy' ? 'Error: Incorrect password for valid user.' : 'Invalid credentials.', exploited: u === 'admin', note: 'Run python server.py for real timing & live flag.' };
        } else {
          data = { status: 400, timingMs: 40, exploited: false, message: 'Run python server.py for the live OTP reset lab.' };
        }
      }
      authTiming.textContent = `HTTP ${data.status || 200} • Real Measured Latency: ${data.timingMs || 0}ms`;
      authPill.className = data.exploited ? 'lab-status-pill pill-danger' : 'lab-status-pill pill-success';
      authPill.textContent = data.exploited ? 'EXPLOITED! User/OTP Flaw Found' : (data.leaked ? 'Info Leak Detected' : 'Protected / Normal');
      authOut.textContent = JSON.stringify(data, null, 2);
    }
    if (authRunBtn) authRunBtn.addEventListener('click', runAuth);

    // --- Lab 6: Business Logic (Cart Negative Qty & Step-Skipping) ---
    const logicDiff = document.getElementById('logicDifficultySelect');
    const logicAction = document.getElementById('logicActionSelect');
    const logicLap = document.getElementById('logicLaptopQty');
    const logicStk = document.getElementById('logicStickerQty');
    const logicRunBtn = document.getElementById('logicRunBtn');
    const logicPill = document.getElementById('logicStatusPill');
    const logicOut = document.getElementById('logicOutputBox');
    const logicCurlCmd = document.getElementById('logicCurlCmd');

    async function runLogic() {
      if (!logicRunBtn) return;
      const payload = {
        difficulty: logicDiff.value,
        action: logicAction.value,
        laptopQty: parseInt(logicLap.value || '0', 10),
        stickerQty: parseInt(logicStk.value || '0', 10),
        paymentDone: false
      };
      if (logicCurlCmd) {
        logicCurlCmd.textContent = `curl -s -X POST ${origin}/api/lab/logic -H "Content-Type: application/json" -d '${JSON.stringify(payload)}'`;
      }
      let data = null;
      if (state.liveBackend) {
        try {
          const resp = await fetch('/api/lab/logic', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          data = await resp.json();
        } catch (_) {}
      }
      if (!data) {
        const total = payload.laptopQty * 1200 + payload.stickerQty * 10;
        if (payload.difficulty === 'patched') {
          if (payload.laptopQty < 0 || payload.stickerQty < 0 || total <= 0) data = { status: 400, exploited: false, message: 'Patched: Rejected negative/invalid quantity.' };
          else if (payload.action === 'confirm') data = { status: 403, exploited: false, message: 'Patched: Payment state missing.' };
          else data = { status: 200, exploited: false, total, message: `Safe total = $${total}.` };
        } else if (payload.action === 'confirm' && payload.laptopQty >= 1) {
          data = { status: 200, exploited: true, total: 0, message: 'Step-skipping exploited! Run python server.py for live flag.' };
        } else if (payload.laptopQty >= 1 && total <= 50) {
          data = { status: 200, exploited: true, total, message: `Negative quantity exploited! Total = $${total}. Run python server.py for live flag.` };
        } else {
          data = { status: 200, exploited: false, total, message: `Cart total: $${total}.` };
        }
      }
      logicPill.className = data.exploited ? 'lab-status-pill pill-danger' : 'lab-status-pill pill-success';
      logicPill.textContent = data.exploited ? 'EXPLOITED! Logic Bypassed' : `HTTP ${data.status || 200} — Normal / Blocked`;
      logicOut.textContent = JSON.stringify(data, null, 2);
    }
    if (logicRunBtn) logicRunBtn.addEventListener('click', runLogic);

    // --- Lab 7: SSRF & Cloud Metadata Sandbox ---
    const ssrfDiff = document.getElementById('ssrfDifficultySelect');
    const ssrfUrl = document.getElementById('ssrfUrlInput');
    const ssrfRunBtn = document.getElementById('ssrfRunBtn');
    const ssrfPill = document.getElementById('ssrfStatusPill');
    const ssrfMsg = document.getElementById('ssrfMessageLine');
    const ssrfOut = document.getElementById('ssrfOutputBox');
    const ssrfCurlCmd = document.getElementById('ssrfCurlCmd');

    async function runSsrf() {
      if (!ssrfRunBtn) return;
      const payload = { difficulty: ssrfDiff.value, url: ssrfUrl.value.trim() };
      if (ssrfCurlCmd) {
        ssrfCurlCmd.textContent = `curl -s -X POST ${origin}/api/lab/ssrf -H "Content-Type: application/json" -d '${JSON.stringify(payload).replace(/'/g, "'\\''")}'`;
      }
      let data = null;
      if (state.liveBackend) {
        try {
          const resp = await fetch('/api/lab/ssrf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          data = await resp.json();
        } catch (_) {}
      }
      if (!data) {
        const u = payload.url;
        if (payload.difficulty === 'patched' && !u.startsWith('https://example.com')) data = { status: 403, blocked: true, exploited: false, message: 'Patched allowlist blocked non-CDN host.' };
        else if (payload.difficulty === 'medium' && (u.includes('127.0.0.1') || u.includes('localhost'))) data = { status: 403, blocked: true, exploited: false, message: 'Medium blacklist blocked literal localhost/127.0.0.1.' };
        else if (u.includes('2130706433') || u.includes('127.0.0.1') || u.includes('localhost') || u.includes('169.254.169.254') || u.includes('127.1')) data = { status: 200, exploited: true, message: 'SSRF Exploited (offline)! Run python server.py for live flag.', responseBody: '(simulated internal response)' };
        else data = { status: 200, exploited: false, message: 'Safe external URL (simulated).', responseBody: '(200 OK external image)' };
      }
      ssrfPill.className = data.exploited ? 'lab-status-pill pill-danger' : 'lab-status-pill pill-success';
      ssrfPill.textContent = data.exploited ? 'EXPLOITED! Internal SSRF Leak' : (data.blocked ? `Blocked (HTTP ${data.status})` : `HTTP ${data.status || 200}`);
      ssrfMsg.textContent = data.message || '';
      ssrfOut.textContent = data.responseBody || '';
    }
    if (ssrfRunBtn) ssrfRunBtn.addEventListener('click', runSsrf);

    // --- Lab 8: API Mass Assignment ---
    const massDiff = document.getElementById('massDifficultySelect');
    const massBody = document.getElementById('massBodyInput');
    const massRunBtn = document.getElementById('massRunBtn');
    const massPill = document.getElementById('massStatusPill');
    const massMsg = document.getElementById('massMessageLine');
    const massOut = document.getElementById('massOutputBox');
    const massCurlCmd = document.getElementById('massCurlCmd');

    async function runMass() {
      if (!massRunBtn) return;
      const payload = { difficulty: massDiff.value, body: massBody.value };
      if (massCurlCmd) {
        massCurlCmd.textContent = `curl -s -X POST ${origin}/api/lab/massassign -H "Content-Type: application/json" -d '${JSON.stringify(payload).replace(/'/g, "'\\''")}'`;
      }
      let data = null;
      if (state.liveBackend) {
        try {
          const resp = await fetch('/api/lab/massassign', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          data = await resp.json();
        } catch (_) {}
      }
      if (!data) {
        try {
          const parsed = JSON.parse(payload.body);
          const rec = { id: 2, username: 'alice', display_name: 'Alice Doe', bio: 'AppSec Learner', role: 'user', is_admin: false, balance: 50 };
          if (payload.difficulty === 'patched') {
            ['display_name', 'bio'].forEach(k => { if (parsed[k] != null) rec[k] = String(parsed[k]); });
            data = { status: 200, exploited: false, record: rec, message: 'Patched DTO allowlist ignored privileged keys.' };
          } else {
            Object.assign(rec, parsed);
            const esc = String(rec.role).toLowerCase() === 'admin' || rec.is_admin === true;
            data = { status: 200, exploited: esc, record: rec, message: esc ? 'Mass Assignment Exploited! Run python server.py for live flag.' : 'Updated (try adding "role":"admin").' };
          }
        } catch (err) {
          data = { status: 400, exploited: false, message: `Invalid JSON: ${err.message}`, record: null };
        }
      }
      massPill.className = data.exploited ? 'lab-status-pill pill-danger' : 'lab-status-pill pill-success';
      massPill.textContent = data.exploited ? 'EXPLOITED! Admin Role Overwritten' : `HTTP ${data.status || 200}`;
      massMsg.textContent = data.message || data.error || '';
      massOut.textContent = data.record ? JSON.stringify(data.record, null, 2) : '';
    }
    if (massRunBtn) massRunBtn.addEventListener('click', runMass);

    // --- Declarative Runners for Labs 9 - 17 ---
    const originUrl = origin;
    function bindCustomLab(def) {
      const runBtn = document.getElementById(`dyn-run-${def.id}`);
      const pill = document.getElementById(`dyn-pill-${def.id}`);
      const msg = document.getElementById(`dyn-msg-${def.id}`);
      const out = document.getElementById(`dyn-out-${def.id}`);
      const curlEl = document.getElementById(`dyn-curl-${def.id}`);

      function gatherPayload(overrideAction) {
        const body = {};
        (def.dropdowns || []).forEach(d => {
          const el = document.getElementById(d.id);
          if (el) body[d.key] = el.value;
        });
        (def.fields || []).forEach(f => {
          const el = document.getElementById(f.id);
          if (el) body[f.key] = el.value;
        });
        if (overrideAction) body.action = overrideAction;
        else if (def.extraAction && def.extraAction.action) body.action = def.extraAction.action;
        return body;
      }

      async function invoke(overrideAction) {
        const body = gatherPayload(overrideAction);
        if (curlEl) {
          curlEl.textContent = `curl -s -X POST ${originUrl}${def.endpoint} -H "Content-Type: application/json" -d '${JSON.stringify(body).replace(/'/g, "'\\''")}'`;
        }
        if (!state.liveBackend) {
          if (pill) { pill.className = 'lab-status-pill pill-neutral'; pill.textContent = 'Run python server.py'; }
          if (msg) msg.textContent = 'Start python server.py locally to run real sandbox/network requests on this lab.';
          return;
        }
        try {
          const resp = await fetch(def.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
          });
          const data = await resp.json();
          if (pill) {
            pill.className = data.exploited ? 'lab-status-pill pill-danger' : 'lab-status-pill pill-success';
            pill.textContent = data.exploited ? 'EXPLOITED!' : `HTTP ${data.status || 200}`;
          }
          if (msg) msg.textContent = data.message || '';
          if (out) {
            out.textContent = data.output !== undefined && data.output !== ''
              ? data.output
              : JSON.stringify(data, null, 2);
          }
        } catch (err) {
          if (msg) msg.textContent = `Error: ${err.message}`;
        }
      }

      if (runBtn) runBtn.addEventListener('click', () => invoke());
      (def.dropdowns || []).forEach(d => {
        const el = document.getElementById(d.id);
        if (el) el.addEventListener('change', () => {
          const body = gatherPayload();
          if (curlEl) curlEl.textContent = `curl -s -X POST ${originUrl}${def.endpoint} -H "Content-Type: application/json" -d '${JSON.stringify(body).replace(/'/g, "'\\''")}'`;
        });
      });
      if (def.extraAction) {
        const bBtn = document.getElementById(`dyn-burst-${def.id}`);
        const rBtn = document.getElementById(`dyn-reset-${def.id}`);
        if (bBtn) bBtn.addEventListener('click', () => invoke(def.extraAction.burstAction));
        if (rBtn) rBtn.addEventListener('click', () => invoke(def.extraAction.resetAction));
      }
      return invoke;
    }
    const customInvokers = CUSTOM_LAB_DEFS.map(def => bindCustomLab(def));

    // Run initial previews after backend detection (skip auto-firing failing Auth 401 probe on load)
    detectLiveBackend().then(() => {
      runSqli();
      runXss();
      runPath();
      runIdor();
      runLogic();
      runSsrf();
      runMass();
      customInvokers.forEach((fn, idx) => {
        if (CUSTOM_LAB_DEFS[idx].id !== 'race') fn();
      });
      if (authOut && !authOut.textContent) {
        authOut.textContent = "Click 'Send Request' to test login enumeration, real latency, or password reset OTP.";
      }
    });
  }

  function setupFlagScoreboard() {
    const resetBtn = document.getElementById('resetFlagsBtn');
    const showAllBtn = document.getElementById('showAllLabsBtn');
    const pill = document.getElementById('flagScorePill');
    const grid = document.getElementById('flagChipsGrid');
    const progFill = document.getElementById('roomProgressFill');
    const progBar = document.getElementById('roomProgressBar');
    let focusedLab = 'all';
    const showAllTasksMap = {};

    const LAB_DROPDOWN_CONFIG = {
      sqli: [
        { id: 'sqliScenarioSelect', key: 'scenario' },
        { id: 'sqliDifficultySelect', key: 'difficulty' }
      ],
      xss: [
        { id: 'xssModeSelect', key: 'mode' },
        { id: 'xssContextSelect', key: 'context' }
      ],
      path: [{ id: 'pathDifficultySelect', key: 'difficulty' }],
      idor: [{ id: 'idorDifficultySelect', key: 'difficulty' }],
      auth: [
        { id: 'authActionSelect', key: 'action' },
        { id: 'authDifficultySelect', key: 'difficulty' }
      ],
      logic: [
        { id: 'logicDifficultySelect', key: 'difficulty' },
        { id: 'logicActionSelect', key: 'action' }
      ],
      ssrf: [{ id: 'ssrfDifficultySelect', key: 'difficulty' }],
      massassign: [{ id: 'massDifficultySelect', key: 'difficulty' }]
    };
    CUSTOM_LAB_DEFS.forEach(def => {
      LAB_DROPDOWN_CONFIG[def.id] = (def.dropdowns || []).map(d => ({ id: d.id, key: d.key }));
    });

    function getLabSelection(labId) {
      const fields = LAB_DROPDOWN_CONFIG[labId] || [];
      const sel = {};
      const labels = [];
      fields.forEach(f => {
        const el = document.getElementById(f.id);
        if (el) {
          sel[f.key] = el.value;
          const opt = el.options && el.options[el.selectedIndex];
          const txt = opt ? opt.textContent.split('(')[0].trim() : el.value;
          labels.push(txt);
        }
      });
      return { sel, modeLabel: labels.join(' × ') };
    }

    function taskMatchesSelection(task, sel) {
      const m = task.match;
      if (!m) return true;
      return Object.keys(m).every(k => sel[k] == null || m[k].includes(sel[k]));
    }

    function applyLabFocus(labId, shouldScroll = true) {
      focusedLab = labId;
      const scoreboardCard = document.getElementById('flagScoreboardCard');
      if (scoreboardCard) {
        scoreboardCard.style.display = labId === 'all' ? '' : 'none';
      }
      document.querySelectorAll('.lab-card[data-lab-id]').forEach(card => {
        const match = labId === 'all' || card.getAttribute('data-lab-id') === labId;
        card.classList.toggle('lab-hidden', !match);
      });
      if (grid) {
        grid.querySelectorAll('.flag-chip').forEach(chip => {
          chip.classList.toggle('active-lab', chip.getAttribute('data-lab-id') === labId);
        });
      }
      if (shouldScroll && labId !== 'all') {
        const target = document.getElementById(`lab-${labId}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    applyLabFocusFn = applyLabFocus;

    async function verifyTask(task, candidate) {
      if (state.liveBackend) {
        try {
          const resp = await fetch('/api/lab/task/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ taskId: task.id, answer: candidate })
          });
          return await resp.json();
        } catch (_) {}
      }
      // Offline SHA-256 fallback (no plaintext answers in JS!)
      const hExact = await sha256Hex(candidate);
      const hLower = await sha256Hex(candidate.toLowerCase());
      const matched = (task.hashes || []).some(entry => (entry.cs ? hExact : hLower) === entry.h);
      return matched
        ? { correct: true, taskId: task.id, labId: task.labId, points: task.pts, message: `Correct! Task solved (+${task.pts} pts).` }
        : { correct: false, taskId: task.id, message: 'Incorrect answer — exploit the lab above or check the Hint!' };
    }

    function renderLabTasks(labId) {
      const box = document.getElementById(`tasks-${labId}`);
      if (!box) return;
      const allLabTasks = TASK_CATALOG.filter(t => t.labId === labId);
      const { sel, modeLabel } = getLabSelection(labId);
      const matchedTasks = allLabTasks.filter(t => taskMatchesSelection(t, sel));
      const showAll = Boolean(showAllTasksMap[labId]);
      const tasks = (showAll || matchedTasks.length === 0) ? allLabTasks : matchedTasks;
      const done = tasks.filter(t => Boolean(state.solvedTasks[t.id])).length;
      const totalDone = allLabTasks.filter(t => Boolean(state.solvedTasks[t.id])).length;

      const labMeta = LAB_META.find(l => l.id === labId);
      const studyBtnHtml = labMeta && labMeta.studyMod
        ? `<button type="button" class="study-first-btn" data-study-mod="${escapeHtml(labMeta.studyMod)}">Study First → ${escapeHtml(labMeta.studyLabel)}</button>`
        : '';

      box.innerHTML = `
        <div class="lab-tasks-header">
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <h4>Room Tasks — ${escapeHtml(showAll ? 'All Modes' : (modeLabel || 'Active Mode'))}</h4>
            <span class="mode-badge-inline">${showAll ? `${tasks.length} total` : `${tasks.length} for selected mode`}</span>
          </div>
          <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
            ${studyBtnHtml}
            <button type="button" class="thm-hint-btn thm-toggle-all-btn" title="Toggle between active dropdown mode tasks and all tasks for this lab">${showAll ? `Selected Mode (${matchedTasks.length})` : `Show All (${allLabTasks.length})`}</button>
            <span class="thm-task-count">${done}/${tasks.length} Solved${!showAll ? ` (${totalDone}/${allLabTasks.length} Total)` : ''}</span>
            <button type="button" class="btn-ghost-danger thm-reset-lab-btn" title="Reset tasks for this lab">Reset</button>
          </div>
        </div>
        ${tasks.map((t, idx) => {
          const isSolved = Boolean(state.solvedTasks[t.id]);
          return `
            <div class="thm-task-card ${isSolved ? 'solved' : ''}" data-task-id="${escapeHtml(t.id)}">
              <div class="thm-task-top">
                <div class="thm-task-q">Q${idx + 1}. ${escapeHtml(t.q)}</div>
                <div class="thm-task-meta">
                  <span class="thm-pts-badge">+${t.pts} pts</span>
                  ${isSolved ? '<span class="thm-solved-pill">✓ Solved</span>' : ''}
                </div>
              </div>
              <div class="thm-task-form">
                <input type="text" class="thm-task-input" placeholder="${escapeHtml(t.placeholder || 'Enter answer or FLAG{...}')}" ${isSolved ? 'disabled value="Completed ✓"' : ''}>
                <button type="button" class="btn-primary thm-submit-btn" ${isSolved ? 'disabled' : ''}>${isSolved ? 'Solved' : 'Submit'}</button>
                <button type="button" class="thm-hint-btn">Hint</button>
              </div>
              <div class="thm-hint-text">${escapeHtml(t.hint || '')}</div>
              <div class="thm-task-feedback" aria-live="polite"></div>
            </div>
          `;
        }).join('')}
      `;

      const toggleAllBtn = box.querySelector('.thm-toggle-all-btn');
      if (toggleAllBtn) {
        toggleAllBtn.addEventListener('click', () => {
          showAllTasksMap[labId] = !showAllTasksMap[labId];
          renderLabTasks(labId);
        });
      }

      const studyBtn = box.querySelector('.study-first-btn');
      if (studyBtn) {
        studyBtn.addEventListener('click', () => {
          const targetMod = studyBtn.getAttribute('data-study-mod');
          if (targetMod) {
            switchTab('notes');
            navigateToModule(targetMod);
          }
        });
      }

      const resetLabBtn = box.querySelector('.thm-reset-lab-btn');
      if (resetLabBtn) {
        resetLabBtn.addEventListener('click', () => {
          if (confirm('Reset solved tasks for this lab?')) {
            allLabTasks.forEach(t => { delete state.solvedTasks[t.id]; });
            saveState();
            renderBoard();
            renderLabTasks(labId);
          }
        });
      }

      box.querySelectorAll('.thm-task-card').forEach(card => {
        const tid = card.getAttribute('data-task-id');
        const task = tasks.find(x => x.id === tid);
        const inp = card.querySelector('.thm-task-input');
        const subBtn = card.querySelector('.thm-submit-btn');
        const hintBtn = card.querySelector('.thm-hint-btn');
        const hintTxt = card.querySelector('.thm-hint-text');
        const fb = card.querySelector('.thm-task-feedback');

        if (hintBtn && hintTxt) {
          hintBtn.addEventListener('click', () => {
            const open = !hintTxt.classList.contains('open');
            hintTxt.classList.toggle('open', open);
            hintBtn.classList.toggle('open', open);
          });
        }

        async function doSubmit() {
          if (!task || !inp) return;
          const val = inp.value.trim();
          if (!val) return;
          if (state.solvedTasks[task.id]) {
            if (fb) { fb.style.color = '#d97706'; fb.textContent = 'Already solved!'; }
            return;
          }
          const res = await verifyTask(task, val);
          if (res.correct) {
            state.solvedTasks[task.id] = true;
            saveState();
            renderBoard();
            renderLabTasks(labId);
          } else if (fb) {
            fb.style.color = '#dc2626';
            fb.textContent = res.message || 'Incorrect answer — try again!';
          }
        }

        if (subBtn) subBtn.addEventListener('click', doSubmit);
        if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') doSubmit(); });
      });
    }

    function renderBoard() {
      const totalTasks = TASK_CATALOG.length;
      const solvedTasks = TASK_CATALOG.filter(t => Boolean(state.solvedTasks[t.id])).length;
      const pts = TASK_CATALOG.reduce((acc, t) => acc + (state.solvedTasks[t.id] ? t.pts : 0), 0);
      const pct = totalTasks > 0 ? Math.round((solvedTasks / totalTasks) * 100) : 0;

      LAB_META.forEach(l => {
        const lTasks = TASK_CATALOG.filter(t => t.labId === l.id);
        const lDone = lTasks.filter(t => Boolean(state.solvedTasks[t.id])).length;
        const badge = document.getElementById(`solved-badge-${l.id}`);
        if (badge) {
          badge.classList.toggle('visible', lDone === lTasks.length && lTasks.length > 0);
        }
      });

      if (grid) {
        grid.innerHTML = LAB_META.map(l => {
          const lTasks = TASK_CATALOG.filter(t => t.labId === l.id);
          const lDone = lTasks.filter(t => Boolean(state.solvedTasks[t.id])).length;
          const allDone = lDone === lTasks.length && lTasks.length > 0;
          const isActive = focusedLab === l.id;
          return `<button type="button" class="flag-chip ${allDone ? 'solved' : ''} ${isActive ? 'active-lab' : ''}" data-lab-id="${l.id}">${allDone ? '✓ ' : ''}${escapeHtml(l.label)} (${lDone}/${lTasks.length})</button>`;
        }).join('');
        grid.querySelectorAll('.flag-chip').forEach(chip => {
          chip.addEventListener('click', () => applyLabFocus(chip.getAttribute('data-lab-id')));
        });
      }

      if (pill) pill.textContent = `${solvedTasks}/${totalTasks} Tasks • ${pts} pts`;
      if (progFill) progFill.style.width = `${pct}%`;
      if (progBar) progBar.setAttribute('aria-valuenow', String(pct));
      const curMod = getCurrentModule();
      if (curMod) updateWorkspaceTabs(curMod);
      updateProgressStats();
    }

    if (showAllBtn) showAllBtn.addEventListener('click', () => applyLabFocus('all'));
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm(`Reset all ${TASK_CATALOG.length} lab tasks? (Your notes and quizzes will stay safe.)`)) {
          state.solvedTasks = {};
          saveState();
          renderBoard();
          LAB_META.forEach(l => renderLabTasks(l.id));
        }
      });
    }

    Object.keys(LAB_DROPDOWN_CONFIG).forEach(labId => {
      LAB_DROPDOWN_CONFIG[labId].forEach(f => {
        const el = document.getElementById(f.id);
        if (el) {
          el.addEventListener('change', () => {
            showAllTasksMap[labId] = false;
            renderLabTasks(labId);
          });
        }
      });
    });

    LAB_META.forEach(l => renderLabTasks(l.id));
    renderBoard();

    const headerStatFlags = document.getElementById('statFlags');
    if (headerStatFlags) {
      headerStatFlags.style.cursor = 'pointer';
      headerStatFlags.title = 'View All 18 Labs Scoreboard';
      headerStatFlags.addEventListener('click', () => {
        switchTab('playground');
        applyLabFocus('all', true);
      });
    }

    return renderBoard;
  }

  // ---------------------------------------------------------------------------
  // Encoder / Decoder & JWT Inspector
  // ---------------------------------------------------------------------------
  function setupDecoder() {
    const inputEl = document.getElementById('decoderInput');
    const outputEl = document.getElementById('decoderOutput');
    const copyBtn = document.getElementById('decoderCopyBtn');
    const swapBtn = document.getElementById('decoderSwapBtn');

    function encodeHtmlEntities(str) {
      return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function decodeHtmlEntities(str) {
      const ta = document.createElement('textarea');
      ta.innerHTML = str;
      return ta.value;
    }

    document.querySelectorAll('.dec-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!inputEl || !outputEl) return;
        const op = btn.getAttribute('data-op');
        const val = inputEl.value;
        try {
          if (op === 'url-enc') outputEl.value = encodeURIComponent(val);
          else if (op === 'url-dbl') outputEl.value = encodeURIComponent(encodeURIComponent(val));
          else if (op === 'url-dec') outputEl.value = decodeURIComponent(val);
          else if (op === 'b64-enc') outputEl.value = btoa(unescape(encodeURIComponent(val)));
          else if (op === 'b64-dec') outputEl.value = decodeURIComponent(escape(atob(val.trim())));
          else if (op === 'hex-enc') outputEl.value = Array.from(new TextEncoder().encode(val)).map(b => b.toString(16).padStart(2, '0')).join('');
          else if (op === 'hex-dec') {
            const clean = val.replace(/\s+/g, '').replace(/^0x/i, '');
            const bytes = clean.match(/.{1,2}/g) || [];
            outputEl.value = new TextDecoder().decode(new Uint8Array(bytes.map(h => parseInt(h, 16))));
          } else if (op === 'html-enc') outputEl.value = encodeHtmlEntities(val);
          else if (op === 'html-dec') outputEl.value = decodeHtmlEntities(val);
        } catch (err) {
          outputEl.value = `Error: ${err.message}`;
        }
      });
    });

    if (copyBtn && outputEl) {
      copyBtn.addEventListener('click', () => copyRawText(outputEl.value, copyBtn));
    }
    if (swapBtn && inputEl && outputEl) {
      swapBtn.addEventListener('click', () => {
        inputEl.value = outputEl.value;
        outputEl.value = '';
      });
    }

    // JWT Inspector (100% local, XSS-safe)
    const jwtInput = document.getElementById('jwtInput');
    const jwtOutput = document.getElementById('jwtOutput');

    function decodeB64Url(seg) {
      const norm = seg.replace(/-/g, '+').replace(/_/g, '/');
      const padded = norm + '='.repeat((4 - norm.length % 4) % 4);
      return decodeURIComponent(escape(atob(padded)));
    }

    function inspectJwt() {
      if (!jwtInput || !jwtOutput) return;
      const raw = jwtInput.value.trim();
      const parts = raw.split('.');
      if (parts.length < 2) {
        jwtOutput.innerHTML = `<div class="jwt-warn">Invalid JWT format. Expected <code>header.payload.signature</code>.</div>`;
        return;
      }
      try {
        const header = JSON.parse(decodeB64Url(parts[0]));
        const payload = JSON.parse(decodeB64Url(parts[1]));
        const sig = parts[2] || '';
        const warnings = [];
        if (String(header.alg || '').toLowerCase() === 'none') {
          warnings.push('CRITICAL: `alg: "none"` disables signature verification!');
        }
        if (!sig) {
          warnings.push('WARNING: Signature segment is empty.');
        }
        if (!payload.exp) {
          warnings.push('WARNING: Missing `exp` (expiration) claim — token never expires.');
        }
        if (payload.password || payload.secret) {
          warnings.push('CRITICAL: Sensitive secret/password stored inside Base64 payload (anyone can decode it!).');
        }

        const warnHtml = warnings.length
          ? warnings.map(w => `<div class="jwt-warn">${escapeHtml(w)}</div>`).join('')
          : `<div class="jwt-ok">No obvious header/claim flags found. Always verify signature server-side!</div>`;

        jwtOutput.innerHTML = `
          <div class="lab-meta-line"><strong>Header</strong></div>
          <pre class="lab-pre">${escapeHtml(JSON.stringify(header, null, 2))}</pre>
          <div class="lab-meta-line"><strong>Payload</strong></div>
          <pre class="lab-pre">${escapeHtml(JSON.stringify(payload, null, 2))}</pre>
          <div class="lab-meta-line"><strong>Signature:</strong> <code>${escapeHtml(sig || '(none)')}</code></div>
          ${warnHtml}
        `;
      } catch (err) {
        jwtOutput.innerHTML = `<div class="jwt-warn">Could not decode JWT: ${escapeHtml(err.message)}</div>`;
      }
    }

    if (jwtInput) {
      jwtInput.addEventListener('input', inspectJwt);
      inspectJwt();
    }

    // JWT Forge & HS256 Signer (WebCrypto SubtleCrypto)
    const forgeHdr = document.getElementById('jwtForgeHeader');
    const forgePay = document.getElementById('jwtForgePayload');
    const forgeSec = document.getElementById('jwtForgeSecret');
    const forgeBtn = document.getElementById('jwtForgeBtn');
    const forgeOut = document.getElementById('jwtForgeOutput');
    const forgeCopy = document.getElementById('jwtForgeCopyBtn');

    function toB64UrlBytes(bytes) {
      let bin = '';
      bytes.forEach(b => { bin += String.fromCharCode(b); });
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    async function forgeJwtToken() {
      if (!forgeHdr || !forgePay || !forgeOut) return;
      try {
        const hdrObj = JSON.parse(forgeHdr.value);
        const payObj = JSON.parse(forgePay.value);
        const enc = new TextEncoder();
        const hB64 = toB64UrlBytes(enc.encode(JSON.stringify(hdrObj)));
        const pB64 = toB64UrlBytes(enc.encode(JSON.stringify(payObj)));
        const signingInput = `${hB64}.${pB64}`;
        if (String(hdrObj.alg || '').toLowerCase() === 'none') {
          forgeOut.value = `${signingInput}.`;
        } else {
          const secStr = forgeSec ? forgeSec.value : '';
          const rawKey = secStr.length > 0 ? enc.encode(secStr) : new Uint8Array(0);
          // HMAC-SHA256 works even with empty key in WebCrypto? Standard WebCrypto forbids 0-length keys; pad/handle 0-byte RFC2104 HMAC with 64 zeroes!
          const hmacKeyBytes = rawKey.length > 0 ? rawKey : new Uint8Array(64);
          const cryptoKey = await crypto.subtle.importKey('raw', hmacKeyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
          const sigBuf = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(signingInput));
          forgeOut.value = `${signingInput}.${toB64UrlBytes(new Uint8Array(sigBuf))}`;
        }
        if (jwtInput) {
          jwtInput.value = forgeOut.value;
          inspectJwt();
        }
      } catch (err) {
        forgeOut.value = `Error: ${err.message}`;
      }
    }

    if (forgeBtn) forgeBtn.addEventListener('click', forgeJwtToken);
    if (forgeCopy && forgeOut) forgeCopy.addEventListener('click', () => copyRawText(forgeOut.value, forgeCopy));
  }

  // ---------------------------------------------------------------------------
  // Global Search Modal (XSS-safe!)
  // ---------------------------------------------------------------------------
  function setupSearch() {
    const modal = document.getElementById('searchModal');
    const triggerBtn = document.getElementById('searchTriggerBtn');
    const closeBtn = document.getElementById('closeSearchBtn');
    const input = document.getElementById('searchInput');
    const resultsContainer = document.getElementById('searchResults');

    function openSearch() {
      if (!modal) return;
      modal.classList.add('open');
      if (input) {
        input.value = '';
        input.focus();
      }
      performSearch('');
    }
    function closeSearch() {
      if (modal) modal.classList.remove('open');
    }

    if (triggerBtn) triggerBtn.addEventListener('click', openSearch);
    if (closeBtn) closeBtn.addEventListener('click', closeSearch);
    if (modal) {
      modal.addEventListener('click', e => {
        if (e.target === modal) closeSearch();
      });
    }

    window.addEventListener('keydown', e => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape') {
        closeSearch();
        const backupModal = document.getElementById('backupModal');
        if (backupModal) backupModal.classList.remove('open');
      }
    });

    function performSearch(query) {
      const q = query.trim().toLowerCase();
      if (!resultsContainer) return;

      if (q.length < 2) {
        resultsContainer.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-dim);">Type at least 2 characters to search across all 21 chapters, cheat sheets, and quiz questions.</div>`;
        return;
      }

      const modules = window.WAHH_CURRICULUM || [];
      const hits = [];

      modules.forEach(m => {
        if (m.title.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q) || m.overview.toLowerCase().includes(q)) {
          hits.push({ moduleId: m.id, title: m.title, snippet: m.subtitle, type: 'Chapter' });
        }
        (m.topics || []).forEach(top => {
          if (top.title.toLowerCase().includes(q)) {
            hits.push({ moduleId: m.id, title: `${m.title} » Topic: ${top.title}`, snippet: (top.subtopics || []).slice(0, 3).join(', '), type: 'Topic' });
          }
          (top.subtopics || []).forEach(sub => {
            if (sub.toLowerCase().includes(q)) {
              hits.push({ moduleId: m.id, title: `${m.title} » ${sub}`, snippet: `Syllabus subtopic in ${top.title}`, type: 'Subtopic' });
            }
          });
        });
        (m.sections || []).forEach(sec => {
          if (sec.title.toLowerCase().includes(q) || sec.content.toLowerCase().includes(q)) {
            const idx = sec.content.toLowerCase().indexOf(q);
            const start = Math.max(0, idx - 40);
            const end = Math.min(sec.content.length, idx + 80);
            const snippet = '...' + sec.content.substring(start, end).replace(/\n/g, ' ') + '...';
            hits.push({ moduleId: m.id, sectionId: sec.id, title: `${m.title} » ${sec.title}`, snippet, type: 'Section' });
          }
        });
        (m.quiz || []).forEach(quiz => {
          if (quiz.question.toLowerCase().includes(q) || quiz.explanation.toLowerCase().includes(q)) {
            hits.push({ moduleId: m.id, title: `${m.title} » Quiz`, snippet: quiz.question, type: 'Quiz', tab: 'quiz' });
          }
        });
      });

      // Also search live lab tasks (e.g., sqlite_master, IMDSv1, prototype, etc.)
      const labToModule = { sqli: 'ch9', xss: 'ch12', path: 'ch10', idor: 'ch8', auth: 'ch6', logic: 'ch11', ssrf: 'ch17', massassign: 'extended-vulns' };
      TASK_CATALOG.forEach(t => {
        if (t.q.toLowerCase().includes(q) || (t.hint && t.hint.toLowerCase().includes(q))) {
          const modId = labToModule[t.labId] || 'start-here';
          hits.push({ moduleId: modId, title: `Lab Task (${t.labId.toUpperCase()})`, snippet: t.q, type: 'Lab Task', tab: 'playground' });
        }
      });

      if (hits.length === 0) {
        // XSS FIX: Always escape user search query!
        resultsContainer.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-dim);">No matching results found for "${escapeHtml(query)}".</div>`;
        return;
      }

      resultsContainer.innerHTML = hits.slice(0, 18).map(hit => `
        <div class="search-result-item" data-id="${escapeHtml(hit.moduleId)}" data-sec="${escapeHtml(hit.sectionId || '')}" data-tab="${escapeHtml(hit.tab || 'notes')}" role="button" tabindex="0">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.2rem;">
            <h5>${escapeHtml(hit.title)}</h5>
            <span style="font-size: 0.7rem; color: var(--accent); border: 1px solid var(--accent); padding: 0.1rem 0.4rem; border-radius: 4px;">${escapeHtml(hit.type)}</span>
          </div>
          <p>${escapeHtml(hit.snippet)}</p>
        </div>
      `).join('');

      resultsContainer.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => {
          const modId = item.getAttribute('data-id');
          const secId = item.getAttribute('data-sec');
          const tab = item.getAttribute('data-tab') || 'notes';
          closeSearch();
          switchTab(tab, !secId);
          navigateToModule(modId);
          if (secId && tab === 'notes') {
            setTimeout(() => {
              const target = document.getElementById(secId);
              if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
          }
        });
      });
    }

    if (input) input.addEventListener('input', () => performSearch(input.value));
  }

  // ---------------------------------------------------------------------------
  // Grand Timed Certification Exam (25 / 45 / 60 Q + Breakdown + Certificate)
  // ---------------------------------------------------------------------------
  function setupGrandExam() {
    const startView = document.getElementById('examStartView');
    const activeView = document.getElementById('examActiveView');
    const resultView = document.getElementById('examResultView');
    const startBtn = document.getElementById('startExamBtn');
    const submitBtn = document.getElementById('submitExamBtn');
    const retakeBtn = document.getElementById('retakeExamBtn');
    const downloadCertBtn = document.getElementById('downloadCertBtn');
    const lengthSelect = document.getElementById('examLengthSelect');
    const nameInput = document.getElementById('examCandidateName');
    const poolCountEl = document.getElementById('examPoolCount');
    const timerDisplay = document.getElementById('examTimerDisplay');
    const questionsContainer = document.getElementById('examQuestionsList');
    const progressLabel = document.getElementById('examProgressLabel');
    const breakdownBox = document.getElementById('examBreakdownBox');
    const reviewBox = document.getElementById('examReviewBox');

    if (!startBtn) return;

    function getAllQuizzes() {
      const list = [];
      (window.WAHH_CURRICULUM || []).forEach(m => {
        (m.quiz || []).forEach(q => list.push({ ...q, chapter: m.title, chapterId: m.id }));
      });
      return list;
    }

    if (poolCountEl) poolCountEl.textContent = String(getAllQuizzes().length);

    function clearTimer() {
      if (state.examTimerId) {
        clearInterval(state.examTimerId);
        state.examTimerId = null;
      }
    }

    function formatClock(totalSeconds) {
      const s = Math.max(0, Math.floor(totalSeconds));
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      return `${mm}:${ss}`;
    }

    function finishExam(timedOut) {
      if (!state.examState) return;
      const qs = state.examState.questions;
      const answeredCount = Object.keys(state.examState.answers).length;
      if (!timedOut && answeredCount < qs.length) {
        if (!confirm(`You have answered ${answeredCount} of ${qs.length} questions. Submit anyway?`)) {
          return;
        }
      }
      clearTimer();
      let correctCount = 0;
      const byChapter = {};

      qs.forEach((q, idx) => {
        if (!byChapter[q.chapter]) byChapter[q.chapter] = { right: 0, total: 0 };
        byChapter[q.chapter].total++;
        if (state.examState.answers[idx] === q.correctIndex) {
          correctCount++;
          byChapter[q.chapter].right++;
        }
      });

      const total = qs.length;
      const pct = Math.round((correctCount / total) * 100);
      const passed = pct >= 80;
      const elapsedSec = Math.round((Date.now() - state.examState.startTime) / 1000);

      activeView.style.display = 'none';
      resultView.style.display = 'block';

      const scoreDisplay = document.getElementById('examScoreDisplay');
      const resTitle = document.getElementById('examResultTitle');
      const resSub = document.getElementById('examResultSubtitle');

      if (scoreDisplay) {
        scoreDisplay.textContent = `${pct}%`;
        scoreDisplay.style.color = passed ? 'var(--accent)' : 'var(--accent-danger)';
      }
      if (resTitle) {
        resTitle.textContent = timedOut
          ? (passed ? 'Time Up — You Passed!' : 'Time Up — Exam Incomplete')
          : (passed ? 'Congratulations! You Passed!' : 'Keep Practicing — Review Weak Areas');
      }
      if (resSub) {
        resSub.textContent = `Scored ${correctCount}/${total} (${pct}%) in ${formatClock(elapsedSec)}. Passing score is 80%.`;
      }

      if (downloadCertBtn) {
        downloadCertBtn.style.display = passed ? 'inline-flex' : 'none';
        downloadCertBtn.onclick = () => {
          const candidate = (state.examState.candidate || 'Security Learner').trim();
          const dateStr = new Date().toISOString().split('T')[0];
          const certHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>WebSecLab Certificate - ${escapeHtml(candidate)}</title>
<style>body{font-family:Inter,Arial,sans-serif;background:#f1f5f9;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}
.cert{background:#fff;border:8px double #0284c7;padding:60px;max-width:780px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.1)}
h1{color:#0c4a6e;margin:0 0 8px;font-size:32px}h2{color:#0284c7;margin:28px 0 8px;font-size:28px;border-bottom:2px solid #bae6fd;display:inline-block;padding:0 24px 6px}
p{color:#334155;font-size:16px}.meta{margin-top:32px;font-size:13px;color:#64748b}</style></head>
<body><div class="cert"><div style="letter-spacing:3px;color:#0284c7;font-weight:700;font-size:12px">WEBSECLAB ACADEMY</div>
<h1>Certificate of Mastery</h1><p>This certifies that</p><h2>${escapeHtml(candidate)}</h2>
<p>passed the ${total}-question timed Web Application Security Assessment on<br><strong>WebSecLab — Web Security Labs &amp; AppSec Academy</strong></p>
<p style="font-size:22px;font-weight:700;color:#059669;margin-top:18px">Score: ${pct}% (${correctCount}/${total})</p>
<div class="meta">Issued: ${escapeHtml(dateStr)} • Duration: ${escapeHtml(formatClock(elapsedSec))}</div></div></body></html>`;
          const blob = new Blob([certHtml], { type: 'text/html' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `WebSecLab_Certificate_${dateStr}.html`;
          a.click();
          URL.revokeObjectURL(url);
        };
      }

      if (breakdownBox) {
        const rows = Object.entries(byChapter).sort((a, b) => (a[1].right / a[1].total) - (b[1].right / b[1].total));
        breakdownBox.innerHTML = `
          <h3>Chapter-Wise Performance Breakdown</h3>
          <div style="overflow-x:auto;">
            <table>
              <thead><tr><th>Chapter</th><th>Score</th><th>Accuracy</th></tr></thead>
              <tbody>
                ${rows.map(([ch, stat]) => {
                  const p = Math.round((stat.right / stat.total) * 100);
                  const col = p >= 80 ? '#059669' : (p >= 50 ? '#d97706' : '#dc2626');
                  return `<tr><td>${escapeHtml(ch)}</td><td><strong>${stat.right}/${stat.total}</strong></td><td><div class="breakdown-bar-track"><div class="breakdown-bar-fill" style="width:${p}%;background:${col};"></div></div><small style="color:${col};">${p}%</small></td></tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      if (reviewBox) {
        const letters = ['A', 'B', 'C', 'D'];
        reviewBox.innerHTML = `<h3>Answer Review &amp; Explanations</h3>` + qs.map((q, idx) => {
          const picked = state.examState.answers[idx];
          const ok = picked === q.correctIndex;
          return `
            <div class="quiz-card" style="border-left: 4px solid ${ok ? '#059669' : '#dc2626'}; padding: 1.1rem 1.25rem;">
              <div class="quiz-card-header">
                <span class="q-number">Q${idx + 1} • ${ok ? 'CORRECT' : 'INCORRECT'}</span>
                <span class="q-diff">${escapeHtml(q.chapter)}</span>
              </div>
              <div class="q-question-text" style="font-size: 0.98rem;">${renderInlineCode(q.question)}</div>
              <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:0.4rem;">
                Your answer: <strong>${picked != null ? `${letters[picked]}. ${renderInlineCode(q.options[picked])}` : 'Unanswered'}</strong> |
                Correct: <strong style="color:#059669;">${letters[q.correctIndex]}. ${renderInlineCode(q.options[q.correctIndex])}</strong>
              </p>
              <p style="font-size:0.84rem;color:var(--text-dim);">${renderInlineCode(q.explanation)}</p>
            </div>
          `;
        }).join('');
      }
    }

    startBtn.addEventListener('click', () => {
      clearTimer();
      const desired = parseInt(lengthSelect ? lengthSelect.value : '25', 10) || 25;
      const limitMinutes = desired === 60 ? 45 : (desired === 45 ? 30 : 15);
      const all = getAllQuizzes();
      // Fisher-Yates shuffle
      for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [all[i], all[j]] = [all[j], all[i]];
      }
      const selected = all.slice(0, Math.min(desired, all.length));

      state.examState = {
        questions: selected,
        answers: {},
        candidate: nameInput ? nameInput.value : '',
        startTime: Date.now(),
        deadline: Date.now() + limitMinutes * 60 * 1000
      };

      startView.style.display = 'none';
      resultView.style.display = 'none';
      activeView.style.display = 'block';
      if (progressLabel) progressLabel.textContent = `Answered 0 of ${selected.length} questions`;

      if (timerDisplay) {
        timerDisplay.classList.remove('urgent');
        timerDisplay.textContent = formatClock(limitMinutes * 60);
      }

      state.examTimerId = setInterval(() => {
        const rem = Math.ceil((state.examState.deadline - Date.now()) / 1000);
        if (timerDisplay) {
          timerDisplay.textContent = formatClock(rem);
          timerDisplay.classList.toggle('urgent', rem <= 60);
        }
        if (rem <= 0) finishExam(true);
      }, 1000);

      const letters = ['A', 'B', 'C', 'D'];
      questionsContainer.innerHTML = selected.map((q, idx) => `
        <div class="quiz-card" data-eidx="${idx}">
          <div class="quiz-card-header">
            <span class="q-number">QUESTION ${idx + 1} OF ${selected.length}</span>
            <span class="q-diff">${escapeHtml(q.chapter)}</span>
          </div>
          <div class="q-question-text">${renderInlineCode(q.question)}</div>
          <div class="q-options-list">
            ${q.options.map((opt, oIdx) => `
              <div class="q-option" data-oidx="${oIdx}" role="button" tabindex="0">
                <span class="option-marker">${letters[oIdx]}</span>
                <span>${renderInlineCode(opt)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('');

      questionsContainer.querySelectorAll('.quiz-card').forEach(card => {
        const eidx = parseInt(card.getAttribute('data-eidx'), 10);
        card.querySelectorAll('.q-option').forEach(opt => {
          opt.addEventListener('click', () => {
            const oidx = parseInt(opt.getAttribute('data-oidx'), 10);
            state.examState.answers[eidx] = oidx;
            card.querySelectorAll('.q-option').forEach((el, i) => el.classList.toggle('selected', i === oidx));
            if (progressLabel) {
              progressLabel.textContent = `Answered ${Object.keys(state.examState.answers).length} of ${selected.length} questions`;
            }
          });
        });
      });
    });

    if (submitBtn) submitBtn.addEventListener('click', () => finishExam(false));
    if (retakeBtn) retakeBtn.addEventListener('click', () => {
      clearTimer();
      resultView.style.display = 'none';
      startView.style.display = 'block';
    });
  }

  // Backup / Restore Modal
  function setupBackupModal() {
    const modal = document.getElementById('backupModal');
    const triggerBtn = document.getElementById('backupDataBtn');
    const closeBtn = document.getElementById('closeBackupModalBtn');
    const exportBtn = document.getElementById('exportDataBtn');
    const importInput = document.getElementById('importFileInput');
    const resetAllBtn = document.getElementById('resetAllProgressBtn');

    if (triggerBtn && modal) triggerBtn.addEventListener('click', () => modal.classList.add('open'));
    if (closeBtn && modal) closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    if (modal) modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const payload = {
          completed: state.completed,
          bookmarks: state.bookmarks,
          quizResults: state.quizResults,
          notes: state.notes,
          solvedTasks: state.solvedTasks,
          exportedAt: new Date().toISOString()
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `webseclab_study_progress_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    if (importInput) {
      importInput.addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = evt => {
          try {
            const data = JSON.parse(evt.target.result);
            if (Array.isArray(data.completed)) state.completed = data.completed;
            if (Array.isArray(data.bookmarks)) state.bookmarks = data.bookmarks;
            if (data.quizResults && typeof data.quizResults === 'object') state.quizResults = data.quizResults;
            if (data.notes && typeof data.notes === 'object') state.notes = data.notes;
            if (data.solvedTasks && typeof data.solvedTasks === 'object') state.solvedTasks = data.solvedTasks;
            saveState();
            renderSidebar();
            renderCurrentModule();
            alert('Study progress successfully restored!');
            if (modal) modal.classList.remove('open');
          } catch (_) {
            alert('Invalid progress JSON file.');
          }
        };
        reader.readAsText(file);
      });
    }

    if (resetAllBtn) {
      resetAllBtn.addEventListener('click', () => {
        if (confirm('Reset all completed chapters, quiz scores, and study notes?')) {
          state.completed = [];
          state.bookmarks = [];
          state.quizResults = {};
          state.notes = {};
          state.solvedTasks = {};
          saveState();
          renderSidebar();
          renderCurrentModule();
          if (modal) modal.classList.remove('open');
        }
      });
    }
  }

  function updateThemeDots() {
    document.querySelectorAll('.theme-dot').forEach(dot => {
      dot.classList.toggle('active', dot.getAttribute('data-set-theme') === state.theme);
    });
  }

  function setupTheme() {
    document.body.setAttribute('data-theme', state.theme);
    updateThemeDots();
    document.querySelectorAll('.theme-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        state.theme = dot.getAttribute('data-set-theme');
        document.body.setAttribute('data-theme', state.theme);
        updateThemeDots();
        saveState();
      });
    });
  }

  function setupTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });
  }

  function setupActions() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('appSidebar');
    if (menuToggle && sidebar) {
      menuToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    }

    const logoHome = document.getElementById('logoHomeBtn');
    if (logoHome) logoHome.addEventListener('click', () => navigateToModule('start-here'));

    // Level track filter pills
    const levelContainer = document.getElementById('levelFilters');
    if (levelContainer) {
      levelContainer.querySelectorAll('.level-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          levelContainer.querySelectorAll('.level-pill').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          state.levelFilter = pill.getAttribute('data-level');
          renderSidebar();
        });
      });
    }

    // Category select filter
    const catSelect = document.getElementById('categoryFilterSelect');
    if (catSelect) {
      catSelect.addEventListener('change', () => {
        state.categoryFilter = catSelect.value;
        renderSidebar();
      });
    }

    const markCompleteBtn = document.getElementById('markCompleteBtn');
    if (markCompleteBtn) {
      markCompleteBtn.addEventListener('click', () => {
        const modId = state.currentModuleId;
        const idx = state.completed.indexOf(modId);
        if (idx === -1) state.completed.push(modId);
        else state.completed.splice(idx, 1);
        saveState();
        renderSidebar();
        renderCurrentModule();
      });
    }

    const bookmarkBtn = document.getElementById('bookmarkBtn');
    if (bookmarkBtn) {
      bookmarkBtn.addEventListener('click', () => {
        const modId = state.currentModuleId;
        const idx = state.bookmarks.indexOf(modId);
        if (idx === -1) state.bookmarks.push(modId);
        else state.bookmarks.splice(idx, 1);
        saveState();
        renderSidebar();
        renderCurrentModule();
      });
    }

    const resetQuizBtn = document.getElementById('resetQuizBtn');
    if (resetQuizBtn) {
      resetQuizBtn.addEventListener('click', () => {
        if (state.quizResults[state.currentModuleId]) {
          delete state.quizResults[state.currentModuleId];
          saveState();
          renderSidebar();
          renderCurrentModule();
        }
      });
    }

    const saveNotesBtn = document.getElementById('saveNotesBtn');
    const clearNotesBtn = document.getElementById('clearNotesBtn');
    const notesArea = document.getElementById('userChapterNotes');

    if (saveNotesBtn && notesArea) {
      saveNotesBtn.addEventListener('click', () => {
        state.notes[state.currentModuleId] = notesArea.value;
        saveState();
        const orig = saveNotesBtn.innerText;
        saveNotesBtn.innerText = 'Saved ✓';
        setTimeout(() => { saveNotesBtn.innerText = orig; }, 1400);
      });
    }
    if (clearNotesBtn && notesArea) {
      clearNotesBtn.addEventListener('click', () => {
        if (confirm('Clear notes for this chapter?')) {
          notesArea.value = '';
          delete state.notes[state.currentModuleId];
          saveState();
        }
      });
    }
    if (notesArea) {
      notesArea.addEventListener('input', () => {
        state.notes[state.currentModuleId] = notesArea.value;
        localStorage.setItem('wahh_notes', JSON.stringify(state.notes));
      });
    }
  }

  function setupKeyboardNav() {
    window.addEventListener('keydown', e => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const modules = getOrderedModules();
      const currIdx = modules.findIndex(m => m.id === state.currentModuleId);

      if (e.key === 'j' || e.key === 'n') {
        if (currIdx < modules.length - 1) navigateToModule(modules[currIdx + 1].id);
      } else if (e.key === 'k' || e.key === 'p') {
        if (currIdx > 0) navigateToModule(modules[currIdx - 1].id);
      } else if (e.key === 'm') {
        const markCompleteBtn = document.getElementById('markCompleteBtn');
        if (markCompleteBtn) markCompleteBtn.click();
      }
    });
  }

  function init() {
    setupTheme();
    setupTabs();
    setupActions();
    setupPlaygroundLabs();
    setupFlagScoreboard();
    setupDecoder();
    setupSearch();
    setupGrandExam();
    setupBackupModal();
    setupKeyboardNav();

    renderSidebar();
    renderCurrentModule();
    updateProgressStats();
    refreshIcons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
