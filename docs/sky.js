// Background stars, curved dust lanes and orbits. Paint static details only on resize.
;(()=>{
const field=document.querySelector('#stars'),motion=document.querySelector('#live')
const sky=field.getContext('2d'),ctx=motion.getContext('2d'),tau=Math.PI*2
const orrery=document.querySelector('#orrery'),seed=document.querySelector('#seed')
// Only the standalone Wiki responds to the pointer. Editor and preview drift on their own.
const readerParallax=!orrery&&location.href!=='about:srcdoc'
const drift=(node,x,y)=>{node.style.translate=x.toFixed(3)+'px '+y.toFixed(3)+'px'}
const media=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(a,x,b)=>Math.max(a,Math.min(x,b))
let userMotion=!document.body.classList.contains('still')
try{userMotion=localStorage.getItem('StellaMotion')!=='off'}catch{}
let w=0,h=0,px=1,starList=[],arcs=[],running=false,t=0,prev=0,raf=0,resizeFrame=0,activeRoute=route
let mouseX=0,mouseY=0,offsetX=0,offsetY=0
function flare(c,x,y,r,intensity,cold=false){
 const color=cold?'164,199,255':'255,214,144'
 const halo=c.createRadialGradient(x,y,0,x,y,r*3.4)
 halo.addColorStop(0,'rgba('+color+',.64)');halo.addColorStop(.23,'rgba('+color+',.14)');halo.addColorStop(1,'rgba('+color+',0)')
 c.globalAlpha=intensity;c.fillStyle=halo;c.fillRect(x-r*3.5,y-r*3.5,r*7,r*7)
 c.fillStyle=cold?'#dfefff':'#fff0c9';c.beginPath()
 c.moveTo(x,y-r*1.4);c.quadraticCurveTo(x+.07*r,y-.08*r,x+r,y)
 c.quadraticCurveTo(x+.07*r,y+.08*r,x,y+r*1.4);c.quadraticCurveTo(x-.07*r,y+.08*r,x-r,y)
 c.quadraticCurveTo(x-.07*r,y-.08*r,x,y-r*1.4);c.fill();c.globalAlpha=1
}
function orbitPoint(a,u){
 const s=a.start+(a.end-a.start)*u,x=a.rx*Math.cos(s),y=a.ry*Math.sin(s)
 return [a.x+x*a.cos-y*a.sin,a.y+x*a.sin+y*a.cos]
}
function orbit(x,y,rx,ry,rotation,start,end,speed,phase,gold){
 let a={x,y,rx,ry,cos:Math.cos(rotation),sin:Math.sin(rotation),start,end,speed,phase,gold}
 arcs.push(a)
 sky.beginPath();sky.ellipse(x,y,rx,ry,rotation,start,end)
 sky.strokeStyle=gold?'rgba(235,186,107,.35)':'rgba(156,192,249,.23)';sky.lineWidth=.75;sky.stroke()
 if(gold){sky.setLineDash([1,6]);sky.beginPath();sky.ellipse(x,y,rx+10,ry+10,rotation,start,end);sky.strokeStyle='rgba(238,210,158,.36)';sky.stroke();sky.setLineDash([])}
}
function setup(){
 const W=innerWidth,H=innerHeight,D=Math.min(devicePixelRatio||1,1.8)
 if(w===W&&h===H&&px===D)return
 w=W;h=H;px=D
 for(const c of [sky,ctx]){c.canvas.width=Math.round(w*px);c.canvas.height=Math.round(h*px);c.setTransform(px,0,0,px,0,0)}
 let seed=1729;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const jitter=()=>rand()+rand()+rand()+rand()-2
 const area=clamp(.36,w*h/1300000,2.1)
 starList=[];arcs=[]
 sky.globalCompositeOperation='lighter'
 // A loose ribbon of fine gold and blue points under the stars.
 for(let i=0;i<16000*area;i++){
  const u=rand()*1.12-.06,x=u*w
  const v=.31+.24*Math.sin(u*5.76+.53)+.2*u+.018*Math.sin(19*u)
  const y=(v+jitter()*(.031+rand()*.103))*h
  sky.fillStyle=rand()>.84?'#d7b375':'#8daaea'
  sky.globalAlpha=.025+rand()**4*.34
  const r=.25+rand()*.88;sky.fillRect(x,y,r,r)
 }
 sky.globalAlpha=1
 for(let i=0;i<1250*area;i++){
  const x=w*rand(),y=h*rand(),r=.25+rand()**4*.88
  sky.globalAlpha=.13+rand()*.66;sky.fillStyle=rand()<.36?'#f9dba0':'#c5d4ff'
  sky.beginPath();sky.arc(x,y,r,0,tau);sky.fill()
 }
 sky.globalAlpha=1
 orbit(-w*.08,h*.06,w*.61,h*.59,-.28,0,tau,.018,.216,true)
 orbit(w*1.06,h*.87,w*.66,h*.55,-.36,0,tau,-.016,.624,true)
 orbit(w*.48,h*.12,w*.69,h*.44,.29,0,tau,.012,.44,false)
 orbit(w*.84,h*1.13,w*.46,h*.63,-.95,0,tau,.014,.73,false)
 for(let i=0;i<130*area;i++){
  starList.push({x:w*rand(),y:h*rand(),r:.56+rand()**3*1.5,phase:rand()*tau,speed:rand()*.68+.25,depth:rand(),cool:rand()>.55})
 }
 for(const [x,y,r] of [[.052,.383,5.4],[.946,.234,4.8],[.968,.68,3.7],[.074,.87,3.2],[.215,.54,3.7],[.77,.49,4.2]])starList.push({x:x*w,y:y*h,r,phase:rand()*tau,speed:.86,depth:.8,cool:false})
 ctx.globalCompositeOperation='lighter';draw()
}
function draw(){
 ctx.clearRect(0,0,w,h)
 for(const p of starList){
  const phi=t*p.speed+p.phase,a=.55+.4*Math.sin(phi),x=p.x+p.depth*(offsetX+5*Math.sin(phi*.35)),y=p.y+p.depth*(offsetY+6*Math.cos(phi*.42))
  if(p.r>1.55)flare(ctx,x,y,p.r*(1+.25*a),a,p.cool)
  else{ctx.globalAlpha=a;ctx.fillStyle=p.cool?'#c9dfff':'#f5d096';ctx.fillRect(x,y,p.r,p.r)}
 }
 ctx.globalAlpha=1
 for(const arc of arcs){
  for(let i=0;i<4;i++){
   const u=arc.phase+i*.25+t*arc.speed*.48
   let [x,y]=orbitPoint(arc,u)
   if(x<-20||x>w+20||y<-20||y>h+20)continue
   for(let n=0;n<12;n++){
    ctx.beginPath();ctx.moveTo(...orbitPoint(arc,u-n*.0016*Math.sign(arc.speed)));ctx.lineTo(...orbitPoint(arc,u-(n+1)*.0016*Math.sign(arc.speed)))
    ctx.lineWidth=1.2;ctx.strokeStyle=arc.gold?'#ffe6ad':'#aad6ff';ctx.globalAlpha=(1-n/12)**2*.75;ctx.stroke()
   }
   flare(ctx,x,y,arc.gold?5.3:3.7,.87,!arc.gold)
  }
 }
 // A single brief falling star occasionally crosses the outer sky.
 const cycle=t%15.5
 if(cycle<1.6){
  const u=cycle/1.6,rx=(Math.floor(t/15.5)%2===0?.99:.28)*w,x=rx-u*Math.min(w*.3,350),y=h*(.105+u*.22)
  const g=ctx.createLinearGradient(x,y,x+100,y-60);g.addColorStop(0,'#ffe6b1');g.addColorStop(1,'#ffe6b100')
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.min(w*.3,350)*.4,y-h*.088);ctx.strokeStyle=g;ctx.lineWidth=1.1;ctx.globalAlpha=Math.sin(Math.PI*u)*.63;ctx.stroke()
  flare(ctx,x,y,3.6,Math.sin(Math.PI*u)*.86)
 }
 ctx.globalAlpha=1
}
function tick(now){
 if(!running)return
 // Use elapsed time so the sky and the editor's brass rings move together at any refresh rate.
 const dt=prev?Math.min(now-prev,50):0
 prev=now
 t+=dt/1000
 if(readerParallax){
   const ease=1-Math.exp(-dt/365)
   offsetX+=(mouseX-offsetX)*ease
   offsetY+=(mouseY-offsetY)*ease
 }
 if(orrery){
   // Two slow currents cross at different periods. Both mounts stay in phase
   // so the instrument keeps drifting as it settles above the manuscript.
   const amount=clamp(.55,w/1040,1)
   const x=(12*Math.sin(t*.36)+4.2*Math.sin(t*.71+1.4))*amount
   const y=(13*Math.sin(t*.48+.45)+3.6*Math.cos(t*.27+1.3))*amount
   drift(orrery,x,y)
   drift(seed,x*.33,y*.34)
 }
 draw()
 raf=requestAnimationFrame(tick)
}
function updateMotion(){
 const enabled=userMotion&&!media.matches
 document.body.classList.toggle('still',!enabled)
 let control=$('#motion')
 const label=media.matches?'端末の設定で動きを抑えています':enabled?'動きを止める':'動きを再開'
 control.title=label;control.setAttribute('aria-label',label)
 control.disabled=media.matches
 control.innerHTML='<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/>'+(enabled?'<path d="M10 9v6m4-6v6"/>':'<path fill="currentColor" d="m10 8 6 4-6 4z"/>')+'</svg>'
 cancelAnimationFrame(raf);prev=0;running=enabled&&!document.hidden&&!document.querySelector('dialog.wide.ready[open]')
 if(running)raf=requestAnimationFrame(tick)
 if(!enabled){for(const a of document.getAnimations())a.cancel();mouseX=mouseY=offsetX=offsetY=0;orrery?.style.removeProperty('translate');seed?.style.removeProperty('translate');draw()}
}
function progress(){
 const line=$('#progress')
 if(!line)return
 const scrollable=document.documentElement.scrollHeight-innerHeight
 line.style.transform='scaleX('+(library[route]&&scrollable>0?clamp(0,scrollY/scrollable,1):0)+')'
}
function animatePage(){
 updateMotion();progress()
 const changed=activeRoute!==route
 activeRoute=route
 if(!running||!changed)return
 const ease='cubic-bezier(.16,.8,.25,1)'
 const duration=245
 // Opacity/transform on a banner ancestor isolates its screen blend from the sky.
 const surfaces=route==='Home'?all('.titleblock,.notice,.front>.sectiontitle,.resources'):[$('main')]
 for(const el of surfaces)el.animate([{opacity:.45,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration,easing:ease})
 const ray=$('#passage')
 ray.animate([{opacity:0,transform:'scaleX(.02)'},{opacity:1,offset:.24},{opacity:.64,offset:.56},{opacity:0,transform:'scaleX(1)'}],{duration:335,easing:'ease-out'})
 $('#passage i').animate([{opacity:0,transform:'scale(.25) rotate(-45deg)'},{opacity:1,offset:.32,transform:'scale(1.1)'},{opacity:0,transform:'scale(.35) rotate(45deg)'}],{duration:310})
 if(route==='Home')all('.card').forEach((x,i)=>x.animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:175,delay:i*19,easing:ease,fill:'backwards'}))
}
document.addEventListener('click',e=>{
 if(e.target.closest('#motion')){
 userMotion=!userMotion
 try{localStorage.setItem('StellaMotion',userMotion?'on':'off')}catch{}
 updateMotion()
 }
})
document.addEventListener('savedstar',e=>{
 if(!running)return
 const b=e.detail.getBoundingClientRect()
 for(let i=0;i<6;i++){
 let star=document.createElement('i');star.className='burst'
 star.style.left=b.left+b.width/2-3+'px';star.style.top=b.top+b.height/2-3+'px'
 ;(document.querySelector('dialog[open]')||document.body).append(star)
 let x=Math.cos(tau*i/6)*23,y=Math.sin(tau*i/6)*23
 const a=star.animate([{opacity:1,transform:'scale(.5)'},{opacity:0,transform:'translate('+x+'px,'+y+'px) scale(1.4)'}],{duration:320,easing:'ease-out'})
 a.onfinish=a.oncancel=()=>star.remove()
 }
})
document.addEventListener('pageready',animatePage)
document.addEventListener('visibilitychange',updateMotion)
if(orrery)document.addEventListener('previewchange',updateMotion)
media.addEventListener('change',updateMotion)
addEventListener('scroll',progress,{passive:true})
addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{setup();progress()})})
if(readerParallax){
 document.documentElement.addEventListener('pointerleave',()=>{mouseX=mouseY=0})
 addEventListener('pointermove',e=>{
  if(!running||e.pointerType!=='mouse')return
  mouseX=(e.clientX/w-.5)*14;mouseY=(e.clientY/h-.5)*10
  const card=e.target.closest('.card')
  if(card){const rect=card.getBoundingClientRect();card.style.setProperty('--mx',(e.clientX-rect.left)+'px');card.style.setProperty('--my',(e.clientY-rect.top)+'px')}
 },{passive:true})
}
setup();updateMotion();progress()
})()
