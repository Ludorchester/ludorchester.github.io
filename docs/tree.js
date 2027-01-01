// The tree shares article IDs, illustrations and topic groups with the index.
function astrarium(stage,part,seal){
 const subject=ids.indexOf(part)
 const detail=subject>=0
 stage.classList.toggle('tree-detail',detail)
 stage.innerHTML='<div class="tree-viewport"></div>'+
  '<p class="tree-rotate"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="10" width="18" height="11" rx="2"/><path d="M6 18v-5M10 3c6-3 11 0 11 5m-3-2 3 2 2-3"/></svg>横向きにすると星図を広く見られます</p>'
 const view=$('.tree-viewport',stage)
 const background=$('.tree-space')||document.createElement('canvas')
 if(!background.isConnected){
  background.className='tree-space'
  $('#universe').prepend(background)
 }
 const abort=new AbortController()
 const updates={signal:abort.signal}
 const line=(d,style='')=>'<path d="'+d+'" class="'+style+'"/>'
 const starShape='<path d="M0-32 Q1-3 6-2 L24 0 6 2 Q1 3 0 32 Q-1 3 -6 2 L-24 0 -6-2 Q-1-3 0-32Z"/>'
 const fx=(x,y,r=1)=>'<g class="tree-glint" transform="translate('+x+' '+y+') scale('+r+')">'+starShape+'</g>'
 const group=(x,y,inner)=>'<g transform="translate('+x+' '+y+')">'+inner+'</g>'
 const frame=(w,h,contents)=>'<svg class="tree-lines" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+contents+'</svg>'
 function overview(w,h,compact){
  const short=h<430,phone=w<620&&!short
  const rx=short?w*.354:Math.min(w*(compact ? .365:.35),h*.59)
  const ry=Math.min(h*(short ? .35:.384),w*.74)
  const size=Math.min(rx*.34,ry*.4,w*.083,128)
  const points=[[.05,.32],[.26,.13],[.44,.32],[.68,.13],[.91,.29],[.79,.55],[.96,.81],[.55,.78],[.36,.59],[.12,.82]]
  const coords=homeOrder.map((i,j)=>{
   const a=2*Math.PI*j/homeOrder.length-Math.PI/2
   const [u,v]=points[j]||[.5+.44*Math.cos(a),.5+.38*Math.sin(a)]
   const x=compact?w*(.10+u*.8):w*(.37+.59*u)
   const y=compact?h*(.22+v*.78):h*(.025+v*.955)
   return [x,y+(compact&&j===4?24:0)]
  })
  let art=''
  const pairs=[[0,1],[1,2],[2,3],[3,4],[4,5],[2,5],[5,6],[5,7],[7,8],[8,9],[8,2],[0,8]]
  for(const [i,j] of pairs){
   if(!coords[i]||!coords[j])continue
   const [x,y]=coords[i],[a,b]=coords[j]
   const t=.34+(i*7+j*3)%6*.056
   art+='<g class="tree-thread" style="--n:'+i+'">'+line('M'+x+' '+y+'L'+a+' '+b,'tree-orbit')+
    fx(x+(a-x)*t,y+(b-y)*t,.22)+'</g>'
  }
  const x=w*(compact ? .68:.188),y=h*.146
  view.style.setProperty('--seal',Math.round(size)+'px')
  view.innerHTML=frame(w,h,art)+
   '<div class="tree-intro" style="left:'+x+'px;top:'+y+'px">'+
   '<h1>Astrarium</h1><p>分野の星を選んでください</p><small>'+homeOrder.length+' 分野　／　'+keys.length+' 記事</small></div>'+
   homeOrder.map((i,j)=>{
    const [x,y]=coords[j]
    const name=phone?esc(groups[i]).replace(/^(ゲーム|企画・|プロジェクト)/,'$1<wbr>'):esc(groups[i])
    return '<a class="tree-house" style="left:'+x+'px;top:'+y+'px;--tone:'+colors[i]+';--n:'+j+'" href="#astrarium/'+ids[i]+'">'+
     '<span>'+seal(i)+'</span><b>'+name+'</b></a>'
   }).join('')
 }
 let width=0,height=0
 const graph=detail?treeBranches({stage,view,subject,seal,frame,group,fx,updates}):null
 function layout(){
  const compact=stage.clientWidth<875&&stage.clientHeight>504
  stage.classList.toggle('tree-compact',compact)
  const w=view.clientWidth,h=view.clientHeight
  if(!w||!h)return
  if(w!==width||h!==height){
   width=w;height=h
   if(graph)graph.layout(w,h)
   else overview(w,h,compact)
  }
  const key=[compact,innerWidth,innerHeight,stage.offsetHeight].join('-')
  if(background.dataset.sky!==key){
   background.scene?.stop()
   background.dataset.sky=key
   background.scene=treeSky(background,compact)
  }
  background.scene?.focus($('.tree-hub',stage))
 }
 const observer=new ResizeObserver(layout)
 observer.observe(view)
 observer.observe(stage)
 layout()
 return ()=>{
  abort.abort();observer.disconnect()
  if(route!=='astrarium'){background.scene?.stop();background.remove()}
 }
}

