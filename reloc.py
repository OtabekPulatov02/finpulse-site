"""Add the 'Business registration in Uzbekistan' service section to all 8 variants."""
import re, pathlib
S = pathlib.Path('/home/claude/v4/src')

STEPS = [
    ("ПИНФЛ", "Персональный идентификационный номер", "Готовим документы и сопровождаем получение ПИНФЛ.", []),
    ("id.egov.uz", "Доступ к госуслугам", "Регистрируем в системе электронного правительства и настраиваем доступ к госуслугам.", []),
    ("Компания", "Регистрация юридического лица", "Полное сопровождение создания компании.",
     ["Проверка и бронирование названия", "Юридический адрес", "Устав и решение учредителей", "Документы для госрегистрации", "Печать компании", "Первые кадровые документы", "Открытие банковского счёта"]),
    ("IT Park", "Статус резидента IT Park", "Готовим и подаём пакет, ведём общение с IT Park до результата.",
     ["Бизнес-план", "Пакет документов и подача", "Сопровождение регистрации", "Ответы на запросы IT Park"]),
    ("IT Card", "IT Card для вас и семьи", "Оформляем IT Card для заявителя и членов его семьи.", []),
]
TITLE = "Бизнес в Узбекистане под ключ"
LEDE = "Сопровождаем иностранных граждан и компании: от ПИНФЛ до статуса резидента IT Park и IT Card."
GOAL = "Берём на себя документы и процедуры, чтобы вы занимались переездом и бизнесом."
CTA = "Обсудить регистрацию"

def bullets(b, cls="bl"):
    return f'<ul class="{cls}">' + "".join(f"<li>{x}</li>" for x in b) + "</ul>" if b else ""

def head(cls_h="", extra=""):
    return f'<h2 id="h-reg" data-i18n="reg.title"{cls_h}>{TITLE}</h2>'

# ---------- per-design markup + css ----------
def A():
    items = "".join(f'<li class="{"open" if b else ""}"><span class="rn">Шаг {i+1}</span><div><b>{t}</b><span class="rk">{k}</span><p>{d}</p>{bullets(b)}</div></li>' for i, (k, t, d, b) in enumerate(STEPS))
    html = f'''<section id="relocation" class="reg" aria-labelledby="h-reg" style="padding-top:0"><div class="container"><div class="reg-wrap">
<div class="reg-side"><h2 id="h-reg" data-i18n="reg.title">{TITLE}</h2><p>{LEDE}</p><p class="reg-goal">{GOAL}</p><a class="btn btn-primary" href="#contact"><span class="dot" aria-hidden="true"></span><span>{CTA}</span></a><p class="reg-note">Сроки и стоимость: [срок], [цена].</p></div>
<ol class="reg-steps">{items}</ol></div></div></section>'''
    css = '''.reg-wrap { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 56px; align-items: start; }
.reg-side { position: sticky; top: 100px; display: grid; gap: 20px; justify-items: start; }
.reg-side h2 { font-size: clamp(34px, 4.2vw, 54px); line-height: 1.05; font-weight: 800; letter-spacing: -0.03em; }
.reg-side p { color: var(--color-muted); font-size: 18px; max-width: 40ch; }
.reg-side .reg-goal { color: var(--color-ink); font-weight: 500; }
.reg-note { font-size: 14px !important; }
.reg-steps { background: var(--color-surface); border: 1px solid var(--color-line); border-radius: var(--r-1); }
.reg-steps > li { display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: 16px; padding: 28px 32px; border-top: 1px solid var(--color-line); }
.reg-steps > li:first-child { border-top: 0; }
.reg-steps .rn { font-size: 13px; color: var(--color-muted); padding-top: 4px; }
.reg-steps b { font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -0.015em; }
.reg-steps .rk { display: inline-block; margin-left: 10px; font-size: 12px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: var(--color-paper); vertical-align: 3px; }
.reg-steps p { margin-top: 6px; font-size: 15px; color: var(--color-muted); }
.reg-steps .bl { margin-top: 12px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 20px; font-size: 14px; }
.reg-steps .bl li { padding-left: 16px; position: relative; }
.reg-steps .bl li::before { content: ""; position: absolute; left: 0; top: .6em; width: 6px; height: 6px; border-radius: 2px; background: var(--color-accent); }
@media (max-width: 60rem) { .reg-wrap { grid-template-columns: minmax(0, 1fr); gap: 32px; } .reg-side { position: static; } .reg-steps > li { grid-template-columns: minmax(0, 1fr); gap: 4px; padding: 22px; } .reg-steps .bl { grid-template-columns: minmax(0, 1fr); } }'''
    return html, css

