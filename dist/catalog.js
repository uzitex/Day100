const Catalog=(()=>{
 const cache='day100-public:'+cloud.url
 let status='内置题库'
 function notice(msg){
  status=msg
  const el=document.getElementById('catalogStatus')
  if(el)el.textContent=msg
 }
 async function load(known=-1){
  const res=await fetch(cloud.url+'/rest/v1/rpc/day100_catalog',{
   method:'POST',headers:{apikey:cloud.publishableKey,'Content-Type':'application/json'},
   body:JSON.stringify({known}),signal:AbortSignal.timeout(15000)
  })
  if(!res.ok)throw Error('题库读取失败，请确认网络后重试。')
  const data=await res.json()
  if(!data.rev)throw Error('公共题库尚未初始化。')
  return data
 }
 // Build a complete replacement before switching the live site. Never execute imported markup.
 function hydrate(data,{sections,courses,topics,units,indexByName}){
  const chapters=new Map(),questions=new Map(),notes=new Map(data.lessons.map(l=>[l.id,l.body]))
  for(const s of data.subjects)courses[s.id]=esc(s.name)
  for(const c of data.chapters)chapters.set(c.id,{course:c.subject,title:esc(c.title),ids:[]})
  for(const q of data.questions){
   if(q.point===null)continue
   const a=q.choices.map(esc)
   if(!questions.has(q.point))questions.set(q.point,[])
   questions.get(q.point)[q.slot]=[esc(q.prompt),a[0],a[1],a[2],q.answer,esc(q.reason),a[3],esc(q.level)]
  }
  units.clear()
  for(const p of [...data.points].sort((a,b)=>a.position-b.position)){
   const ch=chapters.get(p.chapter),[first,...qs]=questions.get(p.id)
   ch.ids.push(p.id)
   indexByName.set(esc(p.name),p.id)
   topics[p.id]=[esc(p.name),esc(p.note),...first]
   const b=notes.get(p.id)
   if(b||qs.length){
    const unit={qs,title:esc(p.name),text:esc(p.note),code:'',frames:[]}
    if(b){
     for(const k of ['pre','title','text','rule','trap','example'])unit[k]=esc(b[k]||'')
     unit.code=b.code||''
     unit.frames=b.frames.map(pair=>pair.map(esc))
    }
    units.set(p.id,unit)
   }
  }
  sections.splice(0,sections.length,...[...chapters.values()].filter(c=>c.ids.length))
 }
 function install(data){
  const replacement=createStars(data)
  Stars.stop()
  Stars=replacement
  for(const q of data.questions)if(q.point===null){
   const key=q.slot<30?q.slot:-q.id
   bank[key]=[q.subject,q.prompt,q.choices,q.answer,q.reason]
  }
  Words.update(data.words)
 }
 function cacheData(data){
  try{localStorage.setItem(cache,JSON.stringify(data));return true}catch{return false}
 }
 async function start(){
  if(!cloud.url||!cloud.publishableKey||(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('local')))return
  let known=-1
  try{
   const saved=JSON.parse(localStorage.getItem(cache))
   if(saved){install(saved);known=saved.rev;notice('缓存题库 v'+known)}
  }catch{notice('内置题库')}
  try{
   const fresh=await load(known)
   if(fresh.rev!==known){
    if(page!==0||document.querySelector('dialog[open]')){
     if(cacheData(fresh))notice('题库已更新，刷新后使用')
     else notice('新题库可用，请回首页刷新')
     return
    }
    install(fresh);cacheData(fresh)
   }
   notice('云端题库 v'+fresh.rev)
   if(page===0&&!document.querySelector('dialog[open]'))render()
  }catch{notice(known>0?'离线缓存 v'+known:'离线 · 内置题库')}
 }
 return {start,load,hydrate,cacheData,get status(){return status}}
})()
