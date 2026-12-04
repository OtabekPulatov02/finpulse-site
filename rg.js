const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];
for(const [w,h] of [[1440,900],[390,844]])for(const f of ['index','b','c','d','e','f','g','h']){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',x=>e.push(f+':'+x.message));
await p.addInitScript(()=>{try{sessionStorage.setItem('fp-seen','1')}catch(e){}});
await p.goto('file:///home/claude/v4/site/'+f+'.html');await p.waitForTimeout(700);
await p.evaluate(()=>{document.querySelectorAll('.rv').forEach(x=>x.classList.add('in'))});
const s=await p.$('#relocation');await s.scrollIntoViewIfNeeded();await p.waitForTimeout(500);
await s.screenshot({path:`/tmp/rg_${w}_${f}.png`});const sw=await p.evaluate(()=>document.documentElement.scrollWidth);if(sw>w)e.push(f+' overflow '+w+' '+sw);await p.close();}
console.log(e);await b.close();})();
