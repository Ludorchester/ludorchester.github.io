import {prepare, Problem, digest} from './article.mjs'

const origin='https://ludorchester.github.io'
const repository='Ludorchester/ludorchester.github.io'
const api='https://api.github.com'
const repo=api+'/repos/'+repository
const encoder=new TextEncoder()
const base64url=data=>btoa(String.fromCharCode(...data)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
async function github(url,token,data,raw=false,optional=false) {
  const headers={'User-Agent':'Stella-Editor','Content-Type':'application/json',Accept:raw?'application/vnd.github.raw+json':'application/json'}
  if(token) headers.Authorization='Bearer '+token
  const r=await fetch(url,{headers,method:data?'POST':'GET',redirect:'manual',body:JSON.stringify(data)})
  if(optional && r.status===404)return null
  if(!r.ok)throw new Error('GitHub request failed')
  return raw?r.text():r.json()
}

async function identify(env,code,verifier) {
  const fail=new Problem('本人確認に失敗しました。もう一度「掲載を依頼」を押してください。',401)
  if(typeof code!=='string'||!/^[a-zA-Z0-9_-]{8,128}$/.test(code)||
     typeof verifier!=='string'||!/^[\w-]{43}$/.test(verifier))throw fail
  const auth=await github('https://github.com/login/oauth/access_token',null,{
    client_id:env.CLIENT_ID,client_secret:env.CLIENT_SECRET,code,
    redirect_uri:origin+'/editor/',code_verifier:verifier
  })
  if(!auth.access_token)throw fail
  const user=await github(api+'/user',auth.access_token)
  if(!Number.isSafeInteger(user.id)||!/^[a-zA-Z0-9-]{1,39}$/.test(user.login)||user.type!=='User')throw fail
  return user
}

// Install the dedicated GitHub App only on the Stella repository.
async function installationToken(env) {
  const now=Math.floor(Date.now()/1000)
  const json=obj=>base64url(encoder.encode(JSON.stringify(obj)))
  const payload=json({alg:'RS256',typ:'JWT'})+'.'+json({iat:now-60,exp:now+300,iss:env.CLIENT_ID})
  const algorithm={name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'}
  const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(env.PRIVATE_KEY_PKCS8),x=>x.charCodeAt(0)),algorithm,false,['sign'])
  const signature=await crypto.subtle.sign(algorithm,key,encoder.encode(payload))
  const jwt=payload+'.'+base64url(new Uint8Array(signature))
  const {id}=await github(repo+'/installation',jwt)
  const {token}=await github(api+'/app/installations/'+id+'/access_tokens',jwt,{
    repositories:['ludorchester.github.io'],permissions:{contents:'write',pull_requests:'write'}
  })
  if(!token)throw new Error('No installation')
  return token
}

export async function createReview(draft,user,request) {
  const head=await request('/git/ref/heads/main')
  const main=await request('/git/commits/'+head.object.sha)
  const [source,index,tree]=await Promise.all([
    request('/contents/docs/library.js?ref='+main.sha,undefined,true),
    request('/contents/docs/index.html?ref='+main.sha,undefined,true),
    request('/git/trees/'+main.tree.sha+'?recursive=1')
  ])
  if(tree.truncated)throw new Error('Incomplete tree')
  const files=await prepare(draft,source,index,new Set(tree.tree.map(x=>x.path)))
  const fingerprint=await digest(JSON.stringify([draft.slug,draft.title,draft.cat,draft.body]))
  const branch='editor/'+user.id+'-'+fingerprint.slice(0,24)
  const ref='/git/ref/heads/'+branch
  const lookup=async()=>{
    const prs=await request('/pulls?state=all&base=main&head='+encodeURIComponent('Ludorchester:'+branch))
    return prs.find(p=>p.head.ref===branch&&p.head.repo?.full_name===repository)
  }
  const previous=await lookup()
  if(previous){
    if(previous.state==='open')return {number:previous.number}
    throw new Problem('この内容はすでに確認済みです。掲載依頼一覧をご確認ください。',409)
  }
  const title='【Stella Editor】'+draft.title.replaceAll('@','＠')
  const entries=[]
  for(const {path,base64,content} of files){
    const file={mode:'100644',type:'blob',path}
    if(base64)file.sha=(await request('/git/blobs',{content:base64,encoding:'base64'})).sha
    else file.content=content
    entries.push(file)
  }
  const next=await request('/git/trees',{base_tree:main.tree.sha,tree:entries})
  const existing=await request(ref,undefined,false,true)
  if(existing){
    const commit=await request('/git/commits/'+existing.object.sha)
    if(commit.tree.sha!==next.sha)throw new Problem('依頼中の原稿があります。掲載依頼一覧をご確認ください。',409)
  }else{
    const commit=await request('/git/commits',{message:title,tree:next.sha,parents:[main.sha]})
    await request('/git/refs',{ref:'refs/heads/'+branch,sha:commit.sha})
  }
  const pr=await request('/pulls',{base:'main',head:branch,title,body:'Stella Editor からの掲載依頼です。\n\n投稿者　https://github.com/'+user.login+'\n\n本文と画像の確認をお願いします。'})
  return {number:pr.number}
}

export async function parseRequest(req){
  const length=Number(req.headers.get('Content-Length'))
  if(req.headers.get('Content-Type')!=='application/json'||req.headers.has('Content-Encoding'))throw new Problem('形式を確認してください。',415)
  if(!Number.isInteger(length)||length<1||length>8000000)throw new Problem('原稿のサイズを確認してください。',413)
  try{return await req.json()}catch{throw new Problem('原稿の形式を確認してください。')}
}

export default {
  async fetch(req,env){
    if(req.headers.get('Origin')!==origin||new URL(req.url).pathname!=='/api/review')return new Response(null,{status:403})
    const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Content-Type',
      'Access-Control-Allow-Methods':'POST','Cache-Control':'no-store','Vary':'Origin'}
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
    if(req.method!=='POST')return new Response(null,{status:405,headers})
    try{
      const limit=async key=>{
        if(!(await env.LIMITER.limit({key})).success)throw new Problem('少し時間を置いてお試しください。',429)
      }
      await limit('ip:'+req.headers.get('CF-Connecting-IP'))
      const {draft,code,verifier}=await parseRequest(req)
      const user=await identify(env,code,verifier)
      await limit('user:'+user.id)
      const token=await installationToken(env)
      const result=await createReview(draft,user,(path,...args)=>github(repo+path,token,...args))
      return Response.json(result,{headers})
    }catch(err){
      const known=err instanceof Problem
      return Response.json({message:known?err.message:'受付結果を確認できません。再送前に掲載依頼一覧をご確認ください。'},{status:known?err.status:502,headers})
    }
  }
}
