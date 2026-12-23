'use strict'
const el=id=>document.getElementById(id)
const labels={questions:'题目',subjects:'科目',chapters:'章节',points:'知识点',lessons:'精讲',words:'单词',accounts:'用户'}
const escapeHtml=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const txt=value=>String(value??'').trim()
const lookup=(kind,id)=>db[kind].find(r=>r.id===id)
const pointName=id=>lookup('points',id)?.name
const subjectAt=chapter=>lookup('subjects',lookup('chapters',chapter)?.subject)?.name
const nextId=kind=>db[kind].reduce((n,r)=>Math.max(n,r.id+1),1)
const option=(v,s,chosen)=>'<option value="'+escapeHtml(v)+'" '+(String(v)===String(chosen)?'selected':'')+'>'+escapeHtml(s)+'</option>'
let db,info,kind='questions',pageNo=0,prepared=null,saving=false,version=0
function download(filename,value){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}))
 a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
}
async function boot(){
 try{
  if(!Account.online)throw Error('请在同一标签页返回学习首页，使用已验证的管理员邮箱登录，再从「我的账户」打开题库管理。')
  info=await Account.admin('overview')
  db=await Catalog.load()
  el('notice').textContent=''
  el('studio').hidden=false
  el('stats').innerHTML=[['单选题',db.questions.length],['知识点',db.points.length],['精讲课',db.lessons.length],['章节',db.chapters.length],['注册用户',info.total],['24 小时同步人数',info.active]].map(([k,n])=>'<div class="stat"><small>'+k+'</small><b>'+n+'</b></div>').join('')
  const performance=info.performance||[]
  el('accuracy').innerHTML=performance.map(row=>'<p>'+escapeHtml(row.subject)+'　'+row.correct+' / '+row.total+'　<b>'+Math.round(row.correct/row.total*100)+'%</b></p>').join('')||'<p>还没有已同步的首答记录。</p>'
  el('revision').textContent='公共内容　/　版本 '+db.rev
  select(kind)
 }catch(e){
  el('studio').hidden=true
  el('notice').textContent=/privilege|permission|42501/i.test(e.message)?'当前账户没有题库管理员权限。请检查登录邮箱和邮箱验证状态。':e.message
 }
}
function select(k){
 kind=k;pageNo=0;el('search').value=''
 el('tabs').replaceChildren(...Object.entries(labels).map(([id,name])=>{
  const b=document.createElement('button')
  b.textContent=name;b.className=id===kind?'active':''
  b.onclick=()=>select(id);return b
 }))
 el('add').hidden=['subjects','accounts'].includes(kind)
 el('add').textContent='新增'+labels[kind]
 el('filter').hidden=['subjects','words','accounts'].includes(kind)
 const subjects=new Set([...db.subjects.map(s=>s.name),...db.questions.filter(q=>q.point==null).map(q=>q.subject)])
 el('filter').innerHTML=option('','全部科目','')+[...subjects].map(s=>option(s,s)).join('')
 el('search').placeholder=kind==='accounts'?'按邮箱搜索最近 100 个账户':'搜索名称、题干、知识点或年份'
 draw()
}
function summary(k,r){
 switch(k){
 case 'questions':return [r.id,r.prompt,r.point===null?r.subject:subjectAt(lookup('points',r.point).chapter),[pointName(r.point)||'每日 5 题',r.level,r.year].filter(Boolean).join(' · ')]
 case 'subjects':return [r.id,r.name,'',db.chapters.filter(c=>c.subject===r.id).length+' 章']
 case 'chapters':return [r.id,r.title,subjectAt(r.id),db.points.filter(p=>p.chapter===r.id).length+' 个考点']
 case 'points':return [r.id,r.name,subjectAt(r.chapter),lookup('chapters',r.chapter).title]
 case 'lessons':return [r.id,r.body.title,subjectAt(lookup('points',r.id).chapter),pointName(r.id)]
 case 'words':return [r.id,r.word,r.meaning,r.example]
 case 'accounts':return [r.verified?'已验证':'待验证',r.email,r.created_at.slice(0,10),r.last_sign_in_at?.slice(0,10)||'尚未登录']
 }
}
function draw(){
 const search=el('search').value.trim().toLowerCase(),filter=el('filter').value
 const items=(kind==='accounts'?info.accounts:db[kind]).map(r=>[r,summary(kind,r)])
 .filter(([,v])=>(!filter||v[2]===filter)&&v.join(' ').toLowerCase().includes(search))
 const pages=Math.max(1,Math.ceil(items.length/15))
 pageNo=Math.min(pageNo,pages-1)
 const heads=kind==='accounts'?['状态','邮箱','注册日期','上次登录','']:kind==='words'?['编号','单词','释义','例句','']:['编号',labels[kind],'所属科目','详情','']
 el('head').innerHTML='<tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr>'
 el('rows').innerHTML=items.slice(pageNo*15,pageNo*15+15).map(([r,v])=>'<tr>'+v.map(x=>'<td>'+escapeHtml(x)+'</td>').join('')+'<td>'+(kind==='accounts'?'':'<button data-id="'+r.id+'">编辑</button>')+'</td></tr>').join('')||'<tr><td colspan="5">没有匹配的记录</td></tr>'
 el('count').textContent='共 '+items.length+' 条'
 el('page').textContent=(pageNo+1)+' / '+pages
 el('back').disabled=!pageNo;el('next').disabled=pageNo+1>=pages
}
function resetPreview(){
 version++;prepared=null;el('preview').replaceChildren();el('error').textContent='';el('publish').disabled=true
}
const field=(name,label,v='',type='text',optional=false)=>{
 const attrs=' name="'+name+'" '+(optional?'':'required')
 return '<label>'+label+(type==='area'?'<textarea'+attrs+'>'+escapeHtml(v)+'</textarea>':'<input type="'+type+'"'+attrs+' value="'+escapeHtml(v)+'">')+'</label>'
}
const dropdown=(name,label,rows,chosen)=>'<label>'+label+'<select name="'+name+'">'+rows.map(([v,s])=>option(v,s,chosen)).join('')+'</select></label>'
const lessonKeys={title:'课程标题',text:'概念讲解',rule:'解题方法',code:'公式或要点',example:'例题标题',trap:'易错点'}
function questionFields(q={}){
 const targets=[['','每日 5 题'],...db.points.map(p=>[p.id,subjectAt(p.chapter)+' · '+p.name])]
 return (q.id?'<b>'+escapeHtml(pointName(q.point)||'每日 5 题')+'</b>':dropdown('point','关联知识点',targets,''))+
 field('subject','每日题科目（关联知识点后自动匹配）',q.subject||'专业课 408','text',true)+
 field('prompt','题干',q.prompt,'area')+
 [...'ABCD'].map((letter,i)=>field(letter,'选项 '+letter+(i===3?'（星系题可留空）':''),q.choices?.[i],'text',i===3)).join('')+
 dropdown('answer','正确答案',[...'ABCD'].map(a=>[a,a]),'ABCD'[q.answer])+
 field('reason','解析',q.reason,'area')+dropdown('level','难度',['基础','强化','综合'].map(a=>[a,a]),q.level)+field('year','年份（选填）',q.year??'','number',true)
}
function editor(k,r={}){
 resetPreview()
 const fresh=r.id==null
 el('title').textContent=k==='import'?'批量导入知识点与单选题':(fresh?'新增':'编辑')+labels[k]
 let html=''
 if(k==='questions')html=questionFields(r)
 if(k==='subjects')html=field('name','科目名称',r.name)
 if(k==='chapters')html=(fresh?dropdown('subject','科目',db.subjects.map(s=>[s.id,s.name])):'')+field('title','章节名称',r.title)
 if(k==='points')html=(fresh?dropdown('chapter','章节',db.chapters.map(c=>[c.id,subjectAt(c.id)+' · '+c.title])):'')+field('name','知识点名称',r.name)+field('note','知识点摘要',r.note,'area')+(fresh?'<h3>配套首题</h3>'+questionFields({id:-1,point:-1}).replace('<b>每日 5 题</b>',''):'')
 if(k==='lessons'){
  const points=db.points.filter(p=>!lookup('lessons',p.id))
  if(fresh&&!points.length){el('notice').textContent='所有知识点都已有精讲，请先新增知识点。';return}
  html=(fresh?dropdown('point','知识点',points.map(p=>[p.id,p.name])):'<b>'+escapeHtml(pointName(r.id))+'</b>')+
  Object.entries(lessonKeys).map(([n,label])=>field(n,label,r.body?.[n],['title','example'].includes(n)?'text':'area')).join('')+
  field('frames','演示步骤（每行写「展示内容 | 步骤讲解」）',r.body?.frames.map(pair=>pair.join(' | ')).join('\n'),'area')
 }
 if(k==='words')html=(fresh?field('word','英文单词'):'<b>'+escapeHtml(r.word)+'</b>')+field('meaning','中文释义',r.meaning)+field('example','例句',r.example,'area')
 if(k==='import')html='<p>每批最多 1000 题。按题干查重，重复题跳过。填写已有知识点名称会进入对应星系，留空则加入每日 5 题。每日题需四个选项，星系题可选三个或四个。新知识点需同时填写科目、已有章节和讲解，同名知识点共用一次讲解。</p><a href="questions.xlsx" download>下载 Excel 模板</a>　<button id="json" type="button">下载 JSON 示例</button><p>Excel 答案填写 A 至 D，JSON 也可用 0 至 3 表示。请仅上传有权发布的资料。</p><input type="file" name="upload" accept=".xlsx,.json" required>'
 el('fields').innerHTML=html
 if(k==='import')el('json').onclick=()=>download('questions.json',[{subject:'操作系统',chapter:'内存管理',topic:'页内偏移换算',note:'按字节编址时，若一页有二的 n 次方字节，偏移就需要 n 位。',prompt:'页长 8 KiB，页内偏移位数是多少？',choices:['12','13','14','15'],answer:1,reason:'8 KiB 等于二的十三次方字节。',level:'基础',year:null}])
 el('edit').onsubmit=async e=>{
  e.preventDefault();resetPreview()
  const attempt=version,values=Object.fromEntries(new FormData(e.target))
  try{
   const patch=await prepare(k,r,values)
   if(attempt===version)preview(patch)
  }catch(err){if(attempt===version)el('error').textContent=err.message}
 }
 el('editor').showModal();el('editor').scrollTop=0
}
// Stage points and questions together. Nothing is sent until the reviewed patch is confirmed.
function prepareImport(list){
 const points=[],lessons=[],names=new Map(db.points.map(p=>[p.name,p]))
 const prompts=new Set(db.questions.map(q=>q.prompt.toLowerCase().trim()))
 const batch=[]
 for(const [index,q] of list.entries()){
  const normalized=txt(q.prompt).toLowerCase()
  if(normalized&&prompts.has(normalized))continue
  prompts.add(normalized)
  const name=txt(q.topic)
  if(name&&!names.has(name)){
   const chapter=db.chapters.find(c=>c.title===txt(q.chapter)&&subjectAt(c.id)===txt(q.subject))
   if(!chapter||!txt(q.note))throw Error('第 '+(index+1)+' 题 · 新知识点需填写已有科目、章节全名和知识点讲解。')
   const id=nextId('points')+points.length
   const p={id,chapter:chapter.id,position:[...db.points,...points].filter(p=>p.chapter===chapter.id).length,name,note:txt(q.note)}
   points.push(p);names.set(name,p)
   if(q.lesson){
    const body={pre:''}
    for(const key of Object.keys(lessonKeys)){
     if(!txt(q.lesson[key]))throw Error(name+' 缺少'+lessonKeys[key])
     body[key]=txt(q.lesson[key])
    }
    const frames=q.lesson.frames
    if(!Array.isArray(frames)||!frames.length||frames.some(f=>!Array.isArray(f)||f.length!==2||!f.every(v=>typeof v==='string'&&v.trim())))throw Error(name+' 的演示步骤格式有误')
    body.frames=frames
    lessons.push({id,body})
   }
  }else if(name){
   const p=names.get(name)
   if(q.lesson||txt(q.note)&&txt(q.note)!==p.note||txt(q.chapter)&&txt(q.chapter)!==lookup('chapters',p.chapter).title)
    throw Error('第 '+(index+1)+' 题 · 已有同名知识点，请检查章节或单独编辑已有讲解。')
  }
  batch.push(q)
 }
 if(!batch.length)throw Error('全部题干均已存在。')
 const patch=prepareQuestions(batch,null,null,names)
 patch.duplicates=list.length-batch.length
 if(points.length)patch.points=points
 if(lessons.length)patch.lessons=lessons
 return patch
}
function prepareQuestions(list,existing,newPoint,names){
 const slots=new Map(),seen=new Set()
 let id=nextId('questions'),duplicates=0
 for(const q of db.questions){
  slots.set(q.point,Math.max(slots.get(q.point)||0,q.slot+1))
  if(q.id!==existing?.id)seen.add(q.prompt.trim().toLowerCase())
 }
 const questions=[]
 for(const [i,row] of list.entries()){
  function reject(msg){throw Error('第 '+(i+1)+' 题 · '+msg)}
  const prompt=txt(row.prompt),reason=txt(row.reason)
  if(!prompt||!reason)reject('题干和解析不能为空')
  if(seen.has(prompt.toLowerCase())){
   if(existing||list.length===1)reject('题干已存在')
   duplicates++;continue
  }
  seen.add(prompt.toLowerCase())
  let p=newPoint
  if(!p&&existing)p=lookup('points',existing.point)
  if(!p&&!existing){
   if(txt(row.topic))p=names?.get(txt(row.topic))??db.points.find(p=>p.name===txt(row.topic))
   else if(txt(row.point))p=lookup('points',Number(row.point))
   if((txt(row.topic)||txt(row.point))&&!p)reject('找不到对应知识点，请先新增或核对名称')
  }
  const point=p?.id??null,subject=p?subjectAt(p.chapter):txt(row.subject)
  if(!subject)reject('每日题必须指定科目')
  const choices=(row.choices||[row.A,row.B,row.C,row.D]).map(txt)
  if(choices.length===4&&!choices[3])choices.pop()
  const answer=typeof row.answer==='number'?row.answer:'ABCD'.indexOf(txt(row.answer).toUpperCase())
  if(![3,4].includes(choices.length)||(!p&&choices.length!==4)||choices.some(x=>!x)||new Set(choices).size!==choices.length)reject('请检查选项数量、空值和重复选项')
  if(!Number.isInteger(answer)||answer<0||answer>=choices.length||txt(row.answer)===''||txt(row.answer).length!==1)reject('正确答案应指向有效选项')
  const level=txt(row.level)||'基础',year=txt(row.year)?Number(row.year):null
  if(!['基础','强化','综合'].includes(level))reject('难度应为基础、强化或综合')
  if(year!==null&&(!Number.isInteger(year)||year<1900||year>2100))reject('年份应在 1900 至 2100 之间')
  const slot=existing?.slot??slots.get(point)??0
  slots.set(point,slot+1)
  questions.push({id:existing?.id??id++,point,slot,subject,prompt,choices,answer,reason,level,year})
 }
 if(!questions.length)throw Error('没有可新增的题目，全部题干均已存在。')
 return {questions,duplicates}
}
async function prepare(k,r,values){
 const fresh=r.id==null
 if(k==='import')return prepareImport(await readQuestions(values.upload))
 if([...el('fields').querySelectorAll('[required]')].some(input=>!input.value.trim()))throw Error('必填字段不能只含空格。')
 const v=Object.fromEntries(Object.entries(values).map(([k,s])=>[k,txt(s)]))
 if(k==='questions')return prepareQuestions([v],fresh?null:r)
 const id=r.id??nextId(k)
 if(k==='points'){
  const chapter=r.chapter??Number(v.chapter)
  if(db.points.some(p=>p.name===v.name&&p.id!==id))throw Error('知识点名称已存在。')
  const p={id,chapter,name:v.name,note:v.note,position:r.position??db.points.filter(p=>p.chapter===chapter).length}
  return {points:[p],...fresh?prepareQuestions([v],null,p):{}}
 }
 if(k==='subjects')return {subjects:[{id,name:v.name}]}
 if(k==='chapters')return {chapters:[{id,subject:r.subject??Number(v.subject),title:v.title}]}
 if(k==='words'){
  const word=r.word||v.word
  if(!word||word in Object.prototype)throw Error('请输入有效单词。')
  return {words:[{id,word,meaning:v.meaning,example:v.example}]}
 }
 const frames=v.frames.split(/\r?\n/).map(line=>{
  const at=line.indexOf('|')
  if(at<1||!line.slice(0,at).trim()||!line.slice(at+1).trim())throw Error('每个步骤都需要展示内容、竖线和讲解。')
  return [line.slice(0,at).trim(),line.slice(at+1).trim()]
 })
 const body={...r.body,frames}
 for(const name of Object.keys(lessonKeys))body[name]=v[name]
 return {lessons:[{id:r.id??Number(v.point),body}]}
}
function preview({duplicates=0,...patch}){
 const container=el('preview')
 const changes=Object.entries(patch).flatMap(([type,rows])=>rows.map(r=>{
  if(type==='questions')return [r.subject,pointName(r.point)||patch.points?.find(p=>p.id===r.point)?.name||'每日 5 题',r.level,r.year,r.prompt,...r.choices.map((x,i)=>'ABCD'[i]+'. '+x),'答案 '+'ABCD'[r.answer],r.reason].filter(Boolean).join('　')
  return Object.values(r.body||r).flat(2).join('　')
 }))
 container.innerHTML='<b>待发布 '+changes.length+' 条，已跳过重复题 '+duplicates+' 道</b>'+changes.map(s=>'<div>'+escapeHtml(s)+'</div>').join('')
 prepared=patch;el('publish').disabled=false
 container.scrollIntoView({block:'nearest'})
}
el('publish').onclick=async()=>{
 if(!prepared||saving)return
 saving=true
 el('publish').disabled=true;el('close').disabled=true;el('validate').disabled=true
 el('fields').inert=true
 try{
  const rev=await Account.admin('publish',{expected:db.rev,patch:prepared})
  el('editor').close()
  await boot()
  if(!el('studio').hidden){
   Catalog.cacheData(db)
   el('notice').textContent='已发布至版本 '+rev+'。返回学习首页即可查看。'
  }
 }catch(e){
  el('error').textContent=e.message.includes('STALE_REVISION')?'题库已被其他页面更新，请刷新后重新编辑。':e.message.includes('duplicate')?'名称或题干已存在，请检查重复内容。':e.message
  el('publish').disabled=false
 }finally{
  saving=false;el('fields').inert=false;el('close').disabled=false;el('validate').disabled=false
 }
}
el('editor').oncancel=e=>{if(saving)e.preventDefault()}
el('close').onclick=()=>el('editor').close()
el('fields').oninput=resetPreview
el('fields').onchange=resetPreview
el('rows').onclick=e=>{if(e.target.dataset.id)editor(kind,lookup(kind,+e.target.dataset.id))}
el('add').onclick=()=>editor(kind)
el('importBtn').onclick=()=>editor('import')
el('backup').onclick=()=>download('Day100-catalog-v'+db.rev+'.json',db)
el('back').onclick=()=>{pageNo--;draw()}
el('next').onclick=()=>{pageNo++;draw()}
el('search').oninput=el('filter').onchange=()=>{pageNo=0;draw()}
boot()
