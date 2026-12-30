// A horizontal commit graph. Every line corresponds to a parent in this example.
// Commits are listed in playback order. Short-lived branches all start at main.
function stellaGitFlow(root,previous,timeline,icons){
 const colors={main:'#abbdd9',star:'#77c5ff',title:'#c09bff',sound:'#ff9ac8'}
 const stages=[
  ['star','星を拾えるようにする','starIn'],
  ['title','タイトル画面を作る','titleIn'],
  ['sound','効果音を追加する','soundIn']
 ]
 // Branch, horizontal position, arrival time, message, parents (main first on merges).
 const commits={
  base:    ['main',  .00,0,   'ゲームの基本シーンを用意',[]],
  menu:    ['main',  .08,.92, '画面の切り替え処理を追加',['base']],
  audio:   ['sound', .14,1.76,'効果音を読み込む処理を追加',['base']],
  input:   ['main',  .17,2.14,'プレイヤーの移動処理を追加',['menu']],
  logo:    ['title', .25,3.36,'タイトル画面にロゴを配置',['menu']],
  star:    ['star',  .31,4.22,'星のオブジェクトを配置',['input']],
  config:  ['main',  .34,4.76,'画面サイズの設定を更新',['input']],
  pickup:  ['star',  .39,5.42,'星に触れたら拾えるようにする',['star']],
  score:   ['star',  .47,6.6, '拾った星を得点に加算',['pickup']],
  volume:  ['sound', .50,7.06,'効果音の音量を調整',['audio']],
  docs:    ['main',  .52,7.38,'操作方法の説明を更新',['config']],
  test:    ['star',  .55,7.8, '星の取得テストを追加',['score']],
  starIn:  ['main',  .69,10,  'feature/star を main にマージ',['docs','test']],
  start:   ['title', .71,11.3,'スタートボタンからゲームへ移動',['logo']],
  titleIn: ['main',  .85,13.6,'feature/title を main にマージ',['starIn','start']],
  check:   ['sound', .87,15.1,'ボタンを押したときの効果音を追加',['volume']],
  soundIn: ['main', 1.00,17.6,'feature/sound を main にマージ',['titleIn','check']]
 }
 const history=Object.keys(commits)
 const started=stages.map(([name])=>history.find(k=>commits[k][0]===name)).map(k=>commits[commits[k][4][0]][2])
 const branchName=name=>name==='main'?name:'feature/'+name
 const beats=[
  [0,'','左から右へ。丸を選ぶと変更内容を読めます。二重丸は合流です。'],
  [.01,'sound','main から feature/sound を分け、効果音を作り始めます。'],
  [1,'title','別の担当者が main から feature/title を分けます。'],
  [2.34,'star','星を拾う機能も、専用の feature/star で作ります。'],
  [4.42,'main','3 つの機能を別々の枝で並行して作業しています。'],
  [7.94,'star','先に完成した星の機能をレビューし、main に取り込みます。'],
  [10,'star','星の機能が合流しました。他の 2 本では作業を続けられます。'],
  [11.46,'title','タイトル画面を、星の機能が入った main に取り込みます。'],
  [13.6,'title','2 本が合流しました。残るのは効果音です。'],
  [15.26,'sound','最後に効果音を main に取り込みます。'],
  [17.6,'main','3 つの機能がすべて main にそろいました。']
 ]
 const length=18, reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const arrow=direction=>'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" transform="translate(10 10) scale('+direction+' 1) translate(-10 -10)"/></svg>'
 const branchIcon='<svg class="git-icon" viewBox="0 0 24 24" aria-hidden="true">'+icons.branch+'</svg>'
 const title=root.querySelector('figcaption')
 title.insertAdjacentHTML('afterbegin','<span class="git-badge">'+branchIcon+'</span>')
 title.insertAdjacentHTML('beforeend','<span class="flow-period"></span>')
 root.insertAdjacentHTML('beforeend',
  '<div class="git-plot flow-plot">'+
   '<svg class="git-graph" aria-hidden="true"></svg>'+
   '<div class="flow-note"><span role="status"></span><div>'+
    '<button type="button" aria-label="前のコミット" title="前のコミット">'+arrow(-1)+'</button>'+
    '<button type="button" aria-label="次のコミット" title="次のコミット">'+arrow(1)+'</button></div></div></div>'+
  '<div class="flow-chapters" role="group" aria-label="枝を選んで分岐と合流を確認">'+
   stages.map(([name,detail])=>{
    const count=history.filter(key=>commits[key][0]===name).length
    return '<button type="button" data-flow="'+name+'" style="--tone:'+colors[name]+'" aria-pressed="false">'+
     '<span>'+branchIcon+branchName(name)+'</span><span>'+detail+'</span>'+
     '<span class="flow-count">'+count+' commits</span><small>合流前</small></button>'
   }).join('')+'</div>')
 const graph=root.querySelector('svg.git-graph')
 const [prev,next]=root.querySelectorAll('.flow-note button')
 const note=root.querySelector('.flow-note span'),period=title.querySelector('.flow-period')
 const buttons=Array.from(root.querySelectorAll('[data-flow]'))
 let time=0,focus=-1,chosen=null,paint,width,lastBeat=-1
 function layout(){
  width=graph.clientWidth
  const w=Math.max(236,width), small=w<515
  const h=small?244:272
  const pad=small?18:38
  const x=n=>pad+(w-2*pad)*n
  const y=small?{star:42,main:96,title:147,sound:209}
               :{star:45,main:109,title:164,sound:235}
  const coords=k=>[x(commits[k][1]),y[commits[k][0]]]
  function curve(a,b){
   const [u,v]=coords(a),[r,s]=coords(b)
   if(v===s)return 'M'+u+' '+v+'H'+r
   const bend=(r-u)*.6
   return 'M'+u+' '+v+'C'+(u+bend)+' '+v+' '+(r-bend)+' '+s+' '+r+' '+s
  }
  const data=[]
  const tail=(a,b)=>'<path d="M'+a+' '+y.main+'H'+b+'" stroke="'+colors.main+'" opacity=".35" stroke-width="2" stroke-linecap="round"/>'
  let rails=tail(5,x(0))+tail(x(1),w-5),heads='',tags='',dots='',hits=''
  for(const [b,[lane,,end,,parents]] of Object.entries(commits)){
   for(const a of parents){
    const [source,,start]=commits[a]
    const name=lane==='main'?source:lane
    const begin=start+Math.min(.18,(end-start)*.12)
    const d=curve(a,b),color=colors[name]
    const group=stages.findIndex(s=>s[0]===name)
    const index=data.push({begin,end,group})-1
    rails+='<g data-edge="'+a+' '+b+'" data-branch="'+name+'" fill="none" stroke="'+color+'" stroke-width="2.2" stroke-linecap="round">'+
     '<path d="'+d+'"/><path d="'+d+'" pathLength="1" stroke-width="2.8" stroke-dasharray="0 2"/></g>'
    heads+='<g fill="'+color+'" data-head="'+index+'" opacity="0"><circle r="10" opacity=".17"/><circle r="6" opacity=".4"/><circle r="3.5" fill="#fff"/></g>'
    if(group>=0)hits+='<path d="'+d+'" fill="none" stroke="transparent" stroke-width="22" data-part="'+group+'"/>'
   }
  }
  const nodes=Object.entries(commits).map(([key,[name,,at,,parents]])=>{
   const merge=parents.length===2
   const lane=merge?commits[parents[1]][0]:name
   const [cx,cy]=coords(key),color=colors[lane]
   const r=small?3.8:4.65
   dots+='<g data-key="'+key+'" transform="translate('+cx+' '+cy+')" fill="'+color+'">'+
    '<circle r="0" opacity="0"/><circle r="11" class="flow-hit"/>'+
    (merge?'<circle r="'+(r+2.7)+'" stroke="'+color+'" stroke-width="1.6" fill="#0c1422"/>':'')+
    '<circle r="'+r+'" stroke="#0c1422" stroke-width="1.6"/></g>'
   return {at,group:stages.findIndex(s=>s[0]===lane)}
  })
  function label(name,caption,left,baseline,part){
   const font=small?12:13, symbol=small?16:19
   return '<g transform="translate('+left+' '+baseline+')" fill="'+colors[name]+'"'+(part!==undefined?' data-part="'+part+'"':'')+'>'+
    '<g class="git-icon" color="'+colors[name]+'" transform="translate(0 '+(-font)+') scale('+(small ? .59 : .65)+')">'+icons.branch+'</g>'+
    '<text x="'+symbol+'" font-size="'+font+'">'+caption+'</text></g>'
  }
  const centered=(name,n)=>x(n)-((small?16:19)+branchName(name).length*(small?7.25:7.85))/2
  tags+=label('main','main',12,y.main-15)
  tags+=label('star','feature/star',centered('star',.43),y.star-16,0)
  tags+=label('title','feature/title',x(.25)-4,y.title+23,1)
  tags+=label('sound','feature/sound',x(.14)-4,y.sound+23,2)
  graph.setAttribute('viewBox','0 0 '+w+' '+h)
  graph.style.height=h+'px'
  graph.innerHTML=rails+hits+dots+heads+tags

  graph.querySelectorAll('[data-edge]').forEach((group,i)=>{
   const item=data[i]
   ;[item.base,item.line]=group.children
   item.head=graph.querySelector('[data-head="'+i+'"]')
   item.distance=item.line.getTotalLength()
  })
  graph.querySelectorAll('[data-key]').forEach((node,i)=>{
   nodes[i].node=node
  })
  const clamp=n=>Math.max(0,Math.min(1,n))
  paint=(t,selected)=>{
   const still=reduced.matches||document.body.classList.contains('still')
   const overview=selected<0&&(t===0||t===length)
   for(const e of data){
    const {begin,end,group,base,line,head,distance}=e
    const active=selected>=0&&group===selected
    const p=overview||selected>=0||t>=end?1:clamp((t-begin)/(end-begin))
    const amount=still?Math.floor(p):p*p*(3-2*p)
    const alpha=selected<0||active?1:group<0 ? .65:.2
    if(e.amount===amount&&e.alpha===alpha)continue
    e.amount=amount
    e.alpha=alpha
    base.style.opacity=.27*alpha
    line.style.opacity=amount>0?alpha:0
    line.style.strokeDasharray=amount+' 2'
    if(amount>0&&amount<1){
     const pos=line.getPointAtLength(amount*distance)
     head.setAttribute('transform','translate('+pos.x+' '+pos.y+')')
     head.style.opacity=1
    }else head.style.opacity=0
   }
   for(const n of nodes){
    const {node,at,group}=n
    const opacity=selected>=0?(group===selected?1:.48):overview||t>=at?1:.36
    if(n.opacity!==opacity){
     node.style.opacity=opacity
     n.opacity=opacity
    }
    const pulse=still||overview||selected>=0||chosen||!at?0:clamp((t-at)/.57)
    if(n.pulse===pulse)continue
    n.pulse=pulse
    const ring=node.firstElementChild
    ring.setAttribute('r',7+pulse*11)
    ring.style.opacity=pulse>0 ? .32*(1-pulse):0
   }
  }
  paint(time,focus)
  if(chosen)graph.querySelector('[data-key="'+chosen+'"]').classList.add('chosen')
 }

 function describe(){
  const beat=beats.findLastIndex(b=>time>=b[0])
  const id=chosen??(focus>=0?-(focus+2):beat)
  prev.disabled=time<=0
  next.disabled=time>=commits.soundIn[2]
  if(lastBeat===id)return
  lastBeat=id
  const [,name,text]=beats[beat]
  const active=focus>=0?focus:stages.findIndex(s=>s[0]===name)
  if(chosen){
   const [lane,,,message]=commits[chosen]
   note.textContent=message
   note.style.color=colors[lane]
   period.textContent=branchName(lane)+'　'+(history.indexOf(chosen)+1)+' / '+history.length
  }else if(focus>=0){
   const [lane,description]=stages[focus]
   note.textContent='main → '+branchName(lane)+' → main'
   note.style.color=colors[lane]
   period.textContent=description
  }else{
   note.textContent=text
   note.style.color=colors[name]||''
   period.textContent=active<0?'feature → main':branchName(name)+' → main'
  }
  buttons.forEach((btn,i)=>{
   const [,,key]=stages[i]
   const done=time>=commits[key][2]
   const status=focus>=0||!time?(i+1)+' 番目':done?'合流済み':time<started[i]?'分岐前':i===active&&time>7.9?'合流中':'作業中'
   btn.querySelector('small').textContent=status
   btn.setAttribute('aria-pressed',String(i===focus))
   if(i===active)btn.setAttribute('aria-current','step')
   else btn.removeAttribute('aria-current')
  })
 }
 function show(t){
  time=t
  if(chosen){
   graph.querySelector('.chosen')?.classList.remove('chosen')
   chosen=null
  }
  focus=-1
  paint(time,focus)
  describe()
 }
 layout()
 const clock=timeline(root,length,previous,show)
 function isolate(i){
  const next=focus===i?-1:i
  clock.seek(next<0?0:commits[stages[next][2]][2])
  focus=next
  paint(time,focus)
  describe()
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>isolate(i))
 function inspect(key){
  if(!key)return
  clock.seek(commits[key][2])
  chosen=key
  graph.querySelector('[data-key="'+key+'"]').classList.add('chosen')
  paint(time,focus)
  describe()
 }
 prev.onclick=()=>inspect(history.findLast(key=>commits[key][2]<time)||history[0])
 next.onclick=()=>inspect(!time&&!chosen?history[0]:history.find(key=>commits[key][2]>time))
 graph.onclick=e=>{
  const node=e.target.closest('[data-key]')
  if(node)return inspect(node.dataset.key)
  const target=e.target.closest('[data-part]')
  if(target)isolate(Number(target.dataset.part))
 }
 if(history.includes(previous?.chosen))inspect(previous.chosen)
 else if(stages[previous?.focus])isolate(previous.focus)
 const size=new ResizeObserver(()=>{if(width!==graph.clientWidth)layout()})
 size.observe(graph)
 const read=()=>({...clock.read(),focus,chosen})
 read.dispose=()=>size.disconnect()
 return read
}
