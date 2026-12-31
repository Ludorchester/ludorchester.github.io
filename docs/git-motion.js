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
 // Stop on completed hand-offs. Caption, seek buttons and reduced motion use
 // exactly the same times so a label never advances ahead of its drawing.
 const incoming=[0,'GitHub は C1。手元の main は C0 のままです。']
 const fetched=[5.3,'origin/main は C1。手元の main はまだ C0 で、目標は 3 点です。']
 const steps={
  pull:[incoming,fetched,[7.7,'手元の main が C1 に進み、目標は 5 点になりました。']],
  fetch:[incoming,fetched],
  clone:[[0,'GitHub に C0 と C1 があります。'],[5.2,'手元に C0 と C1 が届き、origin/main が C1 を指します。'],[7.1,'main は C1。手元の Goal.cs で目標が 5 点になりました。']],
  branch:[[0,'main が C0 を指しています。'],[1.91,'feature/star も C0 を指します。作業中の枝は main のままです。']],
  switch:[[0,'作業中の枝は main。夜空に白い星が見えます。'],[5.2,'feature/star に切り替えると、昼の空に金色の星が見えます。']],
  add:[[0,'Goal.cs は 5 点、ステージは 3 点です。'],[3.9,'ステージも 5 点になりました。履歴は C0 のままです。']],
  commit:[[0,'ステージは 5 点。直前の記録 C0 は 3 点です。'],[4.39,'手元の履歴に 5 点を記録した C1 が加わりました。']],
  push:[[0,'手元の先端は C1、GitHub は C0 です。'],[5.1,'GitHub の feature/star も C1 に進みました。']],
  flow:[[0,'Goal.cs は 5 点、ステージは 3 点です。',commands.add],
   [2.7,'5 点の変更がステージに入りました。',commands.add],
   [3.1,'この 5 点を手元の履歴に記録します。',commands.commit],
   [5.85,'手元の先端は C1、GitHub はまだ C0 です。',commands.commit],
   [6.3,'手元で作った C1 を GitHub に送ります。',commands.push],
   [9.35,'GitHub の先端も C1 になりました。',commands.push]],
  gitflow:[[0,'main の C0 は昼の空に白い星です。'],[1.3,'C0 から feature/star が分かれます。'],[4.18,'C1 では星を金色に変えました。'],[6.85,'一方、main の C2 では空を夜に変えました。'],[11.1,'二人の変更が C3 で合流し、夜空に金色の星が浮かびます。']],
  merge:[[0,'C1 は昼の空に金色の星、C2 は夜空に白い星です。'],[4.36,'C1 と C2 が合流し、main の C3 には夜空と金色の星が残ります。']],
  'cherry-pick':[[0,'C1 で空を夜に、C2 で星を金色に変えました。'],[6.28,'C2 の変更だけを取り込んだので、C3 は昼の空に金色の星です。']],
  stash:[[0,'Goal.cs の目標を 5 点に変更しました。'],[3.9,'5 点への変更を退避しました。'],[4.8,'手元のファイルは 3 点に戻り、退避した 5 点が残ります。']],
  pop:[[0,'手元は 3 点。5 点への変更を退避してあります。'],[3.9,'手元に 5 点への変更が戻りました。'],[5,'変更が戻り、退避した記録は消えました。']],
  unstage:[[0,'Goal.cs もステージも 5 点です。'],[3.9,'ステージだけが 3 点に戻り、Goal.cs は 5 点のままです。']],
  revert:[[0,'C1 で目標を 3 点から 5 点に変えました。'],[4.6,'C1 を残したまま、3 点に戻す C2 を追加しました。']],
  'pr-branch':[[0,'main が C1 を指しています。'],[1.91,'C1 から feature/jump を作りました。作業中の枝は main です。']],
  'pr-switch':[[0,'作業中の枝は main です。'],[3.32,'作業中の枝が feature/jump に変わりました。']],
  'pr-add':[[0,'README にジャンプの説明を追加しました。'],[3.9,'追加した 1 行がステージに入りました。']],
  'pr-commit':[[0,'ステージにジャンプの説明が 1 行あります。'],[4.39,'手元の C2 にその 1 行を記録しました。']],
  'pr-push':[[0,'手元は C2、GitHub の main は C1 です。'],[4.8,'GitHub に feature/jump の C2 が届きました。']],
  'pr-merge':[[0,'C2 にジャンプ、C3 に移動の説明があります。'],[4.36,'main の C4 に移動とジャンプの説明がそろいました。']]
 }
 function mount(root,kind,state,timeline){
  const id=kind.startsWith('git-')?kind.slice(4):({branch:'merge',commit:'flow',revert:'revert',gitflow:'gitflow'})[kind]
  const script=steps[id]
  const title=root.parentElement.querySelector('figcaption')
  title.insertAdjacentHTML('beforeend','<span class="git-command" contenteditable="false"></span>')
  const command=title.querySelector('.git-command')
  if(id==='gitflow')command.remove()
  root.insertAdjacentHTML('beforeend','<div class="git-plot"><svg class="git-graph" aria-hidden="true"></svg></div><div class="git-steps"><button type="button" aria-label="前の場面">←</button><span class="git-message" role="status"></span><button type="button" aria-label="次の場面">→</button></div>')
  const svg=root.querySelector('.git-graph'),message=root.querySelector('.git-message')
  const [back,next]=root.querySelectorAll('.git-steps button')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const duration=id==='gitflow'?12.5:id==='flow'?10:Math.ceil(script.at(-1)[0]+1.45)
  // Show the result first, then let readers compare earlier states.
  const initial=state||{time:duration}
  const landscape=matchMedia('(min-width:550px) and (max-height:420px)')
  let paint,width,short,position=initial?.time||0,prev
  function show(t){
   position=t
   const step=script.findLast(s=>t>=s[0])
   const still=reduce.matches||document.body.classList.contains('still')
   paint?.(still?step[0]:t)
   if(prev!==step){
    prev=step
    back.disabled=step===script[0]
    next.disabled=step===script.at(-1)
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
  const clock=timeline(root,duration,initial,show,1,[...script.map(s=>s[0]),duration])
  back.onclick=()=>clock.seek(script[script.indexOf(prev)-1][0])
  next.onclick=()=>clock.seek(script.indexOf(prev)===script.length-2?duration:script[script.indexOf(prev)+1][0])
  const observer=new ResizeObserver(resize)
  observer.observe(svg)
  const read=clock.read
  read.dispose=()=>observer.disconnect()
  return read
 }
 mount.supports=kind=>Object.hasOwn(commands,kind.slice(4))
 return mount
})()
