// node tools/restore.cjs backup.json > initialize.sql (UTF-8). Empty catalog only.
const fs=require('node:fs')
if(!process.argv[2])throw Error('请提供备份 JSON 文件路径')
const data=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
const tables=['subjects','chapters','points','lessons','questions','words']
const sql=['begin;', 'lock table day100_private.version in exclusive mode;',`do $$ begin
 if (select rev from day100_private.version where id=1) is distinct from 0
 or ${tables.map(t=>'exists(select from day100_private.'+t+')').join(' or ')}
 then raise exception 'Only an empty catalog can be initialized'; end if;
end $$;`]
for(const name of tables){
 const rows=data[name]
 if(!Array.isArray(rows)||!rows.length)throw Error('缺失题库表 '+name)
 const json=JSON.stringify(rows)
 let tag='seed'
 while(json.includes('$'+tag+'$'))tag+='x'
 const literal='$'+tag+'$'+json+'$'+tag+'$'
 sql.push('insert into day100_private.'+name+' select * from jsonb_populate_recordset(null::day100_private.'+name+','+literal+'::jsonb);')
}
const rev=Number(data.rev??1)
if(!Number.isSafeInteger(rev)||rev<1)throw Error('版本无效')
sql.push('update day100_private.version set rev='+rev+' where id=1;','commit;')
process.stdout.write(sql.join('\n'))
