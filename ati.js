const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:180,height:180}});
await p.goto('file:///home/claude/v4/assets/favicon.svg');await p.screenshot({path:'/home/claude/v4/assets/apple-touch-icon.png',omitBackground:true});await b.close();})();
