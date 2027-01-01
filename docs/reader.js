const $=(q,e=document)=>e.querySelector(q),all=(q,e=document)=>[...e.querySelectorAll(q)]

const glyphs={
search:'<circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/>',arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',back:'<path d="M21 12H4m7-7-7 7 7 7"/>',save:'<path d="M6 3h12v18l-6-4-6 4z"/>',book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',home:'<path d="M2 11 12 3l10 8M5 10v11h5v-6h4v6h5V10"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>',spark:'<path d="m12 1 2 8 8 3-8 2-2 9-2-9-9-2 9-3z"/>',right:'<path d="m9 5 7 7-7 7"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H3V3h12v2"/>'}
const ic=(k)=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+glyphs[k]+'</svg>'
const symbols=[
'<path d="M13 24Q28 17 46 29Q64 17 79 24V72Q62 66 46 78Q30 66 13 72ZM46 29V78M7 30V79Q26 72 46 83Q67 72 85 79V30M20 33q9-2 19 3M20 41q9-2 19 3M20 49q9-2 19 3M20 57q9-2 19 3M54 36q8-5 18-3M54 44q8-5 18-3M54 52q8-5 18-3M54 60q8-5 18-3M41 20l5-14 4 14"/>',
'<circle cx="46" cy="46" r="34"/><circle cx="46" cy="46" r="29" stroke-dasharray="1 5"/><path d="m46 3 4 11m-8 0 4-11M3 46h14m58 0h14M46 74v15M20 20l8 8m36 36 8 8M23 69l15-31 31-15-15 31zM23 69l23-23 23-23M38 38l16 16"/><circle cx="46" cy="46" r="4"/>',
'<path d="M46 7 80 26v40L46 85 12 66V26ZM12 26l34 20 34-20M46 46v39M46 7v39M12 66l34-20 34 20M29 16l34 20v40M29 76V36l34-20M12 46l34 20 34-20M12 46l34-20 34 20"/>',
'<path d="M13 76 25 42 50 28 65 43 51 68 17 80ZM13 79l21-21M50 28l6-6 15 15-6 6M59 25 76 8q7-4 9 3 1 3-2 6L68 34M15 81q29 6 48-6t23-21M17 59Q2 44 16 24T52 11"/><circle cx="37" cy="55" r="5"/><circle cx="17" cy="36" r="3"/><circle cx="25" cy="23" r="3"/><circle cx="39" cy="17" r="3"/>',
'<path d="M32 68V24L71 12v48M32 34l39-12M9 49Q31 35 45 44T85 46M9 56Q31 42 45 51T85 53M9 63Q31 49 45 58T85 60"/><ellipse cx="22" cy="71" rx="11" ry="7" transform="rotate(-20 22 71)"/><ellipse cx="61" cy="63" rx="11" ry="7" transform="rotate(-20 61 63)"/>',
'<path d="M6 30 46 10l40 20-40 21ZM6 46l8-4m64 0 8 4L46 67 6 46M14 58l-8 4 40 21 40-21-8-4M46 18l22 12-22 12-22-12zM46 51v8M46 68v8"/>',
// Plan sheet and tools
'<path d="M32 15H18v63h54V15H59M34 10h23v13H34zM28 38l4 4 8-9M46 38h16M28 52l4 4 8-9M46 52h16M28 66l4 4 8-9M46 66h16"/><circle cx="45.5" cy="16" r="2"/>',
'<path d="M56 17a19 19 0 0 0-18 25L12 68a9 9 0 0 0 13 13l26-26a19 19 0 0 0 24-22L63 45l-11-3-3-11 13-13q-3-1-6-1Z"/><circle cx="19" cy="74" r="3"/><path d="m19 32-7-13 6-6 13 7 1 7 5 5m-5 5-6-5zm30 20 17 17a8 8 0 0 1-11 11L50 62m13 1 10 10"/>',
'<path d="M14 61h27l-2 17H16zM12 61h31M30 60q11-31 30-43 10-7 19-7-2 17-12 28l-13 5 7-9-14 11-8 3M30 60l31-36M49 68h29M47 76h22"/>']
sections.push(...shelves)
// Git, Unity and Unreal Engine use the same line weight as the original emblems.
const shelfSymbols={
 git:'<path d="M23 23v45m0-14C23 35 67 58 67 25"/><circle cx="23" cy="15" r="8"/><circle cx="23" cy="76" r="8"/><circle cx="67" cy="17" r="8"/><path d="M55 71h26M68 58v26"/>',
 unity:'<path d="M46 6 81 26v40L46 86 11 66V26ZM11 26l35 20 35-20M46 46v40M23 33V20M69 33V20M34 79V54L11 41"/>',
 unreal:'<path d="m5 69 25-42 12 20 14-25 31 47ZM17 69l22-10 10 10M42 47l12 21M50 33l12 5 5-4M73 11v15M66 18h14"/>'
}
for(const [i,s] of sections.entries())symbols[i]??=shelfSymbols[s.id]||symbols[0]
function crest(i){return '<svg viewBox="0 0 150 150" class="crest" aria-hidden="true"><g class="orbit"><circle cx="75" cy="75" r="67"/><circle cx="75" cy="75" r="62" stroke-dasharray="2 6"/><ellipse cx="75" cy="75" rx="73" ry="50" transform="rotate(-39 75 75)"/><path d="M2 75h12m122 0h12M75 2v12m0 122v12"/></g><g transform="translate(29 29)">'+symbols[i]+'</g><path fill="currentColor" stroke="none" d="M124 14l2 9 9 2-9 2-2 9-2-9-9-2 9-2zM23 109l2 7 6 2-6 1-2 7-1-7-7-1 7-2z"/></svg>'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// Only the editor's sandboxed srcdoc carries a draft. Never accept a draft in a
// public URL, from a window message or from the reader's persistent storage.
const proof=location.href==='about:srcdoc'&&document.getElementById('stella-draft')
  ? JSON.parse(document.getElementById('stella-draft').textContent) : null
if(proof){
 library[proof.slug]=proof.entry
 document.getElementById('stella-draft').remove()
}
// Publishing categories remain stable. Reader-only shelves can group multiple sources.
const groups=sections.map(x=>x.name),ids=sections.map(x=>x.id),en=sections.map(x=>x.en)
const descriptions=sections.map(x=>x.description),goals=sections.map(x=>x.goal),colors=sections.map(x=>x.color)
const sectionIndex=slug=>/^s\d+$/.test(slug)&&sections[slug.slice(1)]?Number(slug.slice(1)):-1

const paths=sections.map(s=>s.path)
const keys=Object.keys(library)
const members=sections.map(s=>{
 if(!s.members)return null
 const set=new Set(s.members)
 if(s.prefix)for(const k of keys)if(k.startsWith(s.prefix))set.add(k)
 return [...set].filter(k=>Object.hasOwn(library,k))
})
for(const [i,s] of sections.entries()){
 if(s.primary)for(const k of members[i])library[k].cat=i
}
const directories=sections.map((_,i)=>members[i]||keys.filter(k=>library[k].cat===i))
const category=i=>directories[i]||[]
const childSections=i=>sections.flatMap((s,j)=>s.parent===ids[i]?[j]:[])
const homeOrder=sections.map((_,i)=>i).filter(i=>!sections[i].parent).sort((a,b)=>sections[a].order-sections[b].order)
const roadmap=i=>sections[i].parent||ids[i]

// Normalize spelling only. No indexing of body text, filenames or tags.
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
const compact=s=>normalize(s).replace(/[\s・／/‐‑–—-]+/g,'')
const queryTerms=s=>normalize(s).trim().split(/\s+/).map(compact).filter(Boolean)
function matchedTitle(text){
 if(!q.trim())return esc(text)
 const tokens=queryTerms(q)
 const flat=compact(text),matched=new Set()
 for(const t of tokens){
  for(let pos=flat.indexOf(t);pos>=0;pos=flat.indexOf(t,pos+t.length)){
   for(let j=pos;j<pos+t.length;j++)matched.add(j)
  }
 }
 let result='',pos=0,on=false
 for(const c of text){
  const part=compact(c),hit=part?matched.has(pos):on&&matched.has(pos)
  if(on!==hit)result+=hit?'<em class="hit">':'</em>'
  result+=esc(c);on=hit;pos+=part.length
 }
 return result+(on?'</em>':'')
}
const shortcuts=sections.flatMap(({lookup},i)=>lookup?lookup.groups.flatMap(([title,items])=>items.map(op=>({
 i,op,terms:[...op,groups[i],title].map(compact)
}))):[])
function lookupResults(){
 const terms=queryTerms(q)
 if(!terms.length)return ''
 const hits=shortcuts.filter(({i,terms:names})=>(filter<0||filter===i)&&
  terms.every(t=>names.some(n=>n.includes(t)))&&terms.some(t=>names.slice(0,4).some(n=>n.includes(t))))
 if(!hits.length)return ''
 return '<section class="lookup-hits"><h2>操作の解説と図</h2><div>'+hits.map(({i,op})=>lookupLink(i,op)).join('')+'</div></section>'
}

const records=keys.map(k=>({k,cat:library[k].cat,titles:[library[k].label,library[k].title].map(compact)}))
let guide=-1
// Remember the expanded topics for this tab, without storing reading history on disk.
const expanded=new Map()
function readRoute(){
 if(proof)return {page:proof.slug,part:'',via:-1}
 const [slug,...parts]=location.hash.slice(1).split('/')
 // Preserve bookmarks from the design preview.
 if(slug==='tree')return {page:'astrarium',part:parts[1]||'',via:-1}
 const part=parts[0]
 const [page,via]=slug.split('?guide=')
 return {page:page||'Home',part,via:sectionIndex('s'+via)}
}
const theme='A'
let saved=[],scale=17,q='',filter=-1,route='',anchor='',term=null
try{
 const bookmarks=JSON.parse(localStorage.getItem('Ludo-stars'))
 if(Array.isArray(bookmarks))saved=[...new Set(bookmarks.filter(k=>typeof k==='string'&&Object.hasOwn(library,k)))]
 scale=Math.min(23,Math.max(15,+localStorage.getItem('Ludo-size')||17))
}catch{}
const isSaved=k=>saved.includes(k),saveBtn=k=>'<button class="bookmark" data-book="'+k+'" aria-pressed="'+isSaved(k)+'" title="'+(isSaved(k)?'保存を解除':'記事を保存')+'">'+ic('save')+'</button>'
const link=(slug,text,cls='')=>'<a class="'+cls+'" href="'+(slug==='editor'?'editor/':'#'+slug)+'">'+text+'</a>'
const buttonSearch='<button class="searchBtn" data-find title="分野・記事・操作名を検索">'+ic('search')+'<span>記事を検索</span><kbd>/</kbd></button>'
const searchbar=()=>'<label class="bigsearch">'+ic('search')+'<input type="search" placeholder="記事や操作名を検索（例：プル）" aria-label="分野・記事・操作名を検索" value="'+esc(q)+'"><kbd>/</kbd></label>'
function buildHeader(){
 document.body.dataset.view=route==="Home"?"home":route==="astrarium"?"tree":library[route]?"article":"index"
 $('header').innerHTML='<div class="bar">'+link('Home','<span class="logo"></span><span>Ludorchester</span>','brand')+'<div class="nav">'+link('Home','ホーム',route==='Home'?'here':'')+link('Learning-Roadmap','学習ロードマップ',route==='Learning-Roadmap'?'here':'')+link('all','記事一覧',route==='all'?'here':'')+'</div><div class="tools"><a class="editor-link" href="editor/" aria-label="Stella Editor で記事を書く" title="記事を書く"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 22 17 8M6 19C5 3 18 3 22 2l-2 9-6 2h4c-3 5-7 6-12 6Z"/></svg><span>記事を書く</span></a>'+buttonSearch+'<a href="#saved" class="saved" aria-label="保存した記事" title="保存した記事">'+ic('save')+'<span>保存した記事</span></a><button id="motion" aria-label="背景と画面遷移の動き" title="アニメーションの切り替え"></button></div></div><div id="progress" aria-hidden="true"></div>'
}
function updateMeta(x){
 return '<time datetime="'+esc(x.date)+'">'+esc(x.date.replaceAll('-','.'))+'</time><span class="notice-kind">'+esc(x.kind)+'</span>'
}
function updateHistory(){
 const rows=updates.map(x=>'<li class="release" id="'+esc(x.id)+'">'+
  '<div class="release-meta">'+updateMeta(x)+'</div><h2>'+esc(x.title)+'</h2>'+
  '<p>'+esc(x.summary).replaceAll('。','。<br>')+'</p><div class="news-links">'+
  x.links.filter(l=>l.target!=='updates').map(l=>link(l.target,esc(l.label)+ic('arrow'))).join('')+'</div></li>').join('')
 return '<div class="history">'+link('Home',ic('back')+'ホームへ','news-back')+
  '<div class="guide-head">'+orbitBadge(0)+'<div class="eyeline">'+star+'Stella News<i></i></div><h1>更新履歴</h1></div>'+
  (rows?'<ol class="timeline">'+rows+'</ol>':'<p>まだお知らせはありません。</p>')+'</div>'
}
function home(){
 return '<div class="sky"><div class="medallion" aria-hidden="true"><i></i><i></i><i></i></div><div class="titleblock"><small>✦　 ゲーム開発 Wiki　 ✦</small><h1>LUDORCHESTER</h1>'+searchbar()+'</div></div>'
}
function row(k,format=esc){
 const item=library[k],i=item.cat
 return '<div class="row" style="--tone:'+colors[i]+'">'+link(k,crest(i)+'<div><span>'+groups[i]+'</span><h3>'+format(item.label)+'</h3>'+(item.title===item.label?'':'<p>'+format(item.title)+'</p>')+'</div>')+saveBtn(k)+'</div>'
}
function list(title,items){return '<div class="sectiontitle"><h2>'+title+'</h2><span>'+items.length+' 記事</span></div>'+items.map(k=>row(k)).join('')}
// Keep the learning path separate from the complete, automatically populated index.
function topicSets(i){
 const pending=new Set(category(i)), sets=[]
 const {topics=[],parent,inheritTopics}=sections[i]
 const inherited=inheritTopics?sections[ids.indexOf(parent)].topics||[]:[]
 for(const [title,names] of [...topics,...inherited]){
  const items=names.split(' ').filter(key=>pending.delete(key))
  if(items.length)sets.push([title,items])
 }
 if(sets.length&&pending.size)sets.push(['その他の記事',[...pending]])
 return sets
}
function childCards(i){
 const children=childSections(i)
 if(!children.length)return ''
 return '<nav class="subguides" aria-label="エンジンから探す">'+children.map(j=>
  link('s'+j,'<svg viewBox="0 0 92 92" aria-hidden="true">'+symbols[j]+'</svg><span><strong>'+esc(groups[j])+'</strong><small>'+esc(descriptions[j])+'</small></span>'+ic('right'),'subguide')
 ).join('')+'</nav>'
}
function lookupLink(i,[anchor,name,label]){
 return link(sections[i].lookup.source+'/'+anchor,'<b>'+esc(name)+'</b><span>'+esc(label)+'</span>','operation')
}
function operationIndex(i,compact=false){
 const index=sections[i].lookup
 if(!index)return ''
 const head=link(index.source+'/'+index.index,esc(index.title)+'を一覧で読む'+ic('arrow'))
 const grid='<div class="operation-index">'+index.groups.map(([title,items])=>
  '<div><strong>'+esc(title)+'</strong><div>'+items.map(op=>lookupLink(i,op)).join('')+'</div></div>').join('')+'</div>'
 return compact?'<details class="operation-menu"><summary>'+ic('list')+esc(index.title)+'から探す'+ic('right')+'</summary>'+grid+'</details>':
  '<div class="sectiontitle"><h2>操作から探す</h2>'+head+'</div>'+grid
}
function steps(i){
 return paths[i].filter(([slug])=>library[slug.split('/')[0]])
}
function guideUrl(i,slug){
 const [page,part]=slug.split('/')
 return page+'?guide='+i+(part?'/'+part:'')
}
function guideNav(k){
 const i=guide, routeSteps=paths[i]&&steps(i)
 if(!routeSteps)return null
 const exact=routeSteps.findIndex(([slug])=>slug===k+(anchor?'/'+anchor:''))
 const pos=exact>=0?exact:routeSteps.findIndex(([slug])=>slug.split('/')[0]===k)
 if(pos<0)return sections[i].parent&&category(i).includes(k)?{i,next:''}:null
 const next=routeSteps.slice(pos+1).find(([slug])=>slug.split('/')[0]!==k)
 return {i,label:routeSteps[pos][1],next:next?link(guideUrl(i,next[0]),'次へ　'+esc(next[1])+ic('arrow')):link('Learning-Roadmap/'+roadmap(i),'目標を確認する'+ic('arrow'))}
}
function directory(i){
 const items=category(i),sets=topicSets(i)
 const heading=t=>'<div class="sectiontitle"><h2>'+t+'</h2><span>全 '+items.length+' 記事</span></div>'
 const entry=k=>'<div class="entry">'+link(sections[i].parent?guideUrl(i,k):k,ic('book')+'<div><h3>'+esc(library[k].label)+'</h3>'+(library[k].title!==library[k].label?'<p>'+esc(library[k].title)+'</p>':'')+'</div>')+saveBtn(k)+'</div>'
 if(!sets.length)return heading('記事一覧')+items.map(entry).join('')
 return heading('目的別に探す')+sets.map(([title,keys])=>'<details class="subject"><summary>'+ic('right')+'<b>'+title+'</b><span>'+keys.length+' 記事</span></summary>'+keys.map(entry).join('')+'</details>').join('')
}
function ideas(i,empty){
 const entries=sections[i].ideas||[]
 const note='<p>専用記事は現在 0 件です。<br>まずは次のテーマから取り上げたいと考えています。</p>'
 if(!entries.length)return empty?note:''
 const list='<ol>'+entries.map(title=>'<li>'+esc(title)+'</li>').join('')+'</ol>'
 return empty?'<section class="ideas"><div class="sectiontitle"><h2>これから書きたい記事</h2><span>候補 '+entries.length+' 件</span></div>'+note+list+'</section>':
  '<details class="ideas"><summary>'+ic('right')+'これから書きたい記事（'+entries.length+'件）</summary>'+list+'</details>'
}
function section(i){
 const path=steps(i),empty=!category(i).length,parent=sections[i].parent
 const track=path.map(([slug,title,task],j)=>{
  const key=slug.split('/')[0],from=library[key].cat
  const note=from!==i?(key==='Learning-Roadmap'?'学習ロードマップ':groups[from]):''
  return '<li>'+link(guideUrl(i,slug),'<span class="waypoint">'+num(j+1)+'</span><strong>'+esc(title)+ic('arrow')+'</strong><p>'+esc(task)+'</p>'+(note?'<small>'+note+'より</small>':''))+'</li>'
 }).join('')
 return '<div class="guide" style="--tone:'+colors[i]+'">'+
 (parent?link('s'+ids.indexOf(parent),ic('back')+groups[ids.indexOf(parent)],'parent-guide'):'')+
 '<div class="guide-head">'+orbitBadge(i)+'<div class="eyeline">'+star+en[i]+'<i></i></div><h1>'+groups[i]+'</h1><p>'+goals[i]+'。</p></div>'+
 childCards(i)+(empty?ideas(i,true):'')+(track?
 '<div class="sectiontitle"><h2>'+(empty?'今すぐ読める参考記事':'初めての方へ')+'</h2>'+link('Learning-Roadmap/'+roadmap(i),ic('book')+'学習ロードマップ'+ic('arrow'))+'</div>'+
 '<ol class="trail" style="--steps:'+path.length+'">'+track+'</ol>':'')+operationIndex(i)+(empty?'':directory(i)+ideas(i,false))+'</div>'
}
function reader(k){
 const item=library[k],i=item.cat
 const art=document.createElement('article');art.innerHTML=item.body
 all('a[href]',art).forEach(a=>{
 let url=a.getAttribute('href')
 if(guide>=0&&url.startsWith('#'+k+'/'))a.href='#'+guideUrl(guide,url.slice(1))
 if(!url.startsWith('#')){a.target='_blank';a.rel='noopener'}
 })
 all('img',art).forEach(img=>{img.decoding='async'})
 all('mark',art).forEach(x=>{if(x.querySelector('code')||x.closest('code'))x.classList.add('code-term');x.dataset.def=x.title;x.removeAttribute('title');x.tabIndex=0;x.setAttribute('aria-label',x.textContent+'。'+x.dataset.def)})
 return {html:dressArticle(art,k),article:art}
}

const modal=$('#lookup'),zoom=$('#zoom')
function find(s){
 const terms=queryTerms(s),whole=compact(s)
 const subset=filter<0?null:new Set(category(filter))
 if(s.trim()&&!terms.length)return []
 const score=x=>(whole&&x.titles.includes(whole)?terms.length*5:0)+terms.reduce((n,t)=>n+Math.max(...x.titles.map(title=>
  title===t?4:title.startsWith(t)?3:title.endsWith(t)?2:title.includes(t)?1:0)),0)
 if(!terms.length)return subset?records.filter(x=>subset.has(x.k)):records
 return records.filter(x=>(!subset||subset.has(x.k))&&terms.every(t=>x.titles.some(title=>title.includes(t))))
  .sort((a,b)=>score(b)-score(a))
}
function results(where){
 const r=find(q), direct=lookupResults()
 const noResults=filter>=0&&!category(filter).length?
  '<div class="no-entries">'+groups[filter]+'の専用記事はまだありません。<br>'+link('s'+filter,'参考記事と執筆候補を見る')+'</div>':
  '<p>一致するタイトルがありません。<br>短い言葉で試してみてください。</p>'
 const list=$('.matches',where)
 list.innerHTML=direct+(direct&&!r.length?'':'<div class="sectiontitle"><h2>'+(q?'検索結果':'記事一覧')+'</h2><span aria-live="polite">'+r.length+' 件</span></div>'+r.map(x=>row(x.k,matchedTitle)).join('')+(r.length?'':noResults+'<button data-clear>条件をクリア</button>'))
 indexView?.addSearchTools(where)
 if(where===modal)list.scrollTop=0
}
function hideTip(){
 term?.removeAttribute('data-visible')
 term=null
 $('#tip').hidden=true
}
function showTip(m){
 if(term===m)return
 hideTip()
 term=m
 m.setAttribute('data-visible','')
 const tip=$('#tip'),name=esc(m.textContent)
 const label=m.classList.contains('code-term')?'<code>'+name+'</code>':name
 tip.innerHTML='<strong>'+star+label+'</strong><span>'+esc(m.dataset.def)+'</span>'
 tip.hidden=false
 const b=m.getBoundingClientRect()
 const block=(m.closest('p,li,td,th,h2,h3')||m).getBoundingClientRect()
 const gap=10,top=Math.max($('header').getBoundingClientRect().bottom,$('.excerpt')?.getBoundingClientRect().bottom||0)+gap
 const width=tip.offsetWidth,height=tip.offsetHeight
 const left=Math.max(gap,Math.min(document.documentElement.clientWidth-width-gap,b.left))
 // Prefer a nearby paragraph boundary to covering the surrounding sentence.
 const above=block.top-height-gap,below=block.bottom+gap
 const canUseAbove=b.top-block.top<90&&above>=top
 const canUseBelow=block.bottom-b.bottom<90&&below+height+gap<=innerHeight
 let y=canUseAbove?above:canUseBelow?below:b.top-height-gap>=top?b.top-height-gap:b.bottom+gap
 tip.style.left=left+'px'
 tip.style.top=Math.max(gap,Math.min(innerHeight-height-gap,y))+'px'
}
addEventListener('resize',hideTip)
// Keep the reading position on the browser's own entry, including an open answer.
let pendingReturn=null
function originInfo(){
 return history.state?.stella?.origin
}
function resumeControl(origin){
 return '<button class="resume" type="button" data-resume>'+ic('back')+'<strong>続きに戻る</strong><span>'+esc(origin.title)+'</span></button>'
}
function rememberReading(el){
 pendingReturn=null
 const lookup=modal.contains(el)?{q,filter,y:$('.matches',modal).scrollTop,x:$('.chips',modal).scrollLeft}:null
 if(route==='Home'&&indexView){
  history.replaceState({stella:{index:indexView.snapshot(),lookup,y:scrollY}},'')
 }else if(route==='astrarium'){
  history.replaceState({stella:{...history.state?.stella,lookup,y:scrollY}},'')
  if(el.closest('.tree-stage')&&Object.hasOwn(library,el.hash.slice(1))){
   pendingReturn={steps:1,title:'Astrarium　／　'+$('.tree-heading').textContent}
  }
 }else if(lookup)history.replaceState({stella:{lookup,y:scrollY}},'')
 if(route==='all'){
  history.replaceState({stella:{lookup,search:{q,filter,y:scrollY}}},'')
 }
 if(!$('article'))return
 const links=all('article a[href],.contribute a[href]')
 const at=links.indexOf(el)
 const origin=originInfo()
 const snap={
  origin, lookup, demos:stellaMotion.snapshot(), y:scrollY, at, top:el.getBoundingClientRect().top,
  details:all('article details').map(d=>d.open),
  wraps:all('.listing').map(c=>c.classList.contains('wrapped'))
 }
 history.replaceState({stella:snap},'')
 const target=el.hash.slice(1).split(/[/?]/)[0]
 if(target===route){
  if(origin)pendingReturn={...origin,steps:origin.steps+1}
 }else if(at>=0&&library[target]){
  const heading=el.closest('.contribute')?null:all('article h2,article h3').filter(x=>!x.closest('details:not([open])')&&(x.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)).at(-1)
  const part=heading?.querySelector(':scope > span:last-child')?.textContent||heading?.textContent
  const label=route==='Learning-Roadmap'?'学習ロードマップ':library[route].label
  pendingReturn={steps:1,title:label+(part?'　／　'+part.trim():'')}
 }
}
function restoreReading(){
 const snap=history.state?.stella
 if(!snap?.details||!$('article'))return false
 all('article details').forEach((d,i)=>{d.open=!!snap.details[i];if(d.open)stellaMotion.activate(d)})
 all('.listing').forEach((c,i)=>{
  c.classList.toggle('wrapped',!!snap.wraps[i])
  $('[data-fold]',c)?.setAttribute('aria-pressed',String(!!snap.wraps[i]))
 })
 const a=all('article a[href],.contribute a[href]')[snap.at]
 scrollTo(0,snap.y)
 if(a&&a.getClientRects().length){
  const pos=Math.max($('header').offsetHeight+54,Math.min(snap.top,innerHeight-70))
  scrollBy(0,a.getBoundingClientRect().top-pos)
  a.focus({preventScroll:true})
  if(a.closest('.task-index'))return true
  a.classList.add('resumed')
  a.addEventListener('blur',()=>a.classList.remove('resumed'),{once:true})
 }
 return true
}
function syncReadingBar(){
 const head=$('header'),origin=originInfo()
 if(origin&&$('article'))head.insertAdjacentHTML('beforeend',resumeControl(origin))
 document.documentElement.style.setProperty('--bar-height',head.offsetHeight+'px')
}
addEventListener('resize',()=>{
 document.documentElement.style.setProperty('--bar-height',$('header').offsetHeight+'px')
})
function scrollAnchor(){
 if(anchor){
 const x=document.getElementById(anchor)||document.getElementsByName(anchor)[0]
 const group=x?.closest('details')
 if(x){let par=x.parentElement.closest('details');while(par){par.open=true;par=par.parentElement.closest('details')}
  if(group)stellaMotion.activate(group)
  x.scrollIntoView();return}
 }
 scrollTo(0,0)
}
function render(preserve=false){
 const {page,part:a,via}=readRoute()
 if(page==='editor'){location.replace('editor/');return}
 guide=via
 route=page||'Home'
 if(!Object.hasOwn(library,route)&&Object.hasOwn(Object.prototype,route))route='Home'
 try{anchor=decodeURIComponent(a||'')}catch{anchor=''}
 let old=preserve&&all('article h2,article h3,article p,article pre').findIndex(x=>x.getBoundingClientRect().bottom>86)
 const open=preserve?all('article details').map(x=>x.open):[]
 hideTip();buildHeader()
 let content=route==='astrarium'?'<div class="tree-stage"></div>':route==='updates'?updateHistory():route==='Home'?home():route==='all'?'<h1>記事を探す</h1>'+searchbar()+'<div class="chips"></div><div class="matches"></div>':route==='saved'?list('保存した記事',saved)+(saved.length?'':'<p>記事のしおりマークを押すと、ここに保存できます。</p>'+link('all','記事一覧を開く '+ic('arrow'))):sectionIndex(route)>=0?section(sectionIndex(route)):library[route]?reader(route):link('Home','ホームに戻る')
 $('#layout').innerHTML='<main class="'+(route==='Home'?'front':'inside')+'">'+(content.html??content)+'</main>'
 if(content.article)$('main article').replaceWith(content.article)
 $('#credits').innerHTML='<span>✦　LUDORCHESTER　 /　 開発 Wiki</span>'+link('Start-Here','このサイトの使い方')+link('Home','ホームに戻る　↑')
 document.documentElement.style.setProperty('--read',scale+'px')
 syncReadingBar()
 stellaMotion.mount(history.state?.stella?.demos)
 if($('main .matches'))results($('main'))
 all('article pre').forEach(decorateCode)
 all('article details').forEach((x,j)=>{if(open[j])x.open=true})
 if(preserve&&old>=0)all('article h2,article h3,article p,article pre')[old]?.scrollIntoView()
 else if(!restoreReading())scrollAnchor()
 document.title=(library[route]?.title||(sectionIndex(route)>=0?groups[sectionIndex(route)]:({astrarium:'Astrarium',updates:'更新履歴',saved:'保存した記事',all:'記事一覧',Home:'開発 Wiki'})[route])||'Stella')+' ｜ Ludorchester'
 document.dispatchEvent(new CustomEvent('pageready',{detail:route}))
}
function openSearch(){
 if(!modal.open)modal.showModal()
 const input=$('input',modal);input.value=q;input.focus();results(modal)
}
function sync(){
 all('input[type=search]').forEach(x=>x.value=q)
 if(modal.open)results(modal)
 if($('main .matches'))results($('main'))
}
document.addEventListener('click',e=>{if(e.target.matches('.front .bigsearch input')&&!modal.open)openSearch()})
document.addEventListener('input',e=>{
 if(e.target.type!=='search')return
 q=e.target.value
 if(!modal.open&&!$('main .matches'))openSearch()
 sync()
})
document.addEventListener('click',async e=>{
 const el=e.target.closest('a[href]')||e.target.closest('button,mark,img,dialog')
 if(!el||!el.matches('mark'))hideTip()
 if(!el)return
 const d=el.dataset
 if(el===modal||el===zoom){if(e.target===el)el.close();return}
 if(el.matches('mark')&&!el.closest('a'))showTip(el)
 if(el.matches('article img')){$('img',zoom).src=el.src;$('img',zoom).alt=el.alt;zoom.showModal()}
 if(el.closest('#zoom')&&el.matches('button'))zoom.close()
 if(d.resume!==undefined&&originInfo()){history.go(-originInfo().steps);return}
 if(d.find!==undefined)openSearch()
 if(d.clear!==undefined){filter=-1;q='';sync();$('input[type=search]',modal.open?modal:$('main')).focus()}
 if(d.book){
 let k=d.book;saved=isSaved(k)?saved.filter(x=>x!==k):[k,...saved]
 try{localStorage.setItem('Ludo-stars',JSON.stringify(saved))}catch{}
 all('[data-book="'+k+'"]').forEach(x=>{x.setAttribute('aria-pressed',isSaved(k));x.title=isSaved(k)?'保存を解除':'記事を保存'})
 if(route==='saved')render();else if(isSaved(k))document.dispatchEvent(new CustomEvent('savedstar',{detail:el}))
 }
 if(d.size){scale=Math.min(23,Math.max(15,scale+Number(d.size)));document.documentElement.style.setProperty('--read',scale+'px');try{localStorage.setItem('Ludo-size',scale)}catch{}}
 if(d.copy){
 const block=el.closest('.listing').querySelector('code');const value=block.textContent
 try{await navigator.clipboard.writeText(value);el.textContent='コピー済み'}catch{let range=document.createRange();range.selectNodeContents(block);getSelection().removeAllRanges();getSelection().addRange(range);el.textContent='Ctrl+C'}
 setTimeout(()=>el.innerHTML=ic('copy')+'<span>コピー</span>',1800)
 }
 if(el.matches('a[href^="#"]')){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(el.hash!==location.hash)rememberReading(el)
  if(modal.open)modal.close()
  if(el.hash===location.hash){scrollAnchor();return}
  location.hash=el.hash
 }
})
document.addEventListener('mouseover',e=>{let m=e.target.closest('mark');if(m)showTip(m);else if(term)hideTip()})
document.addEventListener('focusin',e=>{if(e.target.matches('mark'))showTip(e.target);else hideTip()})
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.target.matches('input,textarea')&&!zoom.open){e.preventDefault();openSearch()}
 if(e.key==='Escape'){
  hideTip()
  if(modal.open&&!e.isComposing){e.preventDefault();modal.close()}
 }
 if(e.isComposing||e.keyCode===229)return
 if(e.key==='Enter'&&e.target.matches('.sky input')){e.preventDefault();openSearch()}
 if(e.key==='Enter'&&e.target.matches('#lookup input')){
  e.preventDefault()
  const first=$('.topic-hits a',modal),article=$('.matches .row a',modal)
  const operation=$('.lookup-hits .operation',modal)
  const target=operation||(first&&(!article||compact(first.textContent)===compact(q))?first:article)
  target?.click()
 }
})
addEventListener('scroll',hideTip,{passive:true})

