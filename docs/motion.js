// Article examples are opt-in. One player can run at a time, even after SPA navigation.
const stellaMotion = (() => {
'use strict'
const find = (el, selector) => el.querySelector(selector)
const button = (id, label) => '<button type="button" data-action="'+id+'">'+label+'</button>'
const canvas = '<svg class="motion-frame" viewBox="0 0 600 280" aria-hidden="true"></svg>'
const reset = button('reset','最初へ')
let active = null
let saved = {}
const pending = new WeakMap()
function activate(group){
 pending.get(group)?.()
}
function pause(){
 if(active) active.stop()
}
const observer = new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting && e.target===active?.root) pause()
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause()})
document.addEventListener('click',e=>{
 if(e.target.closest('#motion,[data-find],article img')) pause()
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
reduced.addEventListener('change',pause)

// Scene times refer to the same clock as the drawing and the slider.
const scenes={
 coroutine:[[0,'3'],[1,'2'],[2,'1'],[3,'GO']],
 vector:[[0,'出発'],[1.6,'左へ'],[3,'奥へ'],[6,'合成']],
 diagonal:[[0,'出発'],[2,'中間'],[4.6,'到着']],
 door:[[0,'閉じた扉'],[.5,'0.5 秒'],[1,'1 秒']],
 camera:[[0,'移動前'],[2.48,'途中'],[5.4,'移動後']]
}
function video(root,kind,state){
 const physics=kind==='physics'
 const {duration,contact,exit,mount}=stellaScenes.physics
 const [end,paint,rate=1]=physics?[duration,mount(root)]:stellaScenes[kind]
 const stops=physics?[[0,'落下前'],[contact,'接触'],[duration,'通過後']]:scenes[kind]
 let draw=paint
 if(!physics){
  root.insertAdjacentHTML('beforeend',canvas+'<div class="motion-status" role="status"></div>')
  const art=find(root,'svg'), label=find(root,'.motion-status')
  draw=t=>{
   const [svg,caption]=paint(t)
   art.innerHTML=svg
   if(label.textContent!==caption)label.textContent=caption
  }
 }
 const poses=stops.map(([t])=>t)
 if(physics)poses.splice(2,0,exit)
 if(poses.at(-1)!==end)poses.push(end)
 const clock=timeline(root,end,state||{time:end},draw,rate,poses)
 const controls=find(root,'.motion-buttons')
 find(controls,'[data-action="reset"]').remove()
 const steps=document.createElement('div')
 steps.className='motion-steps'
 steps.setAttribute('role','group')
 steps.setAttribute('aria-label','場面を選ぶ')
 for(const [i,[time,label]] of stops.entries()){
  const key=i===0?'reset':i===stops.length-1?'end':physics?'contact':'step-'+i
  steps.insertAdjacentHTML('beforeend',button(key,label))
  steps.lastChild.onclick=()=>clock.seek(time)
 }
 controls.after(steps)
 return clock.read
}

// A shared clock keeps Git and the other lessons mutually exclusive.
function timeline(root,duration,state,paint,defaultRate,poses){
 root.insertAdjacentHTML('beforeend',
  '<div class="motion-buttons">'+button('play','再生')+reset+
  '<input type="range" aria-label="再生位置" min="0" max="'+duration+'" step="0.01">'+
  '<span class="motion-clock"></span>'+
  '<select aria-label="再生速度"><option value="0.5">0.5 倍</option><option value="1">1 倍</option><option value="1.5">1.5 倍</option></select></div>')
 const play=find(root,'[data-action="play"]')
 const bar=find(root,'input'), speed=find(root,'.motion-buttons select'), time=find(root,'.motion-clock')
 const initial=Math.min(duration,state?.time||0)
 let t=initial, elapsed=initial, frame=0, last=0
 speed.value=String(state?.speed||defaultRate)
 const player={root:root.closest('figure'),stop}
 function update(){
  paint(t)
  bar.value=String(t)
  const stamp=t.toFixed(2)+' / '+duration.toFixed(2)+' 秒'
  if(time.textContent!==stamp){
   time.textContent=stamp
   bar.setAttribute('aria-valuetext',stamp)
  }
 }
 function stop(){
  cancelAnimationFrame(frame)
  observer.unobserve(player.root)
  if(active===player) active=null
  play.textContent=t>=duration?'もう一度':t>0?'▶ 続き':'▶ 再生'
 }
 function tick(now){
  if(!root.isConnected || document.querySelector('dialog[open]')) return stop()
  const delta=Math.max(0,now-last)/1000
  last=now
  elapsed=Math.min(duration,elapsed+delta*Number(speed.value))
  // With reduced motion, advance the picture, caption and clock together.
  const stepped=reduced.matches||document.body.classList.contains('still')
  const next=stepped?Math.max(t,poses.findLast(p=>p<=elapsed)):elapsed
  if(next!==t){t=next;update()}
  if(elapsed>=duration) stop()
  else frame=requestAnimationFrame(tick)
 }
 play.onclick=()=>{
  if(active===player) return stop()
  pause()
  if(t>=duration){t=0;update()}
  elapsed=t
  active=player
  play.textContent='一時停止'
  observer.observe(player.root)
  last=performance.now()
  frame=requestAnimationFrame(tick)
 }
 function seek(value){
  t=Math.max(0,Math.min(duration,value))
  stop()
  update()
 }
 bar.oninput=()=>seek(Number(bar.value))
 find(root,'[data-action="reset"]').onclick=()=>seek(0)
 seek(initial)
 if(initial===duration)play.textContent='▶ 再生'
 return {seek,stop,read:()=>({time:t,speed:Number(speed.value)})}
}

function anchorDemo(root,state){
 root.insertAdjacentHTML('beforeend',canvas+
  '<div class="motion-buttons"><span>画面の横幅</span><input type="range" min="480" max="640" step="1" aria-label="画面の横幅">'+
  button('narrow','4 : 3')+button('wide','16 : 9')+'</div>')
 const input=find(root,'input')
 function set(width){
  input.value=String(width)
  input.setAttribute('aria-valuetext',width+' × 360、左から 30、上から 30')
  find(root,'svg').innerHTML=stellaScenes.anchor(width)
 }
 find(root,'[data-action="narrow"]').onclick=()=>set(480)
 find(root,'[data-action="wide"]').onclick=()=>set(640)
 input.oninput=()=>set(Number(input.value))
 set(state?.width||480)
 return ()=>({width:Number(input.value)})
}

function stateDemo(root,savedState){
 let phase=savedState?.phase||'Ready', score=savedState?.score||0
 root.insertAdjacentHTML('beforeend',
  '<div class="motion-flow"><span>Ready<br>開始前</span>→<span>Playing<br>プレイ中</span>→<span>Clear<br>クリア</span></div>'+
  '<div class="motion-points" aria-hidden="true"><i></i><i></i><i></i></div>'+
  '<div class="motion-status" role="status"></div>'+
  '<div class="motion-buttons">'+button('enter','Enter')+button('space','Space')+reset+'</div>')
 const log=find(root,'.motion-status')
 function update(message){
  root.querySelectorAll('.motion-flow span').forEach(el=>el.classList.toggle('current',el.textContent.startsWith(phase)))
  root.querySelectorAll('.motion-points i').forEach((point,i)=>point.classList.toggle('earned',i<score))
  log.textContent=phase+'　'+score+' 点　／　'+message
 }
 find(root,'[data-action="reset"]').onclick=()=>{
  phase='Ready'
  score=0
  update('まず Space を押してください。')
 }
 find(root,'[data-action="enter"]').onclick=()=>{
  if(phase!=='Ready') return update('Enter が効くのは開始前だけです。')
  phase='Playing'
  update('開始しました。Space で得点します。')
 }
 find(root,'[data-action="space"]').onclick=()=>{
  if(phase==='Ready') return update('開始前は増えません。Enter を押しましょう。')
  if(phase==='Clear') return update('終了後は得点が増えません。')
  score++
  if(score===3) phase='Clear'
  update(score===3?'もう一度 Space を押してみましょう。':'1 点追加。もう一度 Space を押しましょう。')
 }
 update(phase==='Ready'?'まず Space を押してください。':phase==='Clear'?'終了後は得点が増えません。':'Space を押してみましょう。')
 return ()=>({phase,score})
}

// Use the same inputs and rules as CoinScorePractice.cs.
// Record each decision, including the skipped addition and unread final item.
function scoreDemo(root,state){
 const values=[1,2,0,1,3,2], target=5, steps=[]
 let sum=0, index=state?.index||0
 for(const [i,amount] of values.entries()){
  const record=(line,note)=>steps.push({i,sum,line,note})
  record(0,amount+' を読みます。0 以下ですか？')
  if(amount<=0){
   record(1,'0 なので、今回の加算を飛ばして次の数へ進みます。')
   continue
  }
  const before=sum
  sum=Math.min(sum+amount,target)
  record(2,before+' ＋ '+amount+' ＝ '+(before+amount)+(before+amount>target?'。上限の 5 にそろえます。':'。合計を更新します。'))
  record(3,sum===target?'5 に届きました。次は break です。':'5 未満なので、次の数に進みます。')
  if(sum===target){
   record(4,'ゴール解放！ 最後の 2 は読みません。')
   break
  }
 }
 const lines=['if (amount &lt;= 0)','　continue;','score = Mathf.Min(\u200bscore + amount, target);','if (score == target)','　break;']
 root.insertAdjacentHTML('beforeend',
  '<div class="motion-trace"><div class="motion-values">'+values.map(n=>'<span>'+n+'</span>').join('')+
  '<b></b></div><div class="motion-progress"><i></i></div><div class="motion-code">'+lines.map(s=>'<div>'+s+'</div>').join('')+'</div></div>'+
  '<div class="motion-status" role="status"></div><div class="motion-buttons">'+
  button('next','次の一手')+button('prev','前へ')+reset+'<span class="motion-clock"></span></div>')
 const next=find(root,'[data-action="next"]'), prev=find(root,'[data-action="prev"]')
 function show(n){
  index=Math.max(0,Math.min(n,steps.length-1))
  const s=steps[index]
  root.querySelectorAll('.motion-values span').forEach((x,j)=>{
   x.classList.toggle('current',s.i===j)
   x.classList.toggle('past',j<s.i&&values[j]>0)
   x.classList.toggle('skipped',values[j]<=0&&(j<s.i||j===s.i&&s.line===1))
   x.classList.toggle('unread',s.line===4&&j>s.i)
  })
  find(root,'.motion-progress i').style.width=(100*s.sum/target)+'%'
  root.querySelectorAll('.motion-code div').forEach((x,j)=>x.classList.toggle('current',s.line===j))
  find(root,'b').textContent='合計 '+s.sum+' / '+target
  find(root,'.motion-status').textContent='合計 '+s.sum+'　／　'+s.note
  find(root,'.motion-clock').textContent=(index+1)+' / '+steps.length
  prev.disabled=index===0
  next.textContent=index===steps.length-1?'もう一度':'次の一手'
 }
 next.onclick=()=>show((index+1)%steps.length)
 prev.onclick=()=>show(index-1)
 find(root,'[data-action="reset"]').onclick=()=>show(0)
 show(index)
 return ()=>({index})
}

function mount(previous={},editor=null){
 pause()
 for(const read of Object.values(saved))read.dispose?.()
 saved={}
 const interactive={anchor:anchorDemo,score:scoreDemo,state:stateDemo}
 const scope=editor||document
 // A named Git figure doubles as a chapter link. Store only the anchor in the draft.
 for(const a of scope.querySelectorAll('figure > figcaption > a[name^="git-"]')){
  const kind=a.name==='git-flow'?'gitflow':a.name
  if(kind==='gitflow'||stellaGit.supports(kind))a.closest('figure').dataset.motion=kind
 }
 scope.querySelectorAll('figure[data-motion]').forEach(root=>{
  if(!find(root,'figcaption'))return
  function player(){
   const node=document.createElement('div')
   node.className='motion-player'
   node.contentEditable='false'
   root.append(node)
   return node
  }
  const key=root.dataset.motion
  const git=key.startsWith('git-')?stellaGit.supports(key):['gitflow','commit','branch','revert'].includes(key)
  if(!git&&!Object.hasOwn(interactive,key)&&!Object.hasOwn(stellaScenes,key))return
  root.setAttribute('role','group')
  root.setAttribute('aria-label',find(root,'figcaption').textContent)
  if(git){
   root.dataset.type='git'
   const group=root.closest('details')
   const attach=()=>{
    if(!root.isConnected||group&&!group.open)return
    if(group){
     pending.delete(group)
     group.removeEventListener('toggle',attach)
    }
    saved[key]=stellaGit(player(),key,previous[key],timeline)
   }
   if(group&&!group.open){
    // Closed examples need no SVG, player, or ResizeObserver until the first visit.
    pending.set(group,attach)
    group.addEventListener('toggle',attach)
    if(previous[key])saved[key]=()=>previous[key]
   }else attach()
   return
  }
  const init=interactive[key]
  root.dataset.type=init?'practice':'movie'
  saved[key]=init?init(player(),previous[key]):video(player(),key,previous[key])
 })
}
function snapshot(){
 return Object.fromEntries(Object.entries(saved).map(([id,read])=>[id,read()]))
}
return {mount,activate,snapshot,pause}
})()
