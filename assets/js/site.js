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