function routeChanged(){
 if(pendingReturn)history.replaceState({stella:{origin:pendingReturn}},'')
 pendingReturn=null
 const {page:next,part,via}=readRoute()
 const previous=route,returnToEntry=guide===-1
 if($('.guide'))expanded.set(route,all('.subject').map(x=>x.open))
 if(next===route&&via===guide&&next!=='astrarium'){
   if(modal.open)modal.close()
   try{anchor=decodeURIComponent(part||'')}catch{anchor=''}
   hideTip();if(!restoreReading())scrollAnchor();return
 }
 if(modal.open)modal.close()
 if(zoom.open)zoom.close()
 const search=next==='all'?history.state?.stella?.search:null
 q=search?.q||'';filter=search?.filter??-1
 render()
 if(search)scrollTo(0,search.y)
 const lookup=history.state?.stella?.lookup
 if(lookup){
  q=lookup.q
  filter=lookup.filter
  if(!$('article')&&!search)scrollTo(0,history.state.stella.y)
  openSearch()
  $('.matches',modal).scrollTop=lookup.y
  $('.chips',modal).scrollLeft=lookup.x
  // Consume the request so closing the dialog also dismisses it on later visits.
  history.replaceState({stella:{...history.state.stella,lookup:null}},'')
 }
 if($('.guide')&&expanded.has(route)){
  const state=expanded.get(route)
  all('.subject').forEach((x,j)=>x.open=!!state[j])
  if(library[previous]&&via===-1&&returnToEntry){
   const item=all('.entry a').find(a=>a.hash.split('?')[0]==='#'+previous)
   if(item?.getClientRects().length)item.scrollIntoView({block:'center'})
  }
 }
}
function bindProof(){
 const close=()=>parent.postMessage('stella-preview-close','*')
 const bar=$('.bar')
 $('.nav',bar).remove()
 $('.brand',bar).removeAttribute('href')
 $('.tools',bar).replaceChildren($('#motion'))
 const back=document.createElement('button')
 back.className='editor-link'
 back.innerHTML=ic('back')+'編集に戻る'
 back.onclick=close
 $('.tools',bar).prepend(back)
 back.insertAdjacentHTML('beforebegin','<span>プレビュー</span>')
 all('.contribute,.next,.bookmark,#credits').forEach(el=>el.remove())
 // Allow navigation inside the draft only, without pushing browser history.
 all('a[href]').forEach(a=>{
   const href=a.getAttribute('href')
   const prefix='#'+route+'/'
   if(!href.startsWith(prefix)){
     a.removeAttribute('href')
     a.setAttribute('aria-disabled','true')
     a.style.cursor='default'
     return
   }
   a.removeAttribute('target')
   a.addEventListener('click',e=>{
     e.preventDefault()
     e.stopPropagation()
     try{anchor=decodeURIComponent(href.slice(prefix.length))}catch{return}
     const excerpt=a.closest('.excerpt')
     if(excerpt)excerpt.open=false
     scrollAnchor()
   })
 })
 addEventListener('keydown',e=>{
   if(e.key==='/'&&!e.target.matches('input,textarea')){e.preventDefault();e.stopPropagation()}
   if(e.key==='Escape'&&!zoom.open&&!e.isComposing){e.preventDefault();close()}
 },true)
 parent.postMessage('stella-preview-ready','*')
}
if(proof)scale=proof.size
if(!proof&&'scrollRestoration' in history)history.scrollRestoration='manual'
addEventListener('load',()=>{if(anchor&&!history.state?.stella?.details)requestAnimationFrame(scrollAnchor)},{once:true})
bindReading()
function followRoute(){
 const next=readRoute().page
 const immediate=next===route||next==='editor'||history.state?.stella?.lookup
 if(window.stellaBook)window.stellaBook.change(routeChanged,immediate)
 else routeChanged()
}
const indexView=proof?null:window.stellaIndex?.()
addEventListener('hashchange',followRoute)
render()
if(proof)bindProof()
