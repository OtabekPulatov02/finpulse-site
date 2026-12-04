const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];
for(const f of ['index','b','c','d','e','f','g','h']){const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',x=>e.push(f+':'+x.message));p.on('console',m=>{if(m.type()==='error')e.push(f+':'+m.text())});
await p.goto('file:///home/claude/v4/deploy/'+f+'.html');await p.waitForTimeout(800);await p.evaluate(()=>scrollTo(0,3000));await p.waitForTimeout(300);
if(f==='e')await p.screenshot({path:'/tmp/dep_e.png'});await p.close();}console.log(e);await b.close();})();
