// Read only worksheet values. No formulas, macros, external relationships or embedded objects.
async function worksheet(file){
 const buffer=await file.arrayBuffer(),view=new DataView(buffer)
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
 const decode=bytes=>new TextDecoder().decode(bytes)
 let end=buffer.byteLength-22
 while(end>=0&&u32(end)!==0x06054b50)end--
 if(end<0)throw Error('请使用标准的 .xlsx 工作簿。')
 const entries=new Map()
 let at=u32(end+16)
 for(let i=0;i<u16(end+10);i++){
  if(u32(at)!==0x02014b50)throw Error('工作簿目录损坏。')
  const n=u16(at+28),path=decode(buffer.slice(at+46,at+46+n))
  entries.set(path,{offset:u32(at+42),len:u32(at+20),method:u16(at+10)})
  at+=46+n+u16(at+30)+u16(at+32)
 }
 async function xml(path){
  const entry=entries.get(path)
  if(!entry)throw Error('缺少工作表，请用模板填写。')
  const {offset,len,method}=entry,start=offset+30+u16(offset+26)+u16(offset+28)
  if(![0,8].includes(method))throw Error('不支持加密或特殊压缩工作簿。')
  let stream=file.slice(start,start+len).stream()
  if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
  const reader=stream.getReader(),parts=[]
  for(let total=0;;){
   const {value,done}=await reader.read()
   if(done)break
   total+=value.length
   if(total>16000000){await reader.cancel();throw Error('请拆分工作簿，每批不超过 1000 行。')}
   parts.push(value)
  }
  const source=await new Blob(parts).text()
  if(/<!DOCTYPE/i.test(source))throw Error('请使用纯数据工作表。')
  const doc=new DOMParser().parseFromString(source,'application/xml')
  if(doc.querySelector('parsererror'))throw Error('工作表解析失败。')
  return doc
 }
 const shared=entries.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).querySelectorAll('si')].map(node=>node.textContent):[]
 const sheets=[...entries.keys()].filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k))
 if(sheets.length!==1)throw Error('每个导入文件请只保留一个工作表。')
 const sheet=await xml(sheets[0])
 if(sheet.querySelector('f'))throw Error('请先将公式粘贴为值，再上传。')
 const rows=[...sheet.querySelectorAll('sheetData row')].map(row=>{
  const values=[]
  for(const cell of row.querySelectorAll('c')){
   const col=cell.getAttribute('r').match(/^[A-Z]+/)[0]
   const pos=[...col].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1
   const value=cell.querySelector('v')?.textContent??cell.querySelector('is')?.textContent??''
   values[pos]=cell.getAttribute('t')==='s'?shared[Number(value)]:value
  }
  return values
 }).filter(row=>row.some(Boolean))
 const headers=rows.shift()
 if(!headers?.includes('题干'))throw Error('表头需含“题干”，请使用下载模板。')
 return rows.map(r=>Object.fromEntries(headers.flatMap((h,i)=>h?[[h.trim(),r[i]??'']]:[])))
}
async function readQuestions(file){
 if(!file?.size||file.size>5000000)throw Error('请选择不超过 5 MB 的 JSON 或 Excel 文件。')
 const data=/\.xlsx$/i.test(file.name)?await worksheet(file):JSON.parse(await file.text())
 if(!Array.isArray(data)||!data.length||data.length>1000)throw Error('每次导入 1 至 1000 道题。')
 return data.map(q=>{
  if(Array.isArray(q)){
   const [subject,prompt,choices,answer,reason]=q
   return {subject,prompt,choices,answer,reason}
  }
  if(q.prompt)return q
  return {subject:q.科目,prompt:q.题干,choices:[q.A,q.B,q.C,q.D],answer:String(q.答案||'').trim().toUpperCase(),reason:q.解析,
   year:q.年份,level:q.难度,topic:q.知识点,chapter:q.章节,note:q.讲解}
 })
}
