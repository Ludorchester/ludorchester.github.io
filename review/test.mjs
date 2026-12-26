import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fakeRepository} from './local.mjs'
import worker,{createReview,parseRequest} from './worker.mjs'
import {Problem,digest,inspect} from './article.mjs'

const user={id:12,login:'test-user'}
const draft={slug:'Draft-09af2799-87bb-4c40-aa6e-d57e20005c10',cat:'scenario',title:'星の灯し方',body:'<h2>冒頭</h2><p>旅の始まり。</p>',base:null,assets:{}}
const article=JSON.parse((await readFile(new URL('../docs/library.js',import.meta.url),'utf8')).trim().slice(14,-1))

test('every published article is supported after browser normalization',()=>{
  for(const [slug,entry] of Object.entries(article)){
    assert.doesNotThrow(()=>inspect(entry.body.replaceAll(' />','>').replaceAll(' download>',' download="">')),slug)
  }
})
test('branches only, fixed paths, only one PR after retry',async()=>{
  const mock=fakeRepository()
  const result=await createReview(draft,user,mock.request)
  assert.deepEqual(result,{number:1})
  assert.match(mock.ref,/^refs\/heads\/editor\/12-[a-f0-9]{24}$/)
  assert.deepEqual(mock.files.map(f=>f.path),['articles/'+draft.slug+'.html','articles.json','docs/library.js','docs/index.html'])
  const version=(await digest(mock.files[2].content)).slice(0,12)
  assert.ok(mock.files[3].content.includes('library.js?v='+version))
  assert.deepEqual(await createReview(draft,user,mock.request),result)
  assert.equal(mock.paths.filter(p=>p==='/pulls').length,1)
})
test('existing edits require the original version',async()=>{
  const edit={...draft,slug:'Start-Here'}
  await assert.rejects(createReview(edit,user,fakeRepository().request),Problem)
  edit.base=await digest(JSON.stringify(article[edit.slug]))
  await createReview(edit,user,fakeRepository().request)
})
test('reject paths, scripts, invalid images and missing content before writing',async()=>{
  for(const change of [{slug:'../docs/reader'},{slug:'constructor'},{slug:'Home'},{cat:'fake'},
    {body:'<svg onload="bad()"></svg>'},{body:'<img src="https://example.com">'},{body:'<p onclick="x">x</p>'},
    {body:'<a href="javascript:bad()">x</a>'},{body:'<p></p>'},{body:'<p>test</p><script></script>'},
    {assets:{'docs/reader.js':'a'}},{body:'<img src="images/editor-1234567890abcdef1234.png" alt="x">',assets:{'images/editor-1234567890abcdef1234.png':'MTIz'}}]){
    const mock=fakeRepository()
    await assert.rejects(createReview({...draft,...change},user,mock.request),Problem)
    assert.equal(mock.files.length,0)
    assert.equal(mock.ref,false)
  }
})
test('only image bytes matching their editor filename are added',async()=>{
  const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
  const path='images/editor-'+(await digest(Buffer.from(png,'base64'))).slice(0,20)+'.png'
  const mock=fakeRepository()
  await createReview({...draft,body:'<img src="'+path+'" alt="星">',assets:{[path]:png}},user,mock.request)
  assert.equal(mock.files[0].path,'docs/'+path)
})
test('cross-origin, missing OAuth, throttled and oversized posts fail closed',async()=>{
  const post=(origin='https://ludorchester.github.io',size=2)=>new Request('https://test.invalid/api/review',{method:'POST',headers:{origin,'content-type':'application/json','content-length':size},body:'{}'})
  assert.equal((await worker.fetch(post('https://other.invalid'),{})).status,403)
  const env=success=>({LIMITER:{limit:async()=>({success})}})
  assert.equal((await worker.fetch(post(),env(false))).status,429)
  assert.equal((await worker.fetch(post(),env(true))).status,401)
  await assert.rejects(parseRequest(post(undefined,8000001)),e=>e.status===413)
})

test('membership is required on login and checked again on every PR, without exposing GitHub tokens',async t=>{
  const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify'])
  const pk=Buffer.from(await crypto.subtle.exportKey('pkcs8',keys.privateKey)).toString('base64')
  const env={CLIENT_ID:'demo',PRIVATE_KEY_PKCS8:pk,CLIENT_SECRET:'mock-secret',LIMITER:{limit:async()=>({success:true})}}
  const mock=fakeRepository()
  const repo='https://api.github.com/repos/Ludorchester/ludorchester.github.io'
  const auth={code:'test-code',verifier:'x'.repeat(43)}
  let member=null, writing=false
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    const payload=init.body?JSON.parse(init.body):null
    assert.equal(init.redirect,'manual')
    if(url==='https://github.com/login/oauth/access_token'){
      assert.equal(payload.code_verifier,'x'.repeat(43))
      assert.equal(payload.redirect_uri,'https://ludorchester.github.io/editor/')
      return Response.json({access_token:'fake-user'})
    }
    if(url==='https://api.github.com/user'){
      assert.equal(init.headers.Authorization,'Bearer fake-user')
      return Response.json({...user,type:'User'})
    }
    if(url===repo+'/installation')return Response.json({id:123})
    if(url==='https://api.github.com/app/installations/123/access_tokens'){
      assert.deepEqual(payload.permissions,writing?{members:'read',contents:'write',pull_requests:'write'}:{members:'read'})
      assert.deepEqual(payload.repositories,['ludorchester.github.io'])
      return Response.json({token:'fake-app'})
    }
    if(url==='https://api.github.com/orgs/Ludorchester/memberships/test-user'){
      assert.equal(init.headers.Authorization,'Bearer fake-app')
      return member?Response.json(member):new Response(null,{status:404})
    }
    assert.ok(url.startsWith(repo+'/'))
    assert.equal(init.headers.Authorization,'Bearer fake-app')
    const result=await mock.request(url.slice(repo.length),payload)
    return typeof result==='string'?new Response(result):result?Response.json(result):new Response(null,{status:404})
  })
  const send=(path,payload)=>{
    const body=JSON.stringify(payload)
    return worker.fetch(new Request('https://test.invalid/api/'+path,{method:'POST',headers:{origin:'https://ludorchester.github.io','content-type':'application/json','content-length':Buffer.byteLength(body)},body}),env)
  }
  assert.equal((await send('access',auth)).status,403)
  member={state:'pending',user}
  assert.equal((await send('access',auth)).status,403)
  member={state:'active',user}
  const result=await (await send('access',auth)).json()
  assert.deepEqual(Object.keys(result),['session'])
  const {session}=result
  assert.doesNotMatch(session,/fake-user|fake-app|mock-secret/)
  assert.equal((await send('review',{draft,...auth})).status,401)
  assert.equal((await send('review',{draft,session:session.replace('test-user','other')})).status,401)
  writing=true
  member=null
  assert.equal((await send('review',{draft,session})).status,403)
  member={state:'active',user:{...user,id:42}}
  assert.equal((await send('review',{draft,session})).status,403)
  assert.equal(mock.paths.length,0)
  member={state:'active',user}
  assert.deepEqual(await (await send('review',{draft,session})).json(),{number:1})
  t.mock.method(Date,'now',()=>Number(session.split('.')[2])+1)
  assert.equal((await send('review',{draft,session})).status,401)
})
