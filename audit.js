const {chromium}=require('playwright');const fs=require('fs');
const axe=fs.readFileSync('/tmp/node_modules/axe-core/axe.min.js','utf8');
const pages=['index','b','c','d','e','f','g','h'];const widths=[320,375,768,1024,1440,1920];
(async()=>{const b=await chromium.launch();const out={};
for(const f of pages){out[f]={overflow:{},axe:null,errors:[],tap:[],lcp:null,fonts:null};
 for(const w of widths){const p=await b.newPage({viewport:{width:w,height:w<768?800:900}});
  p.on('pageerror',e=>out[f].errors.push(e.message));
  await p.goto('file:///home/claude/v4/site/'+f+'.html');await p.waitForTimeout(600);
  for(let y=0;y<14000;y+=800){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(40);}
  await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const bad=[];
    document.querySelectorAll('main *, footer *, header *').forEach(el=>{const cs=getComputedStyle(el);if(cs.position==='fixed')return;const r=el.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)){let a=el;let clip=false;while(a&&a!==document.body){const o=getComputedStyle(a).overflowX;if(['auto','hidden','scroll','clip'].includes(o)&&a!==el){clip=true;break}a=a.parentElement}if(!clip)bad.push(el.tagName+'.'+[...el.classList].join('.')+' '+Math.round(r.left)+'..'+Math.round(r.right))}});
    const sw=document.documentElement.scrollWidth;
    const tap=[];if(W<=375)document.querySelectorAll('a,button,input,select,textarea,summary').forEach(el=>{const r=el.getBoundingClientRect();const cs=getComputedStyle(el);if(r.width&&r.height&&cs.visibility!=='hidden'&&r.height<40&&!el.closest('footer')&&!el.closest('.sheet')&&!el.closest('.dz2 .pop'))tap.push((el.textContent||el.getAttribute('aria-label')||el.tagName).trim().slice(0,30)+' '+Math.round(r.width)+'x'+Math.round(r.height))});
    return {sw,W,bad:bad.slice(0,8),tap:tap.slice(0,10)}});
  out[f].overflow[w]={sw:r.sw,W:r.W,bad:r.bad};if(w===375)out[f].tap=r.tap;
  if(w===1440){await p.evaluate(()=>scrollTo(0,0));await p.addScriptTag({content:axe});
    out[f].axe=await p.evaluate(async()=>{const res=await axe.run(document,{runOnly:['wcag2a','wcag2aa','best-practice']});return res.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,2).map(n=>n.target.join(' ')+' :: '+(n.failureSummary||'').slice(0,120))}))});
    out[f].fonts=await p.evaluate(()=>[...document.fonts].filter(x=>x.status==='loaded').map(x=>x.family+' '+x.weight).filter((v,i,a)=>a.indexOf(v)===i));}
  await p.close();}}
fs.writeFileSync('/tmp/audit.json',JSON.stringify(out,null,1));await b.close();})();
