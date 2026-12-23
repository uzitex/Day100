const bank=[
['数学','当 x → 0 时，sin(3x) / x 的极限是多少？',['0','1','3','不存在'],2,'将原式写成 3 × sin(3x)/(3x)，利用基本极限 sin u / u → 1。'],
['英语','The proposal was rejected ___ a lack of evidence.',['despite','due to','although','because'],1,'due to 后接名词短语，表示原因。because 和 although 后通常接从句，despite 表示让步。'],
['政治','检验真理的唯一标准是什么？',['实践','权威意见','逻辑自洽','多数人的共识'],0,'实践能把认识与客观实际联系起来，通过客观结果检验认识是否正确。'],
['数学','函数 f(x) = x²eˣ 在 x = 1 处的导数是多少？',['e','2e','0','3e'],3,'由乘积求导法则，f′(x) = (2x + x²)eˣ，代入 1 得 3e。'],
['英语','The findings are consistent with earlier studies. 句中 consistent with 最接近哪一项？',['unrelated to','in agreement with','derived from','in conflict with'],1,'consistent with 表示与……一致。derived from 强调来源，不能表达结果相符。'],
['政治','商品的二因素是什么？',['价格和价值','具体劳动和抽象劳动','使用价值和价值','供给和需求'],2,'使用价值体现商品的有用性，价值体现凝结在商品中的无差别的人类劳动。'],
['数学','∫₀¹ x² dx 等于多少？',['1/3','1/2','1','2'],0,'x² 的一个原函数为 x³/3，代入上下限相减得到 1/3。'],
['英语','If I ___ about the delay yesterday, I would have taken another train.',['know','knew','have known','had known'],3,'与过去事实相反的虚拟条件句，if 从句用过去完成时，主句用 would have done。'],
['政治','唯物辩证法认为，事物发展的根本动力是什么？',['外部环境','事物的内部矛盾','人的意志','静止状态'],1,'内部矛盾推动事物发展，外因是变化的条件，通过内因起作用。'],
['数学','矩阵 [[2,1],[3,4]] 的行列式为多少？',['11','8','5','−5'],2,'二阶行列式按主对角线乘积减副对角线乘积计算，2×4−1×3=5。'],
['英语','Neither of the two explanations ___ convincing. 选择正式书面语中合适的形式。',['is','were being','have been','are being'],0,'neither of 在正式书面语中通常搭配单数谓语，主语中心词是 neither。'],
['政治','生产关系中起决定作用的方面是什么？',['产品分配方式','生产资料所有制关系','消费水平','劳动技能'],1,'生产资料所有制关系决定人们在生产中的地位和相互关系，也影响产品分配。'],
['数学','事件 A、B 独立，P(A)=0.4，P(B)=0.5，求 P(A∪B)。',['0.2','0.9','0.5','0.7'],3,'独立时交集概率为 0.4×0.5=0.2。由加法公式，0.4+0.5−0.2=0.7。'],
['英语','Researchers sought to mitigate the adverse effects. mitigate 意为？',['预测','扩大','减轻','忽略'],2,'mitigate 表示降低负面影响的程度，常与 risk、damage、effects 搭配。'],
['政治','在资本主义生产过程中，剩余价值由哪部分劳动创造？',['必要劳动','剩余劳动','机器的运转','商品交换'],1,'必要劳动再生产劳动力价值，超过必要劳动时间的剩余劳动创造剩余价值。'],
['数学','若 f 在 x₀ 处可导，以下哪项一定成立？',['在该点连续','在该点取得极值','导数在该点连续','二阶导数存在'],0,'可导意味着差商有有限极限，函数增量随自变量增量趋于零，因此连续。'],
['英语','Only after the experiment ___ the error.',['they noticed','they did notice','noticed they','did they notice'],3,'Only 修饰状语并置于句首时，主句部分倒装。过去时用 did，后接动词原形。'],
['政治','社会存在与社会意识的关系，哪一项正确？',['社会意识完全独立','社会意识决定社会存在','社会存在决定社会意识，社会意识具有相对独立性','两者始终同步变化'],2,'社会意识反映社会存在，同时可能超前或滞后于社会存在，并对其产生反作用。'],
['数学','级数 1 + 1/2 + 1/4 + … 的和是多少？',['1','2','3','发散'],1,'首项为 1，公比为 1/2，绝对值小于 1。无穷等比级数的和为 1/(1−1/2)=2。'],
['英语','The committee recommended that the policy ___ revised.',['be','is','was','has'],0,'recommend 表示建议时，宾语从句可使用动词原形。政策被修订，因此用 be revised。'],
['政治','决定商品价值量的是哪一项？',['个别劳动时间','市场价格','消费者偏好','社会必要劳动时间'],3,'在现有社会正常生产条件和社会平均劳动熟练程度、劳动强度下所需的劳动时间决定商品价值量。'],
['数学','若 X 的方差为 3，则 2X+1 的方差是多少？',['7','6','12','13'],2,'常数平移不影响方差，乘以常数会使方差乘以该常数的平方，故为 4×3。'],
['英语','The evidence is insufficient to warrant such a conclusion. warrant 在这里表示什么？',['阻止','使……有依据','质疑','推迟'],1,'warrant 作动词表示为某事提供充分理由。全句表示现有证据不足以支持这一结论。'],
['政治','唯物辩证法中，质变的必要准备是什么？',['量变','否定一切','主观愿望','偶然性'],0,'量变积累到一定程度，突破原有的度，就会引起质变。'],
['数学','设 f(x,y)=x²y+y³，求在 (2,1) 处对 y 的偏导数。',['4','5','6','7'],3,'把 x 视为常量，对 y 求导得到 x²+3y²，代入得 4+3=7。'],
['英语','The more carefully you read, ___ mistakes you will make.',['the less','fewer','the fewer','less'],2,'比较级联动结构为 the more …, the fewer …。mistakes 是可数名词复数，使用 fewer。'],
['政治','马克思主义哲学认为，历史的创造者是谁？',['少数英雄','人民群众','抽象精神','自然环境'],1,'人民群众创造社会物质财富和精神财富，也是社会变革的决定力量。'],
['数学','若三阶矩阵 A 的行列式为 2，则 det(2A) 为多少？',['16','4','8','12'],0,'三阶矩阵的每一行均乘 2，行列式乘以 2³，所以结果是 16。'],
['英语','Despite ___ tired, she completed the report.',['be','was','to be','being'],3,'despite 为介词，后面可接动名词结构 being tired。若使用完整从句可改用 although。'],
['政治','辩证否定的实质是什么？',['简单抛弃','原样保留','扬弃','外力破坏'],2,'扬弃包含克服和保留两个方面，既克服旧事物中的消极因素，又保留其中的积极因素。']
]
const qdb=JSON.parse(studyStore.dayQuiz||'{"extra":[],"days":{},"errors":{},"seen":[]}');
bank.push(...qdb.extra)
// Public additions use negative keys, leaving historical local imports at 30 and above.
for(const rows of Object.values(qdb.days))for(const r of rows)if(r.id<0&&r.snapshot)bank[r.id]=r.snapshot
const bankIds=()=>Object.keys(bank).map(Number)
let mode=0,pos=0,retry=null,choice=null,viewDate=date
function persist(){studyStore.dayQuiz=JSON.stringify(qdb)}
function batch(){
 if(viewDate!==date){viewDate=date;pos=0;retry=null;choice=null}
 if(!qdb.days[date]){
 let ids=bankIds(),pool=ids.filter(i=>!qdb.seen.includes(i))
 if(pool.length<5){qdb.seen=[];pool.push(...ids.filter(i=>!pool.includes(i)))}
 let picks=pool.slice(0,5);qdb.seen.push(...picks)
 qdb.days[date]=picks.map(id=>id<0?{id,snapshot:bank[id]}:{id});persist()
 }
 return qdb.days[date]
}
const letters='ABCD',answered=r=>r.a!=null,correct=r=>r.starCorrect??(r.a===(r.solution??bank[r.id][3])),hits=rows=>rows.filter(correct).length
const subject408='专业课 408'
const statsNote='统计每日练习首答和知识星系 408 每题的首次作答。重练及无法还原首答的旧记录不计入。'
function quizSubject(id){
 const name=bank[id][0].trim()
 return /^(专业课\s*)?408$|^专业课$/.test(name)?subject408:name
}
const statSubject=row=>row.starCorrect!=null?subject408:quizSubject(row.id)
function statsByDay(){
 const days=Object.fromEntries(Object.entries(qdb.days).map(([k,rows])=>[k,rows.filter(answered)]))
 for(const first of Stars.firstAnswers408()){
  (days[first.date]??=[]).push({starCorrect:first.ok})
 }
 return days
}
function summary(){let rows=batch(),n=rows.filter(answered).length;return '<section class="row quizbar" style="background:white;border:1px solid #ebeae5;border-radius:16px"><div><b>每日刷题</b><small>已答 '+n+' / 5　答对 '+hits(rows)+' 题</small></div><button class=primary onclick="openQuiz()">'+(n===5?'查看解析':n?'继续答题':'开始答题')+' →</button></section>'}
function openQuiz(){page=3;tab(0)}
function tab(m){mode=m;retry=null;choice=null;pos=Math.max(0,batch().findIndex(r=>!answered(r)));render()}
function pick(i){
 let r=batch()[pos],id=retry??r.id
 if(retry===null){if(answered(r))return;r.a=i;r.solution=bank[id][3]}
 else{if(choice!==null)return;choice=i;qdb.reviews??={};(qdb.reviews[date]??=[]).push(i===bank[id][3])}
 if(i!==bank[id][3])qdb.errors[id]={date,mastered:false}
 else if(qdb.errors[id])qdb.errors[id].mastered=true
 persist();render()
 if(retry===null&&batch().every(answered))cheer('今天的五道题完成啦！辛苦了。',true)
 else if(retry!==null&&i===bank[id][3])cheer('这道错题拿下啦！',true)
}
function question(id,a){
 let [subject,title,opts,c,why]=bank[id],done=a!=null
 return '<article><span class=tag>'+esc(subject)+' · 单选题</span><h3>'+esc(title)+'</h3>'+opts.map((o,i)=>'<button class="option '+(done?(i===c?'right':i===a?'wrong':''):'')+'" '+(done?'disabled':'')+' onclick="pick('+i+')"><b>'+letters[i]+'</b>'+esc(o)+'</button>').join('')+(done?'<p class=answer><b>'+(a===c?'回答正确':'回答错误，你选了 '+letters[a])+'　·　正确答案 '+letters[c]+'</b><br>'+esc(why)+'</p>':'<small>点击选项即提交，随后显示解析。</small>')+'</article>'
}
function metric(label,rows){
 let n=rows.length,h=hits(rows),pct=n?Math.round(h/n*100):0
 return '<div class=row><b>'+esc(label)+'</b><div><small>答对 '+h+' / '+n+'　</small><strong>'+(n?pct+'%':'—')+'</strong></div></div><div class=track><div style="width:'+pct+'%"></div></div>'
}
function practice(){
 let rows=batch(),r=rows[pos],errors=Object.keys(qdb.errors).map(Number).sort((a,b)=>Number(qdb.errors[a].mastered)-Number(qdb.errors[b].mastered)),n=errors.filter(i=>!qdb.errors[i].mastered).length
 let html='<div class=qa><div class=tabs>'+['每日 5 题','错题本 · '+(n+Stars.due()),'正确率','星系复习'].map((s,i)=>'<button class="'+(i===mode?'primary':'')+'" onclick="tab('+i+')">'+s+'</button>').join('')+'</div>'
 if(mode===3)return html+Stars.review()+"</div>"
 if(mode===0){
 let next=rows.findIndex(x=>!answered(x))
 html+='<article><div class=row><b>'+date+'　每日练习</b><small>已答 '+rows.filter(answered).length+' / 5</small></div><br><div class=tools>'+rows.map((x,i)=>'<button style="'+(pos===i?'outline:2px solid #3968de':'')+'" class="'+(answered(x)?correct(x)?'right':'wrong':'')+'" onclick="pos='+i+';render()">'+(i+1)+(answered(x)?correct(x)?' ✓':' ×':'')+'</button>').join('')+'</div></article>'+question(r.id,r.a)
 if(answered(r))html+='<div class=row><small>'+(!correct(r)?'已收录到错题本':'本组已答对 '+hits(rows)+' 题')+'</small><button class=primary onclick="'+(next<0?'tab(2)':'pos='+next+';render()')+'">'+(next<0?'查看正确率':'下一题')+' →</button></div>'
 html+='<details><summary>管理题库 · 共 '+bankIds().length+' 题</summary><p>个人导入仅加入自己的练习。每日按题库顺序抽取 5 题，轮完后循环。新增题从后续练习开始使用。</p><p>导入 JSON 数组，每题按科目、题干、四个选项、正确选项序号（0 至 3）、解析填写。</p><code>[["数学","1 + 1 = ?",["1","2","3","4"],1,"两个一相加等于二。"]]</code><input type=file accept=".json" onchange="importBank(this)"></details>'
 }else if(mode===1){
 if(retry!==null)html+=question(retry,choice)+'<button class=soft onclick="tab(1)">返回错题本</button>'
 else html+=Stars.review(true)+'<p>每日练习 · 待巩固 '+n+' 题 · 已掌握 '+(errors.length-n)+' 题。重练答对后自动标为已掌握。</p>'+(errors.length?errors.map(id=>{let e=qdb.errors[id],q=bank[id];return '<article><div class=row><small>'+esc(q[0])+' · '+e.date+'</small><span class=tag>'+(e.mastered?'已掌握':'待巩固')+'</span></div><h3>'+esc(q[1])+'</h3><details><summary>查看答案与解析</summary>'+letters[q[3]]+' · '+esc(q[2][q[3]])+'<p>'+esc(q[4])+'</p></details><button class=soft onclick="retry='+id+';choice=null;render()">重新练习</button></article>'}).join(''):'<article>每日练习还没有错题。每日练习中答错的题目会自动出现在这里。</article>')
 }else{
 const days=statsByDay(),all=Object.values(days).flat()
 html+='<p>'+statsNote+'</p><article>'+metric('今日正确率',days[date]||[])+metric('累计正确率',all)+'</article><article><h3>按科目</h3>'+[...new Set([...bankIds().map(quizSubject),subject408])].map(s=>metric(s,all.filter(x=>statSubject(x)===s))).join('')+'</article><article><h3>最近 7 个答题日</h3>'+(Object.keys(days).sort().reverse().filter(k=>days[k].length).slice(0,7).map(k=>metric(k,days[k])).join('')||'完成第一道题后即可查看。')+'</article>'
 }
 return html+'</div>'
}
async function importBank(input){
 try{
 let data=JSON.parse(await input.files[0].text()),valid=v=>typeof v==='string'&&v.trim()
 if(!Array.isArray(data)||!data.length||!data.every(q=>Array.isArray(q)&&q.length===5&&valid(q[0])&&valid(q[1])&&Array.isArray(q[2])&&q[2].length===4&&q[2].every(valid)&&[0,1,2,3].includes(q[3])&&valid(q[4])))throw Error()
 let titles=new Set(bankIds().map(id=>bank[id][1])),fresh=data.filter(q=>!titles.has(q[1])&&titles.add(q[1]))
 studyStore.dayQuiz=JSON.stringify({...qdb,extra:qdb.extra.concat(fresh)})
 qdb.extra=qdb.extra.concat(fresh);fresh.forEach(q=>bank.push(q));render();alert('已新增 '+fresh.length+' 题，重复题干已跳过。')
 }catch{alert('导入失败，请检查 JSON 格式、文件大小和浏览器存储空间。')}
}
