/* Register once, then let the signal / matching / GTM / buyer / sales agents reuse it. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../signal');
const model=require(path.join(root,'assets/solution-model.js'));
const registry=path.join(root,'solutions.json');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const config=read(registry),feed=read(path.join(root,'signals.json'));
const [cmd='--check',arg]=process.argv.slice(2);
const now=cmd==='--summary'&&arg?arg:new Date().toISOString();
const ids=new Set(),byId=new Map(feed.signals.map(s=>[s.id,s]));
if(cmd==='--add'){
 const c=read(arg);
 config.categories.push({...c,references:[]});
}
const summaries=[];
for(const c of config.categories){
 assert(/^[a-z][a-z0-9-]{1,48}$/.test(c.id)&&!ids.has(c.id)&&c.name&&c.description,c.id);
 ids.add(c.id);
 assert(c.markets?.length&&c.sources?.length&&Object.keys(c.products).length,c.id);
 for(const url of c.sources)assert(new URL(url).protocol==='https:');
 for(const [name,words] of Object.entries(c.products))assert(name&&words.length&&words.every(x=>typeof x==='string'&&x.trim().length>=2),name);
 const seen=new Set(),projects=new Set();
 for(const r of c.references){
   assert(!byId.has(r.id)&&!seen.has(r.id)&&['watch','case','closed'].includes(r.kind),r.id);
   assert(r.products.length&&r.products.every(x=>Object.hasOwn(c.products,x))&&r.sources.length,r.id);
   assert(r.checked&&r.checked<=model.kst(now)&&(!r.date||r.date<=r.checked),r.id);
   for(const [publisher,title,url] of r.sources)assert(publisher&&title&&new URL(url).protocol==='https:',r.id);
   if(r.channel)assert(new URL(r.channel[1]).protocol==='https:',r.id);
   seen.add(r.id);
 }
 for(const r of model.collect(feed.signals,c,now)){
   const key=[r.country,r.company,r.projectKey||r.sources[0][2]].join('|');
   assert(!projects.has(key),key); projects.add(key);
   assert(r.products.every(x=>Object.hasOwn(c.products,x))&&r.title&&r.evidence&&r.proposal&&r.actions.length===3,r.id);
   if(r.kind==='bid')assert(r.deadline&&Date.parse(r.deadline),r.id);
   if(r.live&&r.cutoff)assert(r.entryUntil&&r.cutoffName&&Date.parse(r.entryUntil)<=Date.parse(r.deadline),r.id);
 }
 summaries.push(model.summary(feed.signals,c,now));
}
for(const s of feed.signals)if(s.solution)assert(ids.has(s.solution.category),s.id);
if(cmd==='--add'){
 fs.writeFileSync(registry+'.tmp',JSON.stringify(config,null,2)+'\n');fs.renameSync(registry+'.tmp',registry);
}
if(cmd==='--research'){
 console.log(JSON.stringify(config.categories.map(c=>({id:c.id,markets:c.markets,products:c.products,sources:c.sources,
   since:model.kst(new Date(Date.parse(now)-29*864e5).toISOString()),until:model.kst(now),
   tracked:model.collect(feed.signals,c,now).map(r=>[r.id,r.projectKey,r.kind,r.cutoff||r.deadline,r.sources[0][2]])})),null,2));
}else console.log(JSON.stringify(summaries));
