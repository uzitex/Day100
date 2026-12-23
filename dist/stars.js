function createStars(catalog){
const units=new Map()
const courses=['数据结构','计算机组成原理','操作系统','计算机网络','英语二','数学二','政治']
const topics=[
 ['栈','后进先出，入栈和出栈都在栈顶进行。','依次压入 2、5、8，弹出两次后栈顶是？','2','5','8',0,'先弹出 8，再弹出 5，只剩 2。'],
 ['循环队列','牺牲一个存储单元时，队尾的下一格是队头就表示队满。','数组长度 8，牺牲一格，最多存几个元素？','6','7','8',1,'保留一格区分队满和队空，容量为 8 − 1。'],
 ['二叉树','非空二叉树的叶子数等于度为 2 的结点数加 1。','有 6 个度为 2 的结点，叶子有几个？','5','6','7',2,'总边数既是结点数减一，也是各结点度数之和。两式相减得到 6 + 1。'],
 ['图的遍历','广度优先搜索按距离逐层扩展。','BFS 通常用什么保存待访问结点？','栈','队列','堆',1,'先发现的结点先扩展，符合先进先出。'],
 ['Cache 映射','直接映射时，行号等于主存块号对 Cache 行数取余。','4 行 Cache 从 0 编号，块 13 映射到哪一行？','0','1','3',1,'13 = 3 × 4 + 1，余数是 1。'],
 ['补码','n 位补码整数范围为 −2ⁿ⁻¹ 到 2ⁿ⁻¹ − 1。','8 位补码最小值是？','−128','−127','−255',0,'10000000 的最高位权值是 −128。'],
 ['地址空间','按字节编址时，每个地址对应一个字节。','16 位地址最多寻址多少字节？','16 KiB','32 KiB','64 KiB',2,'2¹⁶ = 65536 字节，即 64 KiB。'],
 ['流水线','理想流水线填满后，每个周期完成一条指令。','5 级等时流水线无停顿，执行 8 条指令需要几个周期？','8','12','40',1,'首条用 5 个周期，后续 7 条再用 7 个周期。'],
 ['页面置换','FIFO 淘汰最早装入的页。LRU 淘汰最久没有访问的页。','3 个空页框依次访问 1、2、3、1、4，LRU 淘汰谁？','1','2','3',1,'第 4 次访问刷新了 1 的使用时间，2 最久未用。'],
 ['进程调度','时间片轮转让就绪进程轮流占用 CPU。','时间片用完，进程仍可运行，转入什么状态？','阻塞','终止','就绪',2,'它只是在等待 CPU，没有等待其他事件。'],
 ['死锁','破坏任一死锁必要条件即可预防死锁。','统一按资源编号递增申请，破坏了哪一条件？','循环等待','互斥','不可剥夺',0,'等待链沿编号严格递增，无法形成环。'],
 ['分页','页内偏移在地址转换中保持不变。','按字节编址，4 KiB 页的偏移占几位？','10','12','14',1,'4096 = 2¹²，需要 12 位区分页内字节。'],
 ['累计确认','TCP 的 ACK 号表示期待收到的下一个字节序号。','从序号 100 开始连续收到 20 字节，无缺口，下一 ACK 是？','119','120','121',1,'数据覆盖 100 到 119，下一个是 120。'],
 ['子网划分','IPv4 地址共 32 位，前缀以外是主机位。','一个 /26 子网共有几个地址（含网络与广播地址）？','26','62','64',2,'剩 6 位，共 2⁶ 个地址。'],
 ['分组转发','路由器在匹配项中选择最长前缀。','目的地址同时匹配以下三项，选哪条？','/24','/16','/0',0,'/24 的匹配位数最多。'],
 ['传输时延','发送时延等于分组比特数除以链路速率。','1000 字节通过 1 Mbit/s 链路，发送时延为？','1 ms','8 ms','80 ms',1,'8000 bit ÷ 10⁶ bit/s = 0.008 s。']
]
function read(){
 const d=JSON.parse(studyStore.dayStars1||'{}')
 for(const [id,r] of Object.entries(d)){
  if(topics[id]&&r.ok&&Object.keys(results(id,r)).length<totalFor(id)){
   if(!r.parts)r.parts=results(id,r)
   r.ok=null
  }
 }
 return d
}
let selected=0, answer=null, timer, step=0, lab=0
const defaults=['2 5 8 - - 6','0 1 4 1 8 4','1 2 3 1 4 2 5','0 2 1 4 3 5']
const sequences=defaults.slice()
const policies=['FIFO','LRU','CLOCK','OPT']
let policy=0,labOrigin=null
function record(i,patch){
 const data=read()
 data.last=i
 data.resume??={}
 const subject=group(i).course
 data.resume[domain(subject)]=i
 if(subject<4)data.resume['course'+subject]=i
 data[i]={...data[i],date:key(),...patch}
 studyStore.dayStars1=JSON.stringify(data)
}
const status=r=>r?.ok===true?'已点亮':r?.ok===false?'待复习':r?'学习中':'未探索'
function memory(){
 const d=read(), i=topics[d.last]?d.last:undefined, r=d[i]
 const retry=r?(idsFor(domain(group(i).course)).find(n=>d[n]?.ok===false)??-1):-1
 const list=r?idsFor(domain(group(i).course)):route
 const tail=list.indexOf(i)+1
 const next=retry>=0?retry:r?.ok?[...list.slice(tail),...list.slice(0,tail)].find(n=>!d[n]?.ok)??-1:i??route[0]
 const msg=!r?'从知识星系开始，选一个考点做道题吧。':
 `${r.date===key()?'今天':r.date}我们${r.ok?'点亮了':r.lab?'做过实验，学到了':'学到了'}「${topics[i][0]}」。${retry>=0?'再试试「'+topics[retry][0]+'」吧，上次这题没答对。':next<0?'本科目考点都点亮了！':r.ok?'下一站，'+topics[next][0]+'。':'接着来做一道小测吧。'}`
 return `<section class="memo"><div class="tiny">${figure(progress().i)}</div><div><b>小言 · 学习记忆</b><div>${esc(msg)}</div></div><button onclick="Stars.open(${next<0?0:next})">${retry>=0?'重练错题':r?'回到地图':'探索地图'} →</button></section>`
}
let space=true,testing=false,part=0,stepDemo=0
const unit=i=>units.get(Number(i))
const totalFor=i=>1+(unit(i)?.qs.length||0)
const questionAt=(i,k)=>k?[...topics[i].slice(0,2),...unit(i).qs[k-1]]:topics[i]
function results(i,r){
 if(r?.parts)return r.parts
 return r?.tries?{0:{ok:r.ok,tries:r.tries,missed:r.missed,attemptDate:r.attemptDate||r.date}}:{}
}
// 旧版只保存最近一次作答，重练过的题无法还原首答日期和结果。
function firstAttempt(r){
 if(r.first)return r.first
 if(r.tries===1 && r.attemptDate && typeof r.ok==='boolean')
  return {date:r.attemptDate,ok:r.ok}
}
function firstAnswers408(){
 const data=read(),answers=[]
 for(const id of idsFor(0)){
  if(!data[id])continue
  for(const part of Object.values(results(id,data[id]))){
   const first=firstAttempt(part)
   if(first)answers.push(first)
  }
 }
 return answers
}
function demo(){
 const f=unit(selected).frames
 return `<div class="cells">${f[stepDemo][0].split(' ').map(t=>`<span>${t}</span>`).join('')}</div>
 <p aria-live="polite">${f[stepDemo][1]}</p><div class="row"><button onclick="Stars.move(-1)" ${stepDemo?'':'disabled'}>上一步</button><small>${stepDemo+1} / ${f.length}</small><button class="soft" onclick="Stars.move(1)">${stepDemo===f.length-1?'重播':'下一步'}</button></div>`
}
function chapter(c){
 const parts=results(selected,read()[selected])
 const missed=Object.values(parts).some(r=>r.ok===false)
 const passed=Object.values(parts).filter(r=>r.ok).length
 const subject=group(selected).course
 const lessonIds=courseSequence(subject)
 const current=lessonIds.indexOf(selected),follow=lessonIds[current+1]
 const prev=(subject===0?indexByName.get(c.pre):null)??lessonIds[current-1]
 const levels=[topics[selected][9]||'基础',...c.qs.map((q,i)=>q[7]||['基础','强化','综合'][i]||'练习')]
 return `<div class="row"><small>专项答对 ${passed} / ${levels.length}</small><progress max="${levels.length}" value="${passed}"></progress></div><div class="courseBar"><button class="${testing?'soft':'primary'}" onclick="Stars.open(${selected})">课程讲解</button>${levels.map((level,k)=>`<button class="${testing&&part===k?'primary':'soft'}" onclick="Stars.retry(${selected},${k})">${level} ${k+1}${parts[k]?.ok?' ✓':parts[k]?' ×':''}</button>`).join('')}</div>
 <div class="links408">${selected===lessonIds[0]?courses[subject]+' · 起点':`<b>${subject!==0?'上一课':missed?'小言建议回看':'前置知识'}</b><button onclick="Stars.open(${prev})">${topics[prev][0]} ↗</button>`}${follow!=null?`<button onclick="Stars.open(${follow})">下一课 · ${topics[follow][0]} →</button>`:''}</div>
 ${testing?'':!c.frames.length?`<p>${c.text}</p>`:`<h3>${c.title}</h3><p>${c.text}</p><p>${c.rule}</p><pre>${esc(c.code)}</pre><div class="case408"><b>例题 · ${c.example}</b><div id="demo408">${demo()}</div></div><p><b>易错点　</b>${c.trap}</p>`}`
}
function open(i){
 testing=false;part=0;stepDemo=0
 activate(group(i).course)
 if(space)galaxy.locate(i)
 if(filter||onlyWrong){filter='';onlyWrong=false}
 selected=i;answer=null;record(i,{});page=4
 course=group(i).course
 render();lesson()
}
function check(n){
 answer=n
 const old=read()[selected]
 const ok=n===questionAt(selected,part)[6]
 const parts=results(selected,old),prev=parts[part]
 const first=prev?firstAttempt(prev):{date:key(),ok}
 parts[part]={first,ok,missed:!ok||prev?.missed||prev?.ok===false,attemptDate:key(),tries:(prev?.tries||0)+1}
 const state={parts,attemptDate:key(),tries:(old?.tries||0)+1}
 if(!ok||Object.values(parts).some(r=>!r.ok))state.ok=false
 else if(Object.keys(parts).length===totalFor(selected))state.ok=true;else state.ok=null
 record(selected,state)
 render()
 if(page===3)retryAfterAnswer()
 else lesson()
}
function retryAfterAnswer(){
 app.insertAdjacentHTML('beforeend','<dialog id="lesson408" aria-labelledby="lessonName"></dialog>')
 lesson()
}
const sections=[],indexByName=new Map()
for(const line of [course408,english2,math2,politics].map(s=>s.trim()).join('\n').split(/\r?\n/)){
 if(line.startsWith('#')){
  sections.push({course:+line[1],title:line.slice(3),ids:[]})
  continue
 }
 let id=Number(line)
 if(line.includes('|')){
  const fields=line.split('|')
  const fixed=fields.length===6?Number(fields.shift()):null
  const [name,note,question,choices,reason]=fields
  const options=choices.split('/')
  const position=Array.from(question).reduce((a,c)=>a+c.charCodeAt(0),0)%3
  options.splice(position,0,options.shift())
  id=fixed??topics.length
  if(topics[id]||options.length!==3||!name||!question)throw Error('考点数据错误 '+id)
  topics[id]=[name,note,question,...options,position,reason||note]
 }
 sections.at(-1).ids.push(id)
 indexByName.set(topics[id][0],id)
}
// END LOCAL TOPICS
for(const [name,id] of indexByName)if(Object.hasOwn(lessons,name))units.set(id,lessons[name])
if(catalog)Catalog.hydrate(catalog,{sections,courses,topics,units,indexByName})
const last=read().last
if(topics[last])selected=last
const route=sections.flatMap(s=>s.ids)
const group=id=>sections.find(s=>s.ids.includes(id))
const bridges=[
 ['栈','表达式求值','过程调用','上下文切换','进程调度','时间片轮转'],
 ['地址空间','分页','虚拟存储与 TLB','请求分页','页面置换','FIFO','LRU','CLOCK','OPT'],
 ['Cache 映射','组相联','写策略','多处理器','多核调度'],
 ['图的遍历','最短路径','OSPF','分组转发','路由器与 SDN'],
 ['循环队列','缓冲管理','生产者消费者','信号量与 PV','死锁','银行家算法'],
 ['邻接矩阵','邻接表','单链表','散列表','以太网交换'],
 ['二叉树','堆排序','哈夫曼树','树的遍历','二叉排序树','AVL 树','红黑树','B 树与 B+ 树','目录与索引结点'],
 ['I/O 接口','中断响应','中断与异常','系统调用','软件层次','DMA'],
 ['停止等待','后退 N 帧','累计确认','可靠传输','流量控制','拥塞控制'],
 ['网络组成','DNS','TCP 连接管理','HTTP 与 Web'],
 ['图的遍历','链队列','时间片轮转','FCFS','FIFO'],
 ['内存映射文件','请求分页','物理分配','磁盘调度'],
 ['系统结构','机器层次','指令格式','指令周期','流水线','流水线冲突'],
 ['补码','符号扩展','加法与溢出','数据通路'],
 ['子网划分','分组转发','ARP','以太网交换','VLAN 与无线局域网']
].map(path=>path.map(n=>indexByName.get(n)).filter(n=>n!=null))
bridges.push(
 [1001,1002,1004,1015,1019,1027],[1005,1008,1009,1012,1030],[1011,1013,1021,1026,1029],
 [1017,1022,1024,1025,1040],[1018,1020,1023,1038,1039],[1031,1032,1033,1034],[1035,1036,1037,1038],
 [2001,2003,2005,2007,2009,2010,2011],[2006,2018,2019,2022],[2012,2013,2015,2024],
 [2008,2016,2017,2020,2021,2023,2042],[2025,2026,2027,2028,2031,2032],
 [2033,2034,2035,2036],[2037,2038,2039,2040,2041],[2029,2030,2043,2044],
 [2045,2046,2048,2050,2056],[2047,2049,2051,2052,2054,2055],
 [2053,2057,2058,2059,2060,2061,2062])
bridges.push([3001,3005,3006,3018,3019],[3002,3003,3004,3007,3008,3024,3025],[3009,3010,3011,3012,3013],[3014,3015,3016,3017,3020,3021,3022,3023],[3025,3026,3027,3030],[3028,3029,3030])
const domain=k=>k<4?0:k
const subjects=[0,4,5,6]
const subjectName=k=>k===0?'408':courses[k]
const courseSequence=k=>sections.filter(s=>s.course===k).flatMap(s=>s.ids)
const idsFor=k=>route.filter(i=>domain(group(i).course)===k)
const skies=new Map(subjects.map(k=>[k,createGalaxy(sections.filter(s=>domain(s.course)===k),bridges.filter(path=>domain(group(path[0]).course)===k),topics,open,subjectName(k))]))
let galaxy=skies.get(domain(group(selected).course))
lab=group(selected).course<4?group(selected).course:0
function activate(k){
 const target=skies.get(domain(k))
 if(target!==galaxy){galaxy.detach();galaxy=target}
 course=k
}
function choose(k){
 activate(k);filter='';onlyWrong=false;galaxy.reset();render()
}
let reviewFilter=-1
function review(wrong=false){
 const d=read()
 const ids=route.flatMap(i=>Object.entries(results(i,d[i])).filter(([k,r])=>+k<totalFor(i)&&(!wrong||r.missed||!r.ok)).map(([k,r])=>({i,k:+k,...r})))
 ids.sort((a,b)=>Number(a.ok)-Number(b.ok)||(b.attemptDate||'').localeCompare(a.attemptDate||''))
 if(!ids.length)return wrong?'':'<article>在知识星系完成练习后，题目会出现在这里。</article>'
 const shown=ids.filter(({i})=>reviewFilter===-1||domain(group(i).course)===reviewFilter)
 const tabs=`<div class="labTools">${[-1,...subjects].map(k=>`<button class="${k===reviewFilter?'primary':'soft'}" onclick="Stars.filterReview(${k})">${k===-1?'全部':subjectName(k)}</button>`).join('')}</div>`
 return tabs+`<h3>星系${wrong?'错题':'复习'} · ${shown.length} 题</h3>`+shown.map(({i,k,ok,attemptDate})=>`<article><small>${courses[group(i).course]} · ${topics[i][0]} · ${ok?'已答对':'待巩固'} · ${attemptDate}</small><h3>${questionAt(i,k)[2]}</h3><button class="soft" onclick="Stars.retry(${i},${k})">重新练习 →</button></article>`).join('')
}
function retry(i,k=0){
 part=k
 selected=i;answer=null;testing=true
 if(!document.getElementById('lesson408'))app.insertAdjacentHTML('beforeend','<dialog id="lesson408" aria-labelledby="lessonName"></dialog>')
 lesson()
}
function mount(){const sky=document.querySelector('.cosmos');if(sky)sky.hidden=!!filter.trim()||onlyWrong;galaxy.mount(read())}
let course=group(selected).course, filter='', onlyWrong=false
const palette=['#1267cf','#6553be','#087a70','#b55716','#ac3878','#396395','#08789a','#52672f']
function change(k){
 if(space)galaxy.subject(k);course=k;filter='';onlyWrong=false;page=4;render()
}
function search(value){
 filter=value
 const roadEl=document.getElementById('road408')
 roadEl.hidden=space&&!filter.trim()&&!onlyWrong
 roadEl.innerHTML=roadEl.hidden?'':road(read())
 const sky=document.querySelector('.cosmos')
 if(sky)sky.hidden=!roadEl.hidden
}
function road(d){
 const hit=i=>(!onlyWrong||(domain(group(i).course)===domain(course)&&d[i]?.ok===false))&&(group(i).title+topics[i][0]+topics[i][1]).toLowerCase().includes(filter.trim().toLowerCase())
 const all=filter.trim()||onlyWrong
 return sections.map((s,n)=>{
  if(!all&&s.course!==course)return ''
  const ids=s.ids.filter(hit)
  if(!ids.length)return ''
  const pos=sections.filter(x=>x.course===s.course).indexOf(s)
  return `<section class="block408" style="--ink:${palette[pos%palette.length]}"><div class="line"><b>${all?courses[s.course]+' · ':''}${String(pos+1).padStart(2,'0')}　${s.title}</b><small>${s.ids.filter(i=>d[i]?.ok).length} / ${s.ids.length}</small></div><div class="keys408">${ids.map(i=>`<button data-topic="${i}" title="${status(d[i])}" onclick="Stars.open(${i})">${d[i]?.ok?'✓ ':d[i]?.ok===false?'! ':d[i]?'◉ ':''}${topics[i][0]}</button>`).join('')}</div></section>`
 }).join('')||'<p>没有匹配的考点，可以换个关键词或关闭错题筛选。</p>'
}
function paths408(){
 const paths=bridges.filter(path=>path.some(id=>group(id).course===course))
 const entry=[0,12,1,3][course]
 const row=path=>'<div class="path408">'+path.map(i=>`<button style="--accent:${palette[group(i).course]}" onclick="Stars.open(${i})"><small>${courses[group(i).course]}</small>${topics[i][0]}</button>`).join('<span>→</span>')+'</div>'
 return '<section class="paths408"><b>知识串联</b>'+row(bridges[entry]||paths[0])+'<details><summary>展开其他关联路线</summary>'+paths.filter(path=>path!==(bridges[entry]||paths[0])).map(row).join('')+'</details></section>'
}
function map(){
 const d=read(),active=domain(course),ids=idsFor(active)
 const chapters=sections.filter(s=>s.course===course)
 const courseIds=chapters.flatMap(s=>s.ids)
 const resume=[d.resume?.['course'+course],d.resume?.[active],d.last].find(i=>courseIds.includes(i))
  ??courseIds.filter(i=>d[i]).sort((a,b)=>(d[b].date||'').localeCompare(d[a].date||''))[0]
 return `<div class="stellarHead"><button class="soft" onclick="Stars.switchMap()">${space?'☷ 章节地图':'✦ 知识星系'}</button><b>已点亮 ${ids.filter(i=>d[i]?.ok).length} / ${ids.length}</b></div>
 <div class="subjectTabs">${subjects.map(k=>{
 const set=idsFor(k),done=set.filter(i=>d[i]?.ok).length
 return `<button aria-pressed="${active===k}" onclick="Stars.choose(${k})"><b>${subjectName(k)}</b><small>${done} / ${set.length}</small><progress value="${done}" max="${set.length}"></progress></button>`
 }).join('')}</div>
 ${active?`<div class="subjectNote">${active===6?'政治 · 马原、史纲、毛中特、习思想、思法、形势与政策（时政使用模拟材料）':active===4?'英语二 · 词汇与语法、英语知识运用、阅读 A / B、英译汉、应用文与图表写作':'数学二 · 高等数学、线性代数'}　·　${sections.filter(s=>s.course===active).length} 章</div>`:''}
 ${active?'':`<div class="tracks408">${courses.slice(0,4).map((name,k)=>{
 const ids=route.filter(i=>group(i).course===k),count=ids.filter(i=>d[i]?.ok).length
 return `<button aria-pressed="${course===k}" onclick="Stars.change(${k})">${name}<small>${count} / ${ids.length}</small><progress value="${count}" max="${ids.length}"></progress></button>`
 }).join('')}</div>`}
 ${courseIds.some(unit)?`<details class="directoryDS"><summary>${courses[course]}精讲 · ${chapters.length} 章 ${courseIds.length} 课　<span>展开课程目录</span></summary>${chapters.map(s=>`<h3>${s.title}</h3><div class="courseBar">${s.ids.map(i=>`<button class="soft" onclick="Stars.open(${i})">${topics[i][0]} · ${Object.values(results(i,d[i])).filter(r=>r.ok).length}/${totalFor(i)}</button>`).join('')}</div>`).join('')}</details>`:''}
 <div class="tools408"><input type="search" aria-label="跨科搜索" placeholder="跨科搜索，例如 极限、翻译、分页" value="${esc(filter)}" oninput="Stars.search(this.value)"><button class="${onlyWrong?'primary':'soft'}" onclick="Stars.wrong()">待复习 ${ids.filter(i=>d[i]?.ok===false).length}</button><button class="soft" onclick="Stars.open(${resume??courseIds[0]})">${resume==null?'从头开始':'继续 · '+topics[resume][0]} →</button></div>
 ${space?galaxy.markup():paths408()}<div id="road408" ${space&&!filter.trim()&&!onlyWrong?'hidden':''}>${space&&!filter.trim()&&!onlyWrong?'':road(d)}</div>
 <p class="legend408">${space?'空心 · 未探索　实心 · 学习中　红色 · 待复习　✓ 已答对（精讲课需全对）':'◉ 学习中　! 待复习　✓ 已答对（精讲课需全对）'}</p>${memory()}<dialog id="lesson408" aria-labelledby="lessonName"></dialog>`
}
function lesson(){
 const q=questionAt(selected,part),s=group(selected),sequence=unit(selected)?courseSequence(s.course):idsFor(domain(s.course)),idx=sequence.indexOf(selected)
 const links=new Set()
 for(const path of bridges){
  const p=path.indexOf(selected)
  if(p>=0)for(const i of [path[p-1],path[p+1]])if(i!=null)links.add(i)
 }
 const next=sequence[(idx+1)%sequence.length]
 for(const n of [s.ids.indexOf(selected)-1,s.ids.indexOf(selected)+1])if(s.ids[n]!=null)links.add(s.ids[n])
 const labId=selected<16&&selected%4===0?selected/4:['FIFO','LRU','CLOCK','OPT','请求分页'].includes(q[0])?2:null
 const box=document.getElementById('lesson408')
 box.classList.toggle("course408",!!unit(selected))
 box.innerHTML=`<div class="row"><small>${courses[s.course]}　/　${s.title}</small><button aria-label="返回地图" onclick="this.closest('dialog').close()">✕</button></div>
 <h2 id="lessonName">${q[0]}</h2>${unit(selected)?chapter(unit(selected)):`<p>${q[1]}</p>`}
 <div class="links408"><b>关联</b>${[...links].map(i=>`<button onclick="Stars.open(${i})">↗ ${group(i).course===s.course?'':courses[group(i).course]+' · '}${topics[i][0]}</button>`).join('')}${labId===null?'':`<button class="soft" onclick="Stars.start(${labId},${selected})">▷ ${labels[labId]}实验</button>`}</div>
 <hr>${!testing?'<button class="primary" onclick="Stars.test()">开始专项练习 →</button>':`<small>${courses[s.course]} 专项练习 · 单选</small><h3>${q[2]}</h3>
 ${(q[8]?[...q.slice(3,6),q[8]]:q.slice(3,6)).map((a,i)=>`<button class="opt408 ${answer!==null?(i===q[6]?'right':i===answer?'wrong':''):''}" onclick="Stars.check(${i})" ${answer!==null?'disabled':''}>${'ABCD'[i]}　${a}</button>`).join('')}
 ${answer===null?'':`<p role="status"><b>${answer===q[6]?'✓ 答对了':'再复习一次'} · 正确答案 ${'ABCD'[q[6]]}</b><br>${q[7]}<br>${part+1<totalFor(selected)?`<button class="primary" onclick="Stars.retry(${selected},${part+1})">下一题 →</button>`:''}<small>${answer===q[6]?'已加入星系复习':'已加入星系复习和错题本'}</small></p>`}`}
 <div class="row"><button onclick="Stars.${answer!=null&&answer!==q[6]?'retry':'open'}(${answer!=null&&answer!==q[6]?selected:sequence[(idx+sequence.length-1)%sequence.length]},${part})">${answer!=null&&answer!==q[6]?'再试一次':'← 上一节'}</button><button class="primary" onclick="Stars.open(${next})">${topics[next][0]} →</button></div>`
 box.onclose=()=>{
  const node=document.querySelector('[data-topic="'+selected+'"]')
  if(node)node.focus({preventScroll:true})
 }
 if(!box.open)box.showModal()
 box.scrollTop=0
}

function simulate(k,seq,policy){
 const tokens=seq.trim().split(/[ ,，]+/)
 const bits=[0,0,0]
 let hand=0
 const cells=Array(k===0?6:k===1?4:k===2?3:6).fill(null)
 let order=[],faults=0,ack=0,size=0
 const frames=[]
 function capture(note,at=-1){frames.push({cells:[...cells],note,at,faults,ack,size})}
 capture('从左到右处理输入序列，点击下一步观察变化。')
 for(const [index,token] of tokens.entries()){
  if(frames.length>24)throw Error('最多输入 24 步。')
  if(k===0&&token==='-'){
   if(!size)throw Error('栈空时无法弹出。')
   const val=cells[--size];cells[size]=null;capture('弹出栈顶 '+val,size);continue
  }
  const n=Number(token)
  if(!/^\d{1,2}$/.test(token)||n>(k===3?5:99))throw Error('请输入范围内的非负整数。')
  if(k===0){
   if(size===6)throw Error('栈容量为 6，请先弹出元素。')
   cells[size++]=n;capture('压入 '+n+'，它成为新的栈顶。',size-1)
  }else if(k===1){
   const at=n%4,old=cells[at]
   if(old!==n)faults++
   cells[at]=n;capture(`${n} mod 4 = ${at}，${old===n?'命中':old===null?'未命中，装入空行':'未命中，替换块 '+old}。`,at)
  }else if(k===2){
   const algorithm=policies[policy]
   let at=cells.indexOf(n),note='命中'
   if(at<0){
    faults++
    at=cells.indexOf(null)
    note='缺页，装入空页框'
    if(at<0){
     let reason=''
     if(algorithm==='CLOCK'){
      const skipped=[]
      while(bits[hand]){
       skipped.push(hand)
       bits[hand]=0
       hand=(hand+1)%cells.length
      }
      at=hand
      reason=skipped.length?'依次清零框 '+skipped.join('、')+' 的访问位，':'当前访问位为 0，'
     }else if(algorithm==='OPT'){
      const future=tokens.slice(index+1).map(Number)
      const distances=cells.map(page=>{
       const pos=future.indexOf(page)
       return pos<0?Infinity:pos
      })
      at=distances.indexOf(Math.max(...distances))
      reason=distances[at]===Infinity?'后续不再使用，':'下次使用最晚，'
     }else{
      at=order.shift()
      reason=algorithm==='LRU'?'最久未用，':'最早装入，'
     }
     note='缺页，'+reason+'淘汰页 '+cells[at]
    }
    cells[at]=n
    if(algorithm==='CLOCK')hand=(at+1)%cells.length
    else if(algorithm!=='OPT')order.push(at)
   }else if(algorithm==='LRU'){
    order=[...order.filter(x=>x!==at),at]
    note+='，更新最近使用顺序'
   }else if(algorithm==='FIFO')note+='，装入顺序不变'
   if(algorithm==='CLOCK'){
    bits[at]=1
    note+='。访问位 ['+bits.join(' ')+']，下次从框 '+hand+' 扫描'
   }else if(order.length)note+='。'+(algorithm==='FIFO'?'先入到后入':'最久到最近使用')+'：'+order.map(i=>cells[i]).join(' → ')
   capture(note,at)
  }else{
   cells[n]=n
   while(ack<6&&cells[ack]!==null)ack++
   capture('收到字节 '+n+'，'+(ack===6?'全部收齐':'仍在等待字节 '+ack)+'，回复 ACK '+ack+'。',n)
  }
 }
 return frames
}
const labels=['栈的进出','直接映射 Cache','页面置换','TCP 累计确认']
function labTopic(){return labOrigin??lab*4}
function start(k,origin=null){
 labOrigin=origin
 if(k===2&&origin!=null)policy=Math.max(0,policies.indexOf(topics[origin][0]))
 stop();lab=k;step=0;page=5;record(labTopic(),{});render();window.scrollTo(0,0)
}
function labView(){
 return `<div class="stellarHead"><h2>408 可视化实验室</h2><button class="soft" onclick="Stars.open(${labTopic()})">返回考点 ↗</button></div>
 <div class="labTabs">${labels.map((s,i)=>`<button class="${i===lab?'primary':'soft'}" onclick="Stars.start(${i})">${s}</button>`).join('')}</div>
 <article class="lab408"><h2>${labels[lab]}</h2><p>${['数字表示压入，减号表示弹出。栈底在左，容量为 6。','输入主存块号。Cache 共 4 行，行号 = 块号 mod 4。','输入页号。3 个初始空页框，切换策略对比同一步的结果。','简化模型：起始序号为 0，每段 1 字节，接收方缓存乱序数据。输入 0 至 5 的到达顺序。'][lab]}</p>
 <form onsubmit="Stars.applySeq(this);return false"><input aria-label="输入序列" name="seq" maxlength="90" value="${sequences[lab]}"><button class="soft">应用序列</button></form><div role="alert" id="seqError"></div>
 <div id="stage408">${stage()}</div></article>`
}
function stage(){
 const frames=simulate(lab,sequences[lab],policy), last=frames.length-1,f=frames[step]
 const metrics=['栈内元素 '+f.size,'未命中 '+f.faults+' 次','缺页 '+f.faults+' 次','ACK = '+f.ack]
 return `<div class="labTools">${lab===2?policies.map((s,i)=>`<button class="${i===policy?'primary':'soft'}" onclick="Stars.strategy(${i})">${s}</button>`).join(''):''}<b>${metrics[lab]}</b></div>
 <div class="tokens">${sequences[lab].split(' ').map((v,i)=>`<button class="${i+1===step?'primary':'soft'}" onclick="Stars.go(${i+1})">${v}</button>`).join('')}</div>
 <div class="bench">${f.cells.map((v,i)=>`<div class="${i===f.at?'changed':''}"><small>${['位置','行','框','序号'][lab]} ${i}</small><strong>${lab===3?v===null?'·':'✓':v??'–'}</strong>${lab===0&&i===f.size-1?'栈顶':''}</div>`).join('')}</div>
 <p aria-live="polite">第 ${step} / ${last} 步　${f.note}</p>
 <div class="labTools"><button onclick="Stars.go(0)">重置</button><button onclick="Stars.go(${step-1})" ${step?'':'disabled'}>上一步</button><button class="primary" onclick="Stars.play()">${timer?'暂停':step===last?'重播':'播放'}</button><button onclick="Stars.go(${step+1})" ${step===last?'disabled':''}>下一步</button>${step===last?`<button class="soft" onclick="Stars.open(${labTopic()})">去点亮这颗星 →</button>`:''}</div>`
}
function stop(){clearInterval(timer);timer=null}
function draw(){document.getElementById('stage408').innerHTML=stage()}
function go(n,auto=false){
 step=n
 const done=n===sequences[lab].split(' ').length
 if(!auto||done)stop()
 record(labTopic(),done?{lab:true}:{})
 draw()
}
function play(){
 if(timer){stop();draw();return}
 if(step===sequences[lab].split(' ').length)step=0
 timer=setInterval(()=>go(step+1,true),1250);draw()
}
function applySeq(form){
 stop()
 const value=form.elements.seq.value.trim().split(/[ ,，]+/).join(' ')
 const error=document.getElementById('seqError')
 try{simulate(lab,value,policy)}catch(e){error.textContent=e.message;draw();return}
 error.textContent='';sequences[lab]=value;go(0)
}
function strategy(i){policy=i;go(step)}
return {firstAnswers408,move(n){stepDemo=(stepDemo+n)%unit(selected).frames.length;document.getElementById("demo408").innerHTML=demo()},filterReview(k){reviewFilter=k;render()},choose,get galaxy(){return galaxy},mount,review,retry,test(){testing=true;lesson()},due(){const d=read();return route.reduce((sum,i)=>sum+Object.values(results(i,d[i])).filter(r=>!r.ok).length,0)},switchMap(){space=!space;filter='';onlyWrong=false;render()},change,search,wrong(){onlyWrong=!onlyWrong;render()},view:()=>page===4?map():labView(),stop,memory,open,check,start,applySeq,go,play,strategy}
}
let Stars=createStars()


