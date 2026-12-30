// Diagram labels are the actual Git objects. Keep the equivalent state available
// to screen readers even when motion is reduced or a diagram is being scrubbed.
const stellaGit=(()=>{
 'use strict'
 const commands={
  clone:'git clone <URL>',fetch:'git fetch origin',pull:'git pull --ff-only origin main',
  branch:'git branch feature/star',switch:'git switch feature/star',
  add:'git add Goal.cs',commit:'git commit -m "目標を5点に変更"',push:'git push origin feature/star',
  merge:'git merge feature/star','cherry-pick':'git cherry-pick feature/star',
  stash:'git stash push',pop:'git stash pop',unstage:'git restore --staged Goal.cs',revert:'git revert HEAD',
  'pr-branch':'git branch feature/jump','pr-switch':'git switch feature/jump','pr-add':'git add README.md',
  'pr-commit':'git commit -m "操作説明にジャンプキーを追記"','pr-push':'git push -u origin feature/jump','pr-merge':'Merge pull request'
 }
 const steps={
  pull:[[0,'GitHub C1。origin/main と main は C0。3 点'],[5.15,'origin/main C1。main は C0。3 点'],[7.46,'main C1。5 点']],
  fetch:[[0,'GitHub C1。origin/main と main は C0。3 点'],[5.15,'origin/main C1。main は C0。3 点']],
  clone:[[0,'GitHub に C0 と C1'],[4.85,'手元に C0 と C1。origin/main C1'],[6.73,'main C1。5 点']],
  branch:[[0,'main C0'],[1.91,'main と feature/star が C0。HEAD は main']],
  switch:[[0,'HEAD は main。夜空に白い星'],[4.93,'HEAD は feature/star。昼空に金の星']],
  add:[[0,'ファイル 5 点、ステージ 3 点'],[3.6,'ファイルとステージ 5 点']],
  commit:[[0,'ファイル 5 点、ステージ 5 点、手元 C0'],[4.39,'手元 C1 に 5 点を記録']],
  push:[[0,'手元 C1、GitHub C0'],[5.01,'GitHub と手元が C1']],
  flow:[[0,'ファイル 5 点、ステージ 3 点',commands.add],[2.35,'ステージ 5 点',commands.add],[3.1,'ステージ 5 点',commands.commit],[4.9,'手元 C1',commands.commit],[5.8,'手元 C1',commands.push],[8.26,'GitHub C1',commands.push]],
  gitflow:[[0,'main C0'],[1.05,'feature/star C0'],[4.18,'feature/star C1。昼に金の星'],[6.85,'main C2。夜に白い星'],[10.92,'main C3。夜に金の星']],
  merge:[[0,'feature/star C1。昼に金の星。main C2。夜に白い星'],[4.36,'C2 と C1 が合流。main C3。夜に金の星']],
  'cherry-pick':[[0,'main C0。昼に白い星。feature/star C1 は夜空、C2 で金の星'],[6.28,'C0 の上に C3。昼に金の星']],
  stash:[[0,'ファイル 5 点。退避なし'],[3.6,'退避 5 点'],[4.51,'ファイル 3 点']],
  pop:[[0,'ファイル 3 点。退避 5 点'],[3.6,'ファイル 5 点'],[4.67,'退避なし']],
  unstage:[[0,'ファイルとステージは 5 点'],[3.6,'ファイル 5 点、ステージ 3 点']],
  revert:[[0,'C0 は 3 点、C1 は 5 点'],[4.21,'main に C2。3 点']],
  'pr-branch':[[0,'main C1'],[1.91,'main と feature/jump が C1。HEAD は main']],
  'pr-switch':[[0,'HEAD は main C1'],[3.32,'HEAD は feature/jump C1']],
  'pr-add':[[0,'README に 1 行追加'],[3.6,'ステージに 1 行']],
  'pr-commit':[[0,'ステージに 1 行、手元 C1'],[4.39,'手元 C2 に 1 行']],
  'pr-push':[[0,'手元 C2、GitHub の main は C1'],[4.68,'GitHub に feature/jump C2']],
  'pr-merge':[[0,'C2 はジャンプの説明、C3 は移動の説明'],[4.36,'main C4 に移動とジャンプの説明']]
 }
 // Reduced motion freezes on completed states, never on a value in transit.
 const poses={
  gitflow:[0,1.3,4.18,6.85,11.5],flow:[0,2.8,2.8,5.9,5.9,9.35],
  pull:[0,5.3,8.5],clone:[0,5.2,7.3],stash:[0,4,5.1],pop:[0,4,5.1]
 }
 function mount(root,kind,state,timeline){
  const id=kind.startsWith('git-')?kind.slice(4):({branch:'merge',commit:'flow',revert:'revert',gitflow:'gitflow'})[kind]
  const script=steps[id]
  const title=root.querySelector('figcaption')
  title.insertAdjacentHTML('beforeend','<span class="git-command"></span>')
  const command=title.querySelector('.git-command')
  if(id==='gitflow')command.remove()
  root.insertAdjacentHTML('beforeend','<div class="git-plot"><svg class="git-graph" aria-hidden="true"></svg></div><span class="git-message" role="status"></span>')
  const svg=root.querySelector('.git-graph'),message=root.querySelector('.git-message')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const duration=id==='gitflow'?12.5:id==='flow'?10:Math.ceil(script.at(-1)[0]+1.45)
  // Let a reader see the complete branch diagram before opting into playback.
  const overview=id==='gitflow'&&!state
  const initial=overview?{time:duration}:state
  const landscape=matchMedia('(min-width:550px) and (max-height:420px)')
  let paint,width,short,position=initial?.time||0,prev
  function show(t){
   position=t
   const step=script.findLast(s=>t>=s[0])
   const still=reduce.matches||document.body.classList.contains('still')
   const pose=still?(poses[id]?.[script.indexOf(step)]??(step[0]===0?0:duration)):t
   paint?.(pose)
   if(prev!==step){
    prev=step
    command.textContent=step[2]||commands[id]||''
    message.textContent=step[1]
   }
  }
  function resize(){
   if(!svg.clientWidth||width===svg.clientWidth&&short===landscape.matches)return
   width=svg.clientWidth
   short=landscape.matches
   paint=stellaGitFlow(svg,id,short)
   show(position)
  }
  resize()
  const clock=timeline(root,duration,initial,show)
  if(overview)root.querySelector('[data-action=play]').textContent='▶ 再生'
  const observer=new ResizeObserver(resize)
  observer.observe(svg)
  const read=clock.read
  read.dispose=()=>observer.disconnect()
  return read
 }
 mount.supports=kind=>Object.hasOwn(commands,kind.slice(4))
 return mount
})()