def B():
    cards = "".join(f'<li><span class="rn">0{i+1}</span><span class="rk">{k}</span><b>{t}</b><p>{d}</p>{"<details><summary>Что входит</summary>" + bullets(b) + "</details>" if b else ""}</li>' for i, (k, t, d, b) in enumerate(STEPS))
    html = f'''<section id="relocation" aria-labelledby="h-reg" style="padding-top:0"><div class="container">
<div class="sh"><h2 id="h-reg" data-i18n="reg.title">{TITLE}</h2><p>{LEDE}</p></div>
<ol class="reg-line">{cards}</ol>
<div class="reg-foot"><p>{GOAL} Сроки и стоимость: [срок], [цена].</p><a class="btn btn-primary" href="#contact">{CTA}</a></div></div></section>'''
    css = '''.reg-line { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; position: relative; }
.reg-line::before { content: ""; position: absolute; left: 24px; right: 24px; top: 32px; height: 1px; background: var(--color-line); }
.reg-line li { position: relative; background: var(--color-surface); border: 1px solid var(--color-line); border-radius: var(--r-1); padding: 24px 20px; display: grid; gap: 8px; align-content: start; transition: border-color .2s ease, transform .3s ease; }
.reg-line li:hover { border-color: var(--color-muted); transform: translateY(-4px); }
.reg-line .rn { font-size: 13px; color: var(--color-dim); }
.reg-line .rk { justify-self: start; font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: var(--r-2); background: var(--color-surface-2); color: var(--color-accent-text); }
.reg-line b { font-size: 19px; font-weight: 500; letter-spacing: -0.01em; line-height: 1.25; }
.reg-line p { font-size: 14px; color: var(--color-muted); }
.reg-line details { border: 0; margin-top: 4px; }
.reg-line summary { padding: 8px 0; font-size: 14px; font-weight: 500; }
.reg-line summary::after { font-size: 20px; }
.reg-line .bl { display: grid; gap: 6px; padding-bottom: 8px; font-size: 14px; color: var(--color-muted); }
.reg-line .bl li { all: unset; display: block; }
.reg-foot { margin-top: 32px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px 32px; }
.reg-foot p { color: var(--color-muted); max-width: 60ch; }
@media (max-width: 64rem) { .reg-line { grid-template-columns: repeat(2, minmax(0, 1fr)); } .reg-line::before { display: none; } }
@media (max-width: 40rem) { .reg-line { grid-template-columns: minmax(0, 1fr); } }'''
    return html, css

def C():
    rows = "".join(f'<li><span class="n num">{i+1}</span><div><h3>{t}</h3><span class="rk">{k}</span></div><div><p>{d}</p>{bullets(b, "bl")}</div></li>' for i, (k, t, d, b) in enumerate(STEPS))
    html = f'''<section id="relocation" aria-labelledby="h-reg" style="padding-top:0"><div class="container">
<div class="toc-head"><h2 id="h-reg" data-i18n="reg.title">{TITLE}</h2><p>{LEDE}</p></div>
<ol class="toc reg-toc">{rows}</ol>
<div class="reg-end"><p class="reg-quote">«{GOAL}»</p><div><a class="btn" href="#contact">{CTA}</a><p class="reg-note">Сроки и стоимость: [срок], [цена].</p></div></div></div></section>'''
    css = '''.reg-toc .rk { display: inline-block; margin-top: 8px; font-size: 13px; font-weight: 500; color: var(--color-accent-ink); }
.reg-toc .bl { margin-top: 12px; columns: 2; column-gap: 24px; font-size: 15px; }
.reg-toc .bl li { break-inside: avoid; padding: 2px 0 2px 14px; position: relative; }
.reg-toc .bl li::before { content: ""; position: absolute; left: 0; top: .75em; width: 6px; height: 1px; background: var(--color-ink); }
.reg-end { margin-top: 48px; display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: var(--gap); align-items: end; }
.reg-quote { font-family: var(--font-display); font-size: clamp(24px, 2.6vw, 34px); line-height: 1.3; max-width: 28ch; }
.reg-note { margin-top: 12px; font-size: 14px; color: var(--color-muted); }
@media (max-width: 60rem) { .reg-end { grid-template-columns: minmax(0, 1fr); } .reg-toc .bl { columns: 1; } }'''
    return html, css

