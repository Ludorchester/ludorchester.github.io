// Pure SVG scenes. Time is measured in seconds, independently of playback speed.
const stellaScenes = (() => {
'use strict'
const G='#ffda92', M='#83e7d0', I='#a8c9ff', W='#edf3ff', D='#a6bad5', B='#111e32'
const clamp=x=>Math.max(0,Math.min(1,x)),phase=(t,a,b)=>clamp((t-a)/(b-a)),ease=x=>x*x*(3-2*x),at=(t,a,b)=>ease(phase(t,a,b))
const group=(x,y,data,s=1,o=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')" opacity="'+o+'">'+data+'</g>'
const text=(x,y,s,c=W,size=17,wt=500)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+size+'" font-weight="'+wt+'">'+s+'</text>'
const circle=(x,y,r,c,stroke='none',w=1,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" opacity="'+o+'"/>'
const rect=(x,y,w,h,r,c,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'"/>'
const line=(d,c,w=2,extra='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+extra+'/>'
const star=(x,y,size,c)=>group(x,y,'<path fill="'+c+'" d="M0 -1 Q.1 -.12 .94 0 Q.1 .12 0 1 Q-.1 .12 -.94 0 Q-.1 -.12 0 -1"/>',size)
const halo=(x,y,c,r=14)=>circle(x,y,r,c,'none',1,.09)+circle(x,y,r*.64,c,'none',1,.22)+circle(x,y,r*.32,c)
// Elapsed time is shared by the countdown and the moving ball.
function rollingBall(x,y,r,rotation=0){
 return group(x,y,circle(0,0,r,'#3574bc','#b9e3ff',2)+circle(-r*.14,-r*.16,r*.78,'#5ca2de')+
  circle(-r*.32,-r*.42,r*.36,'#98d4fa')+
  '<g transform="rotate('+rotation+')">'+circle(0,-r*.58,r*.19,W)+'</g>')
}
function coroutine(t){
 const tick=Math.floor(t),x=66+156*t, done=t>=3
 let art=line('M66 84H534','#455771',5)+line('M66 84H'+x,G,5)
 for(let i=0;i<4;i++){
  const pos=66+156*i,current=i===tick,c=i===3?M:G
  art+=text(pos,32,i+' 秒',current?W:D,27)
  art+=circle(pos,84,36,current?c:B,i<=tick?c:'#455771',2)
  art+=text(pos,96,i===3?'GO':3-i,current?B:i<=tick?c:D,34,700)
  art+=line('M'+pos+' 126V253','#647990',1.5,'stroke-dasharray="5 7"')
 }
 art+=line('M42 249H558','#53738b',4)+line('M66 222H'+x,'#4184b9',4)
 art+=rollingBall(x,221,26,(x-66)*180/Math.PI/26)
 return [art,done?'GO が出るまでの 3 秒間、玉は進み続けました。':'「'+(3-tick)+'」を表示中。次の合図を待つ間も玉は進みます。']
}

function vector(t){
 const left=at(t,.2,1.6), forward=at(t,1.6,3), p=at(t,3.2,5.5)
 let s=''
 for(let i=0;i<=4;i++)s+=line('M'+(148+i*76)+' 65v152','#405576',1)
 for(let i=0;i<3;i++)s+=line('M148 '+(65+i*76)+'h304','#405576',1)
 s+=line('M376 217H224V65','#94a5bd',2,'stroke-dasharray="5 7"')
 s+=line('M376 217h'+(-152*left)+'v'+(-152*forward),G,5)
 s+=text(300,261,'左に 2',G,29)+text(91,152,'奥に 2',G,29)
 s+=text(224,30,'コイン (−2, −1)',W,27)+text(486,228,'出発 (0, −3)',W,27)
 s+=circle(224,65,23,'#78542a',G,3)+star(224,65,16,G)
 s+=line('M376 217l'+(-152*p)+' '+(-152*p),M,5)
 s+=rollingBall(376-152*p,217-152*p,16,-Math.SQRT2*152*p*180/Math.PI/16)
 return [s,t<1.6?'X は 0 から −2 へ':t<3.2?'Z は −3 から −1 へ':'移動量は (−2, 2)。玉は左奥のコインに届きます。']
}

function diagonal(t){
 const p=phase(t,.35,3.65)
 let s=line('M300 18V260','#405775')
 for(const i of [0,1]){
  const x=i?450:150, d=i?81/Math.SQRT2:81, c=i?M:G
  s+=text(x,34,i?'長さを 1 に':'入力のまま',c,30,600)
  s+=circle(x,141,81,'#102338','#9fb5d1',2)
  s+=line('M'+x+' 60v81h81V60Z','#8298b5',2,'stroke-dasharray="4 6"')
  s+=line('M'+x+' 141l'+(d*p)+' '+(-d*p),c,5)
  s+=circle(x,141,4,W)+circle(x+d*p,141-d*p,12,c,W,1.5)
  s+=text(x,261,'距離　'+(p*(i?1:Math.SQRT2)).toFixed(2),c,30,600)
 }
 return [s,p===1?'同じ向きでも、左だけ円の外に出ます。':'円の半径は 1。中央から同時に出発します。']
}

// 44 drawing units per metre, at one third speed. The floor spans y=150..194.
const gravity=44*9.81/2/9, delay=.3, startY=62, radius=22
const contactY=150-radius, exitY=194+radius
// First seekable hundredth of a second at or beyond each crossing.
const crossing=y=>Math.ceil((delay+Math.sqrt((y-startY)/gravity))*100)/100
function physics(root){
 root.innerHTML=`
  <div class="physics-labels"><span>Is Trigger <b>オフ</b></span><span>Is Trigger <b>オン</b></span></div>
  <svg viewBox="0 0 600 388" aria-hidden="true">
    <defs>
      <radialGradient id="physics-ball" cx=".32" cy=".23" r=".79">
        <stop stop-color="#c6eaff"/><stop offset=".34" stop-color="#66bafa"/>
        <stop offset=".85" stop-color="#336cb5"/><stop offset="1" stop-color="#194674"/>
      </radialGradient>
      <pattern id="physics-solid" width="14" height="14" patternUnits="userSpaceOnUse">
        <path d="M-1 1L1 -1M0 14L14 0M13 15L15 13" stroke="#f6c77a" stroke-opacity=".35" stroke-width="2"/>
      </pattern>
    </defs>
    <path d="M300 18V369" stroke="#42536e" stroke-width="1.5"/>
    <path d="M150 62V128M450 62V340" stroke="#6684a4" stroke-width="2" stroke-dasharray="4 7"/>
    <rect x="35" y="150" width="230" height="44" fill="#463b32"/>
    <rect x="35" y="150" width="230" height="44" fill="url(#physics-solid)" stroke="#ffd088" stroke-width="2"/>
    <rect x="335" y="150" width="230" height="44" fill="#76efd0" fill-opacity=".09" stroke="#76efd0" stroke-width="2" stroke-dasharray="9 6"/>
    <path class="trail-line" stroke="#85e3ce" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="150" cy="151" rx="20" ry="4" fill="#030714"/>
    <g fill="url(#physics-ball)" stroke="#b2e3ff" stroke-width="1.5">
      <circle cx="150" r="${radius}"/><circle cx="450" r="${radius}"/>
    </g>
  </svg>
  <div class="motion-status" role="status"></div>`
 const [left,right]=root.querySelectorAll('circle')
 const trail=root.querySelector('.trail-line'),shadow=root.querySelector('ellipse')
 const label=root.querySelector('.motion-status')
 return t=>{
  const y=startY+gravity*Math.max(0,t-delay)**2
  left.setAttribute('cy',Math.min(contactY,y))
  right.setAttribute('cy',y)
  shadow.setAttribute('opacity',Math.min(.8,(y-startY)/82))
  trail.setAttribute('d',y>contactY?'M450 '+contactY+'V'+y:'')
  const status=y<contactY?'両方とも同じ高さ':y<exitY?'左は床の上で停止。右は床と重なっている。':'左は床の上で停止。右は床の下まで通過。'
  if(label.textContent!==status)label.textContent=status
 }
}

function door(t){
 const p=clamp(t),y=3*ease(p)
 let s=rect(43,138,150,114,2,'#193640')+star(118,195,26,M)
 // The bottom edge of the door follows the same cubic as the graph.
 s+=group(43,138-38*y,rect(0,0,150,114,3,'#71482f',G)+
  line('M30 0V114M60 0V114M90 0V114M120 0V114','#442f27',3)+
  rect(2,9,146,13,2,'#344860',D)+rect(2,92,146,13,2,'#344860',D)+circle(121,57,8,G))
 s+=line('M21 252H218',I,4)+text(416,42,'扉の高さ　'+y.toFixed(1),G,29,600)
 s+=line('M290 83V207H537','#91acc5',2)
 s+=line('M290 207 C372 207 454 84 536 84',G,4)
 for(const [x,h] of [[290,207],[536,84]])s+=group(x,h,'<rect x="-8" y="-8" width="16" height="16" transform="rotate(45)" fill="#ffda92"/>')
 s+=line('M'+(290+p*246)+' 71V216',M,2)
 s+=halo(290+p*246,207-y*41,M,24)
 s+=text(290,254,'0 秒',W,27)+text(536,254,'1 秒',W,27)
 return [s,p===1?'1 秒で Y が 3 になり、扉は開いたままです。':'記録したのは両端の位置だけ。途中の高さは曲線で決まります。']
}

function camera(t){
 const p=at(t,.45,4.5), x=267+p*210, cx=x-150
 let s=line('M24 265H576','#94a5bd',3)+text(489,44,'奥（＋Z）→',W,26)
 s+=line('M'+cx+' 65V245H'+x,G,2.5,'stroke-dasharray="6 6"')
 s+=line('M'+cx+' 65L'+x+' 245','#789ac2',2)
 s+=text(cx-57,164,'上に 6',G,27)+text(cx+65,232,'後ろに 5',G,26)
 s+=group(cx,65,'<g transform="rotate(50)">'+rect(-24,-16,42,32,4,'#294556',M)+'<path d="M18 0L35 -15V15Z" fill="#83e7d0"/></g>')
 s+=text(cx+94,74,'カメラ',M,28)+rollingBall(x,245,19,p*210/19*180/Math.PI)
 return [s,'カメラの位置 ＝ 玉の位置 ＋ (0, 6, −5)']
}

function anchor(width){
 const x=(600-.66*width)/2
 return rect(x,26,width*.66,237.6,4,'#192e49',I)+
  rect(x+19.8,45.8,211.2,52.8,4,'#213c50',M)+text(x+86,83,'0 / 3',W,32,700)+
  line('M'+x+' 26h19.8v19.8',G,3)+circle(x,26,6,G)+circle(x+19.8,45.8,6,M)+
  line('M'+(x+19.8)+' 104V121h18',M,2)+text(x+151,132,'右に 30、下に 30',G,25)+
  text(300,223,width+' × 360',W,31)
}

return {
 coroutine:[3,coroutine,.5], vector:[6,vector], diagonal:[4.6,diagonal],
 physics:{duration:3.7,contact:crossing(contactY),exit:crossing(exitY),mount:physics},
 door:[1.6,door,.5], camera:[5.4,camera], anchor
}
})()
