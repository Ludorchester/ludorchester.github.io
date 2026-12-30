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
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',pause)

function video(root,kind,state){
 const [duration,paint,defaultRate=1] = stellaScenes[kind]
 root.insertAdjacentHTML('beforeend',canvas+'<div class="motion-status"></div>')
 const art=find(root,'svg'), label=find(root,'.motion-status')
 return timeline(root,duration,state,t=>{
  const [svg,caption]=paint(t)
  art.innerHTML=svg
  if(label.textContent!==caption) label.textContent=caption
 },defaultRate).read
}

// A shared clock keeps Git and the other lessons mutually exclusive.
function timeline(root,duration,state,paint,defaultRate=1){
 root.insertAdjacentHTML('beforeend',
  '<div class="motion-buttons">'+button('play','再生')+reset+
  '<input type="range" aria-label="再生位置" min="0" max="'+duration+'" step="0.01">'+
  '<span class="motion-clock"></span>'+
  '<select aria-label="再生速度"><option value="0.5">0.5 倍</option><option value="1">1 倍</option><option value="1.5">1.5 倍</option></select></div>')
 const play=find(root,'[data-action="play"]')
 const bar=find(root,'input'), speed=find(root,'.motion-buttons select'), time=find(root,'.motion-clock')
 const initial=Math.min(duration,state?.time||0)
 let t=initial, frame=0, last=0
 speed.value=String(state?.speed||defaultRate)
 const player={root,stop}
 function update(){
  paint(t)
  bar.value=String(t)
  const stamp=(Math.floor(t*10)/10).toFixed(1)+' / '+duration.toFixed(1)+' 秒'
  if(time.textContent!==stamp){
   time.textContent=stamp
   bar.setAttribute('aria-valuetext',stamp)
  }
 }
 function stop(){
  cancelAnimationFrame(frame)
  observer.unobserve(root)
  if(active===player) active=null
  play.textContent=t>=duration?'もう一度':t>0?'▶ 続き':'▶ 再生'
 }
 function tick(now){
  if(!root.isConnected || document.querySelector('dialog[open]')) return stop()
  const delta=Math.max(0,now-last)/1000
  last=now
  t=Math.min(duration,t+delta*Number(speed.value))
  update()
  if(t>=duration) stop()
  else frame=requestAnimationFrame(tick)
 }
 play.onclick=()=>{
  if(active===player) return stop()
  pause()
  if(t>=duration) t=0
  active=player
  play.textContent='一時停止'
  observer.observe(root)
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
  '<div class="motion-status" role="status"></div>'+
  '<div class="motion-buttons">'+button('enter','Enter')+button('space','Space')+reset+'</div>')
 const log=find(root,'.motion-status')
 function update(message){
  root.querySelectorAll('.motion-flow span').forEach(el=>el.classList.toggle('current',el.textContent.startsWith(phase)))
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
 update(phase==='Ready'?'まず Space を押してください。':'Space を押してみましょう。')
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
  '<b></b></div><div class="motion-code">'+lines.map(s=>'<div>'+s+'</div>').join('')+'</div></div>'+
  '<div class="motion-status" role="status"></div><div class="motion-buttons">'+
  button('next','次の一手')+button('prev','前へ')+reset+'<span class="motion-clock"></span></div>')
 const next=find(root,'[data-action="next"]'), prev=find(root,'[data-action="prev"]')
 function show(n){
  index=Math.max(0,Math.min(n,steps.length-1))
  const s=steps[index]
  root.querySelectorAll('.motion-values span').forEach((x,j)=>x.classList.toggle('current',s.i===j))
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

function mount(previous={}){
 pause()
 for(const read of Object.values(saved))read.dispose?.()
 saved={}
 const interactive={anchor:anchorDemo,score:scoreDemo,state:stateDemo}
 document.querySelectorAll('article figure[data-motion]').forEach(root=>{
  const key=root.dataset.motion
  root.setAttribute('role','group')
  root.setAttribute('aria-label',find(root,'figcaption').textContent)
  if(key.startsWith('git-')||['gitflow','commit','branch','revert'].includes(key)){
   root.dataset.type='git'
   const group=root.closest('details')
   const attach=()=>{
    if(!root.isConnected||group&&!group.open)return
    if(group){
     pending.delete(group)
     group.removeEventListener('toggle',attach)
    }
    saved[key]=stellaGit(root,key,previous[key],timeline)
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
  saved[key]=init?init(root,previous[key]):video(root,key,previous[key])
 })
}
function snapshot(){
 return Object.fromEntries(Object.entries(saved).map(([id,read])=>[id,read()]))
}
return {mount,activate,snapshot}
})()
