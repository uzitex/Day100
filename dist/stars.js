const Stars=(()=>{
const courses=['数据结构','计算机组成原理','操作系统','计算机网络']
const colors=['#67e5dc','#c6afff','#ffcf86','#95c8ff']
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
const read=()=>JSON.parse(localStorage.dayStars1||'{}')
let selected=read().last??0, answer=null, timer, step=0, lab=selected>>2
const defaults=['2 5 8 - - 6','0 1 4 1 8 4','1 2 3 1 4 2 5','0 2 1 4 3 5']
const sequences=defaults.slice()
let lru=false
function record(i,patch){
 const data=read()
 data.last=i
 data[i]={...data[i],date:key(),...patch}
 localStorage.dayStars1=JSON.stringify(data)
}
const status=r=>r?.ok===true?'已点亮':r?.ok===false?'待复习':r?'学习中':'未探索'
function memory(){
 const d=read(), i=d.last, r=d[i]
 const retry=topics.findIndex((_,n)=>d[n]?.ok===false)
 const next=retry>=0?retry:r?.ok?topics.findIndex((_,n)=>!d[n]?.ok):i??0
 const msg=!r?'从一颗星开始吧。试试把数字压入栈，再猜猜谁会先出来？':
 `${r.date===key()?'今天':r.date}我们${r.ok?'点亮了':r.lab?'做过实验，学到了':'学到了'}「${topics[i][0]}」。${retry>=0?'再试试「'+topics[retry][0]+'」吧，上次这题没答对。':next<0?'这 16 颗星都亮了！':r.ok?'下一站，'+topics[next][0]+'。':'接着来做一道小测吧。'}`
 return `<section class="memo"><div class="tiny">${figure(progress().i)}</div><div><b>小言 · 408 学习记忆</b><div>${esc(msg)}</div></div><button onclick="Stars.open(${next<0?0:next})">${retry>=0?'重练错题':r?'回到星图':'探索星图'} →</button></section>`
}
function open(i){
 selected=i;answer=null;record(i,{});page=4;render()
 if(innerWidth<=930)document.querySelector('.stellarDetail').scrollIntoView({block:'start'})
 else window.scrollTo(0,0)
}
function check(n){
 answer=n
 const old=read()[selected]
 record(selected,{ok:n===topics[selected][6],tries:(old?.tries||0)+1})
 render()
}
const coords=[[14,24],[38,13],[61,29],[85,17],[14,47],[39,37],[61,54],[86,41],[14,71],[38,60],[61,79],[86,65],[14,89],[39,83],[61,93],[86,85]]
function map(){
 const d=read(), q=topics[selected], c=selected>>2
 const count=topics.filter((_,i)=>d[i]?.ok).length
 return `<div class="stellarHead"><h2>408 知识星图</h2><b>已点亮 ${count} / 16</b></div>
 <div class="subject408">${courses.map((name,k)=>`<button onclick="Stars.open(${k*4})"><i style="background:${colors[k]}"></i>${name}　${topics.slice(k*4,k*4+4).filter((_,j)=>d[k*4+j]?.ok).length}/4</button>`).join('')}</div>
 <div class="stellarLayout"><section class="sky408">
 <div class="dust">${Array.from({length:120},(_,i)=>`<i style="left:${i*37.37%100}%;top:${i*i*1.473%100}%;opacity:${.2+i%6*.1}"></i>`).join('')}</div>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none">${colors.map((color,k)=>`<polyline points="${coords.slice(k*4,k*4+4).join(' ')}" fill="none" stroke="${color}" opacity=".55" stroke-width=".24" stroke-dasharray="1 .65"/>`).join('')}</svg>
 ${topics.map(([name],i)=>`<button style="--tone:${colors[i>>2]};left:${coords[i][0]}%;top:${coords[i][1]}%" class="node408 ${i===selected?'current':''}" aria-label="${name} ${status(d[i])}" onclick="Stars.open(${i})"><strong>${d[i]?.ok?'✦':d[i]?.ok===false?'!':d[i]?'◉':'○'}</strong><span>${name}</span></button>`).join('')}</section>
 <article class="stellarDetail"><small>${courses[c]}　/　${status(d[selected])}</small><h2>${q[0]}</h2><p>${q[1]}</p>
 ${selected%4===0?`<button class="soft" onclick="Stars.start(${c})">▷ 进入交互实验</button>`:''}
 <hr><b>点亮小测</b><p>${q[2]}</p>${q.slice(3,6).map((a,i)=>`<button class="opt408 ${answer!==null?(i===q[6]?'right':i===answer?'wrong':''):''}" onclick="Stars.check(${i})" ${answer!==null?'disabled':''}>${'ABC'[i]}　${a}</button>`).join('')}
 ${answer===null?'':`<p role="status">${answer===q[6]?'✦ 点亮成功！':'再想一想。'}${q[7]}</p><button class="primary" onclick="Stars.open(${answer===q[6]?(selected+1)%16:selected})">${answer===q[6]?'下一颗星 →':'重新挑战'}</button>`}</article></div>
 <p class="legend408">○ 未探索　◉ 学习中　! 待复习　✦ 小测答对即点亮</p>${memory()}`
}
function simulate(k,seq,useLRU){
 const cells=Array(k===0?6:k===1?4:k===2?3:6).fill(null)
 let order=[],faults=0,ack=0,size=0
 const frames=[]
 function capture(note,at=-1){frames.push({cells:[...cells],note,at,faults,ack,size})}
 capture('从左到右处理输入序列，点击下一步观察变化。')
 for(const token of seq.trim().split(/[ ,，]+/)){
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
   let at=cells.indexOf(n),note='命中，'+(useLRU?'更新最近使用顺序':'装入顺序不变')
   if(at<0){
    faults++;at=cells.indexOf(null);note='缺页，装入空页框'
    if(at<0){at=order.shift();note='缺页，淘汰'+(useLRU?'最久未用':'最早装入')+'的页 '+cells[at]}
    cells[at]=n;order.push(at)
   }else if(useLRU)order=[...order.filter(x=>x!==at),at]
   capture(note+'。下一候选页：'+cells[order[0]],at)
  }else{
   cells[n]=n
   while(ack<6&&cells[ack]!==null)ack++
   capture('收到字节 '+n+'，'+(ack===6?'全部收齐':'仍在等待字节 '+ack)+'，回复 ACK '+ack+'。',n)
  }
 }
 return frames
}
const labels=['栈的进出','直接映射 Cache','页面置换','TCP 累计确认']
function start(k){
 stop();lab=k;step=0;page=5;record(k*4,{});render();window.scrollTo(0,0)
}
function labView(){
 return `<div class="stellarHead"><h2>408 可视化实验室</h2><button class="soft" onclick="Stars.open(${lab*4})">返回星图小测 ↗</button></div>
 <div class="labTabs">${labels.map((s,i)=>`<button class="${i===lab?'primary':'soft'}" onclick="Stars.start(${i})">${s}</button>`).join('')}</div>
 <article class="lab408"><h2>${labels[lab]}</h2><p>${['数字表示压入，减号表示弹出。栈底在左，容量为 6。','输入主存块号。Cache 共 4 行，行号 = 块号 mod 4。','输入页号。3 个初始空页框，切换策略对比同一步的结果。','简化模型：起始序号为 0，每段 1 字节，接收方缓存乱序数据。输入 0 至 5 的到达顺序。'][lab]}</p>
 <form onsubmit="Stars.applySeq(this);return false"><input aria-label="输入序列" name="seq" maxlength="90" value="${sequences[lab]}"><button class="soft">应用序列</button></form><div role="alert" id="seqError"></div>
 <div id="stage408">${stage()}</div></article>`
}
function stage(){
 const frames=simulate(lab,sequences[lab],lru), last=frames.length-1,f=frames[step]
 const metrics=['栈内元素 '+f.size,'未命中 '+f.faults+' 次','缺页 '+f.faults+' 次','ACK = '+f.ack]
 return `<div class="labTools">${lab===2?['FIFO','LRU'].map((s,i)=>`<button class="${i===Number(lru)?'primary':'soft'}" onclick="Stars.strategy(${i})">${s}</button>`).join(''):''}<b>${metrics[lab]}</b></div>
 <div class="tokens">${sequences[lab].split(' ').map((v,i)=>`<button class="${i+1===step?'primary':'soft'}" onclick="Stars.go(${i+1})">${v}</button>`).join('')}</div>
 <div class="bench">${f.cells.map((v,i)=>`<div class="${i===f.at?'changed':''}"><small>${['位置','行','框','序号'][lab]} ${i}</small><strong>${lab===3?v===null?'·':'✓':v??'–'}</strong>${lab===0&&i===f.size-1?'栈顶':''}</div>`).join('')}</div>
 <p aria-live="polite">第 ${step} / ${last} 步　${f.note}</p>
 <div class="labTools"><button onclick="Stars.go(0)">重置</button><button onclick="Stars.go(${step-1})" ${step?'':'disabled'}>上一步</button><button class="primary" onclick="Stars.play()">${timer?'暂停':step===last?'重播':'播放'}</button><button onclick="Stars.go(${step+1})" ${step===last?'disabled':''}>下一步</button>${step===last?`<button class="soft" onclick="Stars.open(${lab*4})">去点亮这颗星 →</button>`:''}</div>`
}
function stop(){clearInterval(timer);timer=null}
function draw(){document.getElementById('stage408').innerHTML=stage()}
function go(n,auto=false){
 step=n
 const done=n===sequences[lab].split(' ').length
 if(!auto||done)stop()
 record(lab*4,done?{lab:true}:{})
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
 try{simulate(lab,value,lru)}catch(e){error.textContent=e.message;draw();return}
 error.textContent='';sequences[lab]=value;go(0)
}
function strategy(i){lru=!!i;go(step)}
return {view:()=>page===4?map():labView(),stop,memory,open,check,start,applySeq,go,play,strategy}
})()
