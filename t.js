const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
for(const f of ['index','b','c','d']){await p.goto('file:///home/claude/v4/site/'+f+'.html');await p.waitForTimeout(900);}
await p.goto('file:///home/claude/v4/site/index.html');await p.waitForTimeout(800);
await p.click('.burger');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/menu.png'});
await p.click('.burger');await p.mouse.wheel(0,2400);await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/ascroll.png'});
await p.click('.dz2>button');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/dz.png'});
console.log(errs);await b.close();})();
