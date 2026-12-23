const phases=['幼年期','童年期','少年期','青春期','青年期','毕业期'], thresholds=[0,10,25,45,70,100]
function progress(){
 const dates=new Set(JSON.parse(localStorage.whaleDays||'[]'))
 for(const [k,v] of Object.entries(db.days))if(v.sec>=1500)dates.add(k)
 for(const [k,v] of Object.entries(qdb.days))if(v.filter(answered).length>=5)dates.add(k)
 localStorage.whaleDays=JSON.stringify([...dates])
 const n=dates.size,i=thresholds.filter(t=>n>=t).length-1
 return {n,i,done:dates.has(date)}
}
function figure(i){return '<span aria-hidden="true" class="whale w'+i+'"></span>'}
function album(selected){
 const {i,n,done}=progress()
 const j=selected??i
 form.innerHTML='<div class=row><h2>小言的成长图鉴</h2><button type=button aria-label=关闭 onclick="box.close()">✕</button></div><div class=portrait>'+figure(j)+'<b>'+phases[j]+' · '+(j===i?'当前形象':j<i?'已解锁':'预览 · '+thresholds[j]+' 天解锁')+'</b></div><div class=stages>'+phases.map((p,k)=>'<button type=button aria-pressed="'+(j===k)+'" onclick="album('+k+')">'+p+'<small>'+thresholds[k]+' 天</small></button>').join('')+'</div><div class=row><b>累计学习 '+n+' 天</b><small>'+(done?'今日已达标':'今日待完成')+'</small></div><div class=track><div style="width:'+Math.min(100,n)+'%"></div></div><p>'+(i===5?'恭喜完成百日挑战！小言穿上学士服啦。':'再学习 '+(thresholds[i+1]-n)+' 天，小言就到'+phases[i+1]+'了。')+'</p><small>完成一轮专注或答完每日 5 题即可累计 1 天。每天最多记 1 天，历史记录也计入，中断不清零。</small><button type=button class="primary back" onclick="box.close();page=0;render()">回到学习概览</button>'
 if(!box.open)box.showModal()
}
function ocean(){
return '<svg viewBox="0 0 1120 270" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sea"><stop stop-color="#edf7ff"/><stop offset=".56" stop-color="#d5edff"/><stop offset="1" stop-color="#91cdff"/></linearGradient></defs><rect width="1120" height="270" fill="url(#sea)"/><path fill="#ffffff40" d="M684 0h90L563 270H400zM808 0h25L706 270h-65zM1000 0h70L934 270h-90z"/><path fill="#99d4fa" d="M300 270Q485 192 669 213T1120 135V270Z"/><path fill="#70acec" d="M475 270Q600 202 841 236T1120 170V270Z"/><path fill="#517fd4" d="M690 270Q1010 260 1120 210V270Z"/>'+[[660,53,15],[1055,88,24],[709,122,7],[600,165,19],[1015,169,9],[960,32,6],[1090,47,5],[531,88,5]].map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#ffffff32" stroke="white" stroke-width="1.4"/><circle cx="'+(x-r*.35)+'" cy="'+(y-r*.4)+'" r="'+r*.18+'" fill="white"/>').join('')+'<path fill="white" d="M708 19l3 10 10 3-10 3-3 10-3-10-10-3 10-3zM995 103l4 14 14 4-14 4-4 14-4-14-14-4 14-4z"/></svg>'
}
