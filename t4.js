const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
const pages=['index','b','c','d','e','f','g','h'];
for(const f of pages){const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto('file:///home/claude/v4/site/'+f+'.html');await p.waitForTimeout(2200);await p.screenshot({path:'/tmp/mh_'+f+'.png'});
for(let y=0;y<16000;y+=600){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(60);}await p.waitForTimeout(700);
if('efgh'.includes(f)&&f!=='index')await p.screenshot({path:'/tmp/mf_'+f+'.png',fullPage:true});await p.close();}
// no-JS + reduced motion checks
const ctx=await b.newContext({javaScriptEnabled:false,viewport:{width:1280,height:800}});
for(const f of pages){const p=await ctx.newPage();await p.goto('file:///home/claude/v4/site/'+f+'.html');
const hid=await p.evaluate(()=>[...document.querySelectorAll('main h1,main h2,main h3,main p,footer a')].filter(e=>{const s=getComputedStyle(e);return s.opacity==='0'||s.visibility==='hidden'}).length);console.log('nojs',f,'hidden text els',hid);await p.close();}
const rm=await b.newContext({reducedMotion:'reduce',viewport:{width:1280,height:800}});
for(const f of pages){const p=await rm.newPage();await p.goto('file:///home/claude/v4/site/'+f+'.html');await p.waitForTimeout(500);
for(let y=0;y<16000;y+=800){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(30);}
const hid=await p.evaluate(()=>[...document.querySelectorAll('main h1,main h2,main h3,main p')].filter(e=>getComputedStyle(e).opacity==='0').length);console.log('reduced',f,'hidden',hid);await p.close();}
await b.close();})();
