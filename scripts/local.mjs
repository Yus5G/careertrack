import {createServer} from 'node:http';
import {sqlite} from './sqlite.mjs';
import worker from '../dist/server/index.js';
const DB=sqlite(),port=Number(process.env.PORT||3000);
createServer(async(req,res)=>{
 try{
 const body=[];for await(const chunk of req)body.push(chunk);
 const headers=new Headers();for(const [k,v] of Object.entries(req.headers))if(v)headers.set(k,Array.isArray(v)?v.join(','):v);
 // LOCAL ONLY: never trust headers from the browser as identity.
 headers.set('oai-authenticated-user-id','local-demo');headers.set('oai-authenticated-user-email','developer@local.test');
 const url='http://'+(req.headers.host||'localhost:'+port)+(req.url||'/');
 const response=await worker.fetch(new Request(url,{method:req.method,headers,body:!['GET','HEAD'].includes(req.method)?Buffer.concat(body):undefined}),{DB});
 res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){console.error(e);res.writeHead(500);res.end('Local server error')}
}).listen(port,'127.0.0.1',()=>console.log('CareerTrack local single-user development: http://localhost:'+port));
