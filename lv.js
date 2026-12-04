const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];
for(const f of ['b','f']){const p=await b.newPage({viewport:{width:390,height:844},isMobile:true});p.on('pageerror',x=>e.push(f+':'+x.message));
await p.goto('https://finpulse-site-ruddy.vercel.app/'+f,{waitUntil:'commit'});await p.waitForTimeout(700);await p.screenshot({path:'/tmp/lv_'+f+'.png'});
await p.waitForTimeout(2500);console.log(f,'removed',await p.evaluate(()=>!document.getElementById('fp-loader')));await p.close();}console.log(e);await b.close();})();
