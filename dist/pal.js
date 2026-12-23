const palPrefs=JSON.parse(localStorage.palPrefs||'{}')
const rememberPal=()=>localStorage.palPrefs=JSON.stringify(palPrefs)
let palTimer,voiceLine,phrase=0
const cheers=['呀，你来啦！小言等你好久啦。','慢慢来嘛，这道题咱们再试一次呀。','累了就伸个懒腰吧，我在这里等你。','你负责努力，我负责长大！','哇，今天也好努力呀！奖励你一颗小星星。']
function companion(){
 const {i,n}=progress()
 return '<button id="pal" class="buddy" aria-label="小言，点击互动，拖动换位置" title="点我互动，拖动换位置">'+figure(i)+'<span>小言 · 点我查进度</span></button>'
}
function clampPal(x,y,w,h){
 return [Math.max(4,Math.min(innerWidth-w-4,x)),Math.max(4,Math.min(innerHeight-h-4,y))]
}
function placePal(p,x,y){
 if(p.parentNode!==app && !p.classList.contains("moving"))app.appendChild(p)
 p.classList.add('free')
 const [a,b]=clampPal(x,y,p.offsetWidth,p.offsetHeight)
 p.style.left=a+'px';p.style.top=b+'px'
}
function layoutPal(){
 const p=document.getElementById('pal')
 if(!p)return
 if(palPrefs.xy)placePal(p,palPrefs.xy[0]*innerWidth,palPrefs.xy[1]*innerHeight)
 positionBubble()
}
function positionBubble(){
 const card=document.getElementById('palTalk'),p=document.getElementById('pal')
 if(!card||!p||card.hidden)return
 const r=p.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight
 let x=r.left-w-8,y=r.top+(r.height-h)/2
 if(x<4){x=r.right+8;if(x+w>innerWidth){x=r.left+(r.width-w)/2;y=r.top>h+12?r.top-h-8:r.bottom+8}}
 const [a,b]=clampPal(x,y,w,h)
 card.style.left=a+'px';card.style.top=b+'px'
}
function bindPal(){
 if(page!==0)app.insertAdjacentHTML('beforeend',companion())
 const p=document.getElementById('pal')
 p.classList.toggle('away',page!==0)
 p.classList.toggle('mini',!!palPrefs.mini)
 if(palPrefs.mini)p.setAttribute('aria-label','展开小言')
 layoutPal()
 let start,drag=false
 p.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  start=[e.clientX,e.clientY];drag=false;p.setPointerCapture(e.pointerId)
 }
 p.onpointermove=e=>{
  if(!start||!e.isPrimary)return
  if(!drag&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<7)return
  drag=true;palTalk.hidden=true;p.classList.add('free','moving')
  placePal(p,e.clientX-p.offsetWidth/2,e.clientY-p.offsetHeight/2)
 }
 p.onpointerup=e=>{
  if(!start||!e.isPrimary)return
  start=null;p.classList.remove("moving");if(drag)app.appendChild(p)
  if(drag){palPrefs.xy=[p.offsetLeft/innerWidth,p.offsetTop/innerHeight];rememberPal()}
 }
 p.onpointercancel=()=>{start=null;drag=false;p.classList.remove('moving');layoutPal()}
 p.onclick=e=>{
  if(e.detail&&drag){drag=false;return}
  if(palPrefs.mini){palPrefs.mini=false;rememberPal();render()}
  helpStudy()
 }
}
function speakPal(line){
 const synth=window.speechSynthesis
 function fallback(){palHint.textContent='当前设备无法朗读，请检查中文语音包或使用文字模式。';positionBubble()}
 if(!synth||!window.SpeechSynthesisUtterance)return fallback()
 try{
 voiceLine=null;synth.cancel()
 const u=new SpeechSynthesisUtterance(line);voiceLine=u
 const [pitch,rate]=styles[palPrefs.style]||styles.sweet;u.pitch=pitch;u.rate=rate
 const v=chosenPal(voicesPal());u.lang=v?.lang||'zh-CN'
 if(v)u.voice=v
 u.onerror=()=>{if(voiceLine===u)fallback()}
 synth.speak(u)
 }catch{fallback()}
}
function cheer(line,automatic=false){
 if(automatic&&palPrefs.mini)return
 const p=document.getElementById('pal')
 if(!p)return
 const words=line||cheers[phrase++%cheers.length]
 palInfo.hidden=true;palText.textContent=words
 palVoice.textContent=palPrefs.voice?'关闭语音':'开启语音'
 palHint.textContent='按住小言即可拖动'
 palTalk.hidden=false;positionBubble()
 if(p.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)p.animate([{translate:'0 0'},{translate:'0 -9px'},{translate:'0 0'}],{duration:360})
 if(palPrefs.voice)speakPal(words)
 clearTimeout(palTimer)
 if(automatic)palTimer=setTimeout(()=>palTalk.hidden=true,4200)
}
function switchVoice(){
 palPrefs.voice=!palPrefs.voice;rememberPal()
 if(!palPrefs.voice){voiceLine=null;window.speechSynthesis?.cancel();palVoice.textContent='开启语音';palHint.textContent='语音已关闭';return}
 cheer('嘿嘿，我是小言呀！今天也陪你一起加油哦。')
}
function resetPal(mini){palPrefs.mini=mini;delete palPrefs.xy;rememberPal();render()}
addEventListener('resize',layoutPal)
addEventListener('scroll',positionBubble,{passive:true})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#palTalk,#pal'))palTalk.hidden=true})
document.addEventListener('keydown',e=>{if(e.key==='Escape')palTalk.hidden=true})

