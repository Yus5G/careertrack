import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function sqlite(path='careertrack.sqlite'){
 const db=new DatabaseSync(path);
 db.exec(readFileSync(new URL('../drizzle/0000_initial.sql',import.meta.url),'utf8'));
 const statement=(sql,args=[])=>({bind:(...args)=>statement(sql,args),all:async()=>({results:db.prepare(sql).all(...args)}),first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:db.prepare(sql).run(...args)}),sql,args});
 return {prepare:statement,batch:async(stmts)=>{db.exec('BEGIN');try{const result=stmts.map(s=>({meta:db.prepare(s.sql).run(...s.args)}));db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}},close:()=>db.close()};
}
