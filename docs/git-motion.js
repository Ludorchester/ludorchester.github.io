// The graph and its captions are functions of the same clock, including while seeking.
const stellaGit = (() => {
'use strict'

const blue='#85c3ff', gold='#f6ce89', mint='#70dfbf', purple='#c2a1ff', rose='#f6a6c5'
const icons={
 branch:'<path d="M6 3v12m0 2c0-7 12-2 12-9"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="5" r="3"/>',
 terminal:'<path d="m4 6 6 6-6 6m8 0h8"/>',
 tick:'<path d="m5 12 5 5 9-10"/>'
}
const icon=name=>'<svg viewBox="0 0 24 24" class="git-icon" aria-hidden="true">'+icons[name]+'</svg>'
const add='git add Goal.cs', commit='git commit -m "目標を5点に変更"', push='git push origin feature/star'
const lessons={
 clone:[
  ['git clone <URL>','共有先','GitHub に main と作業ブランチがある。',mint],
  ['git clone <URL>','複製','履歴を取得し、origin/main が C1 を指す。',purple],
  ['git clone <URL>','作業開始','手元の main を C1 にそろえ、ファイルを展開。',blue]
 ],
 flow:[
  [add,'Add','Goal.cs の変更をステージに写す。',gold],
  [commit,'Commit','手元に 5 点の記録 C1 を作る。',blue],
  [push,'Push','GitHub 側の feature/star も C1 に進む。',mint]
 ],
 add:[
  [add,'作業中','Goal.cs を 3 点から 5 点に変更済み。',rose],
  [add,'ステージ','今の 5 点を次のコミットに含める。',gold],
  [add,'再編集','後から 7 点に編集しても、ステージは 5 点のまま。',rose]
 ],
 commit:[
  [commit,'準備済み','ステージには 5 点、編集中のファイルには 7 点。',gold],
  [commit,'記録','5 点の内容で新しいコミット C1 を作る。',blue],
  [commit,'手元だけ','7 点への変更は未ステージ。GitHub はまだ C0。',mint]
 ],
 push:[
  [push,'手元','手元の feature/star は GitHub より 1 件先の C1。',blue],
  [push,'送信','GitHub にまだない C1 のデータを送る。',mint],
  [push,'共有','GitHub の feature/star が C1 に進む。',mint]
 ],
 fetch:[
  ['git fetch origin','共有先','仲間が GitHub に 5 点の記録 C1 を追加。',mint],
  ['git fetch origin','取得','C1 を受け取り、手元の origin/main を更新。',purple],
  ['git fetch origin','手元','main は C0 のまま。作業中のファイルも 3 点。',blue]
 ],
 pull:[
  ['git pull --ff-only origin main','共有先','仲間が GitHub に 5 点の記録 C1 を追加。',mint],
  ['git pull --ff-only origin main','取得','まず Fetch で origin/main を C1 に進める。',purple],
  ['git pull --ff-only origin main','取り込み','分岐がなく、main は C1 へ。ファイルも 5 点に。',blue]
 ],
 merge:[
  ['git merge feature/star','分岐','C0 から、星を金色にした C1 と空を夜にした C2 へ。',purple],
  ['git merge feature/star','合流','main に取り込むと、夜空に金の星が残る。',gold],
  ['git merge feature/star','履歴','C3 の親は C2 と C1。feature/star は C1 のまま。',mint]
 ],
 'cherry-pick':[
  ['git cherry-pick feature/star','選択','C1 で空を夜に、C2 で星を金色にした枝を用意。',purple],
  ['git cherry-pick feature/star','差分','先端 C2 の変更「星を金色に」だけを main に適用。',gold],
  ['git cherry-pick feature/star','新規記録','昼空に金の星。新しい C3 の親は C0 だけ。',mint]
 ],
 branch:[
  ['git branch feature/star','起点','作業中の main が指しているのは C0。',blue],
  ['git branch feature/star','作成','同じ C0 を指す名前 feature/star を追加。',purple],
  ['git branch feature/star','現在地','作業中の枝は main のまま。記録も増えない。',blue]
 ],
 switch:[
  ['git switch feature/star','変更前','現在地を表す HEAD は main を指している。',blue],
  ['git switch feature/star','切り替え','HEAD が feature/star に移る。',purple],
  ['git switch feature/star','ファイル','変更がなければ作業ツリーとステージも C1 にそろう。',mint]
 ],
 stash:[
  ['git stash push','作業中','追跡中の Goal.cs を 5 点に変更。未コミットの状態。',rose],
  ['git stash push','退避','作業ツリーとステージの状態を手元に保管。',purple],
  ['git stash push','退避後','ファイルは 3 点に戻る。main の先端は C0 のまま。',blue]
 ],
 pop:[
  ['git stash pop','退避中','手元には 5 点の変更を退避した stash@{0} がある。',purple],
  ['git stash pop','復元','作業中の Goal.cs に変更を戻す。',rose],
  ['git stash pop','取り出し','今回は競合なく成功。使った退避を一覧から外す。',mint]
 ],
 unstage:[
  ['git restore --staged Goal.cs','準備済み','変更した 5 点の内容をステージ済み。',gold],
  ['git restore --staged Goal.cs','解除','ステージの Goal.cs を直前の記録 C0 と同じ 3 点に戻す。',blue],
  ['git restore --staged Goal.cs','作業中','ファイルは 5 点のまま。変更は未ステージで残る。',rose]
 ],
 revert:[
  ['git revert HEAD','対象','直前の C1 で目標を 3 点から 5 点に変更。',gold],
  ['git revert HEAD','打ち消し','変更を逆向きに適用し、3 点に戻す。',rose],
  ['git revert HEAD','履歴','新しい記録 C2 を追加。元の C1 も履歴に残る。',mint]
 ]
}


// Each example starts independently. The values under the graph are snapshots,
// not commit nodes. Tuple order is name, color, initial value, result, time.
const values={
 flow:[['ステージ',gold,'3 点','5 点',.76],['手元の枝',blue,'C0','C1',1.74],['GitHub',mint,'C0','C1',2.75]],
 add:[['Goal.cs',rose,'5 点','7 点',2.55],['ステージ',gold,'3 点','5 点',1.68],['手元の枝',blue,'C0']],
 commit:[['Goal.cs',rose,'7 点'],['ステージ',gold,'5 点'],['手元の枝',blue,'C0','C1 · 5 点',1.74]],
 push:[['手元の枝',blue,'C1'],['GitHub',mint,'C0','C1',2.26],['main',gold,'変更なし']],
 fetch:[['GitHub',mint,'C1'],['origin/main',purple,'C0','C1',1.74],['手元の main',blue,'C0 · 3 点']],
 pull:[['GitHub',mint,'C1'],['origin/main',purple,'C0','C1',1.74],['手元の main',blue,'C0 · 3 点','C1 · 5 点',2.76]],
 clone:[['GitHub',mint,'C1'],['origin/main',purple,'未取得','C1',1.75],['手元の main',blue,'なし','C1',2.7]],
 branch:[['main',blue,'C0'],['feature/star',purple,'なし','C0',1.65],['HEAD',gold,'main']],
 switch:[['HEAD',gold,'main','feature/star',1.73],['作業中の内容',blue,'夜空','金の星',2.4],['ステージ',mint,'C2','C1',2.4]],
 merge:[['feature/star',blue,'C1'],['main',mint,'C2','C3',1.82],['画面',gold,'夜空','夜空＋金の星',1.82]],
 'cherry-pick':[['feature/star',blue,'C2'],['main',mint,'C0','C3',2.53],['画面',gold,'昼の空','昼空＋金の星',2.53]],
 stash:[['Goal.cs',rose,'5 点','3 点',2.25],['退避先',purple,'空','5 点',1.75],['main',blue,'C0']],
 pop:[['退避先',purple,'5 点','空',2.4],['Goal.cs',rose,'3 点','5 点',1.78],['main',blue,'C0']],
 unstage:[['Goal.cs',rose,'5 点'],['ステージ',gold,'5 点','3 点',1.75],['main',blue,'C0']],
 revert:[['打ち消す記録',gold,'C1'],['main',blue,'C1','C2',2.34],['Goal.cs',mint,'5 点','3 点',2.34]]
}

// The PR exercise follows one README line from the branch point to review.
const prExamples={
 branch:[
  ['git branch feature/jump',[
   ['起点','main が指す C0 を作業の起点にする。',blue],['作成','feature/jump も C0 を指す。',purple],['現在地','まだ main にいる。',gold]]],
  [['main',blue,'C0'],['feature/jump',purple,'なし','C0',1.65],['HEAD',gold,'main']]],
 switch:[
  ['git switch feature/jump',[
   ['変更前','同じ C0 に二つの名前がある。',blue],['切り替え','HEAD を feature/jump に移す。',gold],['確認','ファイルの中身は同じ。ここから編集する。',mint]]],
  [['HEAD',gold,'main','feature/jump',1.65],['main',blue,'C0'],['feature/jump',purple,'C0']]],
 add:[
  ['git add README.md',[
   ['編集','「Space でジャンプ」を一行追加。',rose],['選択','README.md の今の内容をステージに写す。',gold],['確認','記録はまだ C0 のまま。',blue]]],
  [['README.md',rose,'＋1 行'],['ステージ',gold,'変更なし','＋1 行',1.68],['手元の枝',blue,'C0']]],
 commit:[
  ['git commit -m "操作説明にジャンプキーを追記"',[
   ['準備','ステージに README.md の差分がある。',gold],['記録','一行を含む C1 を手元の枝に追加。',blue],['確認','main は C0 のまま。',mint]]],
  [['ステージ',gold,'＋1 行','差分なし',1.74],['手元の枝',blue,'C0','C1',1.74],['main',mint,'C0']]],
 push:[
  ['git push -u origin feature/jump',[
   ['手元','手元にだけ feature/jump がある。',blue],['送信','GitHub に C1 のデータを送る。',mint],['共有','GitHub にも feature/jump ができる。',mint]]],
  [['手元の枝',blue,'C1'],['GitHub の枝',mint,'なし','C1',2.26],['main',gold,'C0']]],
 merge:[
  ['git merge feature/jump',[
   ['分岐','C1 はジャンプの説明、C2 は移動の説明。',purple],['合流','二つの操作説明を main に取り込む。',gold],['確認','マージコミット C3 の親は C2 と C1。',mint]]],
  [['feature/jump',blue,'C1'],['main',mint,'C2','C3',1.82],['操作説明',gold,'移動','移動＋跳躍',1.82]]]
}
for(const [name,[[cmd,steps],snapshot]] of Object.entries(prExamples)){
 lessons['pr-'+name]=steps.map(step=>[cmd,...step])
 values['pr-'+name]=snapshot
}

// Paths use viewport pixels so labels and commit marks stay legible at phone widths.
// A solid edge joins commits, a dotted transfer carries a change between locations.
function draw(svg,example){
 const practice=example.startsWith('pr-')
 const id=practice?example.slice(3):example
 const atBase=practice&&id==='switch'
 const w=Math.max(246,Math.round(svg.clientWidth))
 let h=220, rails='', marks='', titles=''
 const tracks=[], states=[], accents=[]
 const word=(x,y,label,fill,anchor='start',size=13)=>
  '<text x="'+x+'" y="'+y+'" fill="'+fill+'" text-anchor="'+anchor+'" font-size="'+size+'">'+label+'</text>'
 const normal=(d,tone,extra='')=>'<path d="'+d+'" stroke="'+tone+'" fill="none" stroke-width="2" stroke-linecap="round" '+extra+'/>'
 const point=(x,y,c,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#101525" stroke-width="2"/>'
 const path=(a,b)=>{
  const [x,y]=a,[u,v]=b, mid=(x+u)/2
  return 'M'+x+' '+y+'C'+mid+' '+y+' '+mid+' '+v+' '+u+' '+v
 }
 // Switch readouts at precise points, in both directions on the timeline.
 function reveal(time,html,before='',ghost=false){
  const key=states.push({time,ghost})-1
  return '<g data-before="'+key+'">'+before+'</g><g data-after="'+key+'">'+html+'</g>'
 }
 function accent([x,y],c,at){
  const key=accents.push({at})-1
  marks+='<g data-accent="'+key+'"><circle cx="'+x+'" cy="'+y+'" r="11" fill="'+c+'" opacity=".17"/>'+
   '<circle cx="'+x+'" cy="'+y+'" r="17" fill="none" stroke="'+c+'"/></g>'
 }
 function trace(from,to,c,start,end,dashed=false){
  const d=path(from,to)
  const index=tracks.push({start,end,dashed})-1
  rails+=normal(d,c,'data-guide="'+index+'" opacity=".46" '+(dashed?'stroke-dasharray="3 5"':''))
  if(dashed){
   const x=(from[0]+to[0])/2,y=(from[1]+to[1])/2
   const angle=Math.atan2(2*(to[1]-from[1]),to[0]-from[0])*180/Math.PI
   marks+='<path data-direction="'+index+'" transform="translate('+x+' '+y+') rotate('+angle+')" d="M-4-4 1 0-4 4" fill="none" stroke="'+c+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>'
  }
  rails+=normal(d,c,'data-trace="'+index+'" pathLength="1"')
  const [x,y]=to
  marks+='<g data-glide="'+index+'" fill="'+c+'"><circle r="13" opacity=".14"/><circle r="7" opacity=".28"/><circle r="4" fill="#fff" stroke="'+c+'" stroke-width="2"/></g>'+
   '<circle data-wave="'+index+'" cx="'+x+'" cy="'+y+'" fill="none" stroke="'+c+'"/>'
 }
 function tag(x,y,name,label,c){
  return '<g transform="translate('+x+' '+y+')" color="'+c+'"><g transform="scale(.64)" class="git-icon">'+icons[name]+'</g>'+
   word(21,12,label,c)+'</g>'
 }
 function light(x,y,c){
  return '<circle cx="'+x+'" cy="'+y+'" r="11" fill="'+c+'" opacity=".13"/>'+point(x,y,c,6.5)
 }

 const x=p=>16+p*(w-32)
 const main=111,feature=44,title=167
 const trunk='#aebfdb'
 const mainAt=p=>[x(p),main], starAt=p=>[x(p),feature]
 const start=mainAt(0),fork=mainAt(.22),tip=mainAt(.9)
 const join=(a,b,c)=>normal(path(a,b),c)
 function historyNode([u,v],key,color,at=0,merge=false){
  const ring=merge?'<circle cx="'+u+'" cy="'+v+'" r="9" fill="none" stroke="'+color+'" stroke-width="1.5"/>':''
  const node=light(u,v,color)+ring
  const caption=word(u,v+26,key,color,'middle',13)
  marks+=at?reveal(at,node,point(u,v,'#4e5d76',4),true):node
  titles+=at?reveal(at,caption,'',true):caption
 }
 function lineOfWork(a,b){
  rails+=join(a,b,blue)
  marks+=point(...b,blue,5)
 }
 h=207
 // A second feature stays visible as a point of reference when the active ref moves.
 const auxA=[x(.18),title],auxB=[x(.68),title]
 rails+=join(start,fork,trunk)+join(start,auxA,'#866bab')+join(auxA,auxB,'#866bab')
 marks+=point(...start,trunk,5)+point(...mainAt(.1),trunk,5)+point(...fork,trunk,5)+
  point(...auxA,purple,5)+point(...auxB,purple,5)
 titles+=tag(12,main-30,'branch','main',trunk)+tag(auxA[0]-5,title+8,'branch','feature/title',purple)
 const starTag=tag(Math.max(10,x(.5)-52),feature-30,'branch',practice?'feature/jump':'feature/star',blue)
 if(id!=='branch')titles+=starTag
 const receive=['fetch','pull','clone'].includes(id)
 if(receive){
  const before=mainAt(.49),a=starAt(.36),b=starAt(.65)
  rails+=join(fork,before,trunk)+join(before,tip,'#5d856f')
  lineOfWork(fork,a)
  lineOfWork(a,starAt(.5))
  lineOfWork(starAt(.5),b)
  rails+=join(b,tip,blue)
  if(id!=='clone')historyNode(before,'C0',trunk)
  historyNode(tip,'C1',mint,0,true)
  accent(tip,mint,.12)
  // Two references can move along one history. Fetch only moves origin/main.
  trace(before,tip,purple,1.04,1.74)
  if(id!=='fetch')trace(before,tip,blue,2.04,id==='pull'?2.76:2.7)
  else accent(before,blue,2.13)
 }else if(!atBase&&['merge','cherry-pick','switch'].includes(id)){
  const cherry=id==='cherry-pick',swap=id==='switch'
  const one=starAt(cherry ? .4:.51),two=cherry?starAt(.66):mainAt(.54)
  historyNode(fork,'C0',trunk)
  trace(fork,one,blue,.11,.73)
  historyNode(one,'C1',blue)
  trace(cherry?one:fork,two,cherry?blue:trunk,cherry ? .72:.12,cherry ? .96:.73)
  historyNode(two,'C2',cherry?blue:trunk)
  if(swap){
   accent(two,gold,.1)
   trace(two,one,gold,1.1,1.73,true)
   accent(one,blue,2.12)
   titles+=reveal(1.73,word(x(.73),feature+5,'HEAD',gold),word(x(.73),main+5,'HEAD',gold))
  }else if(cherry){
   trace(two,tip,gold,1.08,1.81,true)
   trace(fork,tip,mint,1.85,2.53)
   historyNode(tip,'C3',mint,2.53)
  }else{
   trace(one,tip,blue,1.06,1.82)
   trace(two,tip,trunk,1.06,1.82)
   historyNode(tip,'C3',mint,1.82,true)
   accent(one,blue,2.1)
   accent(tip,mint,2.24)
  }
 }else if(id==='branch'||atBase){
  const base=mainAt(.53)
  rails+=join(fork,base,trunk)
  historyNode(base,'C0',trunk)
  const head=word(x(.75),main+5,'HEAD',gold)
  if(atBase){
   titles+=reveal(1.65,word(x(.75),feature+4,'HEAD',gold),head)
   trace(base,[base[0],feature-6],gold,1.06,1.65,true)
  }else{
   titles+=reveal(1.65,starTag,'',true)+head
   trace([base[0],feature-6],base,blue,1.06,1.65,true)
  }
  accent(base,blue,2.08)
 }else if(['stash','pop','unstage','revert'].includes(id)){
  const a=starAt(.39),b=starAt(.59)
  lineOfWork(fork,a)
  lineOfWork(a,b)
  if(id==='revert'){
   const first=mainAt(.32),last=mainAt(.59)
   rails+=join(fork,first,trunk)
   historyNode(first,'C0',trunk)
   trace(first,last,blue,.11,.72)
   historyNode(last,'C1',gold)
   trace(last,tip,mint,1.17,2.34)
   historyNode(tip,'C2',mint,2.34)
   accent(tip,mint,2.28)
  }else{
   const base=mainAt(.77)
   rails+=join(fork,base,trunk)
   historyNode(base,'C0',trunk)
   accent(base,trunk,.14)
   accent(base,trunk,2.12)
  }
 }else{
  const base=practice?mainAt(.45):starAt(.55),end=starAt(practice ? .74:.9)
  if(practice){
   rails+=join(fork,base,trunk)
   if(id==='add')trace([base[0],feature-6],base,blue,.12,.75,true)
  }else{
   rails+=join(fork,tip,trunk)
   for(const n of [.46,.72,.9])marks+=point(...mainAt(n),trunk,5)
   lineOfWork(fork,starAt(.39))
   lineOfWork(starAt(.39),base)
  }
  historyNode(base,'C0',blue)
  if(id==='push'){
   rails+=join(base,end,blue)
   historyNode(end,'C1',blue)
   accent(end,blue,.1)
   trace(base,end,mint,1.08,2.26)
  }else if(id==='add'){
   accent(base,blue,.1)
   accent(base,blue,2.13)
  }else{
   trace(base,end,blue,1.06,1.74)
   historyNode(end,'C1',blue,1.74)
   if(id==='flow')trace(base,end,mint,2.06,2.75)
   else accent(end,blue,2.07)
  }
 }
 svg.setAttribute('viewBox','0 0 '+w+' '+h)
 svg.style.height=h+'px'
 svg.innerHTML=rails+marks+titles
 const pick=(key,i)=>svg.querySelector('[data-'+key+'="'+i+'"]')
 for(const [i,item] of accents.entries())item.node=pick('accent',i)
 for(const [i,item] of tracks.entries()){
  item.line=pick('trace',i)
  item.guide=pick('guide',i)
  item.direction=pick('direction',i)
  item.dot=pick('glide',i)
  item.wave=pick('wave',i)
  item.len=item.line.getTotalLength()
 }
 for(const [i,item] of states.entries()){
  item.before=pick('before',i)
  item.after=pick('after',i)
 }
 const clamp=x=>Math.min(1,Math.max(0,x))
 return time=>{
  for(const {node,at} of accents){
   const u=clamp((time-at)/.62)
   if(u===0||u===1){
    if(node.style.opacity!=='0')node.style.opacity=0
    continue
   }
   node.style.opacity=Math.sin(u*Math.PI)*.87
   node.lastElementChild.setAttribute('r',8+u*17)
  }
  for(const s of states){
   const done=time>=s.time
   if(done===s.done)continue
   s.before.style.opacity=done?0:1
   s.after.style.opacity=done?1:s.ghost ? .27:0
   s.done=done
  }
  for(const track of tracks){
   const {line,dot,wave,start,end,dashed,len}=track
   const u=clamp((time-start)/(end-start))
   const t=u*u*(3-2*u), ring=clamp((time-end)/.25)
   if(track.t===t&&track.ring===ring)continue
   track.t=t
   track.ring=ring
   line.style.strokeDasharray=t+' 2'
   if(dashed){
    // A transferred change is never a second parent in the final history.
    track.direction.style.opacity=t===0 ? .88 : 0
    track.guide.style.opacity=id==='cherry-pick' ? .46*(1-ring) : .46
   }
   line.style.opacity=t===0?0:(dashed?1-ring:1)
   dot.style.opacity=t===0||t===1?0:1
   if(t>0&&t<1){
    const p=line.getPointAtLength(t*len)
    dot.setAttribute('transform','translate('+p.x+' '+p.y+')')
   }
   wave.setAttribute('r',7+ring*12)
   wave.style.opacity=ring>0?1-ring:0
  }
 }
}

mountGit.supports=kind=>Object.hasOwn(lessons,kind.slice(4))
return mountGit

function mountGit(root,kind,previous,timeline){
 if(kind==='gitflow')return stellaGitFlow(root,previous,timeline,icons)
 const id=kind.startsWith('git-')?kind.slice(4):({commit:'flow',branch:'merge',revert:'revert'})[kind]
 const cues=lessons[id]
 const seconds=3
 const title=root.querySelector('figcaption')
 title.insertAdjacentHTML('afterbegin',icon('terminal'))
 title.insertAdjacentHTML('beforeend','<span class="git-command"></span><small></small>')
 root.insertAdjacentHTML('beforeend',
  '<div class="git-plot"><svg class="git-graph" aria-hidden="true"></svg>'+
   '<div class="git-values">'+values[id].map(([name,c])=>
    '<div style="--tone:'+c+'"><span>'+name+'</span><b></b></div>').join('')+'</div></div>'+
  '<div class="git-steps" role="group" aria-label="手順を選ぶと、その結果で一時停止します">'+
   cues.map(([,label,note,c],i)=>'<button type="button" data-step="'+i+'" style="--tone:'+c+'" title="この手順の結果を見る">'+
   '<span class="git-check">'+icon('tick')+'</span><strong>'+label+'</strong><span>'+note+'</span></button>').join('')+'</div>'+
  '<span class="git-message" role="status"></span>')
 const svg=root.querySelector('.git-graph'), steps=root.querySelector('.git-steps')
 const message=root.querySelector('.git-message'), cells=Array.from(root.querySelectorAll('.git-values div'))
 const code=title.querySelector('.git-command'), count=title.querySelector('small')
 // Worktree transfers belong to the snapshot row, never to the commit graph.
 const transfer={add:[0,1,1.68],'pr-add':[0,1,1.68],stash:[0,1,1.75],pop:[0,1,1.78],unstage:[2,1,1.75]}[id]
 let runner
 if(transfer){
  runner=document.createElement('i')
  runner.className='value-transfer'
  runner.setAttribute('aria-hidden','true')
  runner.style.color=values[id][transfer[1]][1]
  cells[0].parentElement.append(runner)
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let paint,mark=-1,position=0,width=0
 function resize(){
  if(width===svg.clientWidth||!svg.clientWidth)return
  width=svg.clientWidth
  paint=draw(svg,id)
  show(position)
 }
 function show(t){
  position=t
  const time=t/seconds
  const stage=Math.max(0,Math.ceil(time)-1)
  const progress=stage*2+Number(time>=stage+.85)
  const still=reduce.matches||document.body.classList.contains('still')
  const frame=still?stage+progress%2:time
  paint?.(frame)
  if(runner){
   const [start,end,at]=transfer
   const progress=still?0:Math.min(1,Math.max(0,1+(time-at)/.63))
   if(progress!==runner.phase){
    runner.phase=progress
    runner.style.opacity=Math.sin(progress*Math.PI).toFixed(3)
    runner.style.transform='translateX('+(100*(start+(end-start)*(progress*progress*(3-2*progress))))+'%)'
   }
  }
  cells.forEach((cell,i)=>{
   const [,,before,after,when]=values[id][i]
   const value=after&&frame>=when?after:before
   const output=cell.lastElementChild
   if(output.textContent!==value)output.textContent=value
   if(!after)return
   const highlight=still?0:Math.max(0,1-Math.abs(frame-when)/.48)
   if(cell.level!==highlight){
    cell.style.setProperty('--pulse',highlight)
    cell.level=highlight
   }
  })
  if(mark===progress)return
  const changed=Math.floor(mark/2)!==stage
  mark=progress
  const [cmd,label,note]=cues[stage]
  code.textContent=cmd
  count.textContent=(stage+1)+' / '+cues.length
  for(const [i,row] of Array.from(steps.children).entries()){
   const current=i===stage
   row.setAttribute('aria-current',String(current))
   row.classList.toggle('done',i<stage||(current&&progress%2===1))
  }
  if(changed)message.textContent=cmd+'。'+label+'。'+note
 }
 resize()
 const clock=timeline(root,cues.length*seconds,previous,show)
 steps.onclick=e=>{
  const button=e.target.closest('button')
  if(button)clock.seek((Number(button.dataset.step)+1)*seconds)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(svg)
 const read=clock.read
 read.dispose=()=>observer.disconnect()
 return read
}
})()
