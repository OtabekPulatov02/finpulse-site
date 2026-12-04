const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for (const [f,o] of [['index','a'],['b','b'],['c','c'],['d','d']]){const p=await b.newPage({viewport:{width:390,height:844}});
await p.goto('file:///home/claude/v4/site/'+f+'.html');await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/m'+o+'.png'});
const w=await p.evaluate(()=>document.documentElement.scrollWidth);console.log(f,'scrollW',w);await p.close();}
const p=await b.newPage({viewport:{width:1280,height:800}});await p.goto('file:///home/claude/v4/site/d.html#contact');await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/dc.png'});
await p.goto('file:///home/claude/v4/site/c.html');await p.click('.lang button[data-lang=en]');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/cen.png'});
await b.close();})();
