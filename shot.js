const {chromium}=require('playwright');
(async()=>{const [,,file,out,w,full]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:800}});
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.screenshot({path:out,fullPage:full==='1'});await b.close();})();