// Index pages are routes into the library. Their tables of contents would
// otherwise make almost every tutorial a neighbor of the same three pages.
function treeLinks(){
 const directories=new Set(['Start-Here','Learning-Roadmap','Unity-CSharp'])
 const related=new Map(keys.map(k=>[k,new Set()]))
 const template=document.createElement('template')
 for(const k of keys){
  if(directories.has(k))continue
  template.innerHTML=library[k].body
  // Skip the breadcrumb and the next-step footer moved by dressArticle.
  const first=template.content.firstElementChild,last=template.content.lastElementChild
  if(first?.matches('p')&&first.querySelector('a[href="#Home"]')&&first.textContent.includes('›'))first.remove()
  if(last?.matches('p')&&last.textContent.startsWith('次に試す'))last.remove()
  for(const a of template.content.querySelectorAll('a[href^="#"]')){
   const to=a.getAttribute('href').slice(1).split(/[/?]/)[0]
   if(to===k||!related.has(to))continue
   related.get(k).add(to)
   related.get(to).add(k)
  }
 }
 return k=>[...related.get(k)]
}

// Keep long names legible in the two lines under each star. The list,
// accessible name and reading panel retain the full catalog labels and titles.
const treeCaptions={
 'Unity-Windows':'Unity の導入（Windows）',
 'Unity-macOS':'Unity の導入（Mac）',
 'GitHub-SourceTree':'GitHub と SourceTree',
 'Asset-Management':'画像と音声の共有先',
 'Git-Recovery':'Git の退避・取消・競合',
 'Team-Playtest-Checklist':'プレイテストと記録',
 'Unity-Inspector':'Inspector の参照設定',
 'Unity-Errors':'Unity のエラーの読み方',
 'Unity-Objects':'シーンとオブジェクト',
 'Unity-Scenes':'シーンの切り替え',
 'Unity-Camera':'追従カメラ',
 'Unity-Input':'キーボード入力',
 'Unity-CSharp':'Unity・C# コード索引',
 'Practice-Start':'★1・★2　C# 練習問題',
 'Unity-CSharp-Exercises':'★3・★4　解答と設定',
 'Team-Scene-Prefab-Workflow':'Unity の共同編集',
 'Unreal-First':'Unreal Engine 入門',
 'Team-GitHub-Actions':'GitHub Actions で検査',
 'Unity-Debug':'一行ずつデバッグ',
 'Unity-Profiler':'Unity が重いとき',
 'Unity-Build':'Windows・Web ビルド',
 'Project-Roll-a-Ball-Development':'Roll-a-Ball の実装',
 'Project-Stella-Access':'Stella の権限と公開範囲',
 'Scenario-First-Scene':'題材選びと最初の一場面'
}

