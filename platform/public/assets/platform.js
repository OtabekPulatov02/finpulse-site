/* FinPulse platform runtime: real lead submit, lead dialog, banner. Data comes from window.FP_DATA (server-injected). */
(() => {
  const D = window.FP_DATA || {};
  const LANGS = ["ru", "uz", "en"];
  const li = () => Math.max(0, LANGS.indexOf(document.documentElement.lang));
  const t = (k, fb) => { const r = (D.i18n || {})[k]; return (r && r[li()]) || (r && r[0]) || fb || k; };
  const toast = (m) => (window.FP && window.FP.toast ? window.FP.toast(m) : alert(m));
  const opened = Date.now();

  const pick = (f, sel) => { const el = f.querySelector(sel); return el ? el.value.trim() : ""; };
  const serviceOf = (f) => {
    const s = f.querySelector("select"); if (s && s.value) return (s.selectedOptions[0] || {}).textContent || s.value;
    const r = f.querySelector("input[type=radio]:checked"); if (r) { const l = r.closest("label"); return (l ? l.textContent : r.value).trim(); }
    return f.dataset.service || "";
  };
  const utm = () => { const p = new URLSearchParams(location.search), o = {}; ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((k) => { if (p.get(k)) o[k] = p.get(k); }); return o; };

  async function submit(f) {
    const out = f.querySelector("[data-result], .fp-out");
    const body = {
      name: pick(f, "[autocomplete=name]"), phone: pick(f, "[autocomplete=tel]"), email: pick(f, "input[type=email]"),
      company: pick(f, "[autocomplete=organization]"), message: pick(f, "textarea"), service: serviceOf(f).slice(0, 120),
      website: pick(f, "[name=website]"), t: Number(f.dataset.t || opened), locale: LANGS[li()], theme: D.theme || "", page: location.pathname, utm: utm(),
    };
    let msg;
    try {
      const r = await fetch(D.leadUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { msg = t("lead.ok", "Заявка №{n} принята.").replace("{n}", j.number || ""); f.reset(); f.dispatchEvent(new CustomEvent("fp:sent")); }
      else if (r.status === 429) msg = t("lead.rate", "Попробуйте через 10 минут.");
      else msg = t("lead.err", "Не удалось отправить.");
    } catch (e) { msg = t("lead.err", "Не удалось отправить."); }
    if (out) out.textContent = msg;
    toast(msg);
  }
  window.FPP = { submit };

  // reveal on scroll for platform blocks; without JS everything stays visible
  if ("IntersectionObserver" in window) {
    document.documentElement.classList.add("fp-anim");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    document.querySelectorAll("[data-fp-in]").forEach((el) => io.observe(el));
  }

  // honeypot + fill timer on theme forms
  document.querySelectorAll("form[data-demo]").forEach((f) => {
    f.dataset.t = String(Date.now());
    const hp = document.createElement("label"); hp.className = "fp-hp"; hp.setAttribute("aria-hidden", "true");
    hp.innerHTML = 'Website <input name="website" tabindex="-1" autocomplete="off">'; f.append(hp);
  });

  // lead dialog
  let dlg;
  const services = D.services || [];
  function build() {
    dlg = document.createElement("dialog"); dlg.className = "fp-dlg"; dlg.setAttribute("aria-labelledby", "fp-dlg-h");
    const opts = services.map((s) => `<option>${s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]))}</option>`).join("");
    dlg.innerHTML = `<form novalidate>
      <header><h2 id="fp-dlg-h" data-i18n="lead.title">${t("lead.title", "Заявка")}</h2><button type="button" class="x" data-x data-i18n-label="lead.close" aria-label="${t("lead.close", "Закрыть")}">×</button></header>
      <label><span data-i18n="lead.name">${t("lead.name", "Имя")}</span><input id="fp-l-name" autocomplete="name" required maxlength="120"></label>
      <label><span data-i18n="lead.phone">${t("lead.phone", "Телефон или Telegram")}</span><input id="fp-l-tel" autocomplete="tel" inputmode="tel" required placeholder="+998 xx xxx xx xx" maxlength="40"></label>
      <label><span data-i18n="lead.service">${t("lead.service", "Услуга")}</span><select id="fp-l-svc"><option value=""></option>${opts}</select></label>
      <label><span data-i18n="lead.message">${t("lead.message", "Коротко о задаче")}</span><textarea id="fp-l-msg" maxlength="4000"></textarea></label>
      <label class="fp-hp" aria-hidden="true">Website <input name="website" tabindex="-1" autocomplete="off"></label>
      <button class="fp-btn" type="submit" data-i18n="lead.send">${t("lead.send", "Отправить заявку")}</button>
      <p class="fp-consent"><span data-i18n="lead.note">${t("lead.note", "Отправляя заявку, вы соглашаетесь с")}</span> <a href="${D.privacy || "/privacy"}" data-i18n="lead.policy">${t("lead.policy", "политикой конфиденциальности")}</a>.</p>
      <p class="fp-out" role="status" aria-live="polite"></p></form>`;
    document.body.append(dlg);
    const f = dlg.querySelector("form");
    dlg.querySelector("[data-x]").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    const tel = f.querySelector("#fp-l-tel");
    tel.addEventListener("input", () => {
      const v = tel.value; if (v.trim().startsWith("@")) return;
      let d = v.replace(/\D/g, ""); if (!d) { tel.value = ""; return; }
      if (!d.startsWith("998")) d = "998" + d.replace(/^998?/, ""); d = d.slice(0, 12);
      tel.value = "+" + [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean).join(" ");
    });
    const err = (el, m) => {
      let e = document.getElementById(el.id + "-err");
      if (!e) { e = document.createElement("span"); e.className = "err"; e.id = el.id + "-err"; el.after(e); el.setAttribute("aria-describedby", e.id); }
      e.textContent = m; el.setAttribute("aria-invalid", m ? "true" : "false");
    };
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const n = f.querySelector("#fp-l-name"), v = tel.value.trim();
      const okTel = v.startsWith("@") ? /^@[A-Za-z0-9_]{4,}$/.test(v) : v.replace(/\D/g, "").length === 12;
      err(n, n.value.trim() ? "" : "Заполните это поле.");
      err(tel, okTel ? "" : "Номер полностью: +998 XX XXX XX XX, или @username.");
      if (!n.value.trim()) return n.focus(); if (!okTel) return tel.focus();
      const b = f.querySelector("[type=submit]"); b.disabled = true; b.setAttribute("aria-busy", "true");
      await submit(f); b.disabled = false; b.removeAttribute("aria-busy");
    });
    f.addEventListener("fp:sent", () => setTimeout(() => dlg.open && dlg.close(), 2200));
  }
  function open(service) {
    if (!dlg) build();
    const f = dlg.querySelector("form"); f.dataset.t = String(Date.now()); dlg.querySelector(".fp-out").textContent = "";
    const s = dlg.querySelector("#fp-l-svc"); if (service) { if (![...s.options].some((o) => o.text === service)) s.add(new Option(service)); s.value = service; }
    dlg.showModal(); dlg.querySelector("#fp-l-name").focus();
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('[data-fp-lead], a[href^="mailto:"][data-i18n="cta.request"]');
    if (!a || !window.HTMLDialogElement) return;
    e.preventDefault(); open(a.dataset.fpLead || "");
  });

  // legal text: one article per language, follow the site language switch
  const arts = document.querySelectorAll(".fp-legal[data-lang]");
  if (arts.length) {
    const sync = () => { const l = document.documentElement.lang || "ru"; const has = [...arts].some((a) => a.dataset.lang === l); arts.forEach((a) => { a.hidden = a.dataset.lang !== (has ? l : "ru"); }); };
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); sync();
  }

  // banner dismiss for this session
  const bn = document.querySelector(".fp-banner");
  if (bn) {
    try { if (sessionStorage.getItem("fp-banner") === bn.dataset.v) bn.remove(); } catch (e) {}
    bn.querySelector("button")?.addEventListener("click", () => { bn.remove(); try { sessionStorage.setItem("fp-banner", bn.dataset.v); } catch (e) {} });
  }
})();
