// Loopback-only rehearsal. There is deliberately no GitHub credential or outbound request.
import {createServer} from 'node:http'
import {readFile,readdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,extname} from 'node:path'
import {createReview,parseRequest} from './worker.mjs'
import {Problem,digest} from './article.mjs'

const root=fileURLToPath(new URL('../docs/',import.meta.url))
const host='127.0.0.1:8776'
const types={'.svg':'image/svg+xml','.ico':'image/x-icon','.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.pdf':'application/pdf','.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation'}
const read=path=>readFile(resolve(root,path),'utf8').then(text=>text.replaceAll('\r\n','\n'))

export function fakeRepository(){
  const result={files:[],pr:null,paths:[],ref:false}
  result.request=async (path,data)=>{
    result.paths.push(path)
    if(path==='/git/ref/heads/main')return {object:{sha:'main-id'}}
    if(path==='/git/commits/main-id')return {sha:'main-id',tree:{sha:'root-id'}}
    if(path==='/contents/docs/library.js?ref=main-id')return read('library.js')
    if(path==='/contents/docs/index.html?ref=main-id')return read('index.html')
    if(path==='/git/trees/root-id?recursive=1'){
      const tree=(await readdir(root,{recursive:true})).map(name=>({path:'docs/'+name.replaceAll('\\','/')}))
      return {tree}
    }
    if(path.startsWith('/pulls?'))return result.pr?[result.pr]:[]
    if(path.startsWith('/git/ref/heads/editor/'))return result.ref?{object:{sha:'new-id'}}:null
    if(path==='/git/commits/new-id')return {tree:{sha:result.tree}}
    if(path==='/git/blobs')return {sha:await digest(data.content)}
    if(path==='/git/trees'){
      result.files=data.tree
      result.tree=await digest(JSON.stringify(data.tree))
      return {sha:result.tree}
    }
    if(path==='/git/commits')return {sha:'new-id'}
    if(path==='/git/refs'&&data.ref.startsWith('refs/heads/editor/')){result.ref=data.ref;return {}}
    if(path==='/pulls'&&data.base==='main'&&result.ref==='refs/heads/'+data.head){
      result.pr={number:1,state:'open',head:{ref:data.head,repo:{full_name:'Ludorchester/ludorchester.github.io'}}}
      return result.pr
    }
    throw new Error('Unexpected GitHub method')
  }
  return result
}

async function handle(req,res){
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  if(req.headers.host!==host){res.writeHead(403).end();return}
  const url=new URL(req.url,'http://'+host)
  if(req.method==='POST'&&url.pathname==='/api/review'){
    if(req.headers.origin!=='http://'+host){res.writeHead(403).end();return}
    const payload=await parseRequest(new Request(url,{headers:req.headers,body:req,method:'POST',duplex:'half'}))
    const mock=fakeRepository()
    const review=await createReview(payload.draft,{id:1,login:'local'},mock.request)
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify({...review,simulated:true,files:mock.files.map(f=>f.path)}))
    return
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return}
  const name=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'')
  const mime=types[extname(name)]
  if(!mime||!/^(?:(?:editor|diagrams|images|downloads)\/)?[\w.-]+$/.test(name)){res.writeHead(404).end();return}
  const bytes=await readFile(resolve(root,name))
  res.setHeader('Content-Type',mime)
  res.end(bytes)
}
if(import.meta.main){
  createServer((req,res)=>handle(req,res).catch(e=>{
    res.writeHead(e instanceof Problem?e.status:404,{'Content-Type':'application/json'})
    res.end(JSON.stringify({message:e instanceof Problem?e.message:'確認できませんでした。'}))
  })).listen(8776,'127.0.0.1',()=>console.log('Local only: http://'+host+'/editor/'))
}
