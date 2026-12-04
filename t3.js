const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:320,height:800}});
await p.goto('file:///home/claude/v4/site/index.html');await p.waitForTimeout(500);
console.log(await p.evaluate(()=>[...document.querySelectorAll('a:not([class])')].filter(a=>a.getBoundingClientRect().right>321).map(a=>a.outerHTML.slice(0,120)+' | '+a.parentElement.className)));await b.close();})();
