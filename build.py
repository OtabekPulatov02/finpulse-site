import re,pathlib,shutil,json
R=pathlib.Path('/home/claude/v4');S=R/'src';O=R/'site'
base=(S/'base.css').read_text();js=(S/'shared.js').read_text()
pages=[('a','index.html','Кабинет','Строго по брендбуку'),('b','b.html','Обсидиан','Тёмный, поток данных'),('c','c.html','Атлас','Журнальный, фото'),('d','d.html','Импульс','Красное поле'),
 ('e','e.html','Ведомость','Таблица, живые расчёты'),('f','f.html','Пульс','Кардиограмма, стек карточек'),('g','g.html','Кинетика','Швейцарская сетка'),('h','h.html','Стекло','Glass и бенто')]
CH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>'
def dz(cur):
  letter=dict((k,k.upper()) for k,*_ in pages)
  links=''.join(f'<a href="{f}"'+(' aria-current="page"' if k==cur else '')+f'><b>{k.upper()}</b><span>{n}</span><small>{d}</small></a>' for k,f,n,d in pages)
  name=[n for k,f,n,d in pages if k==cur][0]
  return f'<div class="dz2"><button type="button" aria-expanded="false" aria-controls="dz-pop">Вариант {cur.upper()}: {name} {CH}</button><nav class="pop" id="dz-pop" aria-label="Варианты дизайна">{links}</nav></div>'
HEAD='''<meta name="theme-color" content="{tc}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="FinPulse"><meta property="og:locale" content="ru_RU">
<meta property="og:title" content="FinPulse: данные, автоматизация и финтех"><meta property="og:description" content="Дата-аналитика, автоматизация бизнес-процессов и финтех-решения. Финансы и бухгалтерия на автомате, с ИИ-ассистентами.">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"Organization","name":"FinPulse","description":"Данные, автоматизация бизнес-процессов и финтех-решения","areaServed":"UZ","address":{{"@type":"PostalAddress","addressLocality":"Ташкент","addressCountry":"UZ"}}}}</script>
'''
TC={'a':'#F4F6F9','b':'#1C1E2A','c':'#FFFFFF','d':'#F4F6F9','e':'#FFFFFF','f':'#FFFFFF','g':'#F4F6F9','h':'#F4F6F9'}
shutil.copytree(R/'assets',O/'assets',dirs_exist_ok=True)
for k,f,n,d in pages:
  p=S/f'{k}.html'
  if not p.exists(): continue
  h=p.read_text()
  h=h.replace('/*BASE*/',base).replace(f'<!--DZ:{k}-->',dz(k)).replace('<!--JS-->','<script>'+js+'</script>')
  h=re.sub(r'<header class="(nav|mast)">',r'<header class="\1" data-hdr>',h)
  h=h.replace('<meta name="viewport" content="width=device-width, initial-scale=1">','<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'+HEAD.format(tc=TC[k]),1)
  th='light' if k=='b' else 'dark'
  h=h.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<script>document.documentElement.classList.add("js")</script>',1)
  h=re.sub(r'<body([^>]*)>',lambda m:'<body'+m.group(1)+'>\n<div id="fp-loader" data-theme="'+th+'" role="status" aria-live="polite" aria-busy="true" aria-label="Загрузка страницы"><i aria-hidden="true"></i></div><script src="assets/loader.js"></script>',h,count=1)
  (O/f).write_text(h);print('built',f)
