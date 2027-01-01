// Keep the horizon fixed while the armillary sphere turns above its reflection.
function treeSky(canvas,compact){
 const scale=Math.min(1.45,2100/canvas.clientWidth,1800/canvas.clientHeight)
 const w=canvas.width=Math.round(canvas.clientWidth*scale)
 const h=canvas.height=Math.round(canvas.clientHeight*scale)
 if(!w||!h)return
 const c=canvas.getContext('2d')
 let seed=147
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const noise=Float32Array.from({length:65536},rand)
 function grain(x,y){
  const i=Math.floor(x),j=Math.floor(y),k=(i+256*j)&65535
  let u=x-i,v=y-j
  u*=u*(3-2*u);v*=v*(3-2*v)
  return (noise[k]*(1-u)+noise[(k+1)&65535]*u)*(1-v)+
   (noise[(k+256)&65535]*(1-u)+noise[(k+257)&65535]*u)*v
 }
 function dust(x,y,n){
  let r=0,a=.58
  for(let i=0;i<n;i++){
   r+=(grain(x,y)-.5)*a
   const prev=x
   x=1.62*x+1.23*y+17;y=1.62*y-1.23*prev+9
   a*=.59
  }
  return r
 }
 return treeTide(c,compact,rand,dust)
}

// Starlight, a distant planet and the glow along its limb are independent
// of the mechanism. Keep them on a separate surface for the moving cutout.
function treeFirmament(c,rand,dust){
 const {width:w,height:h}=c.canvas
 const low=document.createElement('canvas').getContext('2d')
 const W=low.canvas.width=Math.ceil(w/2),H=low.canvas.height=Math.ceil(h/2)
 const img=low.createImageData(W,H)
 const ridge=x=>1.19-1.17*x+.135*Math.sin(x*6.8+1)
 for(let j=0,z=0;j<H;j++){
  for(let i=0;i<W;i++,z+=4){
   const x=i/W,y=j/H
   const n=dust(x*6+4,y*3.6,4)
   const f=dust(x*8+n*1.7,y*4.7+n*2,7)
   const r=Math.hypot((x+.018)*w/h,y-1.38)-.86
   const arc=Math.exp(-Math.abs(r)*37)*.52+Math.exp(-Math.abs(r)*280)*.82
   const band=y-ridge(x)+n*.6+f*.23
   const cloud=Math.exp(-band*band*19)*Math.max(0,.52+f*1.55+n*.74)**2
   const violet=.5+.45*Math.sin(x*13+f*6)
   const mist=.18*Math.exp(-((y-.62)**2)*5)+Math.exp((y-1)*14)*.59
   const light=r<0?Math.exp(r*13)*(.3+n+f):.104+cloud*.86
   const red=r<0?25:38+violet*45,green=r<0?58:94-violet*30
   const grain=rand()*3
   img.data[z]=1+grain+light*red+arc*84+mist*28
   img.data[z+1]=4+grain+light*green+arc*145+mist*66
   img.data[z+2]=13+grain+light*193+arc*238+mist*130
   img.data[z+3]=255
  }
 }
 low.putImageData(img,0,0)
 c.drawImage(low.canvas,0,0,w,h)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<Math.min(w*h*.033,64000);i++){
  const x=rand(),y=rand()
  if(Math.hypot((x+.018)*w/h,y-1.38)<.86)continue
  const spread=Math.exp(-((y-ridge(x))**2)*24)
  const bright=rand()**12
  c.globalAlpha=(.075+bright*.58)*(.5+spread*1.4)
  c.fillStyle=rand()<.13?'#ffb285':rand()<.45?'#8fbcff':'#dbdeff'
  const r=.45+rand()**4*1.55
  c.fillRect(x*w,y*h,r,r)
  if(bright>.815&&r>1.5){
   c.globalAlpha*=.09
   c.fillRect(x*w-2,y*h-2,6,6)
  }
 }
 c.globalAlpha=1
 for(const [u,v,s] of [[.042,.43,.65],[.348,.255,.95],[.468,.54,.46],[.604,.2,.8],[.68,.72,.62],[.87,.34,1.15],[.962,.64,.74]]){
  treeSpark(c,w*u,v*h,s*Math.min(13,w*.007))
 }
 c.globalCompositeOperation='source-over'
}

