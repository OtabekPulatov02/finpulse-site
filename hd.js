const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const f of ['index','b','c','d','e','f','g','h']){const p=await b.newPage({viewport:{width:1280,height:800}});await p.addInitScript(()=>{try{sessionStorage.setItem('fp-seen','1')}catch(e){}});
await p.goto('file:///home/claude/v4/site/'+f+'.html');await p.waitForTimeout(900);await p.screenshot({path:'/tmp/hd_'+f+'.png',clip:{x:0,y:0,width:640,height:90}});
const ft=await p.$('footer');await ft.scrollIntoViewIfNeeded();await p.waitForTimeout(500);const bb=await ft.boundingBox();await p.screenshot({path:'/tmp/ft_'+f+'.png',clip:{x:0,y:Math.max(0,bb.y-0),width:640,height:Math.min(260,bb.height)}});await p.close();}
await b.close();})();
