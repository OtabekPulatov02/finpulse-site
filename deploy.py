import re,pathlib,shutil,subprocess,json
R=pathlib.Path('/home/claude/v4');S=R/'site';D=R/'deploy'
shutil.rmtree(D,ignore_errors=True);(D/'assets').mkdir(parents=True)
base=(R/'src/base.css').read_text();js=(R/'src/shared.js').read_text()
(D/'tmp.css').write_text(base);(D/'tmp.js').write_text(js)
css=re.sub(r'/\*.*?\*/','',base,flags=re.S);css=re.sub(r'\s+',' ',css);css=re.sub(r'\s*([{};:,>])\s*',r'\1',css).replace(';}','}');(D/'assets/shared.css').write_text(css)
subprocess.run(['/tmp/node_modules/.bin/terser',str(D/'tmp.js'),'-c','-m','-o',str(D/'assets/shared.js')],check=True)
(D/'tmp.css').unlink();(D/'tmp.js').unlink()
for f in S.glob('*.html'):
  h=f.read_text()
  assert base in h and js in h, f
  h=h.replace(base,'').replace('<script>'+js+'</script>','<script src="assets/shared.js"></script>')
  h=h.replace('<style>','<link rel="stylesheet" href="assets/shared.css">\n<style>',1)
  (D/f.name).write_text(h)
for f in (S/'assets').iterdir(): shutil.copy(f,D/'assets'/f.name)