// Grow a branch on demand without moving the stars the reader already knows.
function treeBranches({stage,view,subject,seal,frame,group,fx,updates}){
 const visited=history.state?.stella?.tree
 const label=k=>esc(library[k].label)
 const members=category(subject)
 const topics=topicSets(subject)
 const neighbors=treeLinks()
 // Large sections start with a representative of each topic. The list
 // still opens any member, including an article with no links at all.
 const seeds=members.length>10&&topics.length?topics.map(([,items])=>items[0]):members.slice(0,10)
 const points=new Map(),trail=[]
 const saved=visited?.subject===subject?visited:null
 let W,H,worldW,worldH,zoom=1,left=0,top=0,active='',start
 // A pair of small companions marks articles that can still grow a branch.
 const companions='<g class="tree-companions">'+fx(19,-16,.245)+fx(28,-9,.12)+'</g>'
 const crystal='<g class="tree-crystal">'+
  '<path class="tree-rays-short" d="M-16-16 0-4 16-16 4 0 16 16 0 4 -16 16 -4 0Z"/>'+
  '<path class="tree-facets" d="M0-30 3-9 7-4 26 0 7 4 3 9 0 30 -3 9 -7 4 -26 0 -7-4 -3-9Z"/>'+
  '<path class="tree-shine" d="M0-30 0-2 -3-9ZM26 0 3 0 7-4ZM0 30 0 2 -3 9ZM-26 0 -3 0 -7-4Z"/>'+
  '<path fill="white" d="M0-14 4-4 13 0 4 4 0 14 -4 4 -13 0 -4-4Z"/></g>'
 const crown='<g class="tree-crown">'+
  '<circle r="36" stroke-dasharray="45 11.55" transform="rotate(9)"/>'+
  '<circle r="32" stroke-dasharray="1 4.03"/>'+
  '<path d="M0-42 3-36 0-30 -3-36ZM0 42 3 36 0 30 -3 36ZM42 0 36 3 30 0 36-3ZM-42 0 -36 3 -30 0 -36-3Z"/></g>'
 function articleStar(k,more){
  const size=k===active?1:Math.min(.88,.6+.034*neighbors(k).length)
  const star='<g transform="scale('+size+')">'+crystal+'</g>'
  return frame(64,64,group(32,32,star+(more?companions:'')+(k===active?crown:'')))
 }
 stage.insertAdjacentHTML('beforeend',
  '<div class="tree-toolbar">'+link('astrarium',ic('back')+'<span>Astrarium</span>','tree-home')+
  '<h1 class="tree-heading">'+esc(groups[subject])+'</h1>'+
  '<button type="button" popovertarget="tree-list" aria-label="記事一覧">'+ic('list')+'<span>記事一覧　'+members.length+' 件</span></button></div>'+
  '<section id="tree-list" popover aria-label="この分野の記事"></section>'+
  '<button type="button" class="tree-legend" popovertarget="tree-key" title="星と線の見方">'+
   '<span class="tree-sample">本文のリンク</span><span class="tree-sample dotted">分野と記事</span>'+
   '<i aria-hidden="true">?</i></button>'+
  '<section id="tree-key" popover aria-labelledby="tree-key-title">'+
   '<h2 id="tree-key-title">星と線の見方</h2>'+
   '<button type="button" popovertarget="tree-key" popovertargetaction="hide" aria-label="説明を閉じる">'+ic('close')+'</button>'+
   '<p>右上の小さな金色の星は、選ぶと関連記事が広がる目印です。</p>'+
   '<strong class="tree-sample">実線　本文のリンク</strong>'+
   '<p>片方の記事からもう一方を参照しています。総合目次やページ末の「次に試す」は含みません。</p>'+
   '<strong class="tree-sample dotted">点線　分野と記事</strong>'+
   '<p>分野のアイコンと、その分野の記事を結びます。読む順番は自由です。</p>'+
   '<label><input type="checkbox" checked>点線を表示</label></section>'+
  '<div class="tree-zoom"><button type="button" data-zoom="in" aria-label="拡大">＋</button>'+
  '<button type="button" data-zoom="out" aria-label="縮小">−</button>'+
  '<button type="button" data-zoom="fit" aria-label="全体を表示" title="全体を表示">'+
  '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/><circle cx="12" cy="12" r="3"/></svg></button></div>'+
  '<div class="tree-info" aria-live="polite"></div>')
 view.innerHTML='<div class="tree-world"></div>'
 const world=$('.tree-world',stage),info=$('.tree-info',stage),list=$('#tree-list',stage)
 const toggle=$('#tree-key input',stage)
 function showGuides(visible){
  toggle.checked=visible
  stage.classList.toggle('tree-links-only',!visible)
  $('.tree-legend .dotted',stage).textContent=visible?'分野と記事':'点線はオフ'
 }
 try{showGuides(sessionStorage.getItem('AstrariumGuides')!=='off')}catch{}
 toggle.addEventListener('change',()=>{
  showGuides(toggle.checked)
  try{sessionStorage.setItem('AstrariumGuides',toggle.checked?'on':'off')}catch{}
 },updates)
 const place=([x,y])=>'left:'+x+'px;top:'+y+'px'
 const portrait=()=>stage.classList.contains('tree-compact')
 const center=()=>portrait()?[0,-worldH*.76]:[-worldW*.72,0]
 const emblem='<button class="tree-hub" aria-label="最初の星図に戻す" title="最初の星図に戻す" style="--tone:'+colors[subject]+'"><span class="tree-seal">'+seal(subject)+'</span><b>最初に戻す</b></button>'
 // In the atlas the subject stays inside the instrument. Only its articles
 // pan and zoom. Project the dotted guides between those coordinate systems.
 view.insertAdjacentHTML('beforebegin','<svg class="tree-rays" aria-hidden="true"></svg>'+emblem)
 const rays=$('.tree-rays',stage)
 function project(animated){
  const hub=$('.tree-hub',stage)
  const x0=hub.offsetLeft,y0=hub.offsetTop
  const dx=view.offsetLeft+left,dy=view.offsetTop+top
  rays.classList.toggle('moving',animated)
  for(const path of rays.children){
   const [x,y]=points.get(path.dataset.to)
   path.setAttribute('d','M'+x0+' '+y0+'L'+(dx+x*zoom)+' '+(dy+y*zoom))
  }
 }
 function initial(){
  const n=seeds.length
  const slots=[]
  for(let j=0;j<n;j++){
   const side=j%2?1:-1,m=Math.floor(j/2),count=Math.floor((n+(j%2?0:1))/2)
   let x,y
   if(portrait()){
    const offset=m-(count-1)/2
    x=side*(126+(-1)**m*16)
    y=offset*148+side*20
   }else if(n<=6||n>10){
    const angle=Math.PI*(2*j/n-.86)
    x=worldW*.37*Math.cos(angle)
    y=worldH*.33*Math.sin(angle)
   }else{
    const shape=[[.085,.45],[.225,.13],[.43,.405],[.19,.785],[.56,.065],[.755,.54],[.885,.19],[.84,.84],[.49,.73],[.985,.49]]
    const [u,v]=shape[j]
    x=worldW*(u-.5);y=worldH*(v-.5)
   }
   slots.push([x,y])
  }
  // Keep connected articles in adjacent slots; choose the next unused slot
  // closest to the articles that already link here.
  const remaining=new Set(seeds)
  while(remaining.size){
   let best,near=[]
   for(const k of remaining){
    const found=neighbors(k).filter(t=>points.has(t))
    if(!best||found.length>near.length){best=k;near=found}
   }
   function distance([x,y]){
    return near.reduce((sum,k)=>{
     const [a,b]=points.get(k)
     return sum+Math.hypot(a-x,b-y)
    },0)
   }
   if(near.length)slots.sort((a,b)=>distance(a)-distance(b))
   points.set(best,slots.shift())
   remaining.delete(best)
  }
 }
 function candidates(k){
  return neighbors(k).filter(next=>!points.has(next))
 }
 function add(k,parent){
  const [x,y]=points.get(parent)||center(),[cx,cy]=center()
  const angle=Math.atan2(y-cy,x-cx)
  for(let ring=1; ;ring++){
   for(let j=0;j<16*ring;j++){
    const a=angle+Math.ceil(j/2)*(j%2?-1:1)*Math.PI/(8*ring)
    const p=[x+ring*205*Math.cos(a),y+ring*145*Math.sin(a)]
    const occupied=([u,v])=>Math.abs(p[0]-u)<165&&Math.abs(p[1]-v)<116
    if(!occupied([cx,cy])&&![...points.values()].some(occupied)){
     points.set(k,p)
     return
    }
   }
  }
 }
 function reveal(k){
  if(!points.has(k)){
   if(!members.includes(k))return []
   add(k,neighbors(k).find(t=>points.has(t)))
  }
  const next=candidates(k).slice(0,6)
  for(const t of next)add(t,k)
  return next
 }
 function edges(){
  const lines=[],lit=[],links=new Set()
  const guides=[]
  for(const [k,a] of points){
   for(const t of neighbors(k)){
    if(!points.has(t)||links.has(t))continue
    const on=active===k||active===t
    const [x,y]=a,[u,v]=points.get(t)
    const edge='<path class="tree-edge direct'+(on?' lit':'')+'" d="M'+x+' '+y+'L'+u+' '+v+'" pathLength="100"/>'
    if(on)lit.push(edge)
    else lines.push(edge)
   }
   links.add(k)
   if(members.includes(k))guides.push('<path class="tree-edge guide'+(active===k?' lit':'')+'" data-to="'+k+'"/>')
  }
  rays.innerHTML=guides.join('')
  return frame(1,1,lines.join('')+lit.join(''))
 }
 function draw(added=[]){
  const connected=active?new Set(neighbors(active)):new Set()
  let i=0
  world.innerHTML=edges()+
   [...points].map(([k,p])=>{
    const more=candidates(k).length
    const c=members.includes(k)?colors[subject]:colors[library[k].cat]
    const relation=connected.has(k)?' linked':''
    return '<button type="button" class="tree-node'+(added.includes(k)?' sprout':'')+relation+'" data-star="'+k+'" style="'+place(p)+';--tone:'+c+';--n:'+(i++)+'" aria-pressed="'+(active===k)+'" aria-label="'+label(k)+(more?'、関連記事を表示':'')+'" title="'+label(k)+'">'+
     '<span class="tree-sun">'+articleStar(k,more)+'</span><b>'+esc(treeCaptions[k]??library[k].label)+'</b></button>'
   }).join('')
  list.innerHTML='<h2>'+esc(groups[subject])+'　'+members.length+'記事</h2>'+members.map(k=>
   '<button type="button" data-star="'+k+'">'+label(k)+'</button>').join('')+
   link('s'+subject,'分野ガイドを開く'+ic('arrow'))
  info.hidden=!active
  info.innerHTML=active?
   '<div><small>'+esc(groups[library[active].cat])+'</small><strong>'+esc(library[active].title)+'</strong></div>'+
   (candidates(active).length?'<button type="button" data-star="'+active+'">さらに広げる</button>':'')+
   link(active,'記事を読む'+ic('arrow'),'tree-read')+
   '<button type="button" aria-label="選択を解除" data-dismiss>'+ic('close')+'</button>':''
  stage.classList.toggle('tree-selected',!!active)
 }
 function remember(){
  const tree={subject,trail,active,zoom,left,top,width:W,height:H}
  history.replaceState({...history.state,stella:{...history.state?.stella,tree}},'')
 }
 function bounds(){
  const coords=[...points.values()]
  const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
  const margin=116
  return [Math.min(...xs)-margin,Math.max(...xs)+margin,Math.min(...ys)-54,Math.max(...ys)+111]
 }
 function move(animated=false){
  const [x1,x2,y1,y2]=bounds()
  left=Math.min(W*.82-x1*zoom,Math.max(W*.18-x2*zoom,left))
  top=Math.min(H*.82-y1*zoom,Math.max(H*.18-y2*zoom,top))
  world.style.setProperty('--zoom-font',Math.min(23,Math.max(15,12/zoom))+'px')
  world.classList.toggle('moving',animated)
  world.style.transform='translate('+left+'px,'+top+'px) scale('+zoom+')'
  project(animated)
 }
 function fit(){
  const [x1,x2,y1,y2]=bounds()
  zoom=Math.min(1.15,W/(x2-x1),H/(y2-y1))
  left=W/2-(x1+x2)*zoom/2;top=H/2-(y1+y2)*zoom/2
  move(true)
 }
 function focus(k,animate=true){
  const [x,y]=points.get(k)
  zoom=Math.max(W<780||H<360 ? .8:.92,zoom)
  const side=matchMedia('(orientation:landscape) and (max-height:540px) and (min-width:540px)').matches
  left=(W-(side?245:0))/2-x*zoom
  top=(H-(side?0:info.offsetHeight))/2-y*zoom
  move(animate)
 }
 function choose(k,keyboard=false){
  if(!Object.hasOwn(library,k))return
  if(list.matches(':popover-open'))list.hidePopover()
  const fresh=!points.has(k)
  const added=reveal(k)
  if(added.length||fresh)trail.push(k)
  active=k
  draw(added)
  focus(k)
  if(keyboard)$('.tree-read',stage).focus({preventScroll:true})
  remember()
 }
 function layout(w,h){
  const first=!W
  W=w;H=h
  worldW=Math.max(720,Math.min(w*Math.max(1,520/h),1350))
  worldH=Math.max(493,Math.min(h,950))
  points.clear()
  initial()
  if(first&&saved){
   trail.push(...saved.trail.filter(k=>Object.hasOwn(library,k)))
   active=saved.active
  }
  for(const k of trail)reveal(k)
  if(!points.has(active))active=''
  draw()
  if(first&&saved&&saved.width===W&&saved.height===H){
   ;({zoom,left,top}=saved)
   move()
  }else if(active)focus(active,false)
  else fit()
 }
 function scaleAt(z,x=W/2,y=H/2){
  const next=Math.max(.25,Math.min(2,z))
  left=x-(x-left)*next/zoom;top=y-(y-top)*next/zoom
  zoom=next;move()
 }
 function dismiss(){
  active=''
  draw()
  fit()
  remember()
 }
 stage.addEventListener('click',e=>{
  const item=e.target.closest('button')
  if(!item)return
  if(item.dataset.star)choose(item.dataset.star,!e.detail)
  if(item.matches('.tree-hub')){
   trail.length=0;active='';layout(W,H);remember()
  }
  if(item.dataset.zoom){
   if(item.dataset.zoom==='fit')fit()
   else scaleAt(zoom*(item.dataset.zoom==='in'?1.3:1/1.3))
   remember()
  }
  if(item.hasAttribute('data-dismiss'))dismiss()
 })
 document.addEventListener('keydown',e=>{
  if(!e.defaultPrevented&&e.key==='Escape'&&active&&!document.querySelector('dialog[open],:popover-open'))dismiss()
 },updates)
 view.addEventListener('focusin',e=>{
  if(!e.target.matches(':focus-visible'))return
  view.scrollTo(0,0)
  if(e.target.dataset.star)focus(e.target.dataset.star)
  else if(e.target.matches('.tree-hub'))fit()
 })
 view.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)return
  e.preventDefault()
  const box=view.getBoundingClientRect()
  scaleAt(zoom*Math.exp(-Math.sign(e.deltaY)*.13),e.clientX-box.left,e.clientY-box.top)
  remember()
 },{passive:false})
 const pointers=new Map()
 let moved=false
 function gesture(){
  const [a,b=a]=pointers.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,dist:Math.hypot(a.x-b.x,a.y-b.y),left,top,zoom}
 }
 view.onpointerdown=e=>{
  if(e.button!==0)return
  if(!pointers.size)moved=false
  const box=view.getBoundingClientRect()
  pointers.set(e.pointerId,{x:e.clientX-box.left,y:e.clientY-box.top})
  start=gesture()
  e.target.closest('button')?.setPointerCapture(e.pointerId)
  if(!e.target.closest('button'))view.setPointerCapture(e.pointerId)
 }
 view.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  const box=view.getBoundingClientRect()
  pointers.set(e.pointerId,{x:e.clientX-box.left,y:e.clientY-box.top})
  const pos=gesture()
  if(Math.hypot(pos.x-start.x,pos.y-start.y)<5&&pointers.size===1&&!moved)return
  moved=true
  left=start.left+pos.x-start.x;top=start.top+pos.y-start.y;zoom=start.zoom
  scaleAt(start.dist?start.zoom*pos.dist/start.dist:zoom,pos.x,pos.y)
 }
 view.onpointerup=view.onpointercancel=e=>{
  pointers.delete(e.pointerId)
  if(pointers.size)start=gesture()
  else if(moved)remember()
 }
 view.addEventListener('click',e=>{if(e.detail&&moved)e.stopPropagation()},true)
 return {layout}
}
