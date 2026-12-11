window.hallmarkSlots = (m) => { for (const [k, v] of Object.entries(m)) { const s = document.querySelector(`[data-slot="${k}"]`); if (!s) continue; const im = new Image(); im.src = typeof v === 'string' ? v : v.src; im.alt = (typeof v === 'object' && v.alt) || s.dataset.alt || ''; s.querySelectorAll(':scope > img').forEach((o) => o.remove()); s.prepend(im); } };
document.querySelectorAll('[data-slot] img').forEach((i) => { if (i.complete && !i.naturalWidth) i.remove(); else i.addEventListener('error', () => i.remove(), { once: true }); });
(() => {
  const doc = document.documentElement;
  doc.classList.add("js");
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.FP = { RM };

  /* ---------- i18n ---------- */
  const D = {
    "nav.solutions": ["Решения", "Yechimlar", "Solutions"],
    "nav.cases": ["Кейсы", "Keyslar", "Cases"],
    "nav.clients": ["Клиенты", "Mijozlar", "Clients"],
    "nav.faq": ["Вопросы", "Savollar", "FAQ"],
    "nav.insights": ["Insights", "Insights", "Insights"],
    "nav.contacts": ["Контакты", "Aloqa", "Contacts"],
    "nav.process": ["Как работаем", "Qanday ishlaymiz", "How we work"],
    "cta.request": ["Отправить заявку", "Ariza yuborish", "Send a request"],
    "cta.solutions": ["Смотреть решения", "Yechimlarni ko‘rish", "See solutions"],
    "dir.1": ["Данные и дата-аналитика", "Ma’lumotlar va data-tahlil", "Data and analytics"],
    "dir.2": ["Автоматизация бизнес-процессов", "Biznes-jarayonlarni avtomatlashtirish", "Business process automation"],
    "dir.3": ["Финтех-решения", "Fintex yechimlar", "Fintech solutions"],
    "dir.4": ["Финансы и бухгалтерия", "Moliya va buxgalteriya", "Finance and accounting"],
    "dir.5": ["Консалтинг и исследования", "Konsalting va tadqiqotlar", "Consulting and research"],
    "sec.cases": ["Кейсы и проекты", "Keyslar va loyihalar", "Cases and projects"],
    "sec.trust": ["Нам доверяют", "Bizga ishonishadi", "Trusted by"],
    "foot.tag": ["Данные в пульсе бизнеса", "Ma’lumotlar biznes pulsida", "Data at the pulse of business"],
    "ui.menu": ["Меню", "Menyu", "Menu"],
    "nav.reg": ["Регистрация", "Ro‘yxatdan o‘tish", "Registration"],
    "nav.reg2": ["Регистрация бизнеса в Узбекистане", "O‘zbekistonda biznesni ro‘yxatdan o‘tkazish", "Business registration in Uzbekistan"],
    "reg.title": ["Бизнес в Узбекистане под ключ", "O‘zbekistonda biznes: kalit topshirish", "Business in Uzbekistan, turnkey"],
    "ui.top": ["Наверх", "Yuqoriga", "Back to top"],
    "ui.skip": ["К содержанию", "Asosiy qismga", "Skip to content"],
  };
  const LANGS = ["ru", "uz", "en"];
  const dict = Object.assign({}, D, window.PAGE_DICT || {}, (window.FP_DATA && window.FP_DATA.i18n) || {});
  const apply = (lang) => {
    const i = Math.max(0, LANGS.indexOf(lang));
    doc.lang = LANGS[i];
    document.querySelectorAll("[data-i18n]").forEach((el) => { const row = dict[el.dataset.i18n]; if (row && row[i]) el.textContent = row[i]; });
    document.querySelectorAll("[data-i18n-label]").forEach((el) => { const row = dict[el.dataset.i18nLabel]; if (row && row[i]) el.setAttribute("aria-label", row[i]); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { const row = dict[el.dataset.i18nPh]; if (row && row[i]) el.setAttribute("placeholder", row[i]); });
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === LANGS[i])));
    try { localStorage.setItem("fp-lang", LANGS[i]); } catch (e) {}
  };

  /* ---------- toast ---------- */
  const toast = document.createElement("div");
  toast.className = "toast"; toast.setAttribute("role", "status"); toast.setAttribute("aria-live", "polite");
  document.body.append(toast);
  let tt;
  window.FP.toast = (msg) => { toast.textContent = msg; toast.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("is-on"), 4200); };

  /* ---------- skip link, progress, back to top ---------- */
  const main = document.querySelector("main");
  if (main) {
    main.id = main.id || "main";
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    const skip = document.createElement("a");
    skip.className = "skip"; skip.href = "#" + main.id; skip.textContent = "К содержанию"; skip.dataset.i18n = "ui.skip";
    document.body.prepend(skip);
  }
  const bar = document.createElement("div"); bar.className = "progress"; bar.setAttribute("aria-hidden", "true"); document.body.append(bar);
  const top = document.createElement("button");
  top.className = "totop"; top.type = "button"; top.dataset.i18nLabel = "ui.top"; top.setAttribute("aria-label", "Наверх");
  top.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }));
  document.body.append(top);

  /* ---------- header: hide on scroll down, burger + sheet ---------- */
  const hdr = document.querySelector("[data-hdr]");
  let sheet, burger;
  if (hdr) {
    const links = [...hdr.querySelectorAll("ul a")];
    const end = hdr.querySelector(".end") || hdr.querySelector(".container");
    burger = document.createElement("button");
    burger.className = "burger"; burger.type = "button";
    burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-controls", "fp-sheet");
    burger.dataset.i18nLabel = "ui.menu"; burger.setAttribute("aria-label", "Меню");
    burger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="b1" d="M4 7h16"/><path class="b2" d="M4 12h16"/><path class="b3" d="M4 17h16"/></svg>';
    end.append(burger);
    sheet = document.createElement("div");
    sheet.className = "sheet"; sheet.id = "fp-sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-label", "Меню");
    const ul = document.createElement("ul");
    links.forEach((a) => { const li = document.createElement("li"); const c = a.cloneNode(true); c.removeAttribute("aria-current"); li.append(c); ul.append(li); });
    const sEnd = document.createElement("div"); sEnd.className = "sheet-end";
    const cta = document.createElement("a"); cta.className = "sheet-cta"; cta.href = "#contact"; cta.dataset.i18n = "cta.request"; cta.textContent = "Отправить заявку";
    const lang = hdr.querySelector(".lang");
    sEnd.append(cta); if (lang) sEnd.append(lang.cloneNode(true));
    sheet.append(ul, sEnd);
    hdr.after(sheet);
    const setOpen = (on) => {
      burger.setAttribute("aria-expanded", String(on));
      sheet.classList.toggle("is-open", on);
      document.body.classList.toggle("no-scroll", on); doc.classList.toggle("no-scroll", on);
      hdr.classList.remove("is-hidden");
      if (on) sheet.querySelector("a")?.focus();
    };
    burger.addEventListener("click", () => setOpen(burger.getAttribute("aria-expanded") !== "true"));
    sheet.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet.classList.contains("is-open")) { setOpen(false); burger.focus(); } });
    sheet.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const f = [...sheet.querySelectorAll("a, button")], first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); burger.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); burger.focus(); }
    });
    matchMedia("(min-width: 64.01rem)").addEventListener("change", (m) => { if (m.matches) setOpen(false); });

    /* scrollspy */
    const map = new Map();
    links.forEach((a) => { const id = a.getAttribute("href"); if (id && id.length > 1 && id[0] === "#") { const s = document.getElementById(id.slice(1)); if (s) map.set(s, a); } });
    if (map.size) {
      const spy = new IntersectionObserver((es) => es.forEach((en) => {
        const a = map.get(en.target);
        if (en.isIntersecting) { links.forEach((l) => l.removeAttribute("aria-current")); a.setAttribute("aria-current", "true"); }
      }), { rootMargin: "-45% 0px -50% 0px" });
      map.forEach((_, s) => spy.observe(s));
    }
  }
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY, h = doc.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
    top.classList.toggle("is-on", y > innerHeight * 1.2 && h - y > 140);
    const dz = document.querySelector(".dz2"); if (dz) dz.classList.toggle("is-end", h - y < 140);
    if (hdr && !(sheet && sheet.classList.contains("is-open"))) {
      hdr.classList.toggle("is-scrolled", y > 8);
      const hide = y > lastY && y > 320;
      hdr.classList.toggle("is-hidden", hide && !hdr.contains(document.activeElement));
    }
    lastY = y; ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- language ---------- */
  document.addEventListener("click", (e) => { const b = e.target.closest(".lang button"); if (b) apply(b.dataset.lang); });
  let saved = "ru";
  try { saved = localStorage.getItem("fp-lang") || "ru"; } catch (e) {}
  if (saved !== "ru") apply(saved);

  /* ---------- hero entrance + reveal ---------- */
  const hero = main && main.querySelector("section");
  if (hero && !RM) {
    const h1 = hero.querySelector("h1");
    if (h1 && !h1.hasAttribute("data-no-split")) {
      const words = h1.textContent.trim().split(/\s+/);
      h1.setAttribute("aria-label", h1.textContent.trim());
      h1.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true" style="--w:${i}">${w}</span>`).join(" ");
      h1.classList.add("words-in");
    }
    [...hero.querySelectorAll("[data-enter]")].forEach((el, i) => { el.classList.add("enter"); el.style.setProperty("--i", el.dataset.enter || i); });
  }
  const sel = window.REVEAL || "main section:not(:first-of-type) .container > *, main section:not(:first-of-type) [data-rv] > *";
  const rvs = [...document.querySelectorAll(sel)].filter((el) => !el.closest("[data-no-rv]"));
  if (!RM && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    rvs.forEach((el) => {
      const sib = [...el.parentElement.children].indexOf(el);
      el.style.setProperty("--i", Math.min(sib, 6));
      if (el.getBoundingClientRect().top < innerHeight * 0.92) return; // already on screen: leave visible
      el.classList.add("rv"); io.observe(el);
    });
  }

  /* ---------- count-up ---------- */
  const fmt = (v, d) => v.toLocaleString("ru-RU", { minimumFractionDigits: d, maximumFractionDigits: d });
  const counters = document.querySelectorAll("[data-count]");
  const runCount = (el) => {
    const to = parseFloat(el.dataset.count), d = (el.dataset.count.split(".")[1] || "").length, pre = el.dataset.pre || "", suf = el.dataset.suf || "";
    if (RM) { el.textContent = pre + fmt(to, d) + suf; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + fmt(to * e, d) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    const co = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } }), { threshold: 0.4 });
    counters.forEach((c) => co.observe(c));
  }

  /* ---------- forms: inline validation, phone mask, demo submit ---------- */
  const MSG = {
    valueMissing: "Заполните это поле.",
    tel: "Введите номер полностью: +998 XX XXX XX XX, или Telegram в формате @username.",
    email: "Введите e-mail полностью, например name@company.uz.",
    short: "Опишите задачу чуть подробнее, хотя бы 10 символов.",
  };
  const fieldErr = (el) => {
    if (el.validity.valueMissing) return MSG.valueMissing;
    if (el.type === "email" && el.validity.typeMismatch) return MSG.email;
    if (el.dataset.kind === "tel") {
      const v = el.value.trim();
      if (!(v.startsWith("@") ? /^@[A-Za-z0-9_]{4,}$/.test(v) : v.replace(/\D/g, "").length === 12)) return MSG.tel;
    }
    if (el.tagName === "TEXTAREA" && el.required && el.value.trim().length < 10) return MSG.short;
    return "";
  };
  const showErr = (el, msg) => {
    let e = document.getElementById(el.id + "-err");
    if (!e) { e = document.createElement("span"); e.className = "err"; e.id = el.id + "-err"; el.after(e); el.setAttribute("aria-describedby", e.id); }
    e.textContent = msg; el.setAttribute("aria-invalid", msg ? "true" : "false");
  };
  document.querySelectorAll("input[autocomplete='tel']").forEach((el) => {
    el.dataset.kind = "tel"; el.setAttribute("inputmode", "tel");
    el.addEventListener("input", () => {
      const v = el.value;
      if (v.trim().startsWith("@")) return;
      let d = v.replace(/\D/g, "");
      if (!d) { el.value = ""; return; }
      if (!d.startsWith("998")) d = "998" + d.replace(/^998?/, "");
      d = d.slice(0, 12);
      const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean);
      el.value = "+" + p.join(" ");
    });
  });
  document.querySelectorAll("form[data-demo]").forEach((f) => {
    f.setAttribute("novalidate", "");
    const els = [...f.querySelectorAll("input:not([type=radio]):not([type=checkbox]), select, textarea")].filter((el) => el.id);
    els.forEach((el) => el.addEventListener("blur", () => { if (el.value || el.getAttribute("aria-invalid") === "true") showErr(el, fieldErr(el)); }));
    els.forEach((el) => el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") showErr(el, fieldErr(el)); }));
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      let first = null;
      els.forEach((el) => { const m = fieldErr(el); showErr(el, m); if (m && !first) first = el; });
      if (first) { first.focus(); return; }
      const btn = f.querySelector("[type=submit]");
      if (btn) { btn.disabled = true; btn.setAttribute("aria-busy", "true"); }
      window.FPP.submit(f).finally(() => { if (btn) { btn.disabled = false; btn.removeAttribute("aria-busy"); } });
    });
  });

  /* ---------- tabs ---------- */
  document.querySelectorAll("[data-tabs]").forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const show = (t) => tabs.forEach((x) => {
      const on = x === t, p = document.getElementById(x.getAttribute("aria-controls"));
      x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; p.hidden = !on;
      if (on && !RM) { p.classList.remove("swap"); void p.offsetWidth; p.classList.add("swap"); }
    });
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => show(t));
      t.addEventListener("keydown", (e) => {
        const d = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 0;
        if (e.key === "Home" || e.key === "End") { e.preventDefault(); const n = e.key === "Home" ? tabs[0] : tabs[tabs.length - 1]; n.focus(); show(n); return; }
        if (!d) return;
        e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n);
      });
    });
    show(tabs[0]);
  });

  /* ---------- carousels: buttons + keyboard ---------- */
  document.querySelectorAll("[data-carousel]").forEach((c) => {
    const track = c.querySelector("[data-track]"), prev = c.querySelector("[data-prev]"), next = c.querySelector("[data-next]");
    const by = () => track.querySelector(":scope > *")?.getBoundingClientRect().width + 24 || 320;
    const upd = () => { if (prev) prev.disabled = track.scrollLeft < 4; if (next) next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4; };
    prev?.addEventListener("click", () => track.scrollBy({ left: -by(), behavior: RM ? "auto" : "smooth" }));
    next?.addEventListener("click", () => track.scrollBy({ left: by(), behavior: RM ? "auto" : "smooth" }));
    track.addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true });
    addEventListener("resize", upd); upd();
  });

  /* ---------- magnetic buttons (pointer: fine only) ---------- */
  if (!RM && matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-magnetic]").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- design switcher ---------- */
  const dz = document.querySelector(".dz2");
  if (dz) {
    const btn = dz.querySelector("button"), pop = dz.querySelector(".pop");
    const set = (on) => { btn.setAttribute("aria-expanded", String(on)); pop.classList.toggle("is-open", on); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); set(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("click", (e) => { if (!dz.contains(e.target)) set(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && pop.classList.contains("is-open")) { set(false); btn.focus(); } });
  }
})();
