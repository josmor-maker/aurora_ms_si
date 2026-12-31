// Aurora Coworking Murska Sobota: small page behaviours (no framework, no build).
(() => {
  // Nav border once the page scrolls.
  const nav = document.querySelector(".nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Fade sections in as they scroll into view.
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add("in"));

  // ---- Members honeycomb: equal circles packed like an Apple Watch home screen ----
  const honey = document.querySelector("[data-honeycomb]");
  if (honey) {
    const items = [...honey.children];
    const caption = document.querySelector(".honey-caption");
    const hubIndex = items.findIndex((li) => li.classList.contains("hub"));
    honey.classList.add("honey");
    const layout = () => {
      const ps = getComputedStyle(honey.parentElement);
      const w = honey.parentElement.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
      // Row lengths alternate so every row sits half a step off the one above; the hub lands in the centre either way.
      const rows = w >= 640 ? [4, 5, 4] : [3, 2, 3, 2, 3];
      const gap = w >= 640 ? 16 : 10;
      const widest = Math.max(...rows);
      const s = Math.floor(Math.min(w >= 640 ? 118 : 96, (w - gap * (widest - 1)) / widest));
      const step = s + gap, rowH = step * 0.87;
      const width = widest * s + (widest - 1) * gap;
      let i = 0;
      const hub = { x: 0, y: 0 }, pos = [];
      rows.forEach((n, r) => {
        for (let k = 0; k < n && i < items.length; k++, i++) {
          const x = width / 2 + (k - (n - 1) / 2) * step - s / 2, y = r * rowH;
          pos.push({ x, y });
          if (i === hubIndex) Object.assign(hub, { x, y });
        }
      });
      items.forEach((li, j) => {
        const p = pos[j] || { x: 0, y: 0 };
        li.style.setProperty("--s", s + "px");
        li.style.setProperty("--x", p.x + "px");
        li.style.setProperty("--y", p.y + "px");
        li.style.setProperty("--d", (Math.hypot(p.x - hub.x, p.y - hub.y) / step) * 0.07 + "s"); // pop out from the centre
      });
      honey.style.width = width + "px";
      honey.style.height = (rows.length - 1) * rowH + s + "px";
    };
    layout();
    new ResizeObserver(layout).observe(honey.parentElement);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { honey.classList.add("in"); io.disconnect(); } }, { threshold: 0.25 });
      io.observe(honey);
    } else honey.classList.add("in");

    // Name + project under the comb. On touch, the first tap shows the name and the second opens the link.
    const show = (a) => {
      if (!caption) return;
      if (!a) { caption.innerHTML = caption.dataset.default; return; }
      const name = a.querySelector("span")?.textContent || "";
      const proj = a.querySelector("small")?.textContent;
      caption.innerHTML = `<b>${name}</b>${proj ? `<span class="proj">${proj}</span>` : ""}`;
    };
    honey.addEventListener("pointerover", (e) => { const a = e.target.closest("a"); if (a && e.pointerType !== "touch") show(a); });
    honey.addEventListener("pointerleave", () => { if (!honey.querySelector("a.active")) show(null); });
    honey.addEventListener("focusin", (e) => show(e.target.closest("a")));
    honey.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a || !matchMedia("(hover: none)").matches || a.classList.contains("active")) return;
      e.preventDefault();
      honey.querySelectorAll("a.active").forEach((x) => x.classList.remove("active"));
      a.classList.add("active");
      show(a);
    });
  }

  // ---- Visit / membership tabs: #visit and #membership links open the matching tab ----
  const tabs = document.querySelector(".tabs");
  if (tabs) {
    const buttons = [...tabs.querySelectorAll("[role=tab]")];
    const select = (name) => {
      buttons.forEach((b) => { const on = b.dataset.tab === name; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
      document.querySelectorAll("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== name; });
    };
    document.querySelectorAll("[data-panel]").forEach((p) => { p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", "tab-" + p.dataset.panel); });
    tabs.hidden = false;
    select("visit");
    const section = document.getElementById("visit");
    const open = (hash) => {
      if (hash !== "#visit" && hash !== "#membership") return false;
      select(hash.slice(1));
      section.scrollIntoView();
      return true;
    };
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => select(b.dataset.tab));
      b.addEventListener("keydown", (e) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        const next = buttons[(to + buttons.length) % buttons.length];
        select(next.dataset.tab); next.focus();
      });
    });
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href$="#visit"], a[href$="#membership"]');
      if (a && a.pathname === location.pathname && !e.defaultPrevented && open(a.hash)) { e.preventDefault(); history.pushState(null, "", a.hash); }
    });
    addEventListener("popstate", () => open(location.hash));
    addEventListener("hashchange", () => open(location.hash));
    open(location.hash);
  }

  // ---- Membership request form ----
  const mform = document.getElementById("membership-form");
  if (mform) {
    const sl = document.documentElement.lang === "sl";
    const M = sl
      ? { name: "Prosimo, vpiši ime in priimek.", company: "Prosimo, vpiši ime podjetja.", tax_id: "Prosimo, vpiši davčno številko.", address: "Prosimo, vpiši naslov podjetja.", email: "Prosimo, vpiši veljaven e-naslov.", phone: "Prosimo, vpiši mobilno številko, da ti lahko pošljemo SMS.", link: "Prosimo, dodaj svoj LinkedIn profil ali spletno stran.", sending: "Pošiljam…", viaMail: "Odprl se je tvoj e-poštni program z izpolnjeno prošnjo. Klikni pošlji in oglasili se ti bomo." }
      : { name: "Please tell us your name.", company: "Please add your company name.", tax_id: "Please add your tax ID.", address: "Please add your company address.", email: "Please add a valid email address.", phone: "Please add a mobile number so we can text you.", link: "Please add your LinkedIn profile or website.", sending: "Sending…", viaMail: "Your email app opened with the request filled in. Press send and we will get back to you." };
    const valid = {
      name: (v) => v, company: (v) => v, tax_id: (v) => v, address: (v) => v,
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      phone: (v) => v.replace(/\D/g, "").length >= 6,
      link: (v) => /^\S+\.\S{2,}$/.test(v),
    };
    const merr = mform.querySelector(".form-error"), mbtn = mform.querySelector("button[type=submit]");
    mform.addEventListener("submit", async (e) => {
      e.preventDefault();
      merr.textContent = "";
      const x = Object.fromEntries([...new FormData(mform)].map(([k, v]) => [k, v.trim()]));
      for (const k of Object.keys(valid)) if (!valid[k](x[k])) { merr.textContent = M[k]; mform.elements[k].focus(); return; }
      x.lang = sl ? "sl" : "en";
      x.page = location.pathname;
      const label = mbtn.textContent;
      mbtn.disabled = true; mbtn.textContent = M.sending;
      let viaMail = false;
      try {
        const res = await fetch(mform.action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) });
        if (!res.ok) throw new Error(String(res.status));
      } catch {
        // Not saved (or offline): hand the request to the visitor's email app.
        viaMail = true;
        const body = [["Membership", x.membership], ["Name", x.name], ["Company", x.company], ["Tax ID", x.tax_id], ["Address", x.address], ["Email", x.email], ["Phone", x.phone], ["LinkedIn or website", x.link], ["Notes", x.notes]]
          .filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
        location.href = `mailto:info@auroracoworking.com?subject=${encodeURIComponent("Membership request, Murska Sobota: " + x.name)}&body=${encodeURIComponent(body)}`;
      }
      mbtn.disabled = false; mbtn.textContent = label;
      mform.querySelector("[data-step=form]").hidden = true;
      const ok = mform.querySelector("[data-step=done]");
      ok.hidden = false;
      if (viaMail) ok.querySelector("p").textContent = M.viaMail;
      ok.focus({ preventScroll: true });
      mform.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  // ---- First-visit form ----
  const form = document.getElementById("visit-form");
  if (!form) return;
  const lang = document.documentElement.lang === "sl" ? "sl" : "en";
  const T = {
    en: { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], name: "Please tell us your name.", email: "That email doesn't look right. Fix it or leave it empty.", phone: "Please add a phone number so we can reach you.", date: "Pick a day.", viaMail: "Your email app opened with the request filled in. Press send and we will confirm.", sending: "Sending…" },
    sl: { day: ["ned", "pon", "tor", "sre", "čet", "pet", "sob"], name: "Prosimo, vpiši ime.", email: "E-naslov ni pravilen. Popravi ga ali pusti prazno.", phone: "Prosimo, vpiši telefonsko številko, da te lahko pokličemo.", date: "Izberi dan.", viaMail: "Odprl se je tvoj e-poštni program z izpolnjenim sporočilom. Klikni pošlji in potrdili bomo termin.", sending: "Pošiljam…" },
  }[lang];

  // Slovenian public holidays (dela prosti dnevi): fixed dates plus Easter Monday.
  const holiday = (x) => {
    const md = `${x.getMonth() + 1}-${x.getDate()}`;
    if (["1-1", "1-2", "2-8", "4-27", "5-1", "5-2", "6-25", "8-15", "10-31", "11-1", "12-25", "12-26"].includes(md)) return true;
    const y = x.getFullYear(), a = y % 19, b = Math.floor(y / 100), c = y % 100, e = Math.floor(b / 4), f = b % 4;
    const g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - e - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * f + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 19 * l) / 433);
    const month = Math.floor((h + l - 7 * m + 90) / 25), day = (h + l - 7 * m + 33 * month + 19) % 32;
    const monday = new Date(y, month - 1, day + 1, 12);
    return x.getMonth() === monday.getMonth() && x.getDate() === monday.getDate();
  };

  // Next 10 working days (no weekends, no public holidays), starting tomorrow.
  const daysEl = form.querySelector("[data-days]");
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const d = new Date(); d.setHours(12, 0, 0, 0);
  let added = 0;
  while (added < 10) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd === 0 || wd === 6 || holiday(d)) continue;
    const label = document.createElement("label");
    label.className = "chip";
    label.innerHTML = `<input type="radio" name="date" value="${iso(d)}"${added === 0 ? " checked" : ""}><span>${T.day[wd]}<small>${d.getDate()}. ${d.getMonth() + 1}.</small></span>`;
    daysEl.appendChild(label);
    added++;
  }

  // "Try it first" on a plan card pre-selects that plan.
  document.querySelectorAll("[data-plan]").forEach((a) => a.addEventListener("click", () => {
    const v = a.dataset.plan === "fixed" ? "Fixed desk" : "Flex";
    const input = form.querySelector(`input[name=plan][value="${v}"]`);
    if (input) input.checked = true;
  }));

  const err = form.querySelector(".form-error");
  const btn = form.querySelector("button[type=submit]");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.textContent = "";
    const data = Object.fromEntries(new FormData(form));
    if (!data.name || !data.name.trim()) return fail(T.name, "v-name");
    if ((data.phone || "").replace(/\D/g, "").length < 6) return fail(T.phone, "v-phone");
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return fail(T.email, "v-email");
    if (!data.date) return fail(T.date);
    data.lang = lang;
    data.page = location.pathname;

    const label = btn.textContent;
    btn.disabled = true; btn.textContent = T.sending;
    try {
      const res = await fetch(form.action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(String(res.status));
      done(data);
    } catch {
      // No mail service configured (or offline): hand the request to the visitor's email app.
      location.href = mailto(data);
      done(data, true);
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  });

  function fail(msg, id) {
    err.textContent = msg;
    if (id) document.getElementById(id)?.focus();
  }

  function prettyDate(s) {
    const [y, m, dd] = s.split("-").map(Number);
    return new Date(y, m - 1, dd).toLocaleDateString(lang === "sl" ? "sl-SI" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
  }

  function mailto(x) {
    const body = [
      `Name: ${x.name}`, `Phone: ${x.phone}`, x.email ? `Email: ${x.email}` : "",
      `Day: ${prettyDate(x.date)}`, `Time: ${x.time}`, x.work ? `Works on: ${x.work}` : "",
    ].filter(Boolean).join("\n");
    return `mailto:info@auroracoworking.com?subject=${encodeURIComponent("First visit: " + x.name)}&body=${encodeURIComponent(body)}`;
  }

  function done(x, viaMail) {
    form.querySelector("[data-step=form]").hidden = true;
    const ok = form.querySelector("[data-step=done]");
    ok.hidden = false;
    if (viaMail) ok.querySelector("p").textContent = T.viaMail;
    ok.querySelector("[data-when]").textContent = prettyDate(x.date);
    ok.querySelector("[data-ics]").href = ics(x);
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // A calendar file for the visit (local time, Europe/Ljubljana time zone).
  function ics(x) {
    const day = x.date.replace(/-/g, "");
    const [s, e] = /After|popold/i.test(x.time) ? ["130000", "150000"] : /Whole|cel/i.test(x.time) ? ["090000", "170000"] : ["093000", "113000"];
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Aurora Coworking Murska Sobota//First visit//EN", "BEGIN:VEVENT",
      `UID:${Date.now()}@ms.auroracoworking.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
      `DTSTART;TZID=Europe/Ljubljana:${day}T${s}`, `DTEND;TZID=Europe/Ljubljana:${day}T${e}`,
      lang === "sl" ? "SUMMARY:Prvi obisk v Aurora Coworking Murska Sobota ☕" : "SUMMARY:First visit at Aurora Coworking Murska Sobota ☕", "LOCATION:Slovenska ulica 15\\, 9000 Murska Sobota",
      (lang === "sl" ? "DESCRIPTION:Kava je na nas. " : "DESCRIPTION:Coffee is on us. ") + "https://maps.app.goo.gl/LpHrdNzEn3rioNaF7", "END:VEVENT", "END:VCALENDAR",
    ];
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"));
  }
})();
