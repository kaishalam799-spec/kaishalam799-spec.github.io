/* Lists every repo of this account that has a GitHub Pages site. New apps appear automatically. */
"use strict";
(() => {
  const USER = "kaishalam799-spec";
  const SELF = USER + ".github.io";
  const SKIP = new Set([SELF.toLowerCase(), USER.toLowerCase()]);
  const KEY = "hub.apps.v1";
  const TITLES = { taiyari: "Taiyari", sabaq: "Sabaq", zabaan: "Zabaan", "english-professor-30": "English Professor 30" };
  const box = document.getElementById("apps");
  const status = document.getElementById("status");

  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pretty = (n) => TITLES[n] || n.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const safeName = (n) => typeof n === "string" && /^[A-Za-z0-9._-]{1,100}$/.test(n);

  function render(apps) {
    box.replaceChildren();
    if (!apps.length) { box.append(h("p", "muted", "No apps yet.")); return; }
    apps.forEach((a, i) => {
      const base = "/" + encodeURIComponent(a.name) + "/";
      const title = a.title || pretty(a.name);
      const card = h("div", "card");
      card.style.setProperty("--hue", (i * 67 + 250) % 360);
      const open = h("a", "open");
      open.href = base;
      const ic = h("div", "icon");
      const img = document.createElement("img");
      img.alt = ""; img.loading = "lazy"; img.src = "/" + encodeURIComponent(a.name) + "/icon-192.png";
      img.addEventListener("error", () => { img.remove(); ic.textContent = (a.title || pretty(a.name)).charAt(0); });
      ic.append(img);
      const body = h("div", "body");
      body.append(h("h2", null, a.title || pretty(a.name)), h("p", null, a.description || ""));
      open.append(ic, body, h("span", "go", "→"));
      const inst = h("a", "chip primary", "⬇ Install");
      inst.href = base;                                   // upgraded to the app's install page if it has one
      hasInstallPage(base).then((ok) => { if (ok) inst.href = base + "install.html"; });
      const share = h("button", "chip", "Share");
      share.type = "button";
      share.addEventListener("click", () => {
        hasInstallPage(base).then((ok) => shareLink(title, "Free app: " + title + ". No sign-in needed, open and tap Install:", new URL(base + (ok ? "install.html" : ""), location.href).href));
      });
      const chips = h("div", "chips"); chips.append(inst, share);
      card.append(open, chips);
      box.append(card);
    });
  }

  const pages = {};
  function hasInstallPage(base) {
    return pages[base] || (pages[base] = fetch(base + "install.html", { method: "HEAD", cache: "no-cache" }).then((r) => r.ok).catch(() => false));
  }
  function toast(msg) { const t = h("div", "toast", msg); t.setAttribute("role", "status"); document.body.append(t); setTimeout(() => t.remove(), 3500); }
  async function shareLink(title, text, url) {
    try { if (navigator.share) { await navigator.share({ title, text, url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); toast("Link copied: " + url); }
    catch (e) { prompt("Copy this link and send it to your friends:", url); }
  }

  function cached() { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : null; } catch (e) { return null; } }

  async function load() {
    const c = cached();
    if (c) render(c);
    try {
      const r = await fetch("https://api.github.com/users/" + USER + "/repos?per_page=100&sort=updated", { headers: { Accept: "application/vnd.github+json" }, referrerPolicy: "no-referrer", credentials: "omit" });
      if (!r.ok) throw new Error(String(r.status));
      const repos = await r.json();
      const apps = repos
        .filter((x) => x && x.has_pages && !x.fork && !x.archived && safeName(x.name) && !SKIP.has(x.name.toLowerCase()))
        .map((x) => ({ name: x.name, title: pretty(x.name), description: typeof x.description === "string" ? x.description.slice(0, 200) : "" }));
      localStorage.setItem(KEY, JSON.stringify(apps));
      render(apps);
      status.textContent = apps.length + " app" + (apps.length === 1 ? "" : "s") + " · updated just now";
    } catch (e) {
      if (!c) {
        try { const r = await fetch("apps.json"); const apps = (await r.json()).filter((a) => safeName(a.name)); render(apps); } catch (e2) { box.replaceChildren(h("p", "muted", "Couldn't load apps. Check your connection.")); }
      }
      status.textContent = "Offline list";
    }
  }

  const hr = new Date().getHours();
  document.getElementById("greet").textContent = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  load();

  // ---------- install & share the hub itself ----------
  const ua = navigator.userAgent || "";
  const isAndroid = /Android/.test(ua);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (!standalone && /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Telegram|Line\/|Snapchat|; wv\)/.test(ua)) {
    document.getElementById("inapp").hidden = false;
    const a = document.getElementById("openChrome");
    if (isAndroid) a.href = "intent://" + location.host + location.pathname + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(location.href) + ";end";
    else a.hidden = true;
  }
  let installEvt = null;
  const hubBtn = document.getElementById("hubInstall");
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; hubBtn.hidden = false; document.getElementById("inapp").hidden = true; });
  window.addEventListener("appinstalled", () => { hubBtn.hidden = true; toast("Installed ✓"); });
  hubBtn.addEventListener("click", async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; hubBtn.hidden = true; });
  document.getElementById("hubShare").addEventListener("click", () =>
    shareLink("My Apps", "Free study apps (English Professor, Taiyari, Zabaan, Sabaq…). No sign-in needed, open and tap Install:", location.origin + "/"));
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
})();
