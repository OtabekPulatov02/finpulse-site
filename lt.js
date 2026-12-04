const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];
for(const f of ['index','b','h']){const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',x=>e.push(f+':'+x.message));
await p.goto('file:///home/claude/v4/site/'+f+'.html',{waitUntil:'commit'});await p.waitForTimeout(350);await p.screenshot({path:'/tmp/lo_'+f+'.png'});
await p.waitForTimeout(1800);const gone=await p.evaluate(()=>!document.getElementById('fp-loader'));console.log(f,'loader removed:',gone);await p.close();}
console.log(e);await b.close();})();
