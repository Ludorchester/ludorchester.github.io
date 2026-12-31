// Each SVG is built once per width. The clock owns every position and value.
// Commit ancestry, network copies and local pointers use different marks.
function stellaGitFlow(svg,kind,short){
 'use strict'
 const pr=kind.startsWith('pr-'), id=pr?kind.slice(3):kind
 const W=Math.max(240,svg.clientWidth), small=W<435
 const L=Math.max(65,Math.round(W*(small ? .255:.295))), R=W-L, M=W/2
 const file=pr?'README.md':'Goal.cs', feature=pr?'feature/jump':'feature/star'
 // The PR exercise starts on the C1 received by its preceding Pull.
 const keyOf=i=>'C'+(pr?i+1:i)
 const beforeEdit=pr?null:3, edit=pr?'Space':5
 const ink='#edf3ff', muted='#aebed7', edge='#526889', base='#0c1626'
 const sky='#86c7ff', sea='#74e1ca', gold='#ffda90', violet='#c1a6ff'
 const panel='#142239', ns='http://www.w3.org/2000/svg'
 const updates=[]
 const clamp=n=>Math.min(1,Math.max(0,n))
 const smooth=n=>n*n*(3-2*n)
 const mix=(a,b,p)=>a+(b-a)*p
 const at=(a,b,fn)=>{
  let prior
  updates.push(t=>{
   const p=smooth(clamp((t-a)/(b-a)))
   if(p===prior)return
   prior=p
   fn(p,t)
  })
 }
 const attr=(el,props)=>{
  for(const [key,val] of Object.entries(props))el.setAttribute(key,val)
  return el
 }
 function add(root,tag,props={}){
  const node=attr(document.createElementNS(ns,tag),props)
  root.append(node)
  return node
 }
 function move(node,x,y,scale=1){
  node.setAttribute('transform','translate('+x+' '+y+')'+(scale===1?'':' scale('+scale+')'))
 }
 function group(root,x=0,y=0,props={}){
  const g=add(root,'g',props)
  move(g,x,y)
  return g
 }
 function fade(node,opacity){node.style.opacity=opacity}
 function on(node,start,end=start+.35){at(start,end,p=>fade(node,p));return node}
 function off(node,start,end=start+.35){at(start,end,p=>fade(node,1-p));return node}
 function box(root,x,y,width,height,r,fill,stroke='none',props={}){
  return add(root,'rect',{x,y,width,height,rx:r,fill,stroke,...props})
 }
 function line(root,d,stroke=edge,width=2,props={}){
  return add(root,'path',{d,fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...props})
 }
 function text(root,x,y,s,fill=ink,size=14,anchor='middle',mono=false){
  const node=add(root,'text',{x,y:y+size*.34,fill,'font-size':size,'text-anchor':anchor,'font-weight':560})
  if(mono)node.setAttribute('class','mono')
  node.textContent=s
  return node
 }
 const glyphs={
  cloud:'M5 18h13a4.5 4.5 0 0 0 .4-9A6.8 6.8 0 0 0 5 10a4 4 0 0 0 0 8Z',
  pc:'M4 4h16a1 1 0 0 1 1 1v11H3V5a1 1 0 0 1 1-1ZM1 19h22M10 16h4',
  file:'M5 2h9l5 5v15H5ZM14 2v6h5M9 13h6m-6 4h5',
  branch:'M6 6v10m0 0c0-7 12-2 12-9M6 16a3 3 0 1 0 .01 0M18 2a3 3 0 1 0 .01 0',
  stage:'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  stash:'M3 4h18v5H3ZM5 9v11h14V9M10 13h4',
  star:'M12 1 15.2 8 23 9 17.3 14.4 19 22 12 18.2 5 22 6.7 14.4 1 9 8.8 8Z'
 }
 function icon(root,x,y,name,c,size=18,solid=false){
  const g=group(root,x-size/2,y-size/2)
  line(g,glyphs[name],c,1.8,{transform:'scale('+size/24+')',fill:solid?c:'none'})
 }
 svg.replaceChildren()
 const fields=group(svg), wires=group(svg), things=group(svg), front=group(svg)
 let height=0
 function zone(y,remote=false,center=false){
  const color=remote?sea:sky
  if(y){
   box(fields,0,0,W,y,0,'#11313380')
   line(fields,'M0 '+y+'H'+W,'#43526a',1,{'stroke-dasharray':'4 5'})
  }
  const tiny=center&&R-L<194
  const label=group(things,center?M:0,y+22)
  icon(label,center?(tiny?0:-35):24,tiny?-6:0,remote?'cloud':'pc',color,tiny?17:20)
  if(tiny)text(label,0,10,'PC',color,12)
  else text(label,center?-20:41,0,remote?'GitHub':'自分の PC',color,14,'start')
 }
 function pulse(x,y,start,color){
  const ring=box(front,x-44,y-20,88,40,20,'none',color,{'stroke-width':1.5})
  at(start,start+.75,p=>{
   attr(ring,{x:x-44-10*p,y:y-20-10*p,width:88+20*p,height:40+20*p,rx:20+10*p})
   fade(ring,Math.sin(Math.PI*p)*(1-p)*1.5)
  })
 }
 function tag(name,x,y,c,below=false){
  const w=Math.max(72,Math.ceil(name.length*(small?7.7:8.3))+29)
  const g=group(things,x,y,{'data-ref':name})
  const mid=below?-1:1
  box(g,-w/2,-13,w,26,8,base,c,{'stroke-opacity':.55})
  box(g,-w/2,-13,w,26,8,c,'none',{opacity:.095})
  icon(g,-w/2+13,0,'branch',c,15)
  text(g,9,0,name,c,small?13:14,'middle',true)
  line(g,'M-4 '+mid*13+'l4 '+mid*5+' 4 '+(-5*mid),c,1,{fill:c})
  return g
 }
 function token(root,x,y,name,value,color,options={}){
  const g=group(root,x,y,options)
  const w=value===undefined?52:pr?96:87
  box(g,-w/2,-17,w,34,7,base,color,{'stroke-width':1.5})
  box(g,-w/2+1,-16,w-2,32,6,color,'none',{opacity:.11})
  text(g,value===undefined?0:-22,0,name,ink,14,'middle',true)
  if(value!==undefined){
   line(g,'M-5 -8V8',color,1,{'stroke-opacity':.38})
   if(pr)text(g,20,0,value??'—',value?sea:muted,12,'middle',true)
   else{
    text(g,18,0,value+' 点',gold,15)
   }
  }
  return g
 }
 function track(a,b,color,start,end){
  const [x,y]=a,[u,v]=b
  const mid=(x+u)/2
  const d=y===v?'M'+x+' '+y+'H'+u:'M'+x+' '+y+'C'+mid+' '+y+' '+mid+' '+v+' '+u+' '+v
  const path=line(wires,d,color,2.5,{'data-history':'',pathLength:1})
  if(start!=null)at(start,end,p=>{path.style.strokeDasharray=p+' 2';fade(path,p?1:0)})
 }
 function valuePill(root,x,y,value,tone){
  const g=group(root,x,y)
  box(g,-31,-14,62,28,9,'#152238',tone,{'stroke-opacity':.45})
  if(pr)text(g,0,0,value??'—',value?sea:muted,14,'middle',true)
  else{
   text(g,0,0,value+' 点',gold,16)
  }
  return g
 }
 function switchAt(before,after,time){
  off(before,time-.19,time)
  on(after,time,time+.2)
 }
 // A file shows its real working-tree state. Editing it never moves a branch.
 function fileBar(y,before,after,when,max=5){
  const g=group(things,0,y,{'data-file':file})
  box(g,12,-23,W-24,46,11,panel,'#34465e')
  icon(g,32,0,'file',muted,18)
  text(g,49,0,file,ink,14,'start',true)
  function state(value){
   const row=group(g,0,0,{'data-score':value})
   if(pr||value==null)text(row,W-30,0,value??'—',value?sea:muted,14,'end')
   else{
    text(row,W-30,0,value+' 点',gold,15,'end')
   }
   return row
  }
  if(!pr){
   const step=small?Math.min(15,(W-198)/(max-1)):20
   for(let i=0;i<max;i++){
    const x=W-78-(max-1-i)*step
    const first=i<before,last=when==null?first:i<after
    if(step<10)continue
    if(before!=null)icon(g,x,0,'star',first&&last?gold:'#61718a',step-2,first&&last)
    if(first===last&&before!=null)continue
    const star=group(g,x,0)
    icon(star,0,0,'star',gold,step-2,true)
    const order=last?i-(before||0):before-i-1
    const start=when-.12+order*.1
    if(last)on(star,start,start+.23)
    else off(star,start,start+.23)
   }
  }
  const initial=state(before)
  if(when!=null){
   const next=state(after)
   at(when-.01,when,p=>{
    fade(initial,p<1?1:0)
    fade(next,p<1?0:1)
   })
  }
  return g
 }
 function tray(x,y,label,name,color,before,after,when){
  const w=Math.min(226,W*.5-18,R-L-12)
  const g=group(things,x,y,{'data-tray':name})
  box(g,-w/2,-46,w,92,8,panel,color,{'stroke-opacity':.55})
  line(g,'M'+(-w/2+8)+' 6h'+(w-16),color,1,{'stroke-opacity':.26})
  const gap=Math.min(w/2-11,Math.round(label.length*3.8)+8)
  const compact=w<119&&pr
  if(!compact)icon(g,-gap,23,name,color,16)
  text(g,compact?0:10,23,label,ink,small?12:14,'middle',name==='file')
  function content(value){
   if(value==null)return text(g,0,-14,'—',muted,16)
   return valuePill(g,0,-14,value,color)
  }
  const a=content(before)
  if(when!=null){
   // Clear the receiving slot before the travelling value reaches its bounds.
   const incoming=name==='stage'||name==='stash'&&id==='stash'||name==='file'&&id==='pop'
   off(a,when-(incoming?1.45:.24),when-(incoming?1.13:0))
   on(content(after),when-.07,when+.13)
  }
  return [x,y-14]
 }
 // Local copies have no persistent edge, unlike a parent relationship.
 // Keep the moving object opaque until its stationary copy is fully visible.
 // Easing affects position only. Tying opacity to distance loses the hand-off.
 function carry(g,start,end,position){
  at(start,end+.24,(_,t)=>{
   const p=smooth(clamp((t-start)/(end-start)))
   fade(g,smooth(clamp((t-start)/.09))*(1-smooth(clamp((t-end-.14)/.10))))
   position(p)
  })
 }
 function copy(from,to,value,c,start,end){
  const [x,y]=from,[u,v]=to
  const g=valuePill(front,x,y,value,c)
  g.setAttribute('class','git-cargo')
  const d=y===v?(x<u?1:-1):0
  const recording=v<y
  const arrow=d&&line(g,'M'+(d*36)+' -4l'+d*4+' 4 '+(-4*d)+' 4',c,2)
  carry(g,start,end,p=>{
   if(arrow)fade(arrow,clamp((.86-p)*6))
   // A staged value settles into the right half of a new commit.
   const join=recording?smooth(clamp((p-.56)/.4)):0
   move(g,mix(x,u,p)+join*19,mix(y,v,p)-Math.sin(p*Math.PI)*(d?21:0),1-join*.23)
  })
 }

 // GitHub and the local repository have different histories. Only the missing
 // commit crosses the network. Pull subsequently moves a local pointer.
 function network(){
  const clone=id==='clone',pull=id==='pull',flow=id==='flow'
  const out=id==='push'||flow
  const local=out?feature:'main'
  // On short screens share the top row with the remote/main tag.
  const y1=short&&!out?59:95,y2=short?(out?171:180):(out?193:231)
  const bottom=y2+(out?80:83)
  const start=flow?6.35:1.18,land=flow?8.26:4.18
  height=flow?y2+(short?155:185):short?bottom+31:out?324:366
  zone(0,true)
  zone(short?y1+(out?25:30):133,false,clone||short&&out)
  const first=out?y2:y1,last=out?y1:y2
  const commit=flow?4.9:null
  const remote=group(things,0,0,{'data-area':'remote'})
  const pc=group(things,0,0,{'data-area':'local'})
  const from=out?pc:remote,to=out?remote:pc
  function change(row,x,y,key,c,score,when){
   const n=token(row,x,y,key,score,c,{'data-key':key})
   if(when!=null)on(n,when-.13,when+.07)
  }
  change(from,L,first,keyOf(0),muted,beforeEdit)
  change(from,R,first,keyOf(1),gold,edit,commit)
  track([L,first],[R,first],out?sky:sea,flow?3.65:null,4.9)
  change(to,L,last,keyOf(0),muted,beforeEdit,clone?land:null)
  track([L,last],[R,last],out?sea:sky,land-.04,land+.27)
  change(to,R,last,keyOf(1),gold,edit,land)
  if(!out){
   tag('main',R,y1-39,sea)
   const origin=tag('origin/main',clone?R:L,y2-39,violet)
   if(clone)on(origin,land+.12,land+.67)
   else at(land+.18,land+.97,p=>move(origin,mix(L,R,p),y2-39))
   const pointer=tag('main',clone?R:L,y2+40,sky,true)
   if(clone)on(pointer,5.82,6.36)
   if(pull){
    at(5.95,7.35,p=>move(pointer,mix(L,R,p),y2+40))
   }
   fileBar(short?bottom:326,clone?null:3,5,pull?7.46:clone?6.73:null)
  }else{
   if(pr){
    tag('main',L,y1-39,sea)
    on(tag(local,R,y1-39,sea),land+.04,land+.5)
   }else{
    const ref=tag(local,L,y1-39,sea)
    at(land+.05,land+.83,p=>move(ref,mix(L,R,p),y1-39))
   }
   const pointer=tag(local,flow?L:R,y2+39,sky,true)
   if(flow){
    at(4.97,5.82,p=>move(pointer,mix(L,R,p),y2+39))
    const a=tray(L,short?y2+103:314,file,'file',sky,5)
    const b=tray(R,short?y2+103:314,'ステージ','stage',gold,3,5,2.35)
    copy(a,b,5,gold,.68,2.35)
    copy(b,[R,y2],5,gold,3.52,4.9)
   }else fileBar(short?bottom:283,edit)
  }
  function send(x,key,score){
   const dir=out?-1:1
   const path=line(wires,'M'+x+' '+(first+dir*21)+'V'+(last-dir*21),gold,1.5,{'stroke-dasharray':'3 6'})
   const ghost=token(front,x,first,key,score,gold,{'data-transfer':key,class:'git-cargo'})
   const arrow=line(ghost,'M-5 '+dir*23+'l5 '+dir*5+' 5 '+(-5*dir),gold,2.3)
   carry(ghost,start,land,p=>{
    fade(path,.75*Math.min(1,p*9,(1-p)*13))
    fade(arrow,clamp((.76-p)*10))
    move(ghost,x,mix(first,last,p))
   })
   pulse(x,last,land-.1,gold)
  }
  if(clone)send(L,keyOf(0),3)
  send(R,keyOf(1),edit)
 }

 function workspace(){
  zone(0)
  const stage=id==='add'||id==='unstage'||id==='commit'
  const branch=stage&&id!=='unstage'?feature:'main'
  const y=99
  height=294
  const make=id==='commit',undo=id==='unstage',stash=id==='stash'
  const start=make?L:M
  const ref=tag(branch,start,y-40,sky)
  token(things,start,y,keyOf(0),beforeEdit,muted,{'data-key':keyOf(0)})
  if(make){
   track([L,y],[R,y],sky,1.16,3.42)
   on(token(things,R,y,keyOf(1),edit,gold,{'data-key':keyOf(1)}),3.23,3.53)
   at(3.54,4.39,p=>move(ref,mix(L,R,p),y-40))
   pulse(R,y,3.32,gold)
  }
  let a,b
  if(stage){
   a=tray(L,221,file,'file',sky,edit)
   b=tray(R,221,'ステージ','stage',gold,make||undo?edit:beforeEdit,undo?beforeEdit:edit,make?null:3.6)
   if(make)copy(b,[R,y],edit,gold,1.07,3.42)
   else if(undo)copy([M+17,y+25],b,3,sky,.95,3.6)
   else copy(a,b,edit,gold,.95,3.6)
  }else{
   a=tray(L,221,file,'file',sky,stash?5:3,stash?3:5,stash?4.51:3.6)
   b=tray(R,221,'Stash','stash',violet,stash?null:5,stash?5:null,stash?3.6:4.67)
   copy(stash?a:b,stash?b:a,5,violet,.95,3.6)
  }
 }

 function revert(){
  const y=100,x=Math.max(43,Math.min(95,W*.179))
  height=212
  zone(0)
  const ref=tag('main',M,y-39,sky)
  const compact=W<325
  for(const [i,u] of [x,M,W-x].entries()){
   const value=i===1?5:3
   const node=token(things,u,y,'C'+i,compact?undefined:value,i===2?sea:i?gold:muted,{'data-key':'C'+i})
   if(compact){
    text(node,0,33,value+' 点',gold,14)
    height=236
   }
   if(i===2)on(node,3.11,3.47)
  }
  track([x,y],[M,y],edge)
  track([M,y],[W-x,y],sky,.94,3.34)
  at(3.17,4.19,p=>move(ref,mix(M,W-x,p),y-39))
  fileBar(height-40,5,3,4.21)
 }

 function branches(){
  const branch=id==='branch',swap=id==='switch',cherry=id==='cherry-pick',overview=id==='gitflow'
  const y=204,top=93
  if(!overview)zone(0,pr&&id==='merge')
  function head(x,y,side=1){
   const g=group(front,x,y,{'data-head':''})
   line(g,'M'+(side*25)+' 0h'+(side*8)+'m'+(-4*side)+' -4l'+(side*4)+' 4 '+(-side*4)+' 4',gold,1.6)
   box(g,-25,-11,50,22,7,'#392f25',gold,{'stroke-opacity':.55})
   text(g,0,0,'HEAD',gold,12,'middle',true)
   return g
  }
  if(branch||pr&&swap){
   height=238
   const cy=132
   token(things,M,cy,keyOf(0),undefined,ink,{'data-key':keyOf(0)})
   tag('main',M,cy+40,sky,true)
   const ref=tag(feature,M,cy-40,violet)
   if(branch){
    on(ref,.67,1.48)
    at(.67,1.91,p=>move(ref,M,cy-mix(75,40,p)))
    pulse(M,cy,1.8,violet)
   }
   const pin=head(M+72,cy+40,-1)
   if(swap)at(1.12,3.32,p=>move(pin,M+72+28*p,cy+40-80*p))
   return
  }

  // Each commit carries the part of the game (or the README) that it saved.
  function scene(root,x,y,night,star){
   const g=group(root,x,y)
   if(!small)g.setAttribute('transform','translate('+x+' '+y+') scale(1.22)')
   const color=pr?'#203252':night?'#1d2d54':'#72b9e6'
   const half=pr&&star?(night?34:26):24
   box(g,-half,-14,half*2,28,5,color,night?'#465582':'#acdeff')
   if(pr){
    if(!night&&!star)icon(g,0,0,'file',muted,17)
    if(night)line(g,'M-7 0h14m-10-4-4 4 4 4m6-8 4 4-4 4',ink,1.5,{transform:'translate('+(star?-21:0)+' 0)'})
    if(star)text(g,night?11:0,0,'Space',sea,12,'middle',true)
   }else{
    if(night){
     add(g,'path',{d:'M-13 -9a7 7 0 1 0 5 12q-10 0-5-12',fill:'#c7d7ff'})
     for(const [a,b] of [[-4,-8],[-7,8],[17,-8]])add(g,'circle',{cx:a,cy:b,r:1,fill:ink})
    }else{
     add(g,'circle',{cx:-14,cy:-4,r:4.5,fill:'#fff8d2'})
     line(g,'M-18 6h14m-11-3h7','#d8f6ff',2)
    }
    add(g,'path',{d:'M-23 9L-15 3L-9 9L-1 5L6 10L15 6L23 10Q23 14 19 14H-19Q-23 14 -23 9',fill:night?'#09182e':'#36749e'})
    icon(g,9,-1,'star',star?gold:'#ffffff',17,true)
    if(star)line(g,'M9 -9 11 -4 17 -3 13 1 14 7 9 4 4 7 5 1 1-3 7-4Z','#bd7729',1,{fill:'#ffce58'})
   }
   return g
  }
  const A=[Math.max(42,Math.min(W*.15,74)),y],B=[M,top],C=[M,y],D=[W-A[0],y]
  const node=(where,key,c,night,star,when,joined=false)=>{
   const [x,v]=where
   const g=group(things,x,v,{'data-key':key})
   if(joined){
    const half=pr?(small?38:46):(small?31:36)
    box(g,-half,-20,half*2,40,12,base,c,{'stroke-width':1.6})
   }
   scene(g,0,0,night,star)
   text(g,0,34,key,c,14,'middle',true)
   if(when)on(g,when-.16,when+.18)
  }
  height=311
  node(A,keyOf(0),muted,false,false)
  if(cherry){
   const one=[W*.3,top],two=[W*.7,top]
   track(A,one,violet)
   track(one,two,violet)
   node(one,keyOf(1),violet,true,false)
   node(two,keyOf(2),violet,true,true)
   tag(feature,two[0],top-37,violet)
   const target=[two[0],y]
   const ref=tag('main',Math.max(43,A[0]),y+66,sky,true)
   const star=group(front,two[0]+9,top)
   icon(star,0,0,'star',gold,21,true)
   carry(star,1.02,4.89,p=>{
    move(star,two[0]+9+33*Math.sin(p*Math.PI),mix(top,y,p))
   })
   track(A,target,sky,3.62,4.94)
   node(target,keyOf(3),sky,false,true,4.9)
   at(5.03,6.28,p=>move(ref,mix(Math.max(43,A[0]),two[0],p),y+66))
   return
  }
  if(swap){
   B[0]=C[0]=R
   A[0]=L
   // Move the common parent along with both branches on the switch view.
   move(things.querySelector('[data-key="C0"]'),...A)
  }
  const split=overview?1.74:null,other=overview?4.42:null
  const merge=overview?7.35:.79,arrive=merge+2.45
  track(A,B,violet,split,3.32)
  track(A,C,sky,other,5.92)
  node(B,keyOf(1),violet,false,true,overview?3.32:null)
  node(C,keyOf(2),sky,true,false,overview?5.92:null)
  const f=tag(feature,B[0],top-37,violet)
  const ref=tag('main',C[0],y+66,sky,true)
  if(overview){
   on(f,.5,1.05)
   // Stay on the parent until C1 appears, then go around the tile.
   const tight=W<580
   at(tight?2.72:3.17,4.18,p=>{
    // On narrow phones the tag spans both columns. Lift it before C1 fills in.
    const rise=tight?clamp(p*2.8):p
    move(f,mix(Math.max(66,A[0]),B[0],p*p),mix(y-39,top-37,1-(1-rise)**3))
   })
  }
  if(swap){
   const pin=head(R-72,y+66)
   at(1.32,4.53,p=>move(pin,R-72-(small?24:29)*p,mix(y+66,top-37,p)))
   const g=group(things,0,330)
   box(g,12,-23,W-24,46,11,panel,edge)
   icon(g,32,0,'file',muted,18)
   text(g,49,0,'Scene',ink,14,'start',true)
   switchAt(scene(g,W-54,0,true,false),scene(g,W-54,0,false,true),4.93)
   height=372
   return
  }
  track(B,D,violet,merge,arrive)
  track(C,D,sky,merge,arrive)
  node(D,keyOf(3),sea,true,true,arrive,true)
  if(overview){
   updates.push(t=>{
    const x=mix(Math.max(43,A[0]),C[0],smooth(clamp((t-6.05)/.8)))
    move(ref,mix(x,Math.min(W-43,D[0]),smooth(clamp((t-arrive-.15)/.97))),y+66)
   })
  }else at(arrive+.15,arrive+1.12,p=>move(ref,mix(C[0],Math.min(W-43,D[0]),p),y+66))
 }

 if(['pull','fetch','push','clone','flow'].includes(id))network()
 else if(['add','commit','stash','pop','unstage'].includes(id))workspace()
 else if(id==='revert')revert()
 else branches()
 svg.setAttribute('viewBox','0 0 '+W+' '+height)
 svg.style.height=height+'px'
 return t=>{for(const update of updates)update(t)}
}