function treeSpark(c,x,y,r,gold=false){
 c.save()
 c.translate(x,y)
 const glow=c.createRadialGradient(0,0,0,0,0,r*3.5)
 glow.addColorStop(0,'#fff')
 glow.addColorStop(.085,gold?'#ffe7a9':'#b8e5ff')
 glow.addColorStop(.3,gold?'#ffa65442':'#6ca3ff38')
 glow.addColorStop(1,'#5174ff00')
 c.fillStyle=glow;c.fillRect(-4*r,-4*r,r*8,r*8)
 c.fillStyle=gold?'#fff8d9':'#f1fbff'
 c.beginPath()
 for(let j=0;j<4;j++){
  c.rotate(Math.PI/2)
  c.moveTo(0,0);c.lineTo(-r*.068,0);c.lineTo(0,r*1.5);c.lineTo(r*.068,0)
 }
 c.fill()
 c.restore()
}

// Orthographic projection of the cut bands. The depth of a point is
// sin(angle) * sin(inclination) * radius. Split at the two crossings so
// the far arcs pass behind the star and the near arcs in front of it.
function treeArmillary(c,r,time){
 const pi=Math.PI,tau=2*pi
 const waves=Math.sin(time*.125)
 const rings=[
  // radius, tilt, position angle, width, angular velocity, start, arc length
  [1.05,.58+.12*waves,-.57+.12*Math.sin(time*.15),.042,.128,-2.1,4.85],
  [.98,.35+.23*Math.sin(.155*time+.5),1.18-.27*waves,.058,-.162,1.46,5.52],
  [.949,.62+.08*waves,-.63+.10*Math.sin(time*.18),.022,-.095,3.22,3.95],
  [.80,.68+.17*Math.cos(.14*time),-.48-.19*waves,.025,.22,2.1,4.2],
  [.69,.54-.22*waves,-.81+.32*Math.sin(time*.23),.075,-.185,-.56,5.02],
  [.55,.54+.16*waves,-.73-.26*Math.sin(time*.18),.043,.246,3.4,4.49],
  [.435,.6+.19*Math.sin(.19*time),.67-.21*waves,.052,-.187,1.99,4.17]
 ]
 c.save()
 c.translate(c.canvas.width/2,c.canvas.height/2)
 c.scale(r,r)
 const aura=c.createRadialGradient(0,0,.06,0,0,1.34)
 aura.addColorStop(0,'#5580ff90');aura.addColorStop(.57,'#3473f34d');aura.addColorStop(1,'#265ad000')
 c.fillStyle=aura;c.fillRect(-1.35,-1.35,2.7,2.7)
 // Each halo has an illuminated face, a bevel and a darker cut edge.
 function band([radius,k,angle,width,speed,phase,length],front){
  const offset=phase+time*speed
  const depth=width*.92*Math.sqrt(1-k*k)
  const outer=radius+width/2,inner=radius-width/2
  c.save();c.rotate(angle)
  const g=c.createLinearGradient(-radius,0,radius,0)
  const shift=.07*Math.sin(offset)
  const colors=['#efffff','#a2b7ff','#394595','#efffff','#5e72cf','#effcff','#5263bf','#91a1ff','#d2f5ff']
  colors.forEach((color,i)=>g.addColorStop(i/8+(i>0&&i<8?shift:0),color))
  function arc(r,a,b,dy=0){
   c.beginPath();c.ellipse(0,dy,r,r*k,0,a,b)
  }
  const thin=Math.max(.0026,1/r)
  const start=front?0:pi,end=start+pi
  arc(outer+.018,start,end)
  c.strokeStyle='#a9ccff88';c.lineWidth=thin*.78;c.stroke()
  const begin=start+((offset-start)%tau+tau)%tau
  if(width>.04){
   c.strokeStyle='#b1d8ff';c.lineWidth=thin*1.3
   c.beginPath()
   for(let j=0;j<96;j++){
    const t=offset+j*tau/96
    if((Math.sin(t)>0)!==front)continue
    const x=Math.cos(t),y=k*Math.sin(t)
    const len=j%8 ? .012:.035
    c.moveTo((outer+.023)*x,(outer+.023)*y)
    c.lineTo((outer+.023+len)*x,(outer+.023+len)*y)
   }
   c.stroke()
  }
  for(const p of [begin-tau,begin]){
   const a=Math.max(start,p),b=Math.min(end,p+length)
   if(b<=a)continue
   const side=front?outer:inner
   c.globalAlpha=front ? .92:.71
   arc(side,a,b)
   c.ellipse(0,depth,side,side*k,0,b,a,true)
   c.fillStyle=front?'#6480cc':'#343586';c.fill()
   arc(side,a,b,depth)
   c.strokeStyle='#a3caff';c.lineWidth=thin;c.stroke()
   arc(outer,a,b)
   c.ellipse(0,0,inner,inner*k,0,b,a,true)
   c.closePath();c.fillStyle=g;c.fill()
   c.strokeStyle='#e2f6ff';c.lineWidth=thin;c.stroke()
   arc(inner+.005,a,b)
   c.lineWidth=thin*3.5;c.strokeStyle='#b4eaff97';c.stroke()
   arc(outer-width*.25,a,b)
   c.lineWidth=thin*.81;c.strokeStyle='#ffffffa9';c.stroke()
   if(a===p||b===p+length){
    const tip=a===p?a:b
    treeSpark(c,radius*Math.cos(tip),radius*k*Math.sin(tip),.04)
   }
  }
  c.restore()
 }
 function orbit(rad,k,angle,front,beads){
  c.save();c.rotate(angle)
  const a=front?0:pi
  c.lineWidth=1/r;c.strokeStyle=beads?'#c0e1ff80':'#ffe1a5b5'
  c.beginPath();c.ellipse(0,0,rad,rad*k,0,a,a+pi);c.stroke()
  const phase=time*(beads ? .112:-.216)+(beads?2.5:-.56)
  const n=beads?104:60
  for(let j=0;j<n;j++){
   const t=phase+j*tau/n
   if((Math.sin(t)>0)!==front)continue
   const x=rad*Math.cos(t),y=rad*k*Math.sin(t)
   if(!j)treeSpark(c,x,y,.068,!beads)
   if(beads){
    const s=(j%4 ? .009:.014)*(front?1:.65)
    c.fillStyle=j%4?'#c2d9ff':'#fff';c.fillRect(x-s,y-s,2*s,2*s)
   }else if(j%10===0)treeSpark(c,x,y,.019,true)
  }
  c.restore()
 }
 function half(front){
  orbit(1.13,.256,.18+.09*waves,front,false)
  orbit(1.105,.25+.05*waves,-.89,front,true)
  for(let i=0;i<rings.length;i++)band(rings[front?rings.length-1-i:i],front)
 }
 half(false)
 // The rings tilt, but the luminous core stays round as it pulses.
 const pulse=.95+.12*Math.sin(time*1.17)+.036*Math.sin(time*2.37)
 const light=c.createRadialGradient(0,0,0,0,0,.55*pulse)
 light.addColorStop(0,'#ffffff')
 light.addColorStop(.105,'#ffffff')
 light.addColorStop(.17,'#edffff')
 light.addColorStop(.25,'#a9e5ffef')
 light.addColorStop(.42,'#559affaf')
 light.addColorStop(.66,'#416aff4a')
 light.addColorStop(1,'#325ed100')
 c.fillStyle=light;c.fillRect(-.65,-.65,1.3,1.3)
 half(true)
 c.restore()
}

