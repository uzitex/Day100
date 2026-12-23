const Account=(()=>{
 const fields=['day100v1','dayQuiz','whaleDays','palPrefs','dayStars1','dayWords']
 const remote=!!(cloud.url&&cloud.publishableKey)&&!(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('local'))
 const local=location.hostname==='127.0.0.1'&&location.protocol==='http:'
 const scope='day100:'+ (remote?cloud.url:location.origin)
 let user=JSON.parse(sessionStorage.getItem(scope)||'null'),timer,busy=null
 const guest=()=>Object.fromEntries(fields.filter(k=>localStorage[k]).map(k=>[k,localStorage[k]]))
 function keep(){sessionStorage.setItem(scope,JSON.stringify(user))}
 function status(msg){
  document.getElementById('accountBtn').textContent=user?(user.dirty?'待同步':'我的账户'):'登录'
  document.getElementById('accountNote').textContent=msg||''
 }
 let renewing
 async function request(action,body={},who=user){
  if(remote&&who?.refresh&&Date.now()>who.until-90000){
   renewing??=fetch(cloud.url+'/auth/v1/token?grant_type=refresh_token',{
    method:'POST',headers:{apikey:cloud.publishableKey,'Content-Type':'application/json'},
    body:JSON.stringify({refresh_token:who.refresh})
   }).then(async res=>{
    const data=await res.json()
    if(!res.ok||!data.access_token)throw Error('登录已过期，请先下载备份，再退出重新登录。')
    Object.assign(who,{token:data.access_token,refresh:data.refresh_token,until:Date.now()+data.expires_in*1000})
    if(user===who)keep()
   }).finally(()=>renewing=null)
   await renewing
  }
  const headers={'Content-Type':'application/json'}
  let url='/api/'+action
  if(remote){
   headers.apikey=cloud.publishableKey
   const auth={login:'token?grant_type=password',signup:'signup',logout:'logout'}
   url=cloud.url.replace(/\/$/,'')+(auth[action]?'/auth/v1/'+auth[action]:'/rest/v1/rpc/'+(action==='publish'?'day100_publish':action==='overview'?'day100_overview':'day100_sync'))
   if(action==='save')body={expected:body.revision,snapshot:body.payload}
  }
  if(who?.token)headers.Authorization='Bearer '+who.token
  const res=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(15000)})
  const data=await res.json().catch(()=>({}))
  if(data.conflict)throw Error('另一页面已更新。请下载本页备份，再读取账户记录。')
  if(!res.ok){
   const hints={
    invalid_credentials:'邮箱或密码不正确，或还未注册成功。首次使用请先点击“注册新账户”。',
    email_address_invalid:'注册失败，邮箱未被接受。请检查拼写，使用能收信的项目成员邮箱再注册。',
    email_address_not_authorized:'当前邮件服务只允许项目成员邮箱。请换用项目成员邮箱，或联系管理员配置邮件服务。',
    email_not_confirmed:'请先点击注册邮件里的验证链接，再回来登录。',
    over_email_send_rate_limit:'验证邮件发送过于频繁，请稍后再试。',
    user_already_exists:'邮箱已注册，请直接登录。'
   }
   const code=data.error_code||data.code
   const message=typeof data==='string'?data:data.msg||data.message||data.error_description
   throw Error(hints[code]||(message==='Invalid login credentials'?hints.invalid_credentials:message)||'连接失败，请检查服务或重新登录。')
  }
  return data
 }
 function sync(){
  if(!user)return
  clearTimeout(timer)
  if(busy)return busy
  const payload={...user.payload}
  if(!user.dirty){status('本页没有待上传的更改。可读取账户记录获取其他设备的进度。');return}
  status('同步中…')
  busy=request('save',{revision:user.revision,payload}).then(data=>{
   user.revision=data.revision
   user.dirty=fields.some(k=>payload[k]!==user.payload[k])
   keep();status('已保存到'+(remote?'云端':'本机数据库'))
   if(user.dirty)timer=setTimeout(sync,400)
  }).catch(e=>status(e.message)).finally(()=>busy=null)
  return busy
 }
 const storage=new Proxy({},{
  get(_,k){return user?user.payload[k]:localStorage[k]},
  set(_,k,v){
   if(!user){localStorage[k]=v;return true}
   if(user.payload[k]!==v){
    user.payload[k]=v;user.dirty=true;keep();status('正在等待同步')
    clearTimeout(timer);timer=setTimeout(sync,650)
   }
   return true
  }
 })
 function restore(who,data){
  user={...who,payload:data.payload,revision:data.revision,dirty:false}
  keep();location.reload()
 }
 async function run(action){
  if(busy)await busy
  try{
   if(action==='backup'){
    const url=URL.createObjectURL(new Blob([JSON.stringify(user?.payload||guest())],{type:'application/json'}))
    const a=document.createElement('a');a.download='Day100-'+key()+'.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return
   }
   if(action==='sync')return sync()
   if(action==='load'){
    if(user.dirty&&!confirm('读取账户记录会放弃当前未同步的修改，继续吗？'))return
    clearTimeout(timer)
    restore(user,await request('load'));return
   }
   if(action==='logout'){
    if(user.dirty)await sync()
    clearTimeout(timer)
    if(user.dirty&&!confirm('仍有未同步的修改，退出后会丢失。确定退出吗？'))return
    await request('logout').catch(()=>{})
    user=null;sessionStorage.removeItem(scope);location.reload();return
   }
   const form=document.getElementById('credentials')
   if(!form.reportValidity())return
   const credentials=Object.fromEntries(new FormData(form))
   status('正在连接…')
   const data=await request(action,credentials,null)
   const who={email:credentials.email,token:data.token||data.access_token,refresh:data.refresh_token,until:Date.now()+(data.expires_in||86400)*1000}
   if(!who.token){status('请先通过邮箱确认注册，再返回登录。');return}
   let row=await request('load',{},who)
   if(!row.revision&&Object.keys(guest()).length&&confirm('新账户暂无记录。复制当前访客的学习数据到'+(remote?'云端':'本机数据库')+'吗？访客数据会保留。')){
    row=await request('save',{revision:0,payload:guest()},who)
   }
   restore(who,row)
  }catch(e){status(e.message)}
 }
 function show(){
  const box=document.getElementById('accountBox')
  document.getElementById('accountBody').innerHTML=user?
   `<p>${esc(user.email)} · ${remote?'云端':'本机'}账户</p><p>修改后自动保存。换设备学习前请先读取最新记录。登录仅在当前标签页有效。关闭前请等“待同步”消失。</p><button class="primary" onclick="Account.run('sync')">立即同步</button><button onclick="Account.run('load')">读取账户记录</button><button onclick="Account.run('logout')">退出并返回访客</button>${remote?'<a class="soft" href="admin.html">题库管理 ↗</a>':''}`:
   remote||local?`<p>${remote?'首次使用请先注册 Day100 账户。默认邮件服务仅支持项目成员邮箱，收到验证邮件后确认并返回登录。':'本机账户 · 仅此电脑的预览服务可用，邮箱仅作用户名'}</p><form id="credentials" onsubmit="event.preventDefault();Account.run('login')"><input required type="email" name="email" placeholder="邮箱" autocomplete="username"><input required type="password" name="password" minlength="10" maxlength="128" placeholder="密码（至少 10 位）" autocomplete="current-password"><div class="line"><button class="primary">登录</button><button type="button" onclick="Account.run('signup')">注册新账户</button></div></form>`:
   '<p>当前是静态访客模式。双击项目目录的 preview.cmd，通过本机服务注册和登录。直接打开文件与本机服务的访客记录彼此独立。</p>'
  if(local&&!user)document.getElementById('accountBody').insertAdjacentHTML('beforeend',remote?'<p><a href="/?local=1">改用本机独立账户</a></p>':'<p><a href="/">切换到云端账户</a></p>')
  if(!box.open)box.showModal()
 }
 window.addEventListener('beforeunload',e=>{if(user?.dirty){e.preventDefault();e.returnValue=true}})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&user?.dirty)sync()})
 window.addEventListener('DOMContentLoaded',()=>{status();if(user?.dirty)sync()})
 return {storage,show,run,
  get online(){return !!user&&remote},
  admin(action,body){
   if(!remote||!user||!['overview','publish'].includes(action))throw Error('请先登录云端管理员账号。')
   return request(action,body)
  },footer:()=>user?(remote?'云端账户':'本机数据库账户')+' · 修改后自动同步':'访客模式 · 数据保存在此浏览器'}
})()
const studyStore=Account.storage
