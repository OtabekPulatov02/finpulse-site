const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];
for(const f of ['index','b']){const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',x=>e.push(x.message));
const t0=Date.now();await p.goto('file:///home/claude/v4/site/'+f+'.html',{waitUntil:'commit'});
for(const ms of [300,1400]){await p.waitForTimeout(ms);await p.screenshot({path:`/tmp/ld_${f}_${ms}.png`});}
await p.waitForFunction(()=>!document.getElementById('fp-loader'),{timeout:10000});console.log(f,'loader gone after',Date.now()-t0,'ms');await p.close();}
console.log(e);await b.close();})();
