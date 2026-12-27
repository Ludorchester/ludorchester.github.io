// Same renderer for the worker and the synchronous fallback.
function renderNebula(c,{w,h,scale}){
 const ctx=c.getContext('2d')
 let seed=1876
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const grid=Float32Array.from({length:65536},rand)
 function noise(x,y){
   let ix=Math.floor(x),iy=Math.floor(y)
   let fx=x-ix,fy=y-iy
   fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy)
   const k=ix+256*iy
   return (grid[k&65535]*(1-fx)+grid[(k+1)&65535]*fx)*(1-fy)+(grid[(k+256)&65535]*(1-fx)+grid[(k+257)&65535]*fx)*fy
 }
 function cloud(x,y){
   let n=0,a=.46
   for(let i=0;i<8;i++){
     n+=a*noise(x,y)
     const m=x*1.74-y*1.08
     y=x*1.08+y*1.74;x=m;a*=.565
   }
   return n
 }
 const img=ctx.createImageData(c.width,c.height),data=img.data
 const mobile=w<761
 for(let y=0,p=0;y<c.height;y++){
   const v=y/c.height
   for(let x=0;x<c.width;x++,p+=4){
     const u=x/c.width,X=(u-(mobile?.5:.735))*w/h,Y=v-(mobile?.24:.45)
     const n=cloud(X*3.1+11,Y*3.1+9)
     const f=cloud(8*X+n*2,8*Y+n*3)
     const y1=Y+.43*X+.09*Math.sin(7*X)+.39*(n-.54)+.10*(f-.55)
     const dist=Math.abs(y1)
     const density=Math.exp(-dist*4.8)
     const light=Math.max(0,.35+1.9*(f-.45)+.55*(n-.5))
     const strength=density*light*light
     const gold=Math.exp(-Math.abs(y1+.025)*27)*Math.max(0,n-.46)*strength
     const purple=Math.exp(-Math.abs(y1-.055)*7)*n
     const grain=rand()*3
     data[p]=5+strength*46+purple*24+gold*510+grain
     data[p+1]=9+strength*80+purple*8+gold*284+grain
     data[p+2]=22+strength*147+purple*42+gold*102+grain
     data[p+3]=255
   }
 }
 ctx.putImageData(img,0,0)
 ctx.scale(scale,scale)
 ctx.globalCompositeOperation='lighter'
 const cx=w*(mobile?.5:.735),cy=h*(mobile?.24:.45)
 const jitter=()=>rand()+rand()+rand()+rand()-2
 for(let j=0;j<Math.min(w*h*.041,48000);j++){
   const x=w*rand(),u=(x-cx)/h
   const y=j%4?cy+h*(-.43*u-.09*Math.sin(7*u)+jitter()*(.035+rand()*.127)):h*rand()
   const r=.3+rand()**7*1.25
   ctx.fillStyle=rand()<.39?'#ffcf88':'#aacfff'
   ctx.globalAlpha=(.03+.5*rand()**3)*(j%4?.7:1)
   ctx.fillRect(x,y,r,r)
 }
 for(let j=0;j<w*h/550;j++){
   const x=w*rand(),y=h*rand(),r=.25+rand()**4*1.12
   const warm=rand()>.54
   ctx.fillStyle=warm?'#ffdb9f':'#b7d8ff'
   ctx.globalAlpha=.22+rand()*.75
   ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()
   if(r>1.05){
     const g=ctx.createRadialGradient(x,y,0,x,y,r*7)
     g.addColorStop(0,warm?'#ffb94785':'#76afff99');g.addColorStop(1,'transparent')
     ctx.fillStyle=g;ctx.fillRect(x-10,y-10,20,20)
     if(j%3===0){
       ctx.fillStyle='#ffebbf';ctx.beginPath()
       for(let k=0;k<8;k++){
         const a=k*Math.PI/4,l=k%2?.68:6
         ctx.lineTo(x+l*Math.cos(a),y+l*1.4*Math.sin(a))
       }
       ctx.fill()
     }
   }
 }
}

if(typeof document==='undefined'){
 self.onmessage=({data})=>{
   const canvas=new OffscreenCanvas(data.width,data.height)
   renderNebula(canvas,data)
   const bitmap=canvas.transferToImageBitmap()
   self.postMessage(bitmap,[bitmap])
 }
}