function treeTide(c,compact,rand,dust){
 const {width:w,height:h}=c.canvas
 const scale=h/c.canvas.clientHeight
 const bar=document.querySelector('header').offsetHeight*scale
 const usable=h-bar
 const x=w*(compact ? .23:.188)
 const y=bar+usable*(compact ? .14:.53)
 const r=Math.min(w*.168,usable*(compact ? .119:.278))
 const horizon=Math.round(y+r*.51)
 const sky=document.createElement('canvas').getContext('2d')
 sky.canvas.width=w;sky.canvas.height=horizon
 treeFirmament(sky,rand,dust)
 c.fillStyle='#020614';c.fillRect(0,0,w,h)
 c.drawImage(sky.canvas,0,0)
 // Only redraw the instrument and the shallow strip of water below it.
 const device=document.createElement('canvas').getContext('2d')
 const size=device.canvas.width=device.canvas.height=Math.ceil(r*2.8)
 const left=Math.round(x-size/2),top=Math.round(y-size/2)
 const backdrop=document.createElement('canvas')
 backdrop.width=backdrop.height=size
 backdrop.getContext('2d').drawImage(sky.canvas,-left,-top)
 const height=Math.min(h-horizon,Math.round(r*1.74))
 const reflect=treeReflection(c,sky.canvas,device.canvas,left,top,r,height,rand)
 let t=0,prev=0,frame,icon,subject=null,diameter
 function focus(hub){
  if(hub===subject)return
  subject=hub
  if(icon)icon.onload=null
  icon=null
  if(!hub){paint();return}
  const svg=hub.querySelector('.engraving').cloneNode(true)
  svg.setAttribute('xmlns','http://www.w3.org/2000/svg')
  svg.setAttribute('color',getComputedStyle(hub).color)
  svg.setAttribute('width',180);svg.setAttribute('height',180)
  svg.querySelector('.sigil').setAttribute('stroke-width',4)
  diameter=hub.offsetWidth*scale
  icon=new Image()
  icon.onload=paint
  icon.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML)
 }
 function paint(){
  device.clearRect(0,0,size,size)
  treeArmillary(device,r,t)
  c.drawImage(backdrop,left,top)
  c.drawImage(device.canvas,0,0,size,horizon-top,left,top,size,horizon-top)
  // The live button sits above the scene. Add the same seal to the
  // reflected image only, leaving the button accessible and selectable.
  if(icon?.naturalWidth){
   device.fillStyle='#101d46'
   device.beginPath();device.arc(size/2,size/2,diameter*.396,0,Math.PI*2);device.fill()
   device.drawImage(icon,(size-diameter)/2,(size-diameter)/2,diameter,diameter)
  }
  reflect(t)
 }
 function animate(now){
  if(!prev||now-prev>=1000/60-1){
   t+=prev?Math.min(now-prev,90)/1000:0
   prev=now
   paint()
  }
  frame=requestAnimationFrame(animate)
 }
 function motion(){
  cancelAnimationFrame(frame)
  prev=0
  if(!document.hidden&&!document.body.classList.contains('still'))frame=requestAnimationFrame(animate)
 }
 const watcher=new MutationObserver(motion)
 watcher.observe(document.body,{attributes:true,attributeFilter:['class']})
 document.addEventListener('visibilitychange',motion)
 paint()
 motion()
 function stop(){
  if(icon)icon.onload=null
  cancelAnimationFrame(frame)
  watcher.disconnect()
  document.removeEventListener('visibilitychange',motion)
  reflect.dispose?.()
 }
 return {stop,focus}
}

