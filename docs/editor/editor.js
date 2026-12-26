const $=id=>id.startsWith('#')?document.querySelector(id):document.getElementById(id), art=document.querySelector('article'),dlg=document.querySelector('dialog'),panel=$('panel')
const localReview=location.origin==='http://127.0.0.1:8776'
const intake=localReview?location.origin:document.querySelector('meta[name="stella-intake"]')?.content
const pendingKey='StellaAccessIntent'
const clientId=document.querySelector('meta[name="stella-client"]')?.content
const b64url=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const route='Editor'
const statusLine=$('accessStatus')
function lockEditor(reason){
 if(dlg.open)dlg.close()
 document.body.classList.add('locked')
 statusLine.textContent=reason
 $('signIn').disabled=false
}
async function signIn(){
 $('signIn').disabled=true
 try{
   const verifier=b64url(crypto.getRandomValues(new Uint8Array(32)))
   const challenge=b64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))
   const state=crypto.randomUUID()
   const slug=new URLSearchParams(location.search).get('article')
   sessionStorage.setItem(pendingKey,JSON.stringify({slug,state,verifier,at:Date.now()}))
   const params=new URLSearchParams({client_id:clientId,redirect_uri:location.origin+'/editor/',state,code_challenge:challenge,code_challenge_method:'S256'})
   location.assign('https://github.com/login/oauth/authorize?'+params)
 }catch{lockEditor('このブラウザで本人確認を開始できませんでした。')}
}
async function enterEditor(){
 const query=new URLSearchParams(location.search)
 if(localReview)return openWorkspace(null,query.get('article'))
 if(location.origin!=='https://ludorchester.github.io'||!intake||!clientId){
   statusLine.textContent='Stella の本番サイトからお開きください。'
   $('signIn').disabled=true
   return
 }
 $('signIn').onclick=signIn
 if(query.has('expired'))statusLine.textContent='下書きを保存しました。再度ログインして所属を確認してください。'
 if(!query.has('code')&&!query.has('error'))return
 history.replaceState(null,'',location.pathname)
 $('signIn').disabled=true
 statusLine.textContent='Ludorchester の所属を確認しています…'
 let intent,session
 try{
   intent=JSON.parse(sessionStorage.getItem(pendingKey)||'null')
   sessionStorage.removeItem(pendingKey)
   if(!intent?.state||query.get('state')!==intent.state||Date.now()-intent.at>600000)
     return lockEditor('本人確認の期限が切れました。もう一度ログインしてください。')
   if(query.has('error')||!query.get('code'))return lockEditor('GitHub で本人確認できませんでした。')
   const response=await fetch(intake+'/api/access',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000),body:JSON.stringify({code:query.get('code'),verifier:intent.verifier})})
   const result=await response.json()
   if(!response.ok||!result.session)return lockEditor(result.message||'所属を確認できませんでした。')
   session=result.session
 }catch{return lockEditor('通信に失敗しました。もう一度ログインしてください。')}
 openWorkspace(session,intent.slug)
}
addEventListener('pageshow',event=>{if(event.persisted&&!localReview)location.reload()})
enterEditor()

// Do not initialize draft storage, editing controls or shortcuts until login.
function openWorkspace(session,editSlug){
 document.body.classList.remove('locked')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function readDrafts(){
 try{return JSON.parse(localStorage.stellaEditorV1||'{"docs":{}}')}
 catch{return {docs:{}}}
}
const db=readDrafts()
let storedDrafts
try{storedDrafts=localStorage.getItem('stellaEditorV1')}catch{}
let d,timer,rng
const now=()=>new Date().toLocaleString('ja-JP')
const msg=s=>{if(dlg.open){panel.append(Object.assign(document.createElement('p'),{textContent:s}));return}
$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',4500)}
// Category artwork and common icons from Stella reader.js
const star='<svg class="north" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C13 10 14 11 24 12C14 13 13 14 12 24C11 14 10 13 0 12C10 11 11 10 12 0Z" fill="currentColor"/></svg>'
const glyphs={
search:'<circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/>',arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',back:'<path d="M21 12H4m7-7-7 7 7 7"/>',save:'<path d="M6 3h12v18l-6-4-6 4z"/>',book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',home:'<path d="M2 11 12 3l10 8M5 10v11h5v-6h4v6h5V10"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>',spark:'<path d="m12 1 2 8 8 3-8 2-2 9-2-9-9-2 9-3z"/>',right:'<path d="m9 5 7 7-7 7"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H3V3h12v2"/>'}
const ic=(k)=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+glyphs[k]+'</svg>'
Object.assign(glyphs,{
 keyboard:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M8 15h8"/>',
 quill:'<path d="M3 22 17 8M6 19C5 3 18 3 22 2l-2 9-6 2h4c-3 5-7 6-12 6Z"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 send:'<path d="M2 10 22 2l-8 20-4-8zM10 14 22 2"/>',
 eye:'<path d="M1 12Q12 -4 23 12Q12 28 1 12Z"/><circle cx="12" cy="12" r="3.3"/>',
 bell:'<path d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0"/>',
 expand:'<path d="M9 3H3v6M15 3h6v6M21 15v6h-6M3 15v6h6"/>',
 shrink:'<path d="M3 9h6V3M15 3v6h6M3 15h6v6M15 21v-6h6"/>',
 panel:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M14 3v18"/>',
 grid:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 3v18M10 10h11"/>',
 image:'<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-4 4 3 5-6 5 5"/>',
 table:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 9h20M2 15h20M10 9v12"/>',
 link:'<path d="M9 15l6-6M8 10l-4 4a4.3 4.3 0 0 0 6 6l4-4m2-2 4-4a4.3 4.3 0 0 0-6-6l-4 4"/>',
 undo:'<path d="M9 4 3 10l6 6M3 10h11q7 0 7 9"/>',
 redo:'<path d="m15 4 6 6-6 6M21 10H10q-7 0-7 9"/>',
 download:'<path d="M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5"/>',
 number:'<path d="M10 6h11M10 12h11M10 18h11M3 4l2-1v6m-2 5q4-3 3 1l-3 4h4"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 pen:'<path d="M13 5H4v15h15v-9m-11 5 4-1L22 5l-3-3L9 12z"/>'
})
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',ic(el.dataset.icon)))
document.querySelector('.category').insertAdjacentHTML('afterbegin',star)
function categoryArt(){
 const i=$('cat').selectedIndex
 $('english').textContent=sections[i].en
 $('seed').style.setProperty('--tone',sections[i].color)
 $('seed').style.setProperty('--phase',(i*37+180)%360-180+'deg')
 document.body.style.setProperty('--tint',sections[i].color)
}
function textSize(delta){
 let base=18
 try{base=Number(localStorage.editorTextSize)||18}catch{}
 const size=Math.max(16,Math.min(22,base+delta))
 document.body.style.setProperty('--read',size+'px')
 try{localStorage.editorTextSize=size}catch{}
 $('smaller').disabled=size===16
 $('larger').disabled=size===22
}
$('smaller').onclick=()=>textSize(-1)
$('larger').onclick=()=>textSize(1)
textSize(0)
function togglePanel(id,show){
 $(id).classList.toggle('open',show)
 $(id==='files'?'menuToggle':'sideToggle').setAttribute('aria-expanded',show)
}
function closePanels(){
 togglePanel('files',false);togglePanel('side',false)
}
for(const [button,id] of [['menuToggle','files'],['sideToggle','side']]){
 $(button).onclick=()=>{
   let show=!$(id).classList.contains('open')
   closePanels()
   togglePanel(id,show)
 }
}
$('sideClose').onclick=closePanels
document.addEventListener('click',e=>{
 if(!e.target.closest('#side,#sideToggle,#menuToggle'))closePanels()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dlg.open){
   if(!$('tools').hidden){showTools(false);return}
   if(document.querySelector('.open'))closePanels()
   else if(document.body.classList.contains('focused'))$('focus').click()
 }
})
$('focus').onclick=()=>{
 closePanels()
 const on=document.body.classList.toggle('focused')
 $('focus').innerHTML=ic(on?'shrink':'expand')
 $('focus').setAttribute('aria-pressed',on)
 $('focus').title=on?'集中モードを終了 (Esc)':'集中モード'
}
function fitTitle(){
 if(CSS.supports('field-sizing','content'))return
 const t=$('title')
 t.style.height='auto'
 t.style.height=t.scrollHeight+'px'
}
addEventListener('resize',fitTitle)
$('title').addEventListener('input',fitTitle)
$('title').onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing&&!e.ctrlKey&&!e.metaKey){e.preventDefault();art.focus()}
}
function highlightHeading(node){
 const headings=[...art.querySelectorAll('h2,h3')]
 let active=headings.indexOf(node)
 document.querySelectorAll('#side nav button').forEach((b,i)=>{
   if(i===active)b.setAttribute('aria-current','location')
   else b.removeAttribute('aria-current')
 })
}
function syncTools(){
 syncCell()
 if(!rng||!art.contains(rng.startContainer))return
 const el=rng.startContainer.nodeType===1?rng.startContainer:rng.startContainer.parentElement
 $('format').value=el.closest('h2,h3,pre,blockquote')?.localName||'p'
 for(const b of document.querySelectorAll('#tools [data-c]:not([data-c=undo],[data-c=redo])')){
   b.setAttribute('aria-pressed',document.queryCommandState(b.dataset.c))
 }
 const heads=[...art.querySelectorAll('h2,h3')]
 highlightHeading(heads.filter(h=>h.contains(el)||h.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING).pop()||heads[0])
}

