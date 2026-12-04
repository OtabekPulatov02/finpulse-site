const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const f of ['e','f','g','h']){const p=await b.newPage({viewport:{width:1440,height:900}});
p.on('pageerror',e=>errs.push(f+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(f+': '+m.text())});
await p.goto('file:///home/claude/v4/site/'+f+'.html');await p.waitForTimeout(3500);await p.screenshot({path:'/tmp/'+f+'1.png'});
// scroll through to trigger reveals
for(let y=0;y<20000;y+=700){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(120);}
await p.waitForTimeout(800);await p.screenshot({path:'/tmp/'+f+'f.png',fullPage:true});await p.close();}
console.log(errs);await b.close();})();
