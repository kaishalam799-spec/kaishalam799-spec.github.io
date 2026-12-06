/* Lists every repo of this account that has a GitHub Pages site. New apps appear automatically. */
"use strict";
(() => {
  const USER = "kaishalam799-spec";
  const SELF = USER + ".github.io";
  const SKIP = new Set([SELF.toLowerCase(), USER.toLowerCase()]);
  const KEY = "hub.apps.v1";
  const TITLES = { taiyari: "Taiyari", sabaq: "Sabaq" };
  const box = document.getElementById("apps");
  const status = document.getElementById("status");

  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pretty = (n) => TITLES[n] || n.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const safeName = (n) => typeof n === "string" && /^[A-Za-z0-9._-]{1,100}$/.test(n);

  function render(apps) {
    box.replaceChildren();
    if (!apps.length) { box.append(h("p", "muted", "No apps yet.")); return; }
    apps.forEach((a, i) => {
      const card = h("a", "card");
      card.href = "/" + encodeURIComponent(a.name) + "/";
      card.style.setProperty("--hue", (i * 67 + 250) % 360);
      const ic = h("div", "icon");
      const img = document.createElement("img");
      img.alt = ""; img.loading = "lazy"; img.src = "/" + encodeURIComponent(a.name) + "/icon-192.png";
      img.addEventListener("error", () => { img.remove(); ic.textContent = (a.title || pretty(a.name)).charAt(0); });
      ic.append(img);
      const body = h("div", "body");
      body.append(h("h2", null, a.title || pretty(a.name)), h("p", null, a.description || ""));
      card.append(ic, body, h("span", "go", "→"));
      box.append(card);
    });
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
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
})();