function persist(next=db){
 try{
   if(localStorage.getItem('stellaEditorV1')!==storedDrafts){
     $('saved').textContent='別のタブで変更済み・未保存'
     return false
   }
   const serialized=JSON.stringify(next)
   localStorage.stellaEditorV1=serialized
   storedDrafts=serialized
   if(next!==db){delete db.active;Object.assign(db,next)}
   $('saved').innerHTML='✓ 保存済み <time>'+new Date().toTimeString().slice(0,5)+'</time>'}
 catch(e){$('saved').textContent='未保存・ZIP を保存してください';return false}
 return true
}
function modal(title,text=''){
 dismissSlash()
 showTools(false);closePanels();dlg.className='';$('heading').textContent=title;panel.replaceChildren();if(text)panel.append(Object.assign(document.createElement('pre'),{textContent:text}))
 dlg.showModal()
}
$('closeBtn').onclick=()=>dlg.close()
function btn(text,fn,gold=false){
 let b=document.createElement('button');b.textContent=text;b.onclick=fn;if(gold)b.className='gold';panel.append(b);return b
}
sections.forEach(s=>$('cat').add(new Option(s.name,s.id)))
function openDoc(slug='Draft-'+crypto.randomUUID(),sample=false){
 dismissSlash()
 const launch=enterPaper();dlg.close();rng=null;showTools(false);syncCell()
 let a=library[slug]
 d=db.docs[slug]??={slug,title:a?.title||(sample?'物語の冒頭で、読者を引き込むには':''),cat:sections[a?.cat??8].id,body:a?.body||(sample?'<p>最初の一場面で、プレイヤーに小さな疑問を渡してみましょう。</p><h2>日常にひとつだけ違和感を置く</h2><p>毎朝届く新聞。今日だけ、日付が明日になっていた。</p><p>いつもの風景に小さな変化を加えると、次の展開が気になります。</p><h2>次の行動につなげる</h2><p>新聞に書かれた場所へ向かう。ここからプレイヤーの物語が始まります。</p>':''),state:'下書き',versions:[]}
 if(a&&!Object.hasOwn(d,'original'))d.original=JSON.stringify(a)
 db.active=slug;$('title').value=d.title;fitTitle();$('cat').value=d.cat
 loadBody(art,d.body).catch(()=>msg('画像を読み込めませんでした。ブラウザの保存設定を確認してください。'))
 let locked=d.state==='確認待ち'
 art.contentEditable=String(!locked)
 $('toolToggle').disabled=locked
 for(let el of [$('title'),$('cat'),$('submit'),$('templates'),...$('tools').querySelectorAll('button:not(#sideToggle),select')])el.disabled=locked
 $('status').textContent=d.state
 categoryArt();closePanels();scrollTo({top:0,behavior:'instant'});$('format').value='p'
 persist();stats();launch()
 if(d.note&&d.state==='差し戻し')msg('修正依頼　'+d.note)
}
const marks=()=>[...art.querySelectorAll('mark[title]')]
function stats(){
 let nav=document.querySelector('nav');nav.replaceChildren()
 art.querySelectorAll('h2,h3').forEach(h=>{
 let b=document.createElement('button')
 b.textContent=h.textContent||'見出しを入力'
 b.classList.toggle('sub',h.tagName==='H3')
 b.onclick=()=>{
   closePanels()
   highlightHeading(h)
   h.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 nav.append(b)})
 highlightHeading(art.querySelector('h2,h3'))
 if(!nav.children.length)nav.textContent='本文で /h と入力して Enter を押すと、見出しがここに並びます。'
 const length=art.innerText.trim().length
 const power=Math.min(1,.26+Math.log10(length+1)*.215)
 $('seed').style.setProperty('--power',power)
 const points=$('seed').querySelector('.satellite')
 const chapters=art.querySelectorAll('h2').length
 if(points.dataset.chapters!==String(chapters)){
   points.dataset.chapters=chapters
   Array.from(points.children).forEach((node,i)=>node.style.opacity=i<chapters?1:.16)
 }
 $('count').textContent=length+' 文字'+(marks().length?'　・　説明を付けた言葉 '+marks().length+' 件':'')
}
function snapshot(label){
 d.versions.unshift({title:d.title,cat:d.cat,body:d.body,label:now()+'　'+label});d.versions.length=Math.min(30,d.versions.length)
}
function save(){
 if(!art.isContentEditable)return
 if(Date.now()-(d.last||0)>60000){snapshot('自動保存前');d.last=Date.now()}
 if(d.state==='承認済み')d.state='下書き'
 $('status').textContent=d.state
 d.modified=Date.now()
 d.title=$('title').value.replace(/[\r\n]+/g,' ');d.cat=$('cat').value
 const copy=art.cloneNode(true)
 copy.querySelectorAll('p > ul:only-child,p > ol:only-child').forEach(list=>{
   if(list.parentElement.childNodes.length===1)list.parentElement.replaceWith(list)
 })
 copy.querySelectorAll('strike').forEach(x=>{const tag=document.createElement('s');tag.append(...x.childNodes);x.replaceWith(tag)})
 copy.querySelectorAll('*').forEach(x=>{x.removeAttribute('style');x.removeAttribute('data-editing');if(x.tagName==='DIV')x.replaceWith(...x.childNodes,document.createElement('br'))})
 for(const img of copy.querySelectorAll('img[data-path]')){
   img.setAttribute('src',img.dataset.path);img.removeAttribute('data-path')
 }
 d.body=copy.innerHTML
 persist();stats()
}
art.oninput=$('title').oninput=save
$('cat').onchange=()=>{categoryArt();save()}
$('newDoc').onclick=()=>{openDoc();$('title').focus()}
function listing(title,items,choose){
 modal(title)
 let q=document.createElement('input');q.placeholder='タイトルで検索';panel.append(q)
 items.forEach(([id,name])=>btn(name,()=>choose(id)))
 q.oninput=()=>panel.querySelectorAll('button').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(q.value.toLowerCase())?'':'none')
 if(!items.length){q.remove();msg('まだありません')}
}
const all=()=>Object.entries(library).map(([id,a])=>[id,a.title])
$('existing').onclick=()=>listing('既存の記事を編集',all(),id=>openDoc(id))
function draftRow(container,open,a){
 const row=document.createElement('div')
 row.className='draftRow'
 row.append(open)
 const remove=document.createElement('button')
 remove.className='deleteDraft'
 remove.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>'
 remove.title='下書きを削除'
 remove.setAttribute('aria-label',(a.title||'無題')+' の下書きを削除')
 remove.onclick=()=>{
   modal('下書きを削除しますか？',(a.title||'無題')+'\n\nこのブラウザの下書きと編集履歴を削除します。公開中の記事や送信済みの掲載依頼には影響しません。')
   btn('キャンセル',()=>dlg.close()).focus()
   btn('下書きを削除',()=>{
     // Delete only this browser copy. Never modify the reader library or send a request.
     const sample=a.slug.startsWith('Sample-Story')
     const next={...db,docs:{...db.docs}}
     delete next.docs[a.slug]
     if(next.active===a.slug)delete next.active
     if(sample)next.hideSample=true
     if(!persist(next)){msg('削除できませんでした。別のタブで変更されていないか確認してください。');return}
     if(d===a){
       d=null;rng=null;art.replaceChildren();$('title').value=''
       if(location.search)history.replaceState(null,'',location.pathname)
       startPage()
     }else if(document.body.classList.contains('landing'))startPage()
     else dlg.close()
     msg('このブラウザの下書きを削除しました')
   }).className='danger'
 }
 row.append(remove)
 container.append(row)
}
$('drafts').onclick=()=>{
 const drafts=Object.values(db.docs).sort((a,b)=>(b.modified||0)-(a.modified||0))
 modal('このブラウザの下書き')
 if(!drafts.length){msg('下書きはありません。');return}
 const q=document.createElement('input')
 q.placeholder='タイトルで検索'
 panel.append(q)
 for(const a of drafts)draftRow(panel,btn(a.state+'　'+(a.title||'無題'),()=>openDoc(a.slug)),a)
 q.oninput=()=>panel.querySelectorAll('.draftRow').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q.value.toLowerCase()))
}
$('historyBtn').onclick=()=>{
 modal('編集履歴',d.note||'直近30件を保存します。')
 btn('現在の版を保存',()=>{snapshot('手動保存');const ok=persist();dlg.close();if(ok)msg('保存しました')})
 d.versions.forEach(v=>btn(v.label+'　'+v.title,()=>{
 let t=document.createElement('template');t.innerHTML=v.body;modal(v.title,t.content.textContent)
 if(d.state!=='確認待ち')btn('この版を復元',()=>{snapshot('復元前');Object.assign(d,{title:v.title,cat:v.cat,body:v.body,state:'下書き'});openDoc(d.slug)},true)
 }))
}
const types={'自由記述':[],'ノウハウ・解説':['はじめに','大切なポイント','まとめ'],'操作手順':['準備するもの','操作の流れ','成功したときの画面'],'Tips':['こんなときに便利','やり方'],'トラブルシューティング':['どんな問題が起きた？','利用環境','原因','解決方法','確認方法'],'制作事例':['完成イメージ','制作の過程','工夫したところ'],'コード解説':['できること','コード例','動作確認'],'制作ルール':['目的','守ること','困ったときの相談先']}
$('templates').onclick=()=>showTemplates(false)
const templates=Object.entries(types).map(([name,headings])=>({
 name,summary:headings.join('　／　')||'見出しのない白紙から書く',
 body:headings.map(text=>'<h2>'+text+'</h2><p><br></p>').join('')
}))
function showTemplates(create){
 const current=create?null:templates.find(t=>t.body===d.body)
 const protect=!create&&!current&&!['<br>','<p><br></p>'].includes(d.body)
 modal('テンプレート',create?'書きたい記事の種類を選ぶと、見出しを用意します。':'本文を選んだテンプレートに切り替えます。タイトルとカテゴリーは変わりません。')
 function apply(template){
   if(create)openDoc()
   const before={...d,versions:d.versions.slice()}
   if(protect)snapshot('テンプレート変更前')
   d.body=template.body
   d.modified=d.last=Date.now()
   if(d.state==='承認済み')d.state='下書き'
   if(!persist()){
     Object.assign(d,before)
     modal('テンプレートを変更できませんでした','保存先の空き容量を確認してください。元の本文は残っています。')
     return
   }
   dlg.close()
   rng=null
   setCell(null)
   art.innerHTML=template.body
   $('status').textContent=d.state
   stats()
   if(create)$('title').focus()
   else placeCursor(art.querySelector('p')||art)
   if(protect)msg('変更前の本文は「執筆サポート」の「編集履歴」から復元できます。')
 }
 for(const template of templates){
   const selected=template===current
   const b=btn(template.name+(selected?'　✓ 選択中':''),()=>{
     if(selected){dlg.close();return}
     if(!protect){apply(template);return}
     const next=template.body?'「'+template.name+'」の見出しに':'白紙に'
     modal('本文を置き換えますか？','今の本文と画像を編集履歴に保存して、'+next+'切り替えます。')
     btn('本文を置き換える',()=>apply(template),true)
     btn('キャンセル',()=>dlg.close())
   })
   b.append(Object.assign(document.createElement('small'),{textContent:template.summary}))
 }
}
document.onselectionchange=()=>{
 if(!d)return
 let s=getSelection();if(s.rangeCount&&art.contains(s.getRangeAt(0).commonAncestorContainer)){rng=s.getRangeAt(0).cloneRange();syncTools()}
}
function cmd(c,v){
 if(!art.isContentEditable)return
 if(document.activeElement!==art||!currentRange())restoreRange(rng)
 document.execCommand(c,false,v);rng=currentRange();save();syncTools();showTools(false)
}
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>cmd(b.dataset.c))
$('format').onchange=e=>{cmd('formatBlock',e.target.value)}
const insert=s=>cmd('insertHTML',s)
function updateDock(){
 if(!document.body.classList.contains('landing'))
   $('dock').classList.toggle('stuck',document.querySelector('.sheet').getBoundingClientRect().top<=document.querySelector('header').offsetHeight)
}
addEventListener('scroll',updateDock,{passive:true})
function showTools(open){
 $('tools').hidden=!open
 $('toolToggle').setAttribute('aria-expanded',String(open))
}
$('toolToggle').onclick=()=>showTools($('tools').hidden)
$('dock').onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#dock,article'))showTools(false)
 if(!e.target.closest('article,#dock,dialog'))setCell(null)
})
function placeCursor(node,select=false){
 art.focus({preventScroll:true})
 const r=document.createRange()
 r.selectNodeContents(node)
 if(!select)r.collapse(true)
 const s=getSelection()
 s.removeAllRanges();s.addRange(r)
 rng=r.cloneRange();syncTools()
 node.scrollIntoView({block:'nearest',inline:'nearest'})
}
function atCursor(selector){
 if(!rng||!art.contains(rng.startContainer))return null
 const n=rng.startContainer
 const found=(n.nodeType===1?n:n.parentElement).closest(selector)
 return found&&art.contains(found)?found:null
}
let cell=null
function setCell(next){
 if(cell!==next){
   cell?.removeAttribute('data-editing')
   cell=next
   cell?.setAttribute('data-editing','')
 }
 $('cellTools').hidden=!cell
}
function syncCell(){
 setCell(art.isContentEditable?atCursor('td,th'):null)
}
$('table').onclick=()=>{
 if(atCursor('table')){tableOptions();return}
 modal('表を挿入','最初の行は見出しです。あとから行と列を増やせます。')
 panel.insertAdjacentHTML('beforeend','<div class="dimensions"><label>行数（見出しを含む）<input id="rows" type="number" value="3" min="2" max="100" required></label><label>列数<input id="cols" type="number" value="2" min="1" max="30" required></label></div><div id="gridSample" aria-hidden="true"></div>')
 function grid(){
   const w=Math.min(10,Math.max(1,Math.floor(+$('cols').value)))
   const h=Math.min(5,Math.max(2,Math.floor(+$('rows').value)))
   $('gridSample').style.gridTemplateColumns='repeat('+w+',1fr)'
   $('gridSample').innerHTML='<b></b>'.repeat(w)+'<i></i>'.repeat(w*(h-1))
 }
 $('rows').oninput=$('cols').oninput=grid;grid()
 btn('表を挿入',()=>{
   if(!$('rows').reportValidity()||!$('cols').reportValidity())return
   const rows=+$('rows').value,cols=+$('cols').value
   const headings=Array.from({length:cols},(_,i)=>'<th>見出し '+(i+1)+'</th>').join('')
   const tr='<tr>'+'<td><br></td>'.repeat(cols)+'</tr>'
   dlg.close()
   const old=new Set(art.querySelectorAll('table'))
   insert('<table><thead><tr>'+headings+'</tr></thead><tbody>'+tr.repeat(rows-1)+'</tbody></table><p><br></p>')
   const table=[...art.querySelectorAll('table')].find(t=>!old.has(t))
   if(table)placeCursor(table.rows[0].cells[0],true)
 },true)
}
function alterTable(axis,mode){
 if(!art.isContentEditable||!cell||!art.contains(cell))return
 const table=cell.closest('table'),row=cell.parentElement
 const y=row.rowIndex,x=cell.cellIndex
 const rows=[...table.rows],width=row.cells.length
 if(rows.some(r=>r.cells.length!==width||[...r.cells].some(c=>c.colSpan!==1||c.rowSpan!==1))){
   msg('結合セルや列数の異なる行がある表は、まだ変更できません。');return
 }
 const horizontal=axis==='row',remove=mode==='delete'
 const head=table.tHead?.rows.length??(rows[0].querySelector('th')?1:0)
 if(remove&&(horizontal?(y<head||rows.length-head<=1):width<=1)){
   msg('見出しと、本文の行と列をそれぞれ1つ以上残してください。');return
 }
 if(remove&&!confirm((horizontal?'この行':'この列')+'を内容ごと削除しますか？'))return
 snapshot('表の変更前')
 d.last=Date.now()
 let r=y,c=x
 if(horizontal){
   if(remove){table.deleteRow(y);r=Math.min(y,rows.length-2)}
   else{
     r=Math.max(head,y+(mode==='after'?1:0))
     const next=document.createElement('tr')
     next.innerHTML='<td><br></td>'.repeat(width)
     if(rows[r])rows[r].before(next)
     else (table.tBodies[table.tBodies.length-1]||table.createTBody()).append(next)
   }
 }else{
   c=remove?Math.min(x,width-2):x+(mode==='after'?1:0)
   rows.forEach((tr,i)=>{
     if(remove){tr.deleteCell(x);return}
     const td=document.createElement(i<head?'th':'td')
     if(i<head)td.textContent='見出し'
     else td.append(document.createElement('br'))
     tr.insertBefore(td,tr.cells[c]||null)
   })
 }
 save()
 placeCursor(table.rows[r].cells[c],r<head)
}
$('rowAfter').onclick=()=>alterTable('row','after')
$('colAfter').onclick=()=>alterTable('col','after')
function tableOptions(){
 if(!cell)return
 modal('表の操作','上・下は行、左・右は列です。変更前の表は編集履歴から復元できます。')
 for(const [text,axis,mode] of [
   ['上に行を追加','row','before'],['下に行を追加','row','after'],
   ['左に列を追加','col','before'],['右に列を追加','col','after'],
   ['この行を削除','row','delete'],['この列を削除','col','delete']
 ])btn(text,()=>{dlg.close();alterTable(axis,mode)})
}
$('moreCells').onclick=tableOptions
art.addEventListener('keydown',e=>{
 if(e.key!=='Tab'||!cell||e.isComposing||!art.isContentEditable)return
 const cells=[...cell.closest('table').querySelectorAll('th,td')]
 const next=cells[cells.indexOf(cell)+(e.shiftKey?-1:1)]
 if(next){e.preventDefault();placeCursor(next,true)}
})

