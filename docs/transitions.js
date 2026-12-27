// Shared Wiki / Editor entrances. No effects in the sandboxed preview.
;(()=>{
if(location.href==='about:srcdoc'||!Element.prototype.animate)return
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const enabled=()=>!reduced.matches&&!document.hidden&&!document.body.classList.contains('still')
const key='StellaArrival'
const editor=location.pathname.startsWith('/editor/')
const soft='cubic-bezier(.37,0,.63,1)'
const outMs=250,inMs=520
const svg=(view,body)=>'<svg aria-hidden="true" viewBox="'+view+'" fill="none" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
const spark='<path fill="currentColor" d="M0-16C1-3 2-1 12 0C2 1 1 3 0 16C-1 3-2 1-12 0C-2-1-1-3 0-16"/>'
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function dust(seed,n,w,h){
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 return series(n,i=>{
   const x=Math.round(w*random()),y=Math.round(h*random()),r=.32+random()**5*1.36
   return '<g transform="translate('+x+' '+y+')" opacity="'+(.32+.68*random()).toFixed(2)+'" color="'+(i%3?'#c3dafa':'#ffdc9c')+'">'+
     (i%17?'<circle fill="currentColor" r="'+r.toFixed(2)+'"/>':'<g transform="scale('+(.25+random()*.34).toFixed(2)+')">'+spark+'</g>')+'</g>'
 })
}
const compass=svg('-140 -140 280 280',
 '<g stroke="#ffd797" stroke-width=".8"><circle r="85" opacity=".55"/><circle r="96" stroke-dasharray="1 5"/><ellipse rx="136" ry="43" transform="rotate(-26)" opacity=".68"/><ellipse rx="129" ry="32" transform="rotate(39)" opacity=".4"/>'+
 series(48,i=>'<path transform="rotate('+i*7.5+')" d="M0-85v'+(i%6?3:10)+'"/>')+'</g>'+
 '<g color="#ffce79" transform="rotate(45) scale(2.7)">'+spark+'</g><g color="#fff5c8" transform="scale(5.2)">'+spark+'</g><g color="#fff" transform="scale(2.5)">'+spark+'</g>')

let active,leaving=false
function clear(){
 active?.remove()
 active=null
}
function layer(name,markup){
 const el=document.createElement('div')
 el.className='passage-'+name
 el.setAttribute('aria-hidden','true')
 el.innerHTML=markup
 document.body.append(el)
 active=el
 return el
}
function removeAfter(el,animation){
 const remove=()=>{if(el===active)clear()}
 animation.finished.then(remove,remove)
}

// On the way into the Editor the same stars stay in place across the two
// documents. Leave the bright centre clear and let the outer dial drift.
let night
function nightSky(){
 if(!night){
   const dial='<g stroke="#e7c587" stroke-width=".65" opacity=".55">'+
     '<circle r="173" stroke-dasharray="1 7"/><path d="M-161-42A166 166 0 0 1 161-42M161 42A166 166 0 0 1-161 42"/>'+
     series(12,i=>'<path transform="rotate('+i*30+')" d="M0-158v-14m-3 7 3-5 3 5-3 5Z"/>')+'</g>'+
     series(8,i=>'<g color="#ffdf9b" transform="rotate('+i*45+') translate(0 -166) scale('+(i%2?.33:.56)+')">'+spark+'</g>')
   night='<div class="passage-dust">'+svg('0 0 1440 900',dust(317,395,1440,900))+'</div>'+
     '<div class="passage-dial">'+svg('-190 -190 380 380',dial)+'</div>'
 }
 return night
}
function curtain(toEditor){
 clear()
 const veil=layer('light','<div class="passage-emblem"><div></div>'+compass+'</div>'+(toEditor?nightSky():''))
 if(toEditor)veil.classList.add('passage-dawn')
 return veil
}
function dawn(veil,arriving){
 const emblem=veil.firstElementChild
 const dial=veil.querySelector('.passage-dial')
 const glow=emblem.firstElementChild
 const timing={duration:arriving?1450:500,fill:'both',easing:soft}
 const rest='translateY(0) scale(1)'
 emblem.animate(arriving?[{transform:rest},{transform:'translateY(-6px) scale(1.09)'}]:
   [{transform:'translateY(9px) scale(.84)',opacity:.32},{transform:rest,opacity:1}],timing)
 dial.animate(arriving?[{transform:'rotate(0deg)'},{transform:'rotate(8deg)',opacity:0}]:
   [{transform:'rotate(-4deg)',opacity:0},{transform:'rotate(0deg)',opacity:1}],timing)
 glow.animate(arriving?[{transform:'scale(1)',opacity:.76},{transform:'scale(1.35)',opacity:1,offset:.34},{transform:'scale(1.82)',opacity:0}]:
   [{transform:'scale(.58)',opacity:.15},{transform:'scale(1)',opacity:.76}],timing)
 if(!arriving)return veil.animate([{opacity:0},{opacity:1}],timing)
 // Hand hit testing back to the Editor once the controls become legible.
 veil.animate([{pointerEvents:'auto',offset:0},{pointerEvents:'auto',offset:.61},
   {pointerEvents:'none',offset:.62},{pointerEvents:'none',offset:1}],
   {duration:timing.duration,fill:'both'})
 // Keep the veil opaque for one quiet beat while the glow opens.
 return veil.animate([{opacity:1,easing:soft},{opacity:1,offset:.26,easing:soft},{opacity:0}],
   {duration:timing.duration,fill:'both'})
}
function light(veil,arriving){
 if(veil.classList.contains('passage-dawn'))return dawn(veil,arriving)
 const emblem=veil.firstElementChild
 const timing={duration:arriving?inMs:outMs,fill:'both',easing:soft}
 const rest='translateY(0) scale(1)'
 const pose=arriving?[rest,'translateY(-8px) scale(1.09)']:['translateY(7px) scale(.88)',rest]
 emblem.animate(pose.map(transform=>({transform})),timing)
 const glow=emblem.firstElementChild
 glow.animate(arriving?[{transform:'scale(1)'},{transform:'scale(1.48)',opacity:.15}]:
   [{transform:'scale(.68)',opacity:.45},{transform:'scale(1)'}],timing)
 return veil.animate(arriving?[{opacity:1},{opacity:.31,offset:.59},{opacity:0}]:[{opacity:0},{opacity:1}],timing)
}

function leave(url){
 leaving=true
 const exit=light(curtain(!editor),false)
 const navigate=()=>{
   if(!leaving)return
   try{sessionStorage.setItem(key,JSON.stringify({path:url.pathname,at:Date.now()}))}catch{}
   location.assign(url.href)
   // Restore the old page if the browser cancels the navigation.
   setTimeout(()=>{if(leaving){leaving=false;clear()}},1500)
 }
 exit.finished.then(navigate,navigate)
}

// Consume once, before the destination shell is displayed. Never store the
// search string, which can contain GitHub sign-in information.
try{
 const pending=sessionStorage.getItem(key)
 sessionStorage.removeItem(key)
 if(pending&&enabled()&&localStorage.getItem('StellaMotion')!=='off'){
   const {path,at}=JSON.parse(pending)
   if(path===location.pathname&&Date.now()-at<10000&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){
     const cover=curtain(editor)
     document.addEventListener('DOMContentLoaded',()=>{
       if(active!==cover)return
       if(!enabled())return clear()
       if(editor)cover.addEventListener('click',clear,{once:true})
       removeAfter(cover,light(cover,true))
     },{once:true})
   }
 }
}catch{/* Navigation also works without browser storage. */}

// 星雲. Animate just the edges and leave the text and scroll position alone.
let clouds
function nebula(){
 clear()
 clouds??=[184,9].map(seed=>'<div>'+svg('0 0 320 800',dust(seed,100,320,800))+'</div>').join('')
 const sky=layer('mist',clouds)
 sky.style.top=document.querySelector('header').getBoundingClientRect().bottom+'px'
 for(const edge of sky.children){
   const a=edge.animate([{opacity:0,transform:'translateX(-28%) scaleX(.58)'},{opacity:1,offset:.34},{opacity:0,transform:'translateX(0) scaleX(1.18)'}],{duration:680,easing:'ease-out'})
   if(edge===sky.lastElementChild)removeAfter(sky,a)
 }
}
let nextHash='',previous
addEventListener('click',event=>{
 if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
 const link=event.target.closest('a[href]')
 if(!link||link.target||link.hasAttribute('download')||link.closest('dialog'))return
 const url=new URL(link.href)
 if(url.origin!==location.origin)return
 if(!editor&&link.getAttribute('href').startsWith('#')){
   if(link.closest('.matches')&&document.querySelector('main input[type=search]')?.value)return
   nextHash=url.hash
   return
 }
 if(event.defaultPrevented||!enabled())return
 const crosses=editor?url.pathname==='/':url.pathname==='/editor/'
 if(!crosses)return
 event.preventDefault()
 if(!leaving)leave(url)
})
document.addEventListener('pageready',event=>{
 const changed=previous!==undefined&&previous!==event.detail
 previous=event.detail
 const requested=nextHash
 nextHash=''
 if(!changed||leaving)return
 clear()
 if(requested&&requested===location.hash&&enabled())nebula()
})
addEventListener('keydown',event=>{
 if(editor&&active?.classList.contains('passage-dawn')&&(event.key==='Escape'||event.key==='Tab'))clear()
})
addEventListener('pagehide',()=>{leaving=false;clear()})
})()
