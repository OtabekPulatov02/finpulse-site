const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];
for(const f of ['','e']){const p=await b.newPage({viewport:{width:390,height:844},isMobile:true});p.on('pageerror',x=>e.push(x.message));
await p.goto('https://finpulse-site-ruddy.vercel.app/'+f,{waitUntil:'networkidle'});await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/live_'+(f||'a')+'.png'});
await p.click('.dz2>button');await p.click('.dz2 .pop a[href="h.html"]');await p.waitForLoadState('networkidle');console.log('nav ->',p.url());await p.close();}
console.log(e);await b.close();})();