$('link').onclick=()=>listing('関連記事を挿入',all(),id=>{dlg.close();insert('<a href="#'+id+'">'+esc(library[id].title)+'</a>')})
function explain(mark=null){
 const selected=rng?.toString().trim()||''
 if(!mark&&rng&&!rng.collapsed&&(!art.contains(rng.commonAncestorContainer)||rng.cloneContents().querySelector('p,h2,h3,table,li,mark,br'))){
   msg('説明を付ける言葉だけを選んでください。');return
 }
 modal('言葉に説明を付ける','読者が本文の言葉に触れたときに、意味を表示します。記事の冒頭にも説明の一覧が付きます。')
 panel.insertAdjacentHTML('beforeend','<label>本文の言葉<input id="word" placeholder="例　プロット" required></label><label>読者に見せる説明<textarea id="meaning" placeholder="例　物語で起こる出来事を、順番に並べたものです。" required></textarea></label><div class="example"><small>読者からの見え方</small><mark id="exampleWord"></mark><p id="exampleText"></p></div>')
 const word=$('word'),meaning=$('meaning')
 word.value=mark?.textContent||selected
 word.readOnly=!!mark
 meaning.value=mark?.title||''
 function refresh(){
   $('exampleWord').textContent=word.value||'プロット'
   $('exampleText').textContent=meaning.value||'物語で起こる出来事を、順番に並べたものです。'
 }
 word.oninput=meaning.oninput=refresh;refresh()
 btn(mark?'説明を更新':'説明を付ける',()=>{
   if(!word.value.trim())return word.focus()
   if(!meaning.value.trim())return meaning.focus()
   dlg.close()
   if(mark){mark.title=meaning.value.trim();save();return}
   const m=document.createElement('mark')
   m.title=meaning.value.trim();m.textContent=word.value.trim()
   insert(m.outerHTML)
 },true)
 if(mark)btn('説明だけを外す',()=>{dlg.close();mark.replaceWith(...mark.childNodes);save()})
 ;(word.value?meaning:word).focus()
}
$('term').onclick=()=>explain(atCursor('mark[title]'))
$('terms').onclick=()=>{
 modal('説明を付けた言葉',marks().length?'言葉を選ぶと、説明を確認できます。':'本文の言葉を選び、「書式・挿入」から「言葉に説明を付ける」を押します。')
 marks().forEach(m=>{
   const b=btn(m.textContent,()=>explain(m))
   b.append(Object.assign(document.createElement('small'),{textContent:m.title}))
   b.disabled=!art.isContentEditable
 })
}
$('pic').onclick=()=>imageDialog()
function imageDialog(file=null,existing=null){
 if(!art.isContentEditable)return
 const position=currentRange()||rng?.cloneRange()
 showTools(false)
 modal(existing?'画像を編集':'画像を挿入')
 const box=document.createElement('div')
 box.className='imageForm'
 box.innerHTML='<button id="dropArea"><img id="picture" hidden alt="選択した画像">'+ic('image')+'<strong>画像を選択</strong><span>ここにドロップ、または '+mod+'+V で貼り付け</span></button><label>画像の説明<input id="altText" placeholder="例　プレイヤーを選択した状態の画面" required></label><small>画像が見えない人にも伝わるように、何を示す画像かを書きます。</small><p role="status" id="imageStatus"></p>'
 panel.append(box)
 const picture=$('picture'),alt=$('altText'),zone=$('dropArea'),status=$('imageStatus')
 let blob=null,token=0,url
 const release=()=>{if(url)URL.revokeObjectURL(url)}
 dlg.addEventListener('close',release,{once:true})
 function display(src){
   picture.src=src;picture.hidden=false
   zone.querySelector('strong').textContent='画像を変更'
 }
 if(existing){display(existing.src);alt.value=existing.alt}
 async function loadImage(f){
   if(!f)return
   const id=++token
   submit.disabled=true
   status.textContent='画像を読み込んでいます…'
   try{
     if(!f.type.startsWith('image/'))throw Error('画像ファイルを選んでください。')
     const im=await createImageBitmap(f)
     const canvas=document.createElement('canvas'),k=Math.min(1,1800/Math.max(im.width,im.height))
     canvas.width=Math.max(1,Math.round(im.width*k));canvas.height=Math.max(1,Math.round(im.height*k))
     canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height)
     im.close()
     const png=await new Promise(resolve=>canvas.toBlob(resolve))
     if(id!==token||!box.isConnected||!dlg.open)return
     if(!png)throw Error()
     release();blob=png;url=URL.createObjectURL(blob)
     display(url)
     status.textContent=canvas.width+' × '+canvas.height+' px　・　PNG として保存'
     submit.disabled=false;alt.focus()
   }catch{
     status.textContent='画像を読み込めませんでした。PNG や JPEG を選んでください。'
     submit.disabled=!blob&&!existing
   }
 }
 zone.onclick=()=>$('file').click()
 $('file').onchange=e=>{loadImage(e.target.files[0]);e.target.value=''}
 box.ondragover=e=>{e.preventDefault();zone.classList.add('dragging')}
 box.ondragleave=()=>zone.classList.remove('dragging')
 box.ondrop=box.onpaste=e=>{
   const files=(e.clipboardData||e.dataTransfer).files
   if(files.length){e.preventDefault();zone.classList.remove('dragging');loadImage(files[0])}
 }
 const submit=btn(existing?'変更を保存':'本文に挿入',async()=>{
   if(!alt.value.trim()){alt.value='';alt.reportValidity();return}
   submit.disabled=true
   const id=token
   try{
     const path=blob?await storeImage(blob):existing.dataset.path
     if(id!==token||!dlg.open||!box.isConnected)return
     dlg.close()
     if(existing){existing.dataset.path=path;existing.src=await imageSource(path);existing.alt=alt.value.trim();save()}
     else{
       const img=document.createElement('img')
       img.dataset.path=path;img.src=await imageSource(path);img.alt=alt.value.trim()
       restoreRange(position)
       insert(img.outerHTML+'<br>')
     }
   }catch(e){status.textContent='保存できませんでした。'+e.message;submit.disabled=false}
 },true)
 submit.disabled=!existing
 alt.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)submit.click()}
 if(file)loadImage(file)
 else zone.focus()
}
art.ondragover=e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()}
art.onpaste=art.ondrop=e=>{
 e.preventDefault()
 const x=e.clipboardData||e.dataTransfer
 if(e.type==='drop'&&document.caretRangeFromPoint){
   const r=document.caretRangeFromPoint(e.clientX,e.clientY)
   if(r&&art.contains(r.startContainer))restoreRange(r)
 }else rng=currentRange()
 if(x.files.length)imageDialog(x.files[0])
 else cmd('insertText',x.getData('text/plain'))
}
art.onclick=e=>{
 showTools(false)
 if(e.target.closest('mark[title]')&&art.isContentEditable&&getSelection().isCollapsed)return explain(e.target.closest('mark[title]'))
 if(e.target.tagName==='IMG')imageDialog(null,e.target)
}
document.execCommand('defaultParagraphSeparator',false,'p')
function saveVersion(){
 if(!art.isContentEditable)return
 save()
 snapshot('手動保存');if(persist())msg('編集履歴に保存しました')
}
function inlineCode(){
 const code=atCursor('code')
 if(atCursor('pre'))return
 if(code){
   const text=document.createTextNode(code.textContent)
   code.replaceWith(text)
   const next=document.createRange()
   next.selectNodeContents(text)
   restoreRange(next);save();return
 }
 const selection=currentRange()
 if(!selection||selection.collapsed){msg('コードにする文字を選んでください。');return}
 if(selection.cloneContents().querySelector('p,div,li,table,h2,h3,br,mark,img,a')){msg('1行の中で文字を選んでください。');return}
 insert('<code>'+esc(selection.toString())+'</code>')
}
const shortcuts=[
 ['h','見出し','Ctrl+Alt+1',()=>cmd('formatBlock','h2'),['h1','heading']],
 ['h2','小見出し','Ctrl+Alt+2',()=>cmd('formatBlock','h3'),['h3']],
 ['p','本文','Ctrl+Alt+0',()=>cmd('formatBlock','p'),['text']],
 ['image','画像を挿入','Ctrl+V',()=>imageDialog(),['img','pic']],
 ['table','表を挿入','',()=>$('table').click()],
 ['list','箇条書き','Ctrl+Shift+8',()=>cmd('insertUnorderedList'),['ul','bullet']],
 ['number','番号付きリスト','Ctrl+Shift+7',()=>cmd('insertOrderedList'),['ol','numbered']],
 ['quote','引用','Ctrl+Shift+9',()=>cmd('formatBlock','blockquote')],
 ['code','コードブロック','Ctrl+Shift+C',()=>cmd('formatBlock','pre')],
 ['link','関連記事へのリンク','Ctrl+K',()=>$('link').click()],
 ['term','言葉に説明を付ける','',()=>$('term').click()],
 ['help','ショートカット一覧','Ctrl+/',()=>$('keys').click()]
]
const mod=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘':'Ctrl'
const keyName=text=>text.replace('Ctrl',mod).replace('Alt',mod==='⌘'?'Option':'Alt')
$('keys').onclick=()=>{
 modal('ショートカット','本文で / を入力し、↑ ↓ で選んで Enter で決定します。Esc で閉じます。')
 const list=document.createElement('div')
 list.className='keyList'
 function group(title,items){
   const heading=document.createElement('h3')
   heading.textContent=title
   list.append(heading)
   for(const [name,label,key] of items){
     const row=document.createElement('div')
     row.innerHTML='<span>'+label+'</span>'+(name?'<code>'+name+'</code>':'')+(key?'<kbd>'+keyName(key)+'</kbd>':'')
     list.append(row)
   }
 }
 group('原稿',[
  ['','編集履歴に保存','Ctrl+S'],['','プレビュー','Ctrl+Enter'],['','集中モードの切り替え','Ctrl+Shift+F'],
  ['','元に戻す','Ctrl+Z'],['','やり直す','Ctrl+Shift+Z']
 ])
 group('文字の装飾',[
  ['','太字','Ctrl+B'],['','斜体','Ctrl+I'],['','下線','Ctrl+U'],
  ['','取り消し線','Ctrl+Shift+S'],['','選んだ文字をコードにする','Ctrl+E'],['','同じ段落内で改行','Shift+Enter']
 ])
 group('書式と挿入',shortcuts.map(([name,label,key])=>['/'+name,label,key]))
 group('行頭で入力してスペース',[
  ['#','見出し'],['##','小見出し'],['-','箇条書き'],['1.','番号付きリスト'],['>','引用'],['```','コードブロック']
 ])
 group('表の中',[
  ['','次のセル','Tab'],['','前のセル','Shift+Tab'],['','下に行を追加','Alt+Enter'],['','右に列を追加','Alt+Shift+Enter']
 ])
 panel.append(list)
}
const menu=$('commands')
let slash=null,composing=false
function dismissSlash(){
 slash=null
 menu.hidden=true
 art.removeAttribute('aria-activedescendant')
}
function currentRange(){
 const s=getSelection()
 if(!s.rangeCount)return null
 const range=s.getRangeAt(0)
 return art.contains(range.commonAncestorContainer)?range.cloneRange():null
}
function restoreRange(range){
 art.focus({preventScroll:true})
 const selection=getSelection()
 if(!range||!art.contains(range.commonAncestorContainer)){
   range=document.createRange()
   range.selectNodeContents(art);range.collapse(false)
 }
 selection.removeAllRanges()
 selection.addRange(range)
 rng=range.cloneRange()
}
function markOption(index){
 slash.index=(index+slash.items.length)%slash.items.length
 for(const [i,button] of Array.from(menu.children).entries())button.setAttribute('aria-selected',i===slash.index)
 const active=menu.children[slash.index]
 art.setAttribute('aria-activedescendant',active.id)
 active.scrollIntoView({block:'nearest'})
}
function executeSlash(){
 const {range,items,index}=slash
 dismissSlash()
 restoreRange(range)
 document.execCommand('delete')
 rng=currentRange()
 items[index][3]()
}
function positionMenu(){
 if(!slash)return
 const r=slash.range.getBoundingClientRect()
 const ceiling=$('dock').getBoundingClientRect().bottom+4
 const space=innerHeight-r.bottom
 const below=space>=Math.min(290,menu.scrollHeight+20)||space>r.top-ceiling
 menu.style.maxHeight=Math.min(300,Math.max(94,(below?space:r.top-ceiling)-16))+'px'
 menu.style.top=Math.max(6,below?r.bottom+7:r.top-menu.offsetHeight-7)+'px'
 menu.style.left=Math.max(8,Math.min(innerWidth-menu.offsetWidth-9,r.left))+'px'
}
function updateSlash(){
 dismissSlash()
 const r=currentRange()
 if(composing||!r?.collapsed||r.startContainer.nodeType!==3||r.startContainer.parentElement.closest('pre,code,a'))return
 const text=r.startContainer.data.slice(0,r.startOffset)
 const hit=text.match(/(?:^|\s)([\/／])([a-zA-Z0-9０-９ａ-ｚＡ-Ｚ]*)$/)
 if(!hit)return
 const query=hit[2].normalize('NFKC').toLowerCase()
 const items=shortcuts.filter(([name,,,,aliases=[]])=>[name,...aliases].some(key=>key.startsWith(query)))
 if(!items.length)return
 r.setStart(r.startContainer,r.endOffset-hit[2].length-1)
 slash={range:r,index:0,items}
 menu.replaceChildren()
 items.forEach(([name,label,key],i)=>{
   const option=document.createElement('button')
   option.id='command'+i;option.tabIndex=-1;option.setAttribute('role','option')
   option.innerHTML='<code>/'+name+'</code><span>'+label+'</span>'+(key?'<kbd>'+keyName(key)+'</kbd>':'')
   option.onmousedown=e=>e.preventDefault()
   option.onclick=()=>{if(slash){slash.index=i;executeSlash()}}
   menu.append(option)
 })
 menu.hidden=false
 menu.scrollTop=0
 positionMenu();markOption(0)
}
art.addEventListener('compositionstart',()=>{composing=true;dismissSlash()})
art.addEventListener('compositionend',()=>{composing=false;queueMicrotask(updateSlash)})
art.addEventListener('input',e=>{
 if(e.inputType==='insertText'||e.inputType==='deleteContentBackward')updateSlash()
 else dismissSlash()
})
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))dismissSlash()})
window.addEventListener('resize',positionMenu)
window.addEventListener('scroll',positionMenu,{passive:true})
// Keep shortcuts out of title conversion, browser navigation and modal inputs.
document.addEventListener('keydown',e=>{
 if(dlg.open||document.body.classList.contains('landing')||composing||e.isComposing||e.keyCode===229)return
 if(!(e.ctrlKey||e.metaKey)||e.altKey)return
 const key=e.key.toLowerCase()
 const action=e.shiftKey?(key==='f'?'focus':null):({s:'save',enter:'preview','/':'keys'})[key]
 if(!action)return
 e.preventDefault()
 if(e.repeat)return
 dismissSlash()
 if(action==='save')saveVersion()
 else $(action).click()
})
function lineShortcut(){
 const r=currentRange()
 if(!r?.collapsed||atCursor('pre,code,li,td,th,a,mark'))return false
 const block=atCursor('p,div,h2,h3,blockquote')||art
 if(!art.contains(block))return false
 const before=r.cloneRange()
 before.setStart(block,0)
 const text=before.toString()
 const key={'#':'h','##':'h2','-':'list','*':'list','1.':'number','>':'quote','```':'code'}[text]
 if(typeof key!=='string'||before.cloneContents().querySelector('img,br,table'))return false
 restoreRange(before)
 document.execCommand('delete')
 rng=currentRange()
 shortcuts.find(item=>item[0]===key)[3]()
 return true
}
art.addEventListener('keydown',e=>{
 if(composing||e.isComposing||e.keyCode===229||!art.isContentEditable)return
 if(slash){
   if(['ArrowDown','ArrowUp','Enter','Escape'].includes(e.key)){
     e.preventDefault();e.stopPropagation()
     if(e.key==='Enter')executeSlash()
     else if(e.key==='Escape')dismissSlash()
     else markOption(slash.index+(e.key==='ArrowDown'?1:-1))
     return
   }
   if(e.key===' '&&slash.items.some(([name])=>'/'+name===slash.range.toString().normalize('NFKC').toLowerCase())){
     e.preventDefault();executeSlash();return
   }
   if(e.key.length!==1||e.ctrlKey||e.metaKey)dismissSlash()
 }
 if(e.altKey&&!e.ctrlKey&&!e.metaKey&&cell&&e.key==='Enter'){
   e.preventDefault()
   if(!e.repeat)alterTable(e.shiftKey?'col':'row','after')
   return
 }
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key===' '&&!slash&&lineShortcut()){
   e.preventDefault();return
 }
 if(!e.ctrlKey&&!e.metaKey)return
 const key=e.key.toLowerCase()
 const action=e.altKey?{'0':'p','1':'h','2':'h2','3':'h2'}[key]:e.shiftKey?{Digit7:'number',Digit8:'list',Digit9:'quote',KeyC:'code',KeyS:'strikeThrough',KeyZ:'redo'}[e.code]:{b:'bold',i:'italic',u:'underline',k:'link',e:'inline',y:'redo',z:'undo'}[key]
 if(!action)return
 e.preventDefault();rng=currentRange()
 const item=shortcuts.find(entry=>entry[0]===action)
 if(action==='inline')inlineCode()
 else if(item)item[3]()
 else cmd(action)
})
function output(){
 let tmp=document.createElement('template');tmp.innerHTML=d.body
 let gl=[...tmp.content.querySelectorAll('details')].find(t=>t.querySelector('summary')?.textContent.startsWith('用語の意味を確認する'))
 let words=new Map(marks().map(m=>[m.textContent,m.title]))
 if(!words.size)gl?.remove()
 if(words.size){
 let list='<details><summary>用語の意味を確認する（'+words.size+'語）</summary><ul>'+[...words].map(([w,m])=>'<li><strong>'+esc(w)+'</strong>　'+esc(m)+'</li>').join('')+'</ul></details>'
 if(gl)gl.outerHTML=list;else return {...d,body:list+tmp.innerHTML,versions:undefined}
 }
 return {...d,body:tmp.innerHTML,versions:undefined}
}
// Keep pasted images in this browser. Draft HTML contains portable paths only.
const urls=new Map()
function images(mode,key,blob){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('stella-editor-images',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('files')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result
   const tx=db.transaction('files',mode)
   const store=tx.objectStore('files')
   const op=blob?store.put(blob,key):store.get(key)
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
const encode=s=>new TextEncoder().encode(s)
async function digest(bytes){
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
async function storeImage(blob){
 const path='images/editor-'+(await digest(await blob.arrayBuffer())).slice(0,20)+'.png'
 await images('readwrite',path,blob)
 return path
}
async function imageSource(path){
 if(!/^(?:images|diagrams)\/[\w.-]+\.png$/.test(path))throw Error('画像の形式を確認してください。')
 if(path.startsWith('images/editor-')){
   if(urls.has(path))return urls.get(path)
   const blob=await images('readonly',path)
   if(blob){
     const url=URL.createObjectURL(blob)
     urls.set(path,url);return url
   }
 }
 return '../'+path
}
function loadBody(node,body){
 const tmp=document.createElement('template')
 tmp.innerHTML=body
 const todo=[...tmp.content.querySelectorAll('img')].map(img=>{
   const path=img.getAttribute('src')
   img.dataset.path=path
   img.removeAttribute('src')
   return imageSource(path).then(src=>{if(img.dataset.path===path)img.src=src})
 })
 node.replaceChildren(tmp.content)
 return Promise.all(todo)
}
function validate(data,preview=false){
 if(!preview&&!data.title.trim())throw Error('記事のタイトルを入力してください。')
 if(!art.textContent.trim()&&!art.querySelector('img'))throw Error('記事の本文を入力してください。')
 if(!/^[A-Za-z0-9-]+$/.test(data.slug))throw Error('記事の識別子を確認してください。')
 const canonical=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'')
 for(const [key,a] of Object.entries(library)){
   if(!preview&&key!==data.slug&&[a.label,a.title].some(t=>canonical(t)===canonical(data.title)))throw Error('同じタイトルの記事があります。別のタイトルを付けてください。')
 }
 const t=document.createElement('template');t.innerHTML=data.body
 for(const el of t.content.querySelectorAll('*')){
   if(!'p div span b strong i em u s a img br h2 h3 ul ol li pre code blockquote table thead tbody tr td th details summary mark figure figcaption hr sub sup'.split(' ').includes(el.localName))throw Error('書式を確認してください。 '+el.localName)
   for(const attr of el.attributes){
     if(!'src alt width height title href name class id open colspan rowspan data-demo data-motion align start target rel download'.split(' ').includes(attr.name))throw Error('書式を確認してください。 '+attr.name)
   }
   if(el.localName==='img'&&(!el.alt.trim()||!/^(images|diagrams)\/[\w.-]+\.png$/.test(el.getAttribute('src'))))throw Error('画像とその説明を確認してください。')
   if(el.hasAttribute('href')&&!/^(#|https:\/\/|downloads\/)/.test(el.getAttribute('href')))throw Error('リンクを確認してください。')
 }
}
async function previewArticle(data,editorY){
 const loading=document.createElement('p')
 loading.textContent='Stella の表示を読み込んでいます…'
 panel.append(loading)
 const frag=document.createElement('article')
 await loadBody(frag,data.body)
 // A sandboxed frame cannot read an object URL from its parent's origin.
 for(const img of frag.querySelectorAll('img')){
   if(!img.src.startsWith('blob:'))continue
   const blob=await images('readonly',img.dataset.path)
   if(!blob)throw Error('画像を読み込めません。貼り直してください。')
   img.src=await new Promise((resolve,reject)=>{
     const reader=new FileReader()
     reader.onload=()=>resolve(reader.result)
     reader.onerror=()=>reject(reader.error)
     reader.readAsDataURL(blob)
   })
 }
 // Use the deployed reader shell and its versioned assets. Only data crosses
 // into the sandbox, with no access to the editor, storage or submission API.
 const response=await fetch('../index.html',{cache:'no-cache'})
 if(!response.ok)throw Error('プレビューを読み込めません。もう一度お試しください。')
 const page=new DOMParser().parseFromString(await response.text(),'text/html')
 page.querySelectorAll('#fb-open,#fb-panel,script[src^="feedback."],script[src^="updates."]').forEach(el=>el.remove())
 for(const node of page.querySelectorAll('link[href],script[src]')){
   const attr=node.localName==='script'?'src':'href'
   node.setAttribute(attr,new URL(node.getAttribute(attr),response.url).href)
 }
 const csp=page.createElement('meta')
 csp.httpEquiv='Content-Security-Policy'
 csp.content="default-src 'none'; script-src "+location.origin+"; style-src "+location.origin+" 'unsafe-inline'; img-src data: "+location.origin+"; form-action 'none'; base-uri 'none'"
 page.head.prepend(csp)
 const {slug,title}=data
 const entry={title,label:library[slug]?.title===title?library[slug].label:title,cat:sections.findIndex(s=>s.id===data.cat),body:frag.innerHTML}
 const draft=page.createElement('script')
 draft.type='application/json'
 draft.id='stella-draft'
 let size=17
 try{size=Number(localStorage.getItem('Ludo-size'))||17}catch{}
 draft.textContent=JSON.stringify({slug,entry,size}).replaceAll('<','\\u003c')
 page.head.append(draft)
 page.body.classList.toggle('still',document.body.classList.contains('still'))
 if(!dlg.open||!dlg.classList.contains('wide')||d.slug!==slug||!loading.isConnected)return
 const frame=document.createElement('iframe')
 frame.setAttribute('sandbox','allow-scripts')
 frame.title='Stella 記事のプレビュー'
 frame.srcdoc='<!doctype html>'+page.documentElement.outerHTML
 const controller=new AbortController()
 let fade
 function returnToEditor(){
   if(!dlg.open||!frame.isConnected||fade)return
   // Restore the reading position before revealing the editor. Keep the iframe
   // alive until the last transparent frame, then release it on dialog close.
   if(scrollY!==editorY)scrollTo({top:editorY,behavior:'instant'})
   if(document.body.classList.contains('still')||!dlg.classList.contains('ready')){
     dlg.close()
     return
   }
   dlg.classList.add('leaving')
   fade=dlg.animate([{opacity:1},{opacity:0}],{
     duration:240,easing:'cubic-bezier(.3,0,.22,1)',fill:'forwards'
   })
   fade.onfinish=fade.oncancel=()=>{if(frame.isConnected&&dlg.open)dlg.close()}
 }
 dlg.addEventListener('cancel',event=>{
   if(!dlg.classList.contains('ready'))return
   event.preventDefault()
   returnToEditor()
 },{signal:controller.signal})
 const timeout=setTimeout(()=>{
   if(frame.isConnected&&!dlg.classList.contains('ready')){
     frame.remove()
     modal('プレビューを表示できませんでした','接続を確認して、もう一度お試しください。')
   }
 },15000)
 addEventListener('message',event=>{
   if(event.source!==frame.contentWindow||event.origin!=='null'||!frame.isConnected)return
   if(event.data==='stella-preview-close')returnToEditor()
   if(event.data==='stella-preview-ready'){
     clearTimeout(timeout)
     dlg.classList.add('ready')
     frame.focus({preventScroll:true})
     document.dispatchEvent(new Event('previewchange'))
   }
 },{signal:controller.signal})
 dlg.addEventListener('close',()=>{
   clearTimeout(timeout)
   controller.abort()
   if(fade){
     fade.onfinish=fade.oncancel=null
     fade.cancel()
   }
   frame.remove()
   document.dispatchEvent(new Event('previewchange'))
 },{once:true})
 loading.replaceWith(frame)
}
// A standard, uncompressed ZIP. The editor only writes its own fixed paths.
function makeZip(files){
 const chunks=[],dir=[]
 let offset=0,total=0
 function block(n){
   const b=new Uint8Array(n),v=new DataView(b.buffer)
   return {b,u16:(i,x)=>v.setUint16(i,x,true),u32:(i,x)=>v.setUint32(i,x,true)}
 }
 const crcTable=Uint32Array.from({length:256},(_,n)=>{
   for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1
   return n
 })
 for(const [path,content] of files){
   const name=encode(path),bytes=typeof content==='string'?encode(content):content
   let crc=0xffffffff
   for(const byte of bytes)crc=crcTable[(crc^byte)&255]^(crc>>>8)
   const h=block(30)
   h.u32(0,0x04034b50);h.u16(4,20);h.u16(6,2048);h.u16(12,33)
   h.u32(14,~crc);h.u32(18,bytes.length);h.u32(22,bytes.length);h.u16(26,name.length)
   const c=block(46)
   c.u32(0,0x02014b50);c.u16(4,20);c.b.set(h.b.subarray(4),6);c.u32(42,offset)
   chunks.push(h.b,name,bytes);dir.push(c.b,name)
   total+=46+name.length;offset+=30+name.length+bytes.length
 }
 const tail=block(22)
 tail.u32(0,0x06054b50);tail.u16(8,files.size);tail.u16(10,files.size)
 tail.u32(12,total);tail.u32(16,offset)
 return new Blob([...chunks,...dir,tail.b],{type:'application/zip'})
}
async function buildPackage(data){
 const response=await fetch('../index.html',{cache:'no-store'})
 if(!response.ok)throw Error('最新版を取得できません。接続を確認してください。')
 const html=(await response.text()).replaceAll('\r\n','\n')
 const current=html.match(/library\.js\?v=([0-9a-f]+)/)?.[1]
 const source='const library='+JSON.stringify(library,null,1)+';\n'
 if(!current||current!==(await digest(encode(source))).slice(0,12))throw Error('記事一覧が更新されました。再読み込みしてからやり直してください。')
 const files=new Map()
 const title=data.title.trim(),slug=data.slug
 const entries={...library}
 const cat=sections.findIndex(s=>s.id===data.cat)
 const label=entries[slug]&&entries[slug].title===title?entries[slug].label:title
 const body=data.body.trim()
 entries[slug]={title,label,cat,body}
 files.set('articles/'+slug+'.html','<h1>'+esc(title)+'</h1>\n\n'+body+'\n')
 const rows=Object.entries(entries).map(([k,a])=>[k,a.label,sections[a.cat].id])
 files.set('articles.json',JSON.stringify(rows,null,2)+'\n')
 const lib='const library='+JSON.stringify(entries,null,1)+';\n'
 const version=(await digest(encode(lib))).slice(0,12)
 files.set('docs/library.js',lib)
 files.set('docs/index.html',html.replace('library.js?v='+current,'library.js?v='+version))
 for(const [,path] of body.matchAll(/src="((?:images|diagrams)\/[\w.-]+\.png)"/g)){
   const url=await imageSource(path)
   const result=await fetch(url)
   if(!result.ok)throw Error('画像を読み込めません。貼り直してください。')
   if(url.startsWith('blob:'))files.set('docs/'+path,new Uint8Array(await result.arrayBuffer()))
 }
 return makeZip(files)
}
function showPackage(data,zip){
 const url=URL.createObjectURL(zip)
 dlg.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 const save=document.createElement('a')
 save.href=url;save.download='Stella-'+data.slug+'.zip';save.textContent='バックアップを保存（ZIP）'
 panel.append(save)
 save.click()
}
// The editor sends an article, never a repository tree or GitHub token.
async function manuscript(data){
 const {slug,title,body,cat}=data
 const assets={}
 const template=document.createElement('template')
 template.innerHTML=body
 for(const img of template.content.querySelectorAll('img')){
   const path=img.getAttribute('src')
   if(!path.startsWith('images/editor-')||Object.hasOwn(assets,path))continue
   const blob=await images('readonly',path)
   if(!blob)continue // An existing article may already have this file on main.
   assets[path]=await new Promise((resolve,reject)=>{
     const reader=new FileReader()
     reader.onload=()=>resolve(reader.result.split(',')[1])
     reader.onerror=()=>reject(Error('画像を読み込めません。貼り直してください。'))
     reader.readAsDataURL(blob)
   })
 }
 const base=data.original?await digest(encode(data.original)):null
 const draft={slug,title:title.trim(),cat,body:body.trim(),base,assets}
 if(encode(JSON.stringify(draft)).length>8_000_000)throw Error('画像と本文の合計が大きすぎます。画像を小さくしてください。')
 return draft
}
function confirmReview(data){
 modal('掲載を依頼',data.title)
 const text=localReview?'ローカル確認用です。GitHub には投稿されず、Discord にも通知されません。':'依頼すると、承認前から原稿・画像と GitHub のユーザー名が公開の掲載依頼（PR）に載ります。個人情報や未公開の素材を含めないでください。'
 panel.insertAdjacentHTML('beforeend','<p>担当者が内容を確認し、承認すると Wiki に掲載されます。</p><p class="submission">'+text+'</p>')
 btn(localReview?'掲載依頼を試す':'公開の掲載依頼を送る',()=>sendReview(data),true)
 btn('編集に戻る',()=>dlg.close())
}
async function sendReview(data){
 if($('submit').disabled)return
 $('submit').disabled=true
 modal('掲載依頼を準備しています')
 $('closeBtn').disabled=true
 dlg.oncancel=e=>e.preventDefault()
 try{
   if(!intake||(!localReview&&!clientId))throw Error('掲載受付は準備中です。原稿はこのブラウザで引き続き編集できます。')
   validate(data)
   if(!persist())throw Error('下書きを保存できません。ブラウザの空き容量を確認してください。')
   const draft=await manuscript(data)
   $('heading').textContent='掲載を依頼しています…'
   const response=await fetch(intake+'/api/review',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000),body:JSON.stringify({draft,session})})
   const result=await response.json()
   if(!localReview&&[401,403].includes(response.status)){
     location.replace('/editor/?expired=1')
     return
   }
   if(!response.ok)throw Error(result.message||'依頼を受け付けられませんでした。')
   if(!Number.isSafeInteger(result.number)||result.number<1||!!result.simulated!==localReview)throw Error('受付結果を確認できません。掲載依頼一覧をご確認ください。')
   if(localReview){
     modal('掲載依頼のテスト完了',data.title+'\n\n原稿を確認し、掲載依頼を組み立てました。GitHub や Discord への送信はありません。')
     const details=document.createElement('details')
     details.innerHTML='<summary>確認用のファイル一覧</summary>'
     details.append(Object.assign(document.createElement('pre'),{textContent:result.files.join('\n')}))
     panel.append(details)
   }else{
     modal('掲載を依頼しました',data.title+'\n担当者の確認をお待ちください。')
     const link=document.createElement('a')
     link.href='https://github.com/Ludorchester/ludorchester.github.io/pull/'+result.number
     link.textContent='掲載依頼 #'+result.number+' を確認する ↗'
     link.target='_blank';link.rel='noopener noreferrer';panel.append(link)
   }
   btn('下書きに戻る',()=>$('backToDrafts').click())
 }catch(e){
   modal('掲載依頼を確認できませんでした',e instanceof TypeError||e instanceof SyntaxError||e.name==='TimeoutError'?'通信状況を確認してください。再送前に掲載依頼一覧をご確認ください。':e.message)
   btn('編集に戻る',()=>dlg.close())
 }finally{
   $('submit').disabled=false
   $('closeBtn').disabled=false
   dlg.oncancel=null
 }
}
async function run(action){
 const data=output()
 try{
   validate(data,action==='preview')
   if(action==='preview'){
     const editorY=scrollY
     const hasScrollbar=innerWidth>document.documentElement.clientWidth
     modal('プレビュー')
     dlg.className=hasScrollbar?'wide withGutter':'wide'
     await previewArticle({...data,title:data.title.trim()||'無題の記事'},editorY)
     return
   }
   if(action==='submit')return confirmReview(data)
   modal('バックアップを準備しています')
   const zip=await buildPackage(data)
   if(!dlg.open||d.slug!==data.slug)return
   modal('原稿のバックアップ',data.title)
   showPackage(data,zip)
 }catch(e){modal('ここを確認してください',e.message)}
}
for(const key of ['preview','submit','download'])$(key).onclick=()=>run(key)

// A seeded, layered night sky. Only rasterize the clouds once per size.
function paintNebula(){
 const c=$('nebula')
 const w=c.clientWidth,h=c.clientHeight
 if(!w||!h||c.dataset.size===w+'x'+h)return
 c.dataset.size=w+'x'+h
 const scale=Math.min(1.5,devicePixelRatio,1750/w)
 c.width=Math.round(w*scale);c.height=Math.round(h*scale)
 const ctx=c.getContext('2d')
 let seed=1876
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const grid=Float32Array.from({length:65536},rand)
 function noise(x,y){
   let ix=Math.floor(x),iy=Math.floor(y)
   let fx=x-ix,fy=y-iy
   fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy)
   const k=ix+256*iy
   return (grid[k&65535]*(1-fx)+grid[(k+1)&65535]*fx)*(1-fy)+(grid[(k+256)&65535]*(1-fx)+grid[(k+257)&65535]*fx)*fy
 }
 function cloud(x,y){
   let n=0,a=.46
   for(let i=0;i<8;i++){
     n+=a*noise(x,y)
     const m=x*1.74-y*1.08
     y=x*1.08+y*1.74;x=m;a*=.565
   }
   return n
 }
 const img=ctx.createImageData(c.width,c.height),data=img.data
 const mobile=w<761
 for(let y=0,p=0;y<c.height;y++){
   const v=y/c.height
   for(let x=0;x<c.width;x++,p+=4){
     const u=x/c.width,X=(u-(mobile?.5:.735))*w/h,Y=v-(mobile?.24:.45)
     const n=cloud(X*3.1+11,Y*3.1+9)
     const f=cloud(8*X+n*2,8*Y+n*3)
     const y1=Y+.43*X+.09*Math.sin(7*X)+.39*(n-.54)+.10*(f-.55)
     const dist=Math.abs(y1)
     const density=Math.exp(-dist*4.8)
     const light=Math.max(0,.35+1.9*(f-.45)+.55*(n-.5))
     const strength=density*light*light
     const gold=Math.exp(-Math.abs(y1+.025)*27)*Math.max(0,n-.46)*strength
     const purple=Math.exp(-Math.abs(y1-.055)*7)*n
     const grain=rand()*3
     data[p]=5+strength*46+purple*24+gold*510+grain
     data[p+1]=9+strength*80+purple*8+gold*284+grain
     data[p+2]=22+strength*147+purple*42+gold*102+grain
     data[p+3]=255
   }
 }
 ctx.putImageData(img,0,0)
 ctx.scale(scale,scale)
 ctx.globalCompositeOperation='lighter'
 const cx=w*(mobile?.5:.735),cy=h*(mobile?.24:.45)
 const jitter=()=>rand()+rand()+rand()+rand()-2
 for(let j=0;j<Math.min(w*h*.041,48000);j++){
   const x=w*rand(),u=(x-cx)/h
   const y=j%4?cy+h*(-.43*u-.09*Math.sin(7*u)+jitter()*(.035+rand()*.127)):h*rand()
   const r=.3+rand()**7*1.25
   ctx.fillStyle=rand()<.39?'#ffcf88':'#aacfff'
   ctx.globalAlpha=(.03+.5*rand()**3)*(j%4?.7:1)
   ctx.fillRect(x,y,r,r)
 }
 for(let j=0;j<w*h/550;j++){
   const x=w*rand(),y=h*rand(),r=.25+rand()**4*1.12
   const warm=rand()>.54
   ctx.fillStyle=warm?'#ffdb9f':'#b7d8ff'
   ctx.globalAlpha=.22+rand()*.75
   ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()
   if(r>1.05){
     const g=ctx.createRadialGradient(x,y,0,x,y,r*7)
     g.addColorStop(0,warm?'#ffb94785':'#76afff99');g.addColorStop(1,'transparent')
     ctx.fillStyle=g;ctx.fillRect(x-10,y-10,20,20)
     if(j%3===0){
       ctx.fillStyle='#ffebbf';ctx.beginPath()
       for(let k=0;k<8;k++){
         const a=k*Math.PI/4,l=k%2?.68:6
         ctx.lineTo(x+l*Math.cos(a),y+l*1.4*Math.sin(a))
       }
       ctx.fill()
     }
   }
 }
}
const repeatArt=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
function astrolabe(key){
 const dot='<path d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#fff0bf" stroke="none"/>'
 const rotate=(angle,content)=>'<g transform="rotate('+angle+')">'+content+'</g>'
 return '<svg class="system" viewBox="-360 -300 720 600" fill="none" aria-hidden="true">'+
 '<defs><radialGradient id="'+key+'light"><stop stop-color="#fffdec"/><stop offset=".07" stop-color="#ffdf89" stop-opacity=".97"/><stop offset=".22" stop-color="#ffb654" stop-opacity=".48"/><stop offset=".6" stop-color="#ee903d" stop-opacity=".12"/><stop offset="1" stop-color="#ffb446" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="'+key+'g" x2="0" y2="1"><stop stop-color="#fff4be"/><stop offset=".5" stop-color="#ffdf92"/><stop offset="1" stop-color="#e8a753"/></linearGradient></defs>'+
 '<g stroke="#f0c683" stroke-width=".8">'+
 '<g opacity=".67"><ellipse rx="349" ry="99" transform="rotate(-23)"/><ellipse rx="369" ry="108" stroke-dasharray="1 6" transform="rotate(-23)"/><ellipse rx="292" ry="77" transform="rotate(27)" stroke-opacity=".68"/><ellipse rx="262" ry="130" transform="rotate(-52)" stroke-opacity=".56"/><circle r="231" stroke-dasharray="1 6"/><circle r="191"/><circle r="184" stroke-opacity=".55"/><circle r="119" stroke-dasharray="2 5"/></g>'+
 '<g class="turn">'+repeatArt(120,i=>rotate(i*3,'<path d="M0-191v'+(i%10?i%5?4:9:14)+'" opacity="'+(i%5?.5:1)+'"/>'))+
 repeatArt(12,i=>rotate(i*30,'<path d="M0-201l3 5-3 5-3-5z" fill="#f6d79e"/>'))+'</g>'+
 '<g opacity=".6"><path d="M-273 0H273M0-258V258"/><circle r="84"/><circle r="88" stroke-dasharray="1 3"/>'+
 repeatArt(8,i=>rotate(i*45,'<path d="M0-144V-47M-6-122l6-14 6 14"/>'))+'</g>'+
 '<g class="turn reverse">'+repeatArt(5,i=>rotate([15,81,143,234,311][i],'<g transform="translate(0 -231)"><circle r="7" fill="#172038"/>'+dot+'</g>'))+'</g>'+
 '<g class="satellite">'+[[-299,151],[279,-152],[187,104],[-151,-118],[48,-182],[-95,178],[261,43],[-216,8]].map(([x,y],j)=>'<g transform="translate('+x+' '+y+') scale('+(j%3?.71:1.1)+')">'+dot+'</g>').join('')+'</g></g>'+
 '<g class="heart"><circle r="175" fill="url(#'+key+'light)"/>'+
 repeatArt(24,i=>rotate(i*15,'<path d="M-1 0 0-'+(i%6?i%3?102:158:251)+' 1 0Z" fill="#ffdf96" opacity="'+(i%3?.34:.9)+'"/>'))+
 repeatArt(8,i=>rotate(i*45,'<g transform="scale('+(i%2?.44:i%4?.76:1)+')"><path d="M0-157Q6-38 24-24L0 0Z" fill="url(#'+key+'g)"/><path d="M0-157Q-6-38-24-24L0 0Z" fill="#fff9d8"/></g>'))+
 '<circle r="76" fill="url(#'+key+'light)"/><path d="M0-62Q3-3 62 0Q3 3 0 62Q-3 3-62 0Q-3-3 0-62" fill="#fffef4"/></g></svg>'
}
$('orrery').innerHTML=astrolabe('welcome')
const system=$('orrery').firstElementChild
// Rasterize once. Keep the original SVG nodes for the fallback and controls.
async function cacheStar(){
 try{
   const source=new XMLSerializer().serializeToString(system)
   const image=new Image()
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)
   await image.decode()
   const canvas=document.createElement('canvas')
   canvas.width=1440;canvas.height=1200
   const context=canvas.getContext('2d')
   context.drawImage(image,0,0,canvas.width,canvas.height)
   const bitmap=canvas.toDataURL('image/png')
   const ns='http://www.w3.org/2000/svg'
   const raster=document.createElementNS(ns,'image')
   for(const [key,value] of Object.entries({x:'-360',y:'-300',width:'720',height:'600',href:bitmap}))raster.setAttribute(key,value)
   const decoded=new Image()
   decoded.src=bitmap
   await decoded.decode()
   const originals=document.createElementNS(ns,'defs')
   originals.append(...system.childNodes)
   system.append(originals,raster)
 }catch{/* The original vector remains visible if image decoding is unavailable. */}
}
cacheStar()