// Project the newly drawn rings into the water. The ripple field is sampled
// continuously in both space and time, including between source texels.
function treeReflection(c,sky,device,left,top,r,height,rand){
 const w=sky.width,h=sky.height
 // A scanline mirror also works on devices without an available GPU context.
 function simple(time){
  const waterline=h+Math.round(.15*r)
  c.fillStyle='#071636';c.fillRect(0,h,w,height)
  c.save();c.translate(0,h);c.scale(1,-1)
  c.drawImage(sky,0,-h);c.restore()
  c.fillStyle='#06143580';c.fillRect(0,h,w,height)
  c.drawImage(device,0,h-top,device.width,waterline-h,left,h,device.width,waterline-h)
  for(let y=0;y<height-(waterline-h);y+=2){
   const d=y/r
   const wave=Math.sin(d*53-time*1.5)+.36*Math.sin(d*174+time*2.1)
   const source=waterline-y*1.38+r*(.002+.018*d)*wave
   const dest=waterline+y
   c.fillStyle='#06122d';c.fillRect(0,dest,w,2)
   c.globalAlpha=.85*Math.max(0,1-d/1.5)
   c.drawImage(sky,0,Math.min(h-2,source),w,2,0,dest,w,2)
   c.drawImage(device,0,source-top,device.width,2,left+wave*3,dest,device.width,2)
   c.globalAlpha=1
  }
 }
 const surface=c.canvas.water??=document.createElement('canvas')
 surface.width=w;surface.height=height
 const gl=surface.getContext('webgl2',{alpha:false,depth:false,antialias:false})
 if(!gl)return simple
 gl.viewport(0,0,w,height)
 const program=gl.createProgram()
 function shader(kind,source){
  const part=gl.createShader(kind)
  gl.shaderSource(part,source)
  gl.compileShader(part)
  gl.attachShader(program,part)
  gl.deleteShader(part)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 uniform sampler2D sky, mechanism, noiseMap;
 uniform vec2 size, offset;
 uniform float radius, span, depth, t;
 out vec4 color;
 vec4 instrument(vec2 p){
  vec2 uv=(p-offset)/span;
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return vec4(0.);
  return texture(mechanism,uv);
 }
 // The short ripples travel across longer swells in perspective.
 vec2 ripple(vec2 p){
  vec2 cell=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return texture(noiseMap,(cell+f+.5)/256.).rg-.5;
 }
 void main(){
  vec2 pixel=vec2(gl_FragCoord.x,depth-gl_FragCoord.y);
  float y=pixel.y/radius;
  float x=(pixel.x-offset.x-span*.5)/radius;
  vec2 uv=vec2(x/(1.+.55*y),log(1.+2.2*y));
  vec2 wave=ripple(uv*vec2(2.1,9.)+t*vec2(.095,-.39));
  wave+=.57*ripple(uv*vec2(5.7,23.)+wave*.45+t*vec2(-.18,-.66));
  wave+=.32*ripple(uv*vec2(13.,51.)+wave*.72+t*vec2(.23,.8));
  wave+=.21*ripple(uv*vec2(24.,104.)+wave+t*vec2(-.4,-1.04));
  wave+=.115*ripple(uv*vec2(39.,185.)+wave+t*vec2(.31,-1.45));
  float swell=sin(uv.y*15.-t*.91+.85*sin(x*1.9+t*.31)+wave.x);
  float d=y-.155+.013*wave.x;
  float distanceFromBase=max(d,0.);
  float roughness=(.045+.205*distanceFromBase)*(.87+.30*swell);
  vec2 bend=wave*vec2(.32,1.)*roughness;
  bend.y+=.012*swell;
  vec2 p=vec2(pixel.x,size.y);
  vec2 mirror=p+radius*vec2(bend.x,.155-1.31*distanceFromBase+bend.y);
  vec3 skyLight=texture(sky,(p+radius*vec2(bend.x,-y*1.26+bend.y))/size).rgb;
  vec4 ring=instrument(mirror);
  vec3 reflection=mix(skyLight,ring.rgb,ring.a*smoothstep(-.008,.012,d));
  float gloss=.82-.34*smoothstep(.24,1.4,y);
  vec3 sea=vec3(.006,.018,.05)+reflection*vec3(.76,.96,1.10)*gloss;
  float shine=smoothstep(.13,.84,wave.y+.19*swell);
  sea+=vec3(.14,.32,.65)*shine*shine*(.42+.58*exp(-y*2.7));
  sea+=vec3(.07,.19,.37)*max(0.,wave.y+.32*swell+.14)*exp(-y*1.5);
  sea+=vec3(.09,.22,.48)*exp(-y*11.)*(.35+.46*wave.y);
  vec4 nearRing=instrument(p+vec2(0.,pixel.y));
  sea=mix(sea,nearRing.rgb,nearRing.a*(1.-smoothstep(-.009,.012,d)));
  sea=mix(sea,vec3(.008,.024,.078),smoothstep(.61,1.73,y));
  color=vec4(sea,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return simple}
 gl.useProgram(program)
 const uniform=name=>gl.getUniformLocation(program,name)
 gl.uniform2f(uniform('size'),w,h)
 gl.uniform2f(uniform('offset'),left,top)
 gl.uniform1f(uniform('span'),device.width)
 gl.uniform1f(uniform('radius'),r)
 gl.uniform1f(uniform('depth'),height)
 const clock=uniform('t')
 const textures=[]
 function texture(unit,name,source){
  gl.activeTexture(gl.TEXTURE0+unit)
  textures[unit]=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,textures[unit])
  gl.uniform1i(uniform(name),unit)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  if(source){
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
  }else{
   const noise=Uint8Array.from({length:256*256*2},()=>rand()*256)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,256,256,0,gl.RG,gl.UNSIGNED_BYTE,noise)
  }
 }
 texture(0,'sky',sky)
 texture(1,'noiseMap')
 texture(2,'mechanism',device)
 function draw(time){
  if(gl.isContextLost())return simple(time)
  gl.uniform1f(clock,time)
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,device)
  gl.drawArrays(gl.TRIANGLES,0,3)
  c.drawImage(surface,0,h)
 }
 draw.dispose=()=>{
  gl.useProgram(null)
  gl.deleteProgram(program)
  for(const tex of textures)gl.deleteTexture(tex)
 }
 return draw
}