def D():
    rows = "".join(f'<li><span class="rn" aria-hidden="true">{i+1}</span><div><span class="rk">{k}</span><b>{t}</b><p>{d}</p>{bullets(b)}</div></li>' for i, (k, t, d, b) in enumerate(STEPS))
    html = f'''<section id="relocation" class="reg" aria-labelledby="h-reg"><div class="container">
<div class="reg-card"><div class="reg-head"><h2 id="h-reg" data-i18n="reg.title">{TITLE}</h2><p>{LEDE}</p><a class="btn btn-white" href="#contact" data-magnetic>{CTA}</a><small>Сроки и стоимость: [срок], [цена].</small></div>
<ol class="reg-list">{rows}</ol></div></div></section>'''
    css = '''.reg { padding-top: 0; }
.reg-card { background: var(--color-dark); color: var(--color-on-dark); border-radius: var(--r-1); padding: 56px; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 48px; }
.reg-head { display: grid; gap: 20px; align-content: start; justify-items: start; position: sticky; top: 104px; }
.reg-head h2 { font-size: clamp(30px, 3.6vw, 48px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.05; }
.reg-head p { color: var(--color-on-dark-muted); font-size: 17px; }
.reg-head small { color: var(--color-on-dark-muted); font-size: 13px; }
.reg-head .btn-white:hover { background: var(--color-field); color: var(--color-on-field); }
.reg-list > li { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 16px; padding: 24px 0; border-top: 1px solid var(--color-dark-line); }
.reg-list > li:first-child { border-top: 0; padding-top: 0; }
.reg-list .rn { font-family: var(--font-display); font-size: 40px; font-weight: 700; line-height: 1; color: var(--color-accent-text); }
.reg-list .rk { display: inline-block; font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; border: 1px solid var(--color-dark-line); margin-bottom: 8px; }
.reg-list b { display: block; font-family: var(--font-display); font-size: 21px; font-weight: 500; letter-spacing: -0.015em; }
.reg-list p { margin-top: 6px; color: var(--color-on-dark-muted); font-size: 15px; }
.reg-list ul { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 6px; }
.reg-list ul li { font-size: 13px; padding: 5px 12px; border-radius: 999px; background: var(--color-dark-line); }
@media (max-width: 60rem) { .reg-card { grid-template-columns: minmax(0, 1fr); padding: 28px; gap: 32px; } .reg-head { position: static; } .reg-list > li { grid-template-columns: 44px minmax(0, 1fr); } .reg-list .rn { font-size: 30px; } }'''
    return html, css

def E():
    rows = "".join(f'<tr><td class="no">{i+1:02d}</td><td class="t">{t}<br><span class="rk">{k}</span></td><td data-l="Что входит">{d}{bullets(b, "bl")}</td><td class="got" data-l="Срок">[срок]</td><td class="got" data-l="Стоимость">[цена]</td></tr>' for i, (k, t, d, b) in enumerate(STEPS))
    html = f'''<section id="relocation" aria-labelledby="h-reg" style="padding-top:0"><div class="container">
<div class="sh"><h2 id="h-reg" data-i18n="reg.title">{TITLE}</h2><p>{LEDE}</p></div>
<table class="ledger reg-ledger"><caption class="visually-hidden">Этапы регистрации бизнеса в Узбекистане</caption><thead><tr><th scope="col">№</th><th scope="col">Этап</th><th scope="col">Что входит</th><th scope="col">Срок</th><th scope="col">Стоимость</th></tr></thead><tbody>{rows}</tbody></table>
<div class="reg-foot"><p>{GOAL}</p><a class="btn btn-primary" href="#contact">{CTA}</a></div></div></section>'''
    css = '''.reg-ledger .t { font-size: 19px; width: 26%; }
.reg-ledger .rk { display: inline-block; margin-top: 6px; font-family: var(--font-mono); font-size: 12px; color: var(--color-accent-ink); }
.reg-ledger .bl { margin-top: 8px; display: grid; gap: 4px; font-size: 14px; color: var(--color-muted); }
.reg-ledger .bl li::before { content: "— "; }
.reg-ledger td.got { font-family: var(--font-mono); white-space: nowrap; }
.reg-foot { margin-top: 24px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px 32px; }
.reg-foot p { color: var(--color-muted); max-width: 60ch; }
@media (max-width: 48rem) { .reg-ledger td.got { display: inline-block; width: auto; margin-right: 24px; } }'''
    return html, css