let resizeSky
addEventListener('resize',()=>{clearTimeout(resizeSky);resizeSky=setTimeout(paintNebula,150)})
let landingScroll=0,returnTarget
function startPage(){
 const returning=!document.body.classList.contains('landing')
 const from=returning?system.getBoundingClientRect():null
 dismissSlash()
 finishFlight()
 closePanels();dlg.close();showTools(false)
 if(returning)mountStar($('orrery'))
 $('observatory').inert=false
 document.body.classList.remove('focused')
 $('focus').title='集中モード'
 $('focus').innerHTML=ic('expand');$('focus').setAttribute('aria-pressed',false)
 document.body.classList.add('landing')
 $('motionDock').append($('motion'))
 const list=$('recentDocs')
 list.replaceChildren()
 const recent=Object.values(db.docs).filter(a=>a.state!=='承認済み'&&(a.title||a.body)).sort((a,b)=>(b.modified||0)-(a.modified||0)).slice(0,3)
 if(!recent.length&&!db.hideSample){
   const slug=db.docs['Sample-Story']?'Sample-Story-'+crypto.randomUUID():'Sample-Story'
   recent.push({slug,cat:'scenario',title:'物語の冒頭で、読者を引き込むには'})
 }
 if(!recent.length)list.textContent='まだ下書きはありません。'
 for(const a of recent){
   let b=document.createElement('button')
   const i=sections.findIndex(s=>s.id===a.cat)
   b.innerHTML='<span class="miniStar">'+star+'</span><span class="topic">'+sections[i].name+'</span><strong>'+esc(a.title||'無題')+'</strong><span class="time">'+(a.modified?new Date(a.modified).toLocaleDateString('ja-JP'):a.slug.startsWith('Sample-Story')?'サンプル':a.state)+'</span>'+ic('arrow')
   b.style.setProperty('--tone',sections[i].color)
   b.style.setProperty('--phase',(i*37-40)+'deg')
   b.onclick=()=>openDoc(a.slug,true)
   draftRow(list,b,a)
 }
 paintNebula()
 scrollTo({top:landingScroll,behavior:'instant'})
 if(returnTarget){
   const target=returnTarget.closest('#recentDocs')?list.querySelector('button'):returnTarget
   if(target?.isConnected)target.focus({preventScroll:true})
   returnTarget=null
 }
 if(returning&&canFly(from)){
   flyStar(from,780)
   flight.push(document.querySelector('.welcome').animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'}))
 }
}
// Keep the original star and its orbit phase through the change of layout.
let flight=[]
function finishFlight(){
 for(const a of flight)a.cancel()
 flight=[]
}
function mountStar(target){
 if(target.moveBefore)target.moveBefore(system,null)
 else target.append(system)
}
function canFly(from){
 const y=from.top+from.height/2
 return from.width>0&&y>0&&y<innerHeight&&!document.body.classList.contains('still')
}
function flyStar(from,duration){
 const originY=from.top+from.height/2
 const to=system.getBoundingClientRect()
 if(!to.width)return
 const dx=from.left+from.width/2-to.left-to.width/2
 const dy=originY-to.top-to.height/2
 const ratio=from.width/to.width
 // Interpolate from the visible position, including when a flight is interrupted.
 const path=[]
 for(let j=0;j<=48;j++){
   const t=j/48
   const f=t*t*t*(10+t*(-15+6*t))
   const x=dx*(1-f)+Math.sin(f*Math.PI)*Math.min(38,Math.abs(dy)*.2)
   const y=dy*(1-f)-Math.sin(f*Math.PI)*Math.min(24,Math.abs(dx)*.16)
   const scale=Math.pow(ratio,1-f)
   path.push({transform:'translate3d('+x+'px,'+y+'px,0) scale('+scale+')'})
 }
 flight.push(system.animate(path,{duration}))
}
function enterPaper(){
 const landing=document.body.classList.contains('landing')
 if(landing){landingScroll=scrollY;returnTarget=document.activeElement}
 const from=system.getBoundingClientRect()
 const travel=landing&&canFly(from)
 finishFlight()
 $('observatory').inert=true
 document.body.classList.remove('landing')
 $('editSettings').append($('motion'))
 if(landing)mountStar($('seed'))
 return ()=>{
   if(!travel)return
   const duration=1080
   function animate(el,keyframes,opts={}){
     flight.push(el.animate(keyframes,{duration,...opts}))
   }
   flyStar(from,duration)
   animate(system.querySelector('.heart'),[{scale:1},{scale:1.06,offset:.34},{scale:$('seed').style.getPropertyValue('--power')}])
   const satellites=system.querySelector('.satellite')
   animate(satellites,[{opacity:1,rotate:'0deg'},{opacity:1,offset:.62},{opacity:$('seed').style.getPropertyValue('--power'),rotate:$('seed').style.getPropertyValue('--phase')}])
   for(const point of satellites.children)animate(point,[{opacity:1},{opacity:1,offset:.38},{opacity:point.style.opacity}])
   animate($('observatory'),[{maskPosition:'0 0'},{maskPosition:'0 var(--mask-shift)'}],{easing:'ease-in-out'})
   animate($('nebula'),[{opacity:1,transform:'translateY(0)'},{opacity:.67,offset:.45},{opacity:.54,transform:'translateY(var(--rise))'}],{easing:'ease-in-out'})
   for(const el of document.querySelectorAll('.utility,.eyeline,#title,.workspace')){
     animate(el,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{delay:el.classList.contains('workspace')?420:240,duration:555,fill:'backwards',easing:'ease-out'})
   }
   animate(document.querySelector('.welcome'),[{opacity:1},{opacity:0,transform:'translateY(-10px)'}],{duration:290,easing:'ease-out'})
 }
}

$('home').onclick=$('backToDrafts').onclick=()=>{
 if(!document.body.classList.contains('landing')){
   if(!persist()){msg('下書きを保存できません。執筆サポートからバックアップを保存してください。');return}
   if(location.search)history.replaceState(null,'',location.pathname)
 }
 startPage()
}
$('start').onclick=()=>$('newDoc').click()
$('seeDrafts').onclick=()=>$('drafts').click()
$('choose').onclick=()=>showTemplates(true)
startPage()
if(editSlug&&Object.hasOwn(library,editSlug))openDoc(editSlug)
}
