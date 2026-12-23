// Export only bundled material. Never read account or browser storage.
const fs=require('node:fs'), vm=require('node:vm')
const read=n=>fs.readFileSync(__dirname+'/../dist/'+n+'.js','utf8')
const source=['course','english2','math2','politics','lessons','organization','operating-system','advanced'].map(read)
const stars=read('stars')
source.push(read('practice').split('const qdb=')[0],read('words').match(/const cards=[^]*?\.map\(s=>s.split\('\|'\)\)/)[0])
source.push(stars.slice(stars.indexOf('const courses='),stars.indexOf('function read()')),stars.slice(stars.indexOf('const sections='),stars.indexOf('// END LOCAL TOPICS')>=0?stars.indexOf('// END LOCAL TOPICS'):stars.indexOf('const route=')))
const {courses,sections,topics,lessons,bank,cards}=vm.runInNewContext(source.join('\n')+'\n;({courses,sections,topics,lessons,bank,cards})',{})
const data={subjects:courses.map((name,id)=>({id,name})),chapters:[],points:[],lessons:[],questions:[],words:cards.map(([word,meaning,example],id)=>({id,word,meaning,example}))}
sections.forEach(({course,title,ids},id)=>{
 data.chapters.push({id,subject:course,title})
 ids.forEach((point,position)=>{
  const [name,note,...first]=topics[point],unit=lessons[name]
  data.points.push({id:point,chapter:id,position,name,note})
  if(unit){const {qs,...body}=unit;data.lessons.push({id:point,body})}
  ;[first,...(unit?.qs||[])].forEach(([prompt,a,b,c,answer,reason],slot)=>{
   data.questions.push({id:data.questions.length+1,point,slot,subject:courses[course],prompt,choices:[a,b,c],answer,reason,level:['基础','基础','强化','综合'][slot]})
  })
 })
})
bank.forEach(([subject,prompt,choices,answer,reason],slot)=>data.questions.push({id:data.questions.length+1,point:null,slot,subject,prompt,choices,answer,reason,level:'基础'}))
process.stdout.write(JSON.stringify(data))