def F():
    items = "".join(f'<li><span>{k}</span><b>{t}</b><p>{d}</p>{bullets(b)}</li>' for k, t, d, b in STEPS)
    html = f'''<section id="relocation" aria-labelledby="h-reg" style="padding-top:0"><div class="container">
<div class="sh"><h2 id="h-reg" data-i18n="reg.title">{TITLE}</h2><p>{LEDE}</p></div>
<ol class="tl reg-tl" id="tl2">{items}</ol>
<div class="reg-cta"><p>{GOAL} Сроки и стоимость: [срок], [цена].</p><a class="btn btn-primary" href="#contact" data-magnetic>{CTA}</a></div></div></section>'''
    css = '''.reg-tl { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.reg-tl span { color: var(--color-accent-ink); font-weight: 600; }
.reg-tl ul { margin-top: 10px; display: grid; gap: 4px; font-size: 14px; color: var(--color-muted); }
.reg-tl ul li::before { all: unset; }
.reg-tl ul li { position: static; }
.reg-cta { margin-top: 48px; padding: 32px; border-radius: var(--r-1); background: var(--color-ice); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px 32px; }
.reg-cta p { max-width: 56ch; color: var(--color-muted); }
@media (max-width: 60rem) { .reg-tl { grid-template-columns: minmax(0, 1fr); } }'''
    return html, css

def G():
    rows = "".join(f'<li><span class="n">{i+1:02d}</span><h3>{t}</h3><span class="t">{k}</span><div class="c"><p>{d}</p>{bullets(b)}</div></li>' for i, (k, t, d, b) in enumerate(STEPS))
    html = f'''<section id="relocation" aria-labelledby="h-reg" style="padding-top:0"><div class="container">
<div class="sh g12"><h2 id="h-reg" data-i18n="reg.title">{TITLE}</h2><p>{LEDE}</p></div>
<ol class="reg-idx">{rows}</ol>
<div class="g12 reg-end"><p>{GOAL}</p><div><a class="btn btn-primary" href="#contact">{CTA}</a><small>Сроки и стоимость: [срок], [цена].</small></div></div></div></section>'''
    css = '''.reg-idx { border-top: 2px solid var(--color-ink); }
.reg-idx > li { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); padding: 28px 0; border-bottom: 1px solid var(--color-line); align-items: baseline; }
.reg-idx .n { grid-column: 1 / 2; font-weight: 700; }
.reg-idx h3 { grid-column: 2 / 7; font-size: clamp(22px, 2.6vw, 34px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; }
.reg-idx .t { grid-column: 7 / 9; font-weight: 500; color: var(--color-accent-ink); }
.reg-idx .c { grid-column: 9 / 13; color: var(--color-muted); }
.reg-idx .c ul { margin-top: 10px; display: grid; gap: 4px; font-size: 14px; color: var(--color-ink); }
.reg-idx .c ul li::before { content: ""; display: inline-block; width: 8px; height: 8px; margin-right: 10px; background: var(--color-accent); }
.reg-end { margin-top: 40px; align-items: end; }
.reg-end p { grid-column: 1 / 8; font-size: clamp(20px, 2vw, 28px); font-weight: 700; letter-spacing: -0.02em; }
.reg-end > div { grid-column: 9 / 13; display: grid; gap: 12px; justify-items: start; }
.reg-end small { color: var(--color-muted); font-size: 13px; }
@media (max-width: 60rem) { .reg-idx > li { grid-template-columns: minmax(0, 1fr); gap: 6px; } .reg-idx .n, .reg-idx h3, .reg-idx .t, .reg-idx .c { grid-column: 1; } .reg-end p, .reg-end > div { grid-column: 1 / 13; } }'''
    return html, css

