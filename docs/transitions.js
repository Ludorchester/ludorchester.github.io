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

// Use the same short 星灯 on both sides of the sign-in screen.
function curtain(){
 clear()
 return layer('light','<div class="passage-emblem"><div></div>'+compass+'</div>')
}
function light(veil,arriving){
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
 const exit=light(curtain(),false)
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
     const cover=curtain()
     document.addEventListener('DOMContentLoaded',()=>{
       if(active!==cover)return
       if(!enabled())return clear()
       removeAfter(cover,light(cover,true))
     },{once:true})
   }
 }
}catch{/* Navigation also works without browser storage. */}

addEventListener('click',event=>{
 if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
 const link=event.target.closest('a[href]')
 if(!link||link.target||link.hasAttribute('download')||link.closest('dialog'))return
 const url=new URL(link.href)
 if(url.origin!==location.origin)return
 if(link.getAttribute('href').startsWith('#'))return
 if(event.defaultPrevented||!enabled())return
 const crosses=editor?url.pathname==='/':url.pathname==='/editor/'
 if(!crosses)return
 event.preventDefault()
 if(!leaving)leave(url)
})
addEventListener('pagehide',()=>{leaving=false;clear()})
})()
