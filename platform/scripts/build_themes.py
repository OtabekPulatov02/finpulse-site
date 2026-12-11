"""Builds theme templates for the platform from the design sources in /home/claude/v4/src.
Output: themes/<slug>.html (base.css inlined, shared.js external, loader slot, no design switcher)."""
import re, pathlib, shutil
SRC = pathlib.Path('/home/claude/v4/src'); APP = pathlib.Path(__file__).resolve().parent.parent
OUT = APP / 'themes'; OUT.mkdir(exist_ok=True)
base = (SRC / 'base.css').read_text()
js = (SRC / 'shared.js').read_text()
_n = js.count('const dict = Object.assign({}, D, window.PAGE_DICT || {});')
js = js.replace('const dict = Object.assign({}, D, window.PAGE_DICT || {});', 'const dict = Object.assign({}, D, window.PAGE_DICT || {}, (window.FP_DATA && window.FP_DATA.i18n) || {});')
_a = js.index('      setTimeout(() => {\n        if (btn) { btn.disabled = false;')
_b = js.index('      }, 700);', _a) + len('      }, 700);')
js = js[:_a] + '      window.FPP.submit(f).finally(() => { if (btn) { btn.disabled = false; btn.removeAttribute("aria-busy"); } });' + js[_b:]
assert _n == 1
(APP / 'public/assets/shared.js').write_text(js)
HEAD = '''<meta name="theme-color" content="{tc}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="FinPulse"><meta property="og:locale" content="ru_RU">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/platform.css">
<!--FP:HEAD-->
'''
TC = {'a':'#F4F6F9','b':'#1C1E2A','c':'#FFFFFF','d':'#F4F6F9','e':'#FFFFFF','f':'#FFFFFF','g':'#F4F6F9','h':'#F4F6F9'}
for k in 'abcdefgh':
    h = (SRC / f'{k}.html').read_text()
    h = h.replace('/*BASE*/', base).replace(f'<!--DZ:{k}-->', '').replace('<!--JS-->', '<!--FP:DATA--><script src="/assets/shared.js"></script><script src="/assets/platform.js"></script>')
    h = re.sub(r'<header class="(nav|mast)">', r'<header class="\1" data-hdr>', h)
    h = h.replace('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' + HEAD.format(tc=TC[k]), 1)
    h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script>document.documentElement.classList.add("js")</script>', 1)
    h = re.sub(r'<body([^>]*)>', lambda m: '<body' + m.group(1) + '>\n<!--FP:LOADER-->', h, count=1)
    h = re.sub(r'(src|href)="assets/', r'\1="/assets/', h)
    h = h.replace("url(assets/", "url(/assets/").replace("url('assets/", "url('/assets/")
    # theme scripts target design-specific elements; shared blocks and inner pages may not have them, so failures stay local
    h = re.sub(r'<script>(?!window\.PAGE_DICT)(.*?)</script>', lambda m: '<script>try{' + m.group(1) + '\n}catch(e){}</script>', h, flags=re.S)
    (OUT / f'{k}.html').write_text(h)
    print('theme', k, len(h))
