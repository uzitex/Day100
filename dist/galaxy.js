function createGalaxy(sections,paths,topics,open,title="408"){
 const colors=['#71e6ff','#b699ff','#66e7b3','#ffbb79']
 const stars=[],arms=[],points={},edges=[]
 const angle=i=>-Math.PI/2+(i+.5)*2*Math.PI/sections.length
 const polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r]
 sections.forEach(({ids,title,course},j)=>{
  const a=angle(j),color=colors[course<4?course:j%4]
  const arm={title,color,course,a,nodes:[]}
  ids.forEach((id,k)=>{
   const r=108+k*Math.min(35,(Math.abs(Math.sin(a))>.75?256:340)/(ids.length-1))
   const [x,y]=polar(a+.048*Math.sin(k*2.4+j)+.00036*(r-100),r)
   const p={id,x,y,color,course,name:topics[id][0]}
   if(k)edges.push([arm.nodes[k-1],p])
   stars.push(p);arm.nodes.push(p);points[id]=p
  })
  arms.push(arm)
 })
 for(const path of paths)for(let j=1;j<path.length;j++)edges.push([points[path[j-1]],points[path[j]],true])
 let zoom=1,x=0,y=0,focus=null,hover=null,canvas,draw,observer
 const markup=()=>`<section class="cosmos"><canvas id="cosmos408" aria-label="${title} 知识星系，可拖动和缩放，也可通过章节视图选择考点"></canvas>
 <div class="spaceTitle">${title}　/　知识星系 <small id="scale408"></small></div>
 <div class="spaceControl"><button aria-label="放大" onclick="Stars.galaxy.scale(1.4)">＋</button><button aria-label="缩小" onclick="Stars.galaxy.scale(1/1.4)">−</button><button onclick="Stars.galaxy.reset()">全景</button></div>
 <div class="spaceHint" id="spaceHint">拖动画布 · 滚轮或双指缩放 · 点击星点学习</div></section>`
 function reset(){zoom=1;x=y=0;focus=hover=null;draw?.()}
 function center(p,z){x=-p.x;y=-p.y;zoom=z;draw?.()}
 function locate(id){focus=points[id];hover=null;center(focus,Math.max(zoom,3.6))}
 function subject(k){
  const list=stars.filter(p=>p.course===k)
  hover=focus=null
  center({x:list.reduce((a,p)=>a+p.x,0)/list.length,y:list.reduce((a,p)=>a+p.y,0)/list.length},1.95)
 }
 function scale(f,dx=0,dy=0){
  const z=Math.max(.55,Math.min(14,zoom*f))
  x+=dx*(1/z-1/zoom);y+=dy*(1/z-1/zoom);zoom=z;draw?.()
 }
 function mount(data){
  observer?.disconnect()
  canvas=document.getElementById('cosmos408')
  if(!canvas){draw=null;return}
  const c=canvas.getContext('2d')
  let w,h,s,base
  function line(a,b,color,width=1){
   c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function dot(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function glow(x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,color+'a8');g.addColorStop(1,color+'00');dot(x,y,r,g)
  }
  draw=()=>{if(!base)return;
   s=base*zoom
   const X=w/2+x*s,Y=h/2+y*s,active=hover||focus
   c.clearRect(0,0,w,h)
   for(let i=1;i<570;i++)dot((i*257.43)%w,(i*i*3.171)%h,i%19?0.65:1.35,'#dceaff66')
   c.save();c.translate(X,Y)
   for(const arm of arms){
    const a=arm.a,d=Math.PI/arms.length
    c.beginPath();c.moveTo(0,0);c.arc(0,0,1850*s,a-d,a+d);c.closePath()
    c.fillStyle=arm.color+'09';c.fill();c.strokeStyle=arm.color+'17';c.stroke()
    const p=arm.nodes[0];line({x:0,y:0},{x:p.x*s,y:p.y*s},arm.color+'48')
   }
   for(const p of stars){p.u=p.x*s;p.v=p.y*s}
   const related=new Set()
   for(const [a,b,bridge] of edges){
    const lit=active&&(a===active||b===active)
    if(lit)related.add(a===active?b:a)
    if(bridge&&!lit)continue
    line({x:a.u,y:a.v},{x:b.u,y:b.v},lit?'#ffe3a9':a.color+'6a',lit?2:1)
   }
   const radius=Math.min(61,48*s)
   glow(0,0,radius*2.5,'#f8a345')
   for(const [i,arm] of arms.entries()){
    c.beginPath();c.arc(0,0,radius*1.3,angle(i)-.09,angle(i)+.09);c.strokeStyle=arm.color;c.lineWidth=4;c.stroke()
   }
   dot(0,0,radius,'#fbd58b');dot(0,0,radius*.94,'#36253a')
   c.textAlign='center';c.fillStyle='#ffe6ab';c.font='bold '+radius*.68+'px Georgia';c.fillText(title,0,radius*.22)
   const occupied=[]
   function label(text,u,v,color,force=false){
    c.font='600 12px Microsoft Yahei,sans-serif'
    const t=c.measureText(text).width/2+5
    if(zoom>=2.4&&!force&&stars.some(p=>Math.abs(p.u-u)<t+6&&Math.abs(p.v-v+4)<15))return
    if(!force&&occupied.some(([a,b,l])=>Math.abs(a-u)<l+t&&Math.abs(b-v)<21))return
    occupied.push([u,v,t]);c.fillStyle='#091326ee';c.fillRect(u-t,v-14,t*2,20);c.fillStyle=color;c.fillText(text,u,v)
   }
   for(const p of stars){
    const r=data[p.id],color=r?.ok===false?'#ff817e':p.color
    const size=Math.min(9,Math.max(2.3,s*5))+(p===active?3:0)
    glow(p.u,p.v,size*3,color);dot(p.u,p.v,size,color)
    dot(p.u,p.v,size*.62,r?.ok?'#135955':r?color:'#17243c')
    if(r?.ok&&zoom>1.4){c.fillStyle='#fff';c.font='bold 13px Arial';c.fillText('✓',p.u,p.v+4)}
   }
   if(zoom<2.4){
    for(const arm of arms){
     const p=arm.nodes.at(-1)
     const t=arm.a+.085
     const u=Math.cos(t)*Math.min(w*.415,520*s)
     const v=Math.sin(t)*Math.min(h*.426,468*s)
     line({x:p.u,y:p.v},{x:u,y:v},arm.color+'50')
     label(arm.title,u,v+4,arm.color)
    }
   }else{
    for(const p of [...related,...stars.filter(p=>!related.has(p)&&p!==active)])label(p.name,p.u,p.v+24,p.color)
   }
   if(active)label(active.name,active.u,active.v-17,'#fff1b9',true)
   c.restore()
   document.getElementById('scale408').textContent=Math.round(zoom*100)+'%'
   document.getElementById('spaceHint').textContent=active?active.name+'　·　金线连接相关考点':'拖动画布 · 滚轮或双指缩放 · 点击星点学习'
  }
  observer=new ResizeObserver(()=>{
   w=canvas.clientWidth;h=canvas.clientHeight;base=Math.min((w-72)/1010,(h-60)/1010)
   const ratio=Math.min(devicePixelRatio,2)
   canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0);draw()
  })
  observer.observe(canvas)
  const pointers=new Map()
  let moved=false,start,dist
  const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
  function hit(e){
   let best=null,min=15
   for(const p of stars){
    const d=Math.hypot(e.offsetX-w/2-(x+p.x)*s,e.offsetY-h/2-(y+p.y)*s)
    if(d<min){min=d;best=p}
   }
   return best
  }
  canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015),(e.offsetX-w/2)/base,(e.offsetY-h/2)/base)}
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
   start=e;moved=pointers.size>1;if(moved)dist=distance()
  }
  canvas.onpointermove=e=>{
   const old=pointers.get(e.pointerId)
   if(!old){const p=hit(e);if(hover!==p){hover=p;canvas.style.cursor=p?'pointer':'grab';draw()}return}
   pointers.set(e.pointerId,e)
   if(pointers.size===2){
    const d=distance(),[a,b]=[...pointers.values()]
    if(dist&&d)scale(d/dist,(a.offsetX+b.offsetX-w)/2/base,(a.offsetY+b.offsetY-h)/2/base)
    dist=d;return
   }
   if(Math.hypot(e.x-start.x,e.y-start.y)>4)moved=true
   if(moved){x+=(e.x-old.x)/s;y+=(e.y-old.y)/s;hover=null;draw()}
  }
  canvas.onpointerleave=()=>{if(hover){hover=null;draw?.()}}
  canvas.onpointercancel=e=>pointers.delete(e.pointerId)
  canvas.onpointerup=e=>{
   pointers.delete(e.pointerId)
   const p=hit(e)
   if(!moved&&p)open(p.id)
  }
 }
 return {detach(){observer?.disconnect();draw=null},markup,scale,subject,locate,mount,reset}
}

