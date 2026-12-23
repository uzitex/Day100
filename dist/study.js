function accuracy(rows){return rows.length?Math.round(100*hits(rows)/rows.length)+'%':'—'}
function dueIds(){return Object.keys(qdb.errors).map(Number).filter(id=>!qdb.errors[id].mastered)}
function sectionGo(dest,index){
 palTalk.hidden=true
 if(dest==='daily'||dest==='errors'||dest==='stats'){
 page=3;mode={daily:0,errors:1,stats:2}[dest];choice=null;retry=mode===1&&index!=null?index:null
 pos=mode===0&&index!=null?index:Math.max(0,batch().findIndex(r=>!answered(r)))
 }else page=dest
 render();window.scrollTo(0,0)
}
function dashboard(k){
 const rows=statsByDay()[date]||[],left=dueIds().length+Stars.due()
 return '<section class="hero overview">'+art+'<div class=day>'+date+'　·　'+(k<1?'备考即将开始':k>100?'百日计划已结束':'备考第 '+k+' 天 / 100')+'</div><h1>'+esc(db.goal||'今日学习')+'</h1><div class=indicators>'+
 [['今日首答正确率',accuracy(rows),'stats'],['专注时长',duration(day()),1],['待复习错题',left+' 道','errors']].map(([a,b,c])=>'<button onclick="sectionGo('+ (typeof c==='number'?c:'&quot;'+c+'&quot;')+')"><small>'+a+'</small><strong>'+b+'</strong></button>').join('')+'</div></section>'
}
const practice408Button='<button class=soft onclick="orbit.close();sectionGo(4);Stars.choose(0)">去练 408</button>'
function oldPanel(view=0){
 clearTimeout(palTimer)
 const d=day(),rows=batch(),doneRows=statsByDay()[date]||[],due=dueIds(),reviewed=qdb.reviews?.[date]||[]
 let tip=due.length?'有 '+due.length+' 道错题待复习，建议先重做一道。':rows.some(r=>!answered(r))?'今天还有 '+(5-rows.filter(answered).length)+' 道题，继续练习吧。':'今天的题已做完，记下最有收获的一点吧。'
 let body=''
 if(view===0){
 body='<div class=keydata><b>'+accuracy(doneRows)+'</b>今日首答 · 答对 '+hits(doneRows)+' / 已答 '+doneRows.length+'</div><p>完成专注 '+duration(d)+'　·　任务 '+count(d)+' / '+d.tasks.length+'</p><small>今日错题重练 '+reviewed.length+' 次，答对 '+reviewed.filter(Boolean).length+' 次。重练不改变首答正确率。</small>'
 }
 if(view===1){
 body='<div class=keydata><b>'+duration(d)+'</b>今日已完成专注</div><p>'+ (db.until?'当前正在专注，倒计时结束后计入。':db.left<db.min*60?'本轮已暂停，继续计时即可。':'仅统计完整轮次，不含浏览和答题时间。')+'</p><small>最近七个自然日</small>'
 for(let offset=0;offset<7;offset++){
 const t=new Date(date+'T12:00:00');t.setDate(t.getDate()-offset)
 const dt=key(t);body+='<div class=subjectRow>'+dt+'<b>'+duration(db.days[dt]||{sec:0})+'</b></div>'
 }
 }
 if(view===2){
 body='<small>今日首答正确率 · 点击右侧按钮练习</small>'
 for(const s of new Set([...rows.map(r=>quizSubject(r.id)),...due.map(quizSubject),subject408])){
 const part=doneRows.filter(r=>statSubject(r)===s),ids=due.filter(i=>quizSubject(i)===s),ix=rows.findIndex(r=>quizSubject(r.id)===s&&!answered(r))
 body+='<div class=subjectRow><div><b>'+esc(s)+'　'+accuracy(part)+'</b><small>答对 '+hits(part)+' / '+part.length+' · 待复习 '+ids.length+'</small></div>'+(ids.length?'<button class=soft onclick="sectionGo(\'errors\','+ids[0]+')">重练</button>':ix>=0?'<button class=soft onclick="sectionGo(\'daily\','+ix+')">答题</button>':s===subject408?practice408Button:'已完成')+'</div>'
 }
 }
 palText.textContent=tip
 palInfo.hidden=false
 palInfo.innerHTML='<div class=assistTabs>'+['正确率','复习时长','科目分析'].map((s,i)=>'<button class="'+(view===i?'soft':'')+'" onclick="oldPanel('+i+')">'+s+'</button>').join('')+'</div>'+body+'<div class=assistGrid><button onclick="openQuiz()">每日练习</button><button onclick="sectionGo(\'errors\')">错题本 · '+due.length+'</button><button onclick="sectionGo(1)">专注计时</button><button onclick="palTalk.hidden=true;review()">写复盘</button></div>'
 palVoice.textContent=palPrefs.voice?'关闭语音':'开启语音'
 palHint.textContent='拖动小言即可换位置'
 palTalk.hidden=false;palTalk.scrollTop=0;positionBubble()
}
const disciplines=['数学','英语','政治','专业课','其他','未分类']
function subjectPicker(){
 const locked=db.until||db.left<db.min*60
 return '<label class="selectSubject">复习科目<select '+(locked?'disabled':'')+' onchange="db.subject=this.value;save()">'+disciplines.map(s=>'<option '+(s===(db.subject||'未分类')?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
}
function credit(){
 const d=day(),s=db.subject||'未分类'
 d.rounds??={};d.rounds[db.min]=(d.rounds[db.min]||0)+1;d.bySubject??={};d.bySubject[s]=(d.bySubject[s]||0)+db.min*60
 d.sec+=db.min*60
}
function helpStudy(){
 clearTimeout(palTimer);palTalk.hidden=true
 const menu=['正确率','复习时长','各科时长','科目分析','每日练习','错题本','专注计时','复盘记录']
 orbit.className='wheel'
 orbit.innerHTML='<div class=ring><button class=centerPal aria-label="收起菜单" onclick="orbit.close()">'+figure(progress().i)+'<strong>小言 · 收起</strong></button>'+menu.map((s,i)=>{
 let a=i*Math.PI/4
 return '<button class=ray style="left:'+(50+38*Math.sin(a))+'%;top:'+(50-38*Math.cos(a))+'%" onclick="choose('+i+')">'+ic([7,1,2,8,10,3,5,9][i])+s+'</button>'
 }).join('')+'</div><div class=orbitFoot><button onclick="orbit.close();oldPanel()">语音与互动</button><button onclick="orbit.close();album()">成长图鉴</button><button onclick="orbit.close()">关闭</button></div>'
 if(!orbit.open)orbit.showModal()
}
function choose(i){
 if(i<4)return report(i,1)
 orbit.close()
 if(i===7)return review()
 sectionGo(['daily','errors',1][i-4])
}
function dataset(span){
 const stats=statsByDay()
 let rows=[],mins=disciplines.map(()=>0),days=[],reviews=[]
 for(let j=0;j<span;j++){
 const t=new Date(date+'T12:00:00');t.setDate(t.getDate()-j)
 const k=key(t),d=db.days[k]||{sec:0}
 rows.push(...(stats[k]||[]));reviews.push(...(qdb.reviews?.[k]||[]))
 let remain=d.sec
 disciplines.slice(0,-1).forEach((s,i)=>{let sec=d.bySubject?.[s]||0;mins[i]+=sec/60;remain-=sec})
 mins[5]+=Math.max(0,remain)/60;days.unshift([k.slice(5),d.sec/60])
 }
 return {rows,mins,days,reviews}
}
function pie(items,unit,center,caption){
 const sum=items.reduce((a,b)=>a+b[1],0),colors=['#3566e3','#f38b6d','#19a28f','#9972da','#dfab32','#94a4bd','#279ecb']
 let cursor=0,parts=[],labels=''
 items.forEach(([name,v],i)=>{
 let col=colors[i%7],start=cursor
 cursor+=sum?100*v/sum:0
 if(v)parts.push(col+' '+start+'% '+cursor+'%')
 labels+='<div class=slice><i style="background:'+col+'"></i>'+esc(name)+'<b>'+v+' '+unit+'</b><span>'+(sum?Math.round(v/sum*100)+'%':'—')+'</span></div>'
 })
 return '<div class=donut style="background:'+(sum?'conic-gradient('+parts.join(',')+')':'#e7edf6')+'"><div><strong>'+(sum?center:'—')+'</strong><small>'+(sum?caption:'暂无记录')+'</small></div></div>'+labels
}
function report(i,span){
 const {rows,mins,days,reviews}=dataset(span),total=mins.reduce((a,b)=>a+b,0),right=hits(rows)
 let content=''
 if(i===0)content=pie([['答对',right],['答错',rows.length-right]],'题',accuracy(rows),'首答正确率')+'<p>'+statsNote+'每日练习错题重练 '+reviews.length+' 次，答对 '+reviews.filter(Boolean).length+' 次。</p>'
 const rounds=[25,45,60].map(n=>[n+' 分钟轮次',n*(day().rounds?.[n]||0)])
 const old=day().sec/60-rounds.reduce((a,b)=>a+b[1],0)
 if(old>0)rounds.push(['历史未分轮次',old])
 if(i===1)content=pie(span===1?rounds:days,'分钟',total,'专注分钟')+'<p>只累计完整专注轮次。切换到近 7 天可比较每天的时长。</p>'
 if(i===2)content=pie(disciplines.map((s,k)=>[s,mins[k]]),'分钟',total,'专注分钟')+'<p>计时前选择科目。未选科及以往没有科目标签的时长都计入未分类。</p>'
 if(i===3){
 content='<p>'+statsNote+'</p><div class=byCourse>'+[...new Set([...batch().map(r=>quizSubject(r.id)),...rows.map(statSubject),...dueIds().map(quizSubject),subject408])].map(s=>{
 const group=rows.filter(r=>statSubject(r)===s),n=hits(group),id=dueIds().find(id=>quizSubject(id)===s),ix=batch().findIndex(r=>!answered(r)&&quizSubject(r.id)===s)
 return '<section><b>'+esc(s)+'</b>'+pie([['对',n],['错',group.length-n]],'题',accuracy(group),'正确率')+(id!=null?'<button class=soft onclick="orbit.close();sectionGo(\'errors\','+id+')">重练错题</button>':ix>=0?'<button class=soft onclick="orbit.close();sectionGo(\'daily\','+ix+')">继续答题</button>':s===subject408?practice408Button:'')+'</section>'
 }).join('')+'</div>'
 }
 orbit.className='statsSheet'
 orbit.innerHTML='<div class=row><button onclick="helpStudy()">‹ 小言</button><h2>'+['正确率','复习时长','各科时长','科目分析'][i]+'</h2><button aria-label="关闭" onclick="orbit.close()">✕</button></div><div class=period>'+[1,7].map(n=>'<button class="'+(span===n?'soft':'')+'" onclick="report('+i+','+n+')">'+(n===1?'今日':'近 7 天')+'</button>').join('')+'</div>'+content+'<button class="primary jump" onclick="orbit.close();sectionGo('+(i===0?'&quot;stats&quot;':i===3?'&quot;daily&quot;':'1')+')">'+(i===0?'查看详细统计':i===3?'进入每日练习':'去专注计时')+'</button>'
 orbit.scrollTop=0
}
