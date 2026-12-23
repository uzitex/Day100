const Words=(()=>{
 const cards=`adapt|适应；调整|Plants adapt to changing conditions.
adopt|采用；收养|The team adopted a new approach.
affect|影响|Sleep affects memory.
effect|效果；影响|The policy had little effect on sales.
address|处理；探讨|We need to address the problem.
approach|方法；接近|A different approach may work better.
assess|评估|Researchers assessed the cost of the project.
assume|假设；承担|We cannot assume that prices will fall.
benefit|益处；受益|Both groups benefited from the program.
challenge|挑战；质疑|New evidence challenges this view.
claim|声称；主张|The author claims that the system is fair.
conduct|开展；行为|They conducted a survey last year.
concern|担忧；涉及|Safety remains a major concern.
consist|由……组成|The course consists of six units.
consume|消耗|Old buildings consume more energy.
contribute|贡献；促成|Many factors contribute to stress.
decline|下降；婉拒|Demand declined slightly in June.
demonstrate|展示；证明|The results demonstrate the value of practice.
determine|确定；决定|Several factors determine the outcome.
distinguish|区分|Learn to distinguish fact from opinion.
estimate|估计|Analysts estimate that costs will rise.
evidence|证据|There is little evidence for this claim.
expand|扩大|The city plans to expand its bus network.
factor|因素|Price is a key factor in this decision.
generate|产生|Wind turbines generate electricity.
identify|识别；确定|We identified three main risks.
imply|暗示；意味着|Silence does not always imply agreement.
indicate|表明|Early results indicate a change in demand.
involve|涉及；需要|The job involves frequent travel.
issue|议题；发布|The report raises an important issue.
maintain|维持；坚持认为|Some experts maintain that the plan is feasible.
measure|措施；衡量|The city introduced new safety measures.
obtain|获得|We obtained permission to use the data.
occur|发生；浮现|A sudden change occurred in May.
opportunity|机会|The project offers an opportunity to learn.
participate|参与|Students participated in the discussion.
perceive|察觉；认为|People perceive risk differently.
potential|潜在的；潜力|The proposal has several potential benefits.
predict|预测|It is difficult to predict future demand.
promote|促进；推广|Public parks promote physical activity.
provide|提供|Libraries provide access to information.
reduce|减少|Better planning can reduce waste.
reflect|反映；反思|These figures reflect a wider trend.
require|需要；要求|Complex tasks require sustained attention.
respond|回应|How did the market respond to the news?
significant|重大的；显著的|There was a significant increase in sales.
source|来源|Check the source of the information.
suggest|建议；表明|The findings suggest a possible link.
support|支持；支撑|The data support this conclusion.
trend|趋势|The chart shows a downward trend.`.split('\n').map(s=>s.split('|'))
 const read=()=>JSON.parse(studyStore.dayWords||'{}')
 let shown=false,current,practice=false
 function view(){
  const d=read(),day=key()
  const due=cards.filter(([w])=>d[w]?.due<=day).sort(([a],[b])=>d[a].due.localeCompare(d[b].due))
  const fresh=cards.filter(([w])=>!d[w]),seen=cards.length-fresh.length
  const learned=Object.values(d).filter(r=>r.first===day).length
  const card=due[0]||((learned<10||practice)&&fresh[0])
  current=card?.[0]
  return `<section class="vocab"><div class="stellarHead"><h2>英语二 · 词汇复习</h2><small>已学 ${seen} / ${cards.length}</small></div>
  <article><div class="row"><b>今日新词 ${learned} / 10</b><span>到期 ${due.length}　未学 ${fresh.length}</span></div>
  <progress max="${cards.length}" value="${seen}"></progress>
  ${card?`<small>${due.length?'到期复习':'新词'} · 先回忆在句中的含义</small><h1>${esc(card[0])}</h1>
  <button class="soft" onclick="Words.play()">▷ 朗读单词</button><p>${esc(card[2])}</p>
  ${shown?`<h2>${esc(card[1])}</h2><div class="labTools"><button class="soft" onclick="Words.rate(0)">忘了 · 明天</button><button class="soft" onclick="Words.rate(1)">模糊 · 明天</button><button class="primary" onclick="Words.rate(2)">记得 · ${interval(d[current])} 天后</button></div>`:'<button class="primary" onclick="Words.show()">查看释义</button>'}`:
  `<h2>今天的复习已完成</h2><p>下次复习 ${Object.values(d).map(r=>r.due).sort()[0]||'明天'}</p>${fresh.length?'<button class="soft" onclick="Words.more()">加练新词</button>':''}`}
  </article><details><summary>已学词汇 · 查看复习日期</summary>${cards.filter(([w])=>d[w]).map(([w,m])=>`<p>${esc(w)} · ${esc(m)}　${d[w].due}</p>`).join('')}</details></section>`
 }
 function interval(r){return [1,2,4,7,15,30][Math.min(5,r?.level||0)]}
 function rate(n){
  const data=read(),old=data[current],next=new Date()
  next.setDate(next.getDate()+(n===2?interval(old):1))
  data[current]={first:old?.first||key(),due:key(next),level:n===2?Math.min(5,(old?.level||0)+1):n===1?Math.max(0,(old?.level||0)-1):0}
  studyStore.dayWords=JSON.stringify(data);shown=false;render()
 }
 function play(){
  if(!window.speechSynthesis)return alert('此浏览器不支持朗读。')
  const u=new SpeechSynthesisUtterance(current);u.lang='en-US';speechSynthesis.cancel();speechSynthesis.speak(u)
 }
 return {update(rows){cards.splice(0,cards.length,...rows.map(r=>[r.word,r.meaning,r.example]))},view,rate,play,show(){shown=true;render()},more(){practice=true;render()}}
})()
