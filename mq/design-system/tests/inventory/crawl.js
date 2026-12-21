const {chromium}=require('playwright');const fs=require('fs');
const reg=JSON.parse(fs.readFileSync(__dirname+'/../../_data/registry.json','utf8')).components;
const jobs=JSON.parse(fs.readFileSync(''+__dirname+'/../results/inventory/jobs.json','utf8'));
const [,,part,of]=process.argv;const out=fs.createWriteStream(__dirname+'/../results/inventory/crawl-'+part+'.jsonl');
(async()=>{const b=await chromium.launch();
for(let k=+part;k<jobs.length;k+=+of){const j=jobs[k];
 const ctx=await b.newContext({viewport:j.mob?{width:390,height:844}:{width:1440,height:900}});await ctx.route(/fonts\./,r=>r.abort());
 await ctx.addInitScript(([id,role,e])=>{try{localStorage.setItem('pulsar-maquette-v1',JSON.stringify({role,etats:{[id]:e},seen:{[id+':'+role]:1},bar:'closed'}))}catch(x){}},[j.id,j.role,j.etat]);
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',x=>errs.push(x.message));
 await pg.goto('file://'+require('path').resolve(__dirname,'../../..')+'/'+`${j.file}?role=${j.role}&etat=${j.etat}`);await pg.waitForTimeout(400);
 const r=await pg.evaluate((reg)=>{const root=document.body;const R={comps:{},classes:{},inline:0,inlineProps:{},inlineHex:0,comp:{},inputs:{},ov:document.documentElement.scrollWidth>innerWidth+1,h:[]};
  reg.forEach(c=>{let n=[];try{n=[...document.querySelectorAll(c.sel)]}catch(e){};if(!n.length)return;const m={};n.forEach(el=>c.mods.forEach(x=>{if(el.classList.contains(x))m[x]=(m[x]||0)+1;}));R.comps[c.id]={n:n.length,m};});
  const all=[...document.querySelectorAll('body *')].filter(el=>!el.closest('#mqbar,#rec,.mq'));
  all.forEach(el=>{el.classList.forEach(c=>R.classes[c]=(R.classes[c]||0)+1);const s=el.getAttribute('style');if(s&&el.closest('#page')){R.inline++;s.split(';').forEach(d=>{const p=d.split(':')[0].trim();if(p)R.inlineProps[p]=(R.inlineProps[p]||0)+1;});if(/#[0-9a-f]{3,6}\b|rgba?\(/i.test(s))R.inlineHex++;}
   if(el.tagName==='INPUT'){const t=el.type;R.inputs[t]=(R.inputs[t]||0)+1}});
  const add=(k,v)=>{R.comp[k]=R.comp[k]||{};R.comp[k][v]=(R.comp[k][v]||0)+1};
  all.slice(0,2500).forEach(el=>{const cs=getComputedStyle(el);if(el.childElementCount===0&&el.textContent.trim()){add('font-size',cs.fontSize);add('font-weight',cs.fontWeight);add('color',cs.color);}
   if(cs.backgroundColor!=='rgba(0, 0, 0, 0)')add('bg',cs.backgroundColor);if(cs.borderRadius!=='0px')add('radius',cs.borderRadius);if(cs.boxShadow!=='none')add('shadow',cs.boxShadow);
   if(cs.borderTopWidth!=='0px'&&cs.borderTopStyle!=='none')add('border',cs.borderTopWidth+' '+cs.borderTopColor);if(cs.zIndex!=='auto')add('z',cs.zIndex);if(cs.transitionDuration!=='0s')add('dur',cs.transitionDuration);
   ['paddingTop','paddingLeft','gap','marginBottom'].forEach(p=>{const v=cs[p];if(v&&v!=='0px'&&v!=='normal')add(p,v)});});
  R.h=[...document.querySelectorAll('#page h1,#page h2,#page h3')].slice(0,30).map(h=>h.tagName+':'+h.textContent.trim().slice(0,60));
  R.title=(document.querySelector('#page h1')||{}).textContent;R.denied=!!document.querySelector('.denied');
  return R;},reg);
 r.job=j;r.errs=errs;out.write(JSON.stringify(r)+'\n');await ctx.close();}
out.end();await b.close();})();
