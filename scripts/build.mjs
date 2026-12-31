import {build} from 'esbuild';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
const bundle=await build({entryPoints:['src/main.tsx'],bundle:true,minify:true,write:false,format:'esm',target:'es2022'});
const js=bundle.outputFiles[0].text;
const html=await readFile('src/index.html','utf8'),css=await readFile('src/style.css','utf8'),api=await readFile('worker/api.js','utf8');
const assets={'/':{type:'text/html; charset=utf-8',body:html},'/app.js':{type:'text/javascript; charset=utf-8',body:js},'/style.css':{type:'text/css; charset=utf-8',body:css}};
await writeFile('dist/server/index.js',api+'\nconst assets='+JSON.stringify(assets)+';\n'+`export default {async fetch(request,env){const path=new URL(request.url).pathname;if(path.startsWith('/api/'))return handleApi(request,env);const asset=assets[path];if(!asset)return new Response('Not found',{status:404});return new Response(asset.body,{headers:{'Content-Type':asset.type,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"}})}};`);
await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
