export const statuses=['Wishlist','Applied','Interview','Offer','Rejected','Withdrawn'];
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const dateOK=v=>v===''||(/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v);
export function validate(input){
 if(!input||typeof input!=='object') throw Error('Invalid request');
 const value=(k,max,required=false)=>{let v=input[k]??'';if(typeof v!=='string'||v.trim().length>max||(required&&!v.trim()))throw Error('Invalid '+k);return v.trim()};
 const data={company:value('company',120,true),role:value('role',160,true),status:value('status',20,true),location:value('location',120),link:value('link',1000),applied_date:value('applied_date',10),deadline:value('deadline',10),notes:value('notes',3000)};
 if(!statuses.includes(data.status))throw Error('Invalid status');
 if(!dateOK(data.applied_date)||!dateOK(data.deadline))throw Error('Invalid date');
 if(data.link){let u;try{u=new URL(data.link)}catch{throw Error('Use a valid web link')}if(!['https:','http:'].includes(u.protocol))throw Error('Use an https or http link')}
 return data;
}
const fields=['company','role','status','location','link','applied_date','deadline','notes'];
const dateOffset=(days)=>{const d=new Date();d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)};
export function sampleRows(){
 return [
 ['Microsoft','Software Engineer Intern','Interview','Reston, VA',-12,4],
 ['Amazon Web Services','Cloud Support Intern','Applied','Herndon, VA',-8,9],
 ['Capital One','Technology Internship','Offer','McLean, VA',-22,7],
 ['Leidos','Cybersecurity Intern','Applied','Reston, VA',-5,12],
 ['Booz Allen Hamilton','Data Science Intern','Wishlist','McLean, VA',null,3],
 ['IBM','Software Developer Intern','Rejected','Remote',-18,null],
 ['Google','STEP-style Software Internship','Wishlist','Remote',null,15],
 ['MITRE','Systems Engineering Intern','Interview','McLean, VA',-10,5],
 ['Oracle','Backend Engineer Intern','Applied','Remote',-2,18]
 ].map(([company,role,status,location,applied,deadline])=>({company,role,status,location,applied_date:applied===null?'':dateOffset(applied),deadline:deadline===null?'':dateOffset(deadline),link:'',notes:'Fictional example for demonstration; not a real application or verified opening.'}));
}
const insert=(db,owner,data,demo=0)=>{let now=new Date().toISOString();return db.prepare('INSERT INTO applications (id,owner,company,role,status,location,link,applied_date,deadline,notes,demo,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),owner,...fields.map(k=>data[k]),demo,now,now)};
export async function handleApi(request,env){
 const path=new URL(request.url).pathname;const method=request.method;const owner=request.headers.get('oai-authenticated-user-id');
 if(!owner)return json({error:'Sign in to continue.'},401);
 if(path==='/api/me'&&method==='GET')return json({name:request.headers.get('oai-authenticated-user-email')?.split('@')[0]||'CareerTrack user'});
 if(!env.DB)return json({error:'Database binding is unavailable.'},503);
 const db=env.DB;
 // Reject cross-origin writes; identity is supplied by the hosting gateway, never the browser.
 if(method!=='GET'){const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)return json({error:'Invalid origin'},403)}
 try{
 if(path==='/api/applications'&&method==='GET'){
 const rows=await db.prepare('SELECT id, company, role, status, location, link, applied_date, deadline, notes, demo, created_at, updated_at FROM applications WHERE owner=? ORDER BY updated_at DESC').bind(owner).all();return json(rows.results??[]);
 }
 if(path==='/api/applications'&&method==='POST'){
 let data;try{data=validate(await request.json())}catch(e){return json({error:e.message},400)}
 await insert(db,owner,data).run();return json({ok:true},201);
 }
 if(path==='/api/demo'&&method==='POST'){
 const existing=await db.prepare('SELECT COUNT(*) AS n FROM applications WHERE owner=? AND demo=1').bind(owner).first();
 if(existing.n)return json({error:'Sample records already exist.'},409);
 await db.batch(sampleRows().map(row=>insert(db,owner,row,1)));return json({ok:true},201);
 }
 if(path==='/api/demo'&&method==='DELETE'){await db.prepare('DELETE FROM applications WHERE owner=? AND demo=1').bind(owner).run();return json({ok:true})}
 const match=path.match(/^\/api\/applications\/([a-zA-Z0-9-]+)$/);
 if(match&&['PUT','DELETE'].includes(method)){
 const id=match[1];let result;
 if(method==='DELETE')result=await db.prepare('DELETE FROM applications WHERE id=? AND owner=?').bind(id,owner).run();
 else {let data;try{data=validate(await request.json())}catch(e){return json({error:e.message},400)}
 result=await db.prepare('UPDATE applications SET company=?,role=?,status=?,location=?,link=?,applied_date=?,deadline=?,notes=?,updated_at=? WHERE id=? AND owner=?').bind(...fields.map(k=>data[k]),new Date().toISOString(),id,owner).run()}
 return result.meta?.changes?json({ok:true}):json({error:'Application not found.'},404);
 }
 return json({error:'Not found'},404);
 }catch(e){console.error('API operation failed',e);return json({error:'Database operation failed. Please try again.'},500)}
}