const styles={sweet:[1.21,1.03],soft:[1.09,.93],bright:[1.16,1.09]}
function voiceScore(v){
 const name=v.name
 return (/xiaoyi|晓伊|晓依|xiaoxiao|晓晓|晓萧/i.test(name)?80:/tingting|ting-ting|婷婷|meijia|美嘉|xiaohan|xiaomeng|晓梦|晓涵|hsiaochen|xiaoxuan|huihui|慧慧|yaoyao|瑶瑶|female/i.test(name)?40:0)+(/natural|neural|自然|premium|enhanced|google/i.test(name)?35:0)+(/CN/i.test(v.lang)?8:0)-(/yunxi|yunyang|yunjian|kangkang|康康|云希|云扬|云健|danny|yunze|\bmale\b/i.test(name)?100:0)
}
function voicesPal(){
 return (window.speechSynthesis?.getVoices()||[]).filter(v=>/^(zh|cmn)([-_]|$)/i.test(v.lang)&&!/HK|MO|yue/i.test(v.lang)).sort((a,b)=>voiceScore(b)-voiceScore(a))
}
function chosenPal(list){return list.find(v=>v.name===palPrefs.speaker)||list[0]}
function setupVoices(){
 const list=voicesPal()
 speakerPal.replaceChildren(new Option(list.length?'自动 · '+list[0].name:'系统默认中文',''))
 for(const v of list)speakerPal.add(new Option(v.name+(v.localService?' · 本地':' · 在线'),v.name))
 speakerPal.value=list.some(v=>v.name===palPrefs.speaker)?palPrefs.speaker:''
 stylePal.value=palPrefs.style||'sweet'
 positionBubble()
}
function samplePal(){
 clearTimeout(palTimer)
 palPrefs.style=stylePal.value;palPrefs.speaker=speakerPal.value;rememberPal()
 const text='嘿嘿，我是小言呀！今天也陪你一起加油哦。'
 palText.textContent=text
 palHint.textContent=palPrefs.voice?'已记住你的选择':'仅试听，自动语音仍关闭'
 speakPal(text);positionBubble()
}
window.speechSynthesis?.addEventListener?.('voiceschanged',setupVoices)
setupVoices()