def H():
    tiles = "".join(f'<li class="glass{" wide" if b else ""}"><span class="rn">{i+1:02d}</span><span class="rk">{k}</span><b>{t}</b><p>{d}</p>{bullets(b, "chipz2")}</li>' for i, (k, t, d, b) in enumerate(STEPS))
    html = f'''<section id="relocation" aria-labelledby="h-reg" style="padding-top:0"><div class="container">
<div class="sh"><h2 id="h-reg" data-i18n="reg.title">{TITLE}</h2><p>{LEDE}</p></div>
<ol class="reg-bento">{tiles}<li class="reg-cta"><b>{GOAL}</b><a class="btn btn-glass" href="#contact">{CTA}</a><small>Сроки и стоимость: [срок], [цена].</small></li></ol></div></section>'''
    css = '''.reg-bento { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--gap); }
.reg-bento > li { grid-column: span 2; border-radius: var(--r-1); padding: 24px; display: grid; gap: 8px; align-content: start; transition: transform .4s cubic-bezier(.2,.7,.2,1); }
.reg-bento > li:hover { transform: translateY(-4px); }
.reg-bento > li.wide { grid-column: span 3; }
.reg-bento .rn { font-size: 13px; color: var(--color-muted); }
.reg-bento .rk { justify-self: start; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: var(--color-glass-2); color: var(--color-accent-ink); }
.reg-bento b { font-family: var(--font-display); font-size: 22px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; }
.reg-bento p { font-size: 15px; color: var(--color-muted); }
.chipz2 { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.chipz2 li { font-size: 13px; padding: 6px 12px; border-radius: 999px; background: var(--color-glass-2); }
.reg-bento .reg-cta { grid-column: span 2; background: var(--color-dark); color: var(--color-on-dark); align-content: space-between; }
.reg-bento .reg-cta b { font-size: 20px; }
.reg-bento .reg-cta small { color: var(--color-on-dark-muted); font-size: 13px; }
.reg-bento .reg-cta .btn { justify-self: start; }
@media (max-width: 60rem) { .reg-bento { grid-template-columns: repeat(2, minmax(0, 1fr)); } .reg-bento > li, .reg-bento > li.wide, .reg-bento .reg-cta { grid-column: span 1; } }
@media (max-width: 40rem) { .reg-bento { grid-template-columns: minmax(0, 1fr); } }'''
    return html, css

BUILD = {"a": A, "b": B, "c": C, "d": D, "e": E, "f": F, "g": G, "h": H}
FOOT_LI = '<li><a href="#relocation" data-i18n="nav.reg2">Регистрация бизнеса в Узбекистане</a></li>'
for k, fn in BUILD.items():
    p = S / f"{k}.html"; s = p.read_text()
    if 'id="relocation"' in s: print(k, "already"); continue
    html, css = fn()
    i = s.index('id="solutions"'); j = s.index('</section>', i) + len('</section>')
    s = s[:j] + "\n\n  " + html + s[j:]
    s = s.replace('</style>', "\n/* relocation / registration service */\n" + css + "\n</style>", 1)
    # footer solutions list
    s = s.replace('data-i18n="dir.5">Консалтинг и исследования</a></li></ul></div>', 'data-i18n="dir.5">Консалтинг и исследования</a></li>' + FOOT_LI + '</ul></div>')
    # header nav link (skip E: no room)
    if k != "e":
        s = re.sub(r'(<li><a href="#cases" data-i18n="nav.cases">Кейсы</a></li>)', r'<li><a href="#relocation" data-i18n="nav.reg">Регистрация</a></li>\1', s, count=1)
    # footer nav (B, G) – inline lists
    s = s.replace('<li><a href="#cases" data-i18n="nav.cases">Кейсы</a></li><li><a href="#trust" data-i18n="nav.clients">Клиенты</a></li><li><a href="#faq"', '<li><a href="#cases" data-i18n="nav.cases">Кейсы</a></li><li><a href="#relocation" data-i18n="nav.reg">Регистрация</a></li><li><a href="#trust" data-i18n="nav.clients">Клиенты</a></li><li><a href="#faq"')
    # form options
    s = s.replace('<option>Консалтинг и исследования</option><option>Пока не знаю</option>', '<option>Консалтинг и исследования</option><option>Регистрация бизнеса в Узбекистане</option><option>Пока не знаю</option>')
    s = s.replace('<label><input type="radio" name="dir" value="unknown">', '<label><input type="radio" name="dir" value="reg"><span>Регистрация</span></label>\n          <label><input type="radio" name="dir" value="unknown">')
    p.write_text(s); print(k, "ok")
