/* Blockstudio account widget, shared by index.html, premium.html and editor.html.
   Put this file next to the three pages and load it with: <script src="account.js" defer></script>
   Accounts are handled by Supabase Auth (email + password).
   - Editor page: round avatar button at the bottom of the left tool shelf.
   - Other pages: Minecraft-style button fixed in the bottom-left corner. */
(function () {
  // ===== Supabase settings (fill these in; both are safe to be public) =====
  // Supabase dashboard > Project Settings > API
  var SUPABASE_URL = "https://nqqywzvjbxnrgmfcjaus.supabase.co";      // e.g. "https://abcdxyzcompany.supabase.co"
  var SUPABASE_ANON_KEY = "sb_publishable_-tsg2zBC5SedDX8XHDkyfg_lwNMEzOg"; // the "anon" / "publishable" key, NEVER the service_role / secret key
  // Leave both empty to run in local demo mode (accounts only exist in this browser).

  var inEditor = !!document.getElementById("toolshelf");
  var theme = inEditor ? "ed" : "px";

  /* ---------- styles ---------- */
  var css = [
    /* shared */
    "#bsAccPanel{display:none;position:fixed;z-index:2147483000}",
    "#bsAccPanel.open{display:block}",
    "#bsAccPanel[hidden],#bsAccPanel [hidden]{display:none!important}",
    "#bsAccPanel *{box-sizing:border-box}",

    /* ---- editor theme ---- */
    "#bsAccWrap{position:sticky;bottom:0;margin-top:auto;padding:6px 0 2px;background:var(--panel2);width:100%;display:flex;justify-content:center;flex-shrink:0}",
    "#toolshelf #bsAccBtn{border-radius:50%;width:30px;height:30px;background:#3a3f47;border:1px solid var(--border)}",
    "#toolshelf #bsAccBtn:hover{background:var(--hover)}",
    "#toolshelf #bsAccBtn.in{background:#4a8f3c;border-color:#6bb544}",
    "#bsAccIni{font-weight:700;font-size:12px;color:#fff;text-transform:uppercase;line-height:1}",
    ".bsa-ed#bsAccPanel{left:48px;width:270px;background:#2e2e2e;border:1px solid #111;border-radius:8px;padding:14px;box-shadow:0 10px 30px #000a;font:12px/1.35 system-ui,-apple-system,sans-serif;color:#e0e0e0}",
    ".bsa-ed .t{display:none}",
    ".bsa-ed .tabs{display:flex;gap:4px;margin-bottom:10px;background:#1a1a1a;border-radius:6px;padding:3px}",
    ".bsa-ed .tabs button{flex:1;padding:5px;border:0;border-radius:4px;background:transparent;color:#9a9a9a;cursor:pointer;font:inherit}",
    ".bsa-ed .tabs button.on{background:#383838;color:#fff}",
    ".bsa-ed label{display:block;margin:8px 0 3px;color:#9a9a9a}",
    ".bsa-ed input{width:100%;padding:6px 8px;background:#1a1a1a;border:1px solid #3d3d3d;border-radius:4px;color:#fff;font:inherit}",
    ".bsa-ed input:focus{outline:none;border-color:#4a90d9}",
    ".bsa-ed .go,.bsa-ed .out{width:100%;margin-top:10px;padding:7px;border:0;border-radius:4px;background:#3b6cdb;color:#fff;font:inherit;font-weight:600;cursor:pointer}",
    ".bsa-ed .out{background:#444}",
    ".bsa-ed .go:disabled{opacity:.6;cursor:wait}",
    ".bsa-ed .msg{min-height:16px;margin-top:6px;color:#ff7b72}",
    ".bsa-ed .who{font-weight:600;font-size:14px;color:#fff}",
    ".bsa-ed .sub{color:#9a9a9a;margin-top:2px}",
    ".bsa-ed .demo{margin-top:10px;padding:5px 7px;border-radius:4px;background:#3b3320;color:#e3c565;font-size:11px}",

    /* ---- Minecraft (pixel) theme ---- */
    "#bsAccBtn.bsa-px{position:fixed;left:16px;bottom:16px;z-index:2147482999;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px);",
    " padding:8px 16px 8px 8px;cursor:pointer;font:600 17px/1 var(--px,'Pixelify Sans',ui-monospace,Menlo,monospace);color:#fff;text-shadow:2px 2px 0 rgba(0,0,0,.45);",
    " background:#7d7f84;border:3px solid #1d1f22;image-rendering:pixelated;",
    " box-shadow:inset -4px -4px 0 #55575b,inset 4px 4px 0 #b4b7bb,4px 4px 0 #1d1f22;transition:transform .08s,box-shadow .08s}",
    "#bsAccBtn.bsa-px:hover{background:#8d8f94}",
    "#bsAccBtn.bsa-px:active{transform:translate(3px,3px);box-shadow:inset -4px -4px 0 #55575b,inset 4px 4px 0 #b4b7bb,1px 1px 0 #1d1f22}",
    "#bsAccBtn.bsa-px.in{background:var(--grass,#5fa23a);border-color:#1c2b12;box-shadow:inset -4px -4px 0 var(--grass-d,#3f7a25),inset 4px 4px 0 var(--grass-l,#8bd05e),4px 4px 0 #1c2b12}",
    "#bsAccBtn.bsa-px.in:hover{background:#6bb544}",
    "#bsAccBtn.bsa-px:active{}",
    "#bsAccBtn.bsa-px:focus-visible{outline:3px solid #fff;outline-offset:3px}",
    "#bsAccBtn.bsa-px canvas{width:32px;height:32px;image-rendering:pixelated;box-shadow:0 0 0 3px #1d1f22;flex:none}",
    "#bsAccBtn.bsa-px span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px}",

    ".bsa-px#bsAccPanel{left:16px;bottom:84px;width:min(330px,calc(100vw - 32px));padding:20px 18px 18px;color:#f6ecd8;",
    " font:15px/1.4 var(--body,'Figtree',system-ui,sans-serif);image-rendering:pixelated;",
    " background:linear-gradient(rgba(24,14,8,.5),rgba(24,14,8,.5)),var(--t-dirt,none) 0 0/48px 48px,#4d3322;",
    " border:4px solid #1c1008;box-shadow:inset 0 0 0 3px rgba(255,255,255,.08),6px 6px 0 rgba(0,0,0,.45)}",
    ".bsa-px#bsAccPanel::before{content:'';position:absolute;left:-4px;right:-4px;top:-4px;height:14px;border:4px solid #1c2b12;border-bottom:0;",
    " background:var(--t-grass,none) 0 0/32px 32px repeat-x,#5fa23a}",
    ".bsa-px .t{font:700 24px/1 var(--px,'Pixelify Sans',monospace);margin:6px 0 14px;text-shadow:2px 2px 0 rgba(0,0,0,.5)}",
    ".bsa-px .tabs{display:flex;gap:8px;margin-bottom:6px}",
    ".bsa-px .tabs button{flex:1;padding:9px 6px;cursor:pointer;font:600 16px/1 var(--px,'Pixelify Sans',monospace);color:#fff;text-shadow:2px 2px 0 rgba(0,0,0,.4);",
    " background:#6d6f74;border:3px solid #1d1f22;box-shadow:inset -3px -3px 0 #4a4c50,inset 3px 3px 0 #9fa2a6}",
    ".bsa-px .tabs button.on{background:#3f7a25;box-shadow:inset -3px -3px 0 #2c5718,inset 3px 3px 0 #5fa23a;border-color:#1c2b12}",
    ".bsa-px label{display:block;margin:12px 0 5px;font:600 15px/1 var(--px,'Pixelify Sans',monospace);text-shadow:1px 1px 0 rgba(0,0,0,.5)}",
    ".bsa-px input{width:100%;padding:9px 10px;background:#000;color:#fff;font:600 16px/1.2 var(--px,'Pixelify Sans',monospace);border:3px solid #8b8b8b;border-radius:0;box-shadow:inset 3px 3px 0 #3a3a3a}",
    ".bsa-px input:focus{outline:none;border-color:#fff}",
    ".bsa-px .go,.bsa-px .out{display:block;width:100%;margin-top:16px;padding:12px;cursor:pointer;font:600 19px/1 var(--px,'Pixelify Sans',monospace);color:#fff;text-shadow:2px 2px 0 rgba(0,0,0,.4);",
    " background:#5fa23a;border:3px solid #1c2b12;box-shadow:inset -4px -4px 0 #3f7a25,inset 4px 4px 0 #8bd05e,4px 4px 0 #1c2b12}",
    ".bsa-px .go:hover{background:#6bb544}",
    ".bsa-px .out{background:#8a8d91;border-color:#1d1f22;box-shadow:inset -4px -4px 0 #5d6065,inset 4px 4px 0 #b4b7bb,4px 4px 0 #1d1f22}",
    ".bsa-px .go:active,.bsa-px .out:active{transform:translate(3px,3px);box-shadow:inset -4px -4px 0 #3f7a25,inset 4px 4px 0 #8bd05e,1px 1px 0 #1c2b12}",
    ".bsa-px .go:disabled{opacity:.6;cursor:wait}",
    ".bsa-px .msg{min-height:20px;margin-top:10px;color:#ff9b93;font-weight:600;text-shadow:1px 1px 0 rgba(0,0,0,.6)}",
    ".bsa-px .who{font:700 22px/1.1 var(--px,'Pixelify Sans',monospace);text-shadow:2px 2px 0 rgba(0,0,0,.5);word-break:break-all}",
    ".bsa-px .sub{margin-top:6px;color:#efe2cb;word-break:break-all}",
    ".bsa-px .demo{margin-top:14px;padding:8px 10px;background:rgba(0,0,0,.45);border:2px solid #e3c565;color:#f3dc8b;font-size:12px}",
    ".bsa-px :focus-visible{outline:3px solid #fff;outline-offset:2px}",
    ".bsa-ed .lnk{display:block;margin:10px auto 0;background:none;border:0;color:#4a90d9;cursor:pointer;font:inherit;text-decoration:underline}",
    ".bsa-px .lnk{display:block;margin:14px auto 0;background:none;border:0;color:#cfe8f3;cursor:pointer;font:600 14px/1 var(--px,'Pixelify Sans',monospace);text-decoration:underline;text-underline-offset:3px}",
    ".bsa-ed .msg.ok{color:#7ee787}.bsa-px .msg.ok{color:#a6f08a}",
    "@media(max-width:520px){#bsAccBtn.bsa-px{left:10px;bottom:10px}.bsa-px#bsAccPanel{left:10px;bottom:76px}}"
  ].join("\n");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- DOM ---------- */
  var SESSION_KEY = "bs_sb_session";
  var panel = document.createElement("div");
  panel.id = "bsAccPanel";
  panel.className = "bsa-" + theme;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Account");
  panel.innerHTML =
    '<div class="t">Account</div>' +
    '<div class="outv" hidden><div class="who"></div><div class="sub"></div><button class="out" type="button">Log out</button></div>' +
    '<div class="inv">' +
      '<div class="tabs"><button type="button" data-m="login" class="on">Log in</button><button type="button" data-m="register">Register</button></div>' +
      '<div class="unrow" hidden><label for="bsaU">Username</label><input id="bsaU" autocomplete="nickname" maxlength="16" spellcheck="false"></div>' +
      '<div class="emrow"><label for="bsaE">Email</label><input id="bsaE" type="email" autocomplete="email" spellcheck="false"></div>' +
      '<div class="pwrow"><label for="bsaP" class="pwl">Password</label><input id="bsaP" type="password" autocomplete="current-password"></div>' +
      '<div class="msg" aria-live="polite"></div>' +
      '<button class="go" type="button">Log in</button>' +
      '<button class="lnk" type="button">Forgot password?</button>' +
    '</div>' +
    '<div class="demo" hidden>Demo mode: no Supabase keys set, so accounts only live in this browser.</div>';
  document.body.appendChild(panel);

  var btn = document.createElement("button");
  btn.type = "button";
  btn.id = "bsAccBtn";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.setAttribute("aria-label", "Account");

  var face = null, label = null, ini = null;
  if (inEditor) {
    btn.dataset.tip = "Sign in";
    ini = document.createElement("span"); ini.id = "bsAccIni"; ini.textContent = "?";
    btn.appendChild(ini);
    var wrap = document.createElement("div");
    wrap.id = "bsAccWrap";
    wrap.appendChild(btn);
    document.getElementById("toolshelf").appendChild(wrap);
  } else {
    btn.className = "bsa-px";
    face = makeFace();
    label = document.createElement("span"); label.textContent = "Sign in";
    btn.appendChild(face); btn.appendChild(label);
    document.body.appendChild(btn);
  }

  // Tiny 8x8 Steve-style face, drawn in code (no image files needed)
  function makeFace() {
    var map = ["HHHHHHHH", "HHHHHHHH", "HSSSSSSH", "SSSSSSSS", "SWBSSBWS", "SSSNNSSS", "SSMMMMSS", "SSSSSSSS"];
    var col = { H: "#3b2a1a", S: "#c68e6b", W: "#ffffff", B: "#3a4ea1", N: "#9c6a4a", M: "#7a4a32" };
    var c = document.createElement("canvas");
    c.width = 8; c.height = 8;
    var g = c.getContext("2d");
    for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) { g.fillStyle = col[map[y][x]]; g.fillRect(x, y, 1, 1); }
    return c;
  }

  var $ = function (s) { return panel.querySelector(s); };
  var mode = "login", user = null, resetting = false;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function views() {
    var showIn = !user || resetting;
    $(".inv").hidden = !showIn;
    $(".outv").hidden = showIn;
    $(".t").textContent = showIn ? { login: "Account", register: "Create account", forgot: "Reset password", reset: "New password" }[mode] : "Welcome back";
  }
  function setUser(u) {
    user = u;
    btn.classList.toggle("in", !!u);
    if (inEditor) { ini.textContent = u ? u.username.charAt(0) : "?"; btn.dataset.tip = u ? u.username : "Sign in"; }
    else label.textContent = u ? u.username : "Sign in";
    if (u) { $(".who").textContent = u.username; $(".sub").textContent = u.email || "Signed in"; }
    views();
    window.dispatchEvent(new CustomEvent("blockstudio:auth", { detail: u }));
  }

  /* ---------- Supabase Auth (plain REST, no libraries) ---------- */
  var useSupabase = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
  if (useSupabase) SUPABASE_URL = SUPABASE_URL.replace(/\/+$/, "");

  var ERRORS = {
    invalid_credentials: "Wrong email or password.",
    email_not_confirmed: "Confirm your email first. Check your inbox.",
    user_already_exists: "That email is already registered.",
    email_exists: "That email is already registered.",
    weak_password: "That password is too weak. Try a longer one.",
    over_email_send_rate_limit: "Too many emails sent. Try again in a while.",
    over_request_rate_limit: "Too many attempts. Try again in a few minutes.",
    signup_disabled: "Sign-ups are turned off.",
    same_password: "Pick a password you have not used before."
  };
  function sbFetch(path, method, body, token) {
    var h = { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" };
    if (token) h.Authorization = "Bearer " + token;
    return fetch(SUPABASE_URL + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = {}; try { j = t ? JSON.parse(t) : {}; } catch (e) {}
          if (!r.ok) {
            var code = j.error_code || j.code;
            var err = new Error(ERRORS[code] || j.msg || j.message || j.error_description || "Something went wrong.");
            err.status = r.status; throw err;
          }
          return j;
        });
      });
  }
  function userFrom(u) {
    var m = (u && u.user_metadata) || {};
    var email = (u && u.email) || "";
    return { id: u && u.id, username: m.username || email.split("@")[0] || "player", email: email };
  }
  function saveSession(d) {
    var s = {
      access_token: d.access_token, refresh_token: d.refresh_token,
      expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
      user: d.user
    };
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }
  function loadSession() { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; } }
  function clearSession() { try { localStorage.removeItem(SESSION_KEY); } catch (e) {} }

  // Returns a valid session (refreshing it when it is about to expire) or null.
  function ensureSession() {
    var s = loadSession();
    if (!s || !s.access_token) return Promise.resolve(null);
    if (s.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(s);
    return sbFetch("/auth/v1/token?grant_type=refresh_token", "POST", { refresh_token: s.refresh_token })
      .then(function (d) { return saveSession(d); })
      .catch(function (e) {
        if (e.status) { clearSession(); return null; }  // server said no: session is dead
        return s;                                          // offline: keep what we have
      });
  }

  var sbBackend = {
    me: function () { return ensureSession().then(function (s) { return s ? userFrom(s.user) : null; }); },
    login: function (v) {
      return sbFetch("/auth/v1/token?grant_type=password", "POST", { email: v.email, password: v.password })
        .then(function (d) { return userFrom(saveSession(d).user); });
    },
    register: function (v) {
      return sbFetch("/auth/v1/signup", "POST", { email: v.email, password: v.password, data: { username: v.username } })
        .then(function (d) {
          if (d.access_token) return userFrom(saveSession(d).user);
          var u = d.user || d;
          if (u.identities && u.identities.length === 0) throw new Error("That email is already registered.");
          return { pending: true };
        });
    },
    logout: function () {
      var s = loadSession(); clearSession();
      return s ? sbFetch("/auth/v1/logout", "POST", null, s.access_token).catch(function () {}) : Promise.resolve();
    },
    forgot: function (v) { return sbFetch("/auth/v1/recover", "POST", { email: v.email }); },
    reset: function (v) {
      return ensureSession().then(function (s) {
        if (!s) throw new Error("This reset link has expired. Request a new one.");
        return sbFetch("/auth/v1/user", "PUT", { password: v.password }, s.access_token);
      });
    }
  };

  /* ---------- demo mode (no Supabase keys): stored only in this browser ---------- */
  function hash(s) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode("bs:" + s)).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    });
  }
  function demoDB() { try { return JSON.parse(localStorage.getItem("bs_users") || "{}"); } catch (e) { return {}; } }
  var demoBackend = {
    me: function () {
      var n = null; try { n = localStorage.getItem("bs_session"); } catch (e) {}
      var db = demoDB();
      return Promise.resolve(n && db[n] ? { username: db[n].name, email: n } : null);
    },
    login: function (v) {
      return hash(v.password).then(function (h) {
        var k = v.email.toLowerCase(), rec = demoDB()[k];
        if (!rec || rec.hash !== h) throw new Error("Wrong email or password.");
        localStorage.setItem("bs_session", k);
        return { username: rec.name, email: k };
      });
    },
    register: function (v) {
      return hash(v.password).then(function (h) {
        var db = demoDB(), k = v.email.toLowerCase();
        if (db[k]) throw new Error("That email is already registered.");
        db[k] = { name: v.username, hash: h };
        localStorage.setItem("bs_users", JSON.stringify(db));
        localStorage.setItem("bs_session", k);
        return { username: v.username, email: k };
      });
    },
    logout: function () { try { localStorage.removeItem("bs_session"); } catch (e) {} return Promise.resolve(); },
    forgot: function () { return Promise.reject(new Error("Password reset needs Supabase to be set up.")); },
    reset: function () { return Promise.reject(new Error("Password reset needs Supabase to be set up.")); }
  };
  var backend = useSupabase ? sbBackend : demoBackend;

  /* ---------- behaviour ---------- */
  function setMsg(text, ok) { var m = $(".msg"); m.textContent = text || ""; m.classList.toggle("ok", !!ok); }
  function setMode(m) {
    mode = m;
    var pickTabs = m === "login" || m === "register";
    panel.querySelectorAll(".tabs button").forEach(function (b) { b.classList.toggle("on", b.dataset.m === m); });
    $(".tabs").hidden = !pickTabs;
    $(".unrow").hidden = m !== "register";
    $(".emrow").hidden = m === "reset";
    $(".pwrow").hidden = m === "forgot";
    $(".pwl").textContent = m === "reset" ? "New password" : "Password";
    $("#bsaP").autocomplete = m === "login" ? "current-password" : "new-password";
    $(".go").textContent = { login: "Log in", register: "Create account", forgot: "Send reset link", reset: "Save new password" }[m];
    var lnk = $(".lnk");
    lnk.hidden = !(m === "login" || m === "forgot") || (m === "login" && !useSupabase);
    lnk.textContent = m === "forgot" ? "Back to log in" : "Forgot password?";
    setMsg("");
    views();
  }
  panel.querySelectorAll(".tabs button").forEach(function (b) { b.onclick = function () { setMode(b.dataset.m); }; });
  $(".lnk").onclick = function () { setMode(mode === "forgot" ? "login" : "forgot"); };

  function openPanel() {
    if (inEditor) {
      var r = btn.getBoundingClientRect();
      panel.style.bottom = Math.max(8, innerHeight - r.bottom) + "px";
    }
    panel.classList.add("open");
  }
  btn.onclick = function () { panel.classList.contains("open") ? panel.classList.remove("open") : openPanel(); };
  document.addEventListener("mousedown", function (e) {
    if (!panel.contains(e.target) && !btn.contains(e.target)) panel.classList.remove("open");
  }, true);
  // Keep editor hotkeys from firing while typing in the panel
  ["keydown", "keyup", "keypress"].forEach(function (t) {
    panel.addEventListener(t, function (e) {
      e.stopPropagation();
      if (t === "keydown" && e.key === "Escape") { panel.classList.remove("open"); btn.focus(); }
      if (t === "keydown" && e.key === "Enter" && (!user || resetting) && e.target.tagName === "INPUT") $(".go").click();
    });
  });

  $(".go").onclick = function () {
    var v = { username: $("#bsaU").value.trim(), email: $("#bsaE").value.trim(), password: $("#bsaP").value };
    var go = $(".go");
    if (mode === "register" && !/^\w{3,16}$/.test(v.username)) return setMsg("Username: 3-16 letters, numbers or _.");
    if (mode !== "reset" && !EMAIL_RE.test(v.email)) return setMsg("Enter a valid email.");
    if ((mode === "register" || mode === "reset") && v.password.length < 8) return setMsg("Password must be at least 8 characters.");
    if (mode === "login" && !v.password) return setMsg("Enter your password.");
    setMsg(""); go.disabled = true;

    var p;
    if (mode === "login") p = backend.login(v).then(function (u) { setUser(u); });
    else if (mode === "register") p = backend.register(v).then(function (u) {
      if (u.pending) { setMode("login"); setMsg("Check your email to confirm your account, then log in.", true); }
      else setUser(u);
    });
    else if (mode === "forgot") p = backend.forgot(v).then(function () { setMode("login"); setMsg("If that email has an account, a reset link is on its way.", true); });
    else p = backend.reset(v).then(function () { resetting = false; setMode("login"); setMsg(""); views(); });

    p.then(function () { $("#bsaP").value = ""; })
     .catch(function (err) { setMsg(err.message || "Something went wrong."); })
     .then(function () { go.disabled = false; });
  };
  $(".out").onclick = function () { backend.logout().then(function () { setUser(null); setMode("login"); }); };

  /* ---------- startup ---------- */
  $(".demo").hidden = useSupabase;
  setMode("login");

  // Coming back from an email link (confirm signup / reset password): Supabase puts the tokens in the URL hash.
  function handleEmailLink() {
    var h = location.hash.replace(/^#/, "");
    if (!h || !/(access_token|error_code|error_description)=/.test(h)) return Promise.resolve(false);
    var p = {}; h.split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " ")); });
    history.replaceState(null, "", location.pathname + location.search);
    if (p.error_description || p.error_code) {
      openPanel(); setMode("login");
      setMsg(p.error_code === "otp_expired" ? "That link has expired. Request a new one." : (p.error_description || "That link did not work."));
      return Promise.resolve(true);
    }
    if (!useSupabase || !p.access_token) return Promise.resolve(false);
    return sbFetch("/auth/v1/user", "GET", null, p.access_token).then(function (u) {
      saveSession({ access_token: p.access_token, refresh_token: p.refresh_token, expires_in: Number(p.expires_in) || 3600, user: u });
      if (p.type === "recovery") { resetting = true; setUser(userFrom(u)); setMode("reset"); openPanel(); }
      return true;
    }).catch(function () { openPanel(); setMsg("That link did not work. Request a new one."); return true; });
  }

  handleEmailLink().then(function () { return backend.me(); }).then(function (u) { if (!resetting) setUser(u); else views(); });

  // Stay in sync when you log in or out on another tab/page
  window.addEventListener("storage", function (e) {
    if (e.key === SESSION_KEY || e.key === "bs_session") backend.me().then(function (u) { resetting = false; setUser(u); });
  });

  window.BlockstudioAccount = {
    get user() { return user; },
    // For later features (e.g. saving projects to the account): resolves to a Supabase access token or null
    getToken: function () { return useSupabase ? ensureSession().then(function (s) { return s ? s.access_token : null; }) : Promise.resolve(null); },
    config: { url: SUPABASE_URL, key: SUPABASE_ANON_KEY }
  };
})();
