// Pure SVG scenes. Time is measured in seconds, independently of playback speed.
const stellaScenes = (() => {
'use strict'
const G='#ffda92', M='#83e7d0', I='#a8c9ff', W='#edf3ff', D='#a6bad5', B='#111e32'
const clamp=x=>Math.max(0,Math.min(1,x)),phase=(t,a,b)=>clamp((t-a)/(b-a)),ease=x=>x*x*(3-2*x),at=(t,a,b)=>ease(phase(t,a,b)),mix=(a,b,p)=>a+(b-a)*p
const group=(x,y,data,s=1,o=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')" opacity="'+o+'">'+data+'</g>'
const text=(x,y,s,c=W,size=17,wt=500)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+size+'" font-weight="'+wt+'">'+s+'</text>'
const circle=(x,y,r,c,stroke='none',w=1,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" opacity="'+o+'"/>'
const rect=(x,y,w,h,r,c,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'"/>'
const line=(d,c,w=2,extra='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+extra+'/>'
const star=(x,y,size,c)=>group(x,y,'<path fill="'+c+'" d="M0 -1 Q.1 -.12 .94 0 Q.1 .12 0 1 Q-.1 .12 -.94 0 Q-.1 -.12 0 -1"/>',size)
const halo=(x,y,c,r=14)=>circle(x,y,r,c,'none',1,.09)+circle(x,y,r*.64,c,'none',1,.22)+circle(x,y,r*.32,c)
function burst(x,y,r,p,c){
 if(p<=0||p>=1)return ''
 let a=circle(x,y,r*(.6+p),'none',c,1.4,1-p)
 for(let j=0;j<8;j++){const b=j*Math.PI/4+.23;a+=star(x+Math.cos(b)*r*(.6+p),y+Math.sin(b)*r*(.6+p),4*Math.sin(Math.PI*p),c)}
 return a
}
function page(n,c){return '<path d="M-24 -31H9L24 -16V30H-24Z" fill="#16293f" stroke="'+c+'" stroke-width="2"/>'+line('M9 -31V-16H24',c,1.5)+line('M-14 -14H0',c,2)+text(0,17,n,c,27,700)}
function coin(n,c){return circle(0,0,26,'#102036',c,2)+circle(0,0,21,'none',c,.6)+text(0,7,n,c,19,700)}
function chip(x,y,s,c,glow){return group(x,y,rect(-46,-16,92,32,16,glow?'#1c3340':'#101b2b',glow?c:'#465775')+text(0,6,s,glow?c:D,19,600))}
function commit(t){
 // A new copy leaves the source in place. Commit changes the shape to a history node.
 let s=rect(12,47,419,226,14,'#0c192ccf','#425872')+rect(455,47,133,226,14,'#0c192ccf','#425872')+text(218,30,'自分の PC',I,19,600)+text(522,30,'GitHub',M,19,600)
 const xs=[76,216,357,522],labels=['作業中','ステージ','手元の履歴','共有先']
 const starts=[0,1.55,3.95,6.55],ends=[1.3,3.22,5.7,8.45]
 const phases=starts.map((a,k)=>at(t,a,ends[k]))
 for(let j=0;j<4;j++){
 const x=xs[j],p=phases[j],c=j===3?M:G
 s+=text(x,248,labels[j],W,20,600)
 if(j>0){
 const x0=xs[j-1],mid=(x0+x)/2,ongoing=t>starts[j]-.18&&t<ends[j]+.5
 const d='M'+x0+' 151 Q'+mid+' 69 '+x+' 151'
 s+=line(d,'#55647e',1.5,'stroke-dasharray="4 6"')+line(d,c,2.2,'pathLength="1" stroke-dasharray="'+p+' 2"')
 s+=chip(mid,66,['','Add','Commit','Push'][j],c,ongoing)
 }
 }
 for(let j=0;j<4;j++){
 const x=xs[j],p=phases[j],c=j===3?M:G
 if(j<2){
 const v=j===0?at(t,.38,1.15):at(t,2.97,3.3)
 s+=group(x,151,page('3',D),1-v*.2,1-v)+group(x,151,page('5',c),.8+.2*v,v)
 if(!j&&t<1.55){
 const a=phase(t,0,1.55)
 s+=group(x+5+26*a,155+Math.sin(12*a)*7,'<path d="M0 0L3 -13L29 -39L39 -29L12 -3Z" fill="#ffdb92" stroke="#101827" stroke-width="2"/>',.84,Math.sin(a*Math.PI))
 }
 }else{
 const a=at(t,ends[j]-.67,ends[j]+.14)
 s+=line('M'+x+' 151V'+(151+48*a),c,2)+group(x,151+49*a,coin('C0',D),1-.47*a)+group(x,151,coin('C1',c),a,a)
 }
 s+=burst(x,151,31,phase(t,ends[j]-.17,ends[j]+.6),c)
 if(j>0&&p>0&&p<1){
 const px=mix(xs[j-1],x,p),py=151-164*p*(1-p)
 const shrink=j===2?1-at(p,.78,1):1
 s+=group(px,py,j===3?coin('C1',M):page('5',c),(.83-.23*Math.sin(Math.PI*p))*shrink,Math.min(1,(1-p)*10))
 }
 }
 return [s, t<1.55?'保存　3 点 → 5 点':t<3.95?'Add　5 点の内容を選ぶ':t<6.55?'Commit　手元に C1 を作る':t<8.45?'Push　C1 を GitHub へ送る':'共有先にも C1 が届きました']
}
function picture(x,y,night,bright,size=1){
 const n=clamp(night)
 let art=rect(-46,-32,92,64,12,'#5084b9','#afcdf6')+group(0,0,rect(-46,-32,92,64,12,'#121533','#777eaa')+star(28,-17,4,W)+star(-32,5,3,I)+star(-20,-21,2,G)+star(18,9,1,W),1,n)
 art+='<path d="M-45 16Q-27 2 -8 13T45 14V21Q44 31 34 31H-35Q-45 30 -45 20Z" fill="#234659"/>'
 art+=star(0,-6,21,W)+group(0,-6,star(0,0,21,G)+circle(0,0,19,G,'none',1,.17),1+Math.sin(bright*Math.PI)*.38,bright)
 return group(x,y,art,size)
}
// The star and the sky are independent changes, with a common ancestor.
function branch(t){
 const fork=at(t,.55,1.28),low=at(t,1.45,3.3),high=at(t,3.68,5.56),join=at(t,6.1,8.56),arrived=at(t,8.14,8.7)
 const light=at(t,2.25,3.25),dark=at(t,4.35,5.46)
 let s=''
 const pt=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],ease(p))]
 const origin=[84,145],up=[290,74],down=[290,212],end=[518,145]
 function rail(a,b,p,c){
 if(p<=0)return ''
 const pts=Array.from({length:46},(_,j)=>pt(a,b,j/45*p).join(','))
 return line('M'+pts.join(' L'),c,3)
 }
 s+=rail(origin,down,low,G)+rail(origin,up,high,M)+rail(down,end,join,G)+rail(up,end,join,M)

 function label(x,y,k,c,o=1){
  const w=k==='main'?76:148
  return group(x,y,rect(-w/2,-14,w,28,14,'#101e32',c)+text(0,6,k,c,18,700),1,o)
 }
 function node(a,name,n,b,p){
 return group(a[0],a[1],picture(0,0,n,b)+text(0,53,name,W,17,600),p,p)
 }
 s+=node(origin,'C0',0,0,1)
 s+=node(down,'C1',0,light,at(t,2.92,3.38))+node(up,'C2',dark,0,at(t,5.18,5.64))
 const l=pt(origin,down,low),h=pt(origin,up,high),a=pt(down,end,join),b=pt(up,end,join)
 if(low>0&&t<3.38)s+=picture(...l,0,light,(.45+.5*low)*(1-at(t,3.02,3.38)))
 if(high>0&&t<5.64)s+=picture(...h,dark,0,(.45+.5*high)*(1-at(t,5.27,5.64)))
 if(join>0&&arrived<1){
 s+=group(...b,rect(-33,-23,66,46,8,'#121533',M)+star(20,-10,4,W)+star(-18,8,3,W),1-arrived*.6,1-arrived)
 s+=group(...a,circle(0,0,26,G,'none',1,.18)+star(0,0,23,G),1,1-arrived)
 }
 s+=node(end,'C3',1,1,arrived)
 s+=burst(...down,34,phase(t,3.12,3.7),G)+burst(...up,34,phase(t,5.38,5.98),M)+burst(...end,42,phase(t,8.39,9.4),G)
 const main=join>0?b:h
 s+=label(main[0],main[1]-51,'main',M)
 s+=label(l[0]+133*Math.sin(Math.PI*low),l[1]+mix(82,-51,at(low,.21,.76)),'feature/star',G,fork)
 return [s, t<1.45?'C0 から feature/star を作る':t<3.55?'feature/star　星を金色に変えて記録':t<5.95?'main　空を夜に変えて記録':t<8.6?'Merge　main に feature/star の変更を取り込む':'C3　夜空に金の星が残る']
}
// One continuous clock. The signal and the rolling ball share the same time axis.
function coroutine(t){
 const tick=Math.floor(t), x=66+156*t, done=t>=3
 let art=text(300,31,done?'GO を表示して、合図の処理は終了':'「'+(3-tick)+'」を表示　次の合図を待つ',done?M:W,22,600)
 art+=line('M66 93H534','#455771',5)+line('M66 93H'+x,G,5)
 for(let i=0;i<4;i++){
  const pos=66+156*i, current=i===tick, color=i===3?M:G
  if(i<3)art+=text(pos+78,78,'1 秒',i<=tick?G:D,18)
  art+=circle(pos,93,30,current?'#243842':B,i<=tick?color:'#455771',current?3:1.5)
  art+=text(pos,102,i===3?'GO':3-i,i<=tick?color:D,26,700)
  art+=text(pos,152,i+' 秒',i===tick?W:D,19)
  art+=line('M'+pos+' 162v71','#435b74',1.3,'stroke-dasharray="4 6"')
 }
 art+=line('M66 181H'+x,G,2)+star(x,181,10,G)
 art+=line('M38 246H562','#53738b',3)
 art+=line('M66 225H'+x,'#31678b',3)
 art+=group(x,225,circle(0,0,20,'#5096cc','#b0e6ff',2)+'<g transform="rotate('+(x-66)*180/Math.PI/20+')">'+circle(0,-10,5,W)+'</g>')
 return [art, done?'待っている間も玉は動き続けました':'別の処理　青い玉は待たずに進む']
}

function rollingBall(x,y,r,rotation=0){
 return group(x,y,circle(0,0,r,'#4986ba','#abe3ff',2)+
  '<g transform="rotate('+rotation+')">'+circle(0,-r/2,r/4,W)+'</g>')
}

// The inverse change creates a third commit. Keep the original node visible.
function revert(t){
 const a=at(t,.4,2.3), b=at(t,3.4,5.6)
 let s=line('M88 147H512','#48607d',2,'stroke-dasharray="6 7"')
 for(const [i,p] of [a,b].entries()){
  const x=88+i*212, c=i===0?G:M
  s+=text(x+106,77,i===0?'変更 ＋2':'Revert −2',c,21,600)
  s+=line('M'+x+' 147h'+(212*p),c,3)
  if(p>0&&p<1)s+=halo(x+212*p,147,c,23)
 }
 for(const [i,p] of [1,at(t,2,2.5),at(t,5.3,5.8)].entries()){
  const c=[I,G,M][i]
  s+=group(88+i*212,147,coin('C'+i,c)+text(0,68,i===1?'5 点':'3 点',c,25,600),p)
 }
 return [s,t<2.5?'目標を 3 点から 5 点に変更':t<5.6?'C1 の変更を打ち消す記録を追加':'3 点に戻っても、C1 は履歴に残ります']
}

function vector(t){
 const left=at(t,.2,1.6), forward=at(t,1.6,3), p=at(t,3.2,5.5)
 let s=''
 for(let i=0;i<=4;i++){
  s+=line('M'+(150+i*75)+' 70v150','#405576',1)
  if(i<3)s+=line('M150 '+(70+i*75)+'h300','#405576',1)
 }
 s+=line('M375 220h-150v-150','#94a5bd',2,'stroke-dasharray="5 7"')
 s+=line('M375 220h'+(-150*left)+'v'+(-150*forward),G,4)
 s+=text(300,254,'左に 2',G,22)+text(99,153,'奥に 2',G,22)
 s+=text(225,37,'コイン (−2, −1)',W,21)+text(475,230,'出発 (0, −3)',W,21)
 s+=circle(225,70,18,'#664921',G,2)+star(225,70,15,G)
 s+=line('M375 220l'+(-150*p)+' '+(-150*p),M,4)
 s+=rollingBall(375-150*p,220-150*p,16,-450*p)
 return [s,t<1.6?'X は 0 から −2 へ':t<3.2?'Z は −3 から −1 へ':'二つの移動量を合わせると、左奥に進みます']
}

function diagonal(t){
 const p=phase(t,.35,3.65)
 let s=line('M300 18V258','#3b526b')
 for(const i of [0,1]){
  const x=i?450:150, d=i?84/Math.SQRT2:84, c=i?M:G
  s+=text(x,32,i?'長さを 1 にする':'入力をそのまま使う',c,21,600)
  s+=circle(x,138,84,'#102338','#9fb5d1',1.5)
  s+=line('M'+x+' 54v84h84V54Z','#647b9d',1,'stroke-dasharray="4 6"')
  s+=line('M'+x+' 138l'+(d*p)+' '+(-d*p),c,4)
  s+=circle(x,138,4,W)+circle(x+d*p,138-d*p,11,c,W,1)
  s+=text(x,257,'距離　'+(p*(i?1:Math.SQRT2)).toFixed(2),c,23,600)
 }
 return [s,p===1?'同じ向きでも、左だけ円の外に出ます':'円の半径は 1。中央から同時に出発します']
}

function physics(t){
 // 44 screen units per metre. Show the contact in slow motion.
 const fall=22*9.81*Math.pow(Math.max(0,t-.3)/3,2)
 let s=line('M300 18V262','#3b526b')
 for(const i of [0,1]){
  const x=i?450:150, c=i?M:G
  s+=text(x,31,'Is Trigger　'+(i?'オン':'オフ'),c,21,600)
  s+=rect(x-118,150,236,44,4,i?'#1c504e':'#3b465c',c)
  if(i)s+=line('M'+(x-108)+' 172h216',M,1,'stroke-dasharray="5 7"')
  const y=62+(i?fall:Math.min(66,fall))
  if(y<305)s+=rollingBall(x,y,22)
  if(fall>=66)s+=text(x,76,i?(fall>154?'通過':'検知'):'停止',c,22,600)
 }
 return [s,fall<66?'同じ高さから、同じ重力で落ちます':fall<154?'右は触れたことを検知しても止めません':'床の上に残るのは左の玉だけです']
}

function door(t){
 const p=clamp(t), y=3*ease(p)
 let s=rect(62,138,139,114,6,'#1d434b','#5a9194')+star(131,199,22,M)
 s+=group(62,138-38*y,rect(0,0,139,114,5,'#344860',G)+line('M8 10L131 104M131 10L8 104','#b1976c',2))
 s+=line('M32 252H232',I,3)+text(421,46,'扉の位置　Y = '+y.toFixed(1),G,21,600)
 s+=line('M315 90V213H531','#91acc5',2)
 s+=line('M315 213 C387 213 459 90 531 90',G,3)
 for(const [x,h] of [[315,213],[531,90]])s+=group(x,h,'<rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" fill="#ffda92"/>')
 s+=line('M'+(315+p*216)+' 82V219',M,1.5)
 s+=halo(315+p*216,213-y*41,M,20)
 s+=text(315,247,'0 秒',W,20)+text(531,247,'1 秒',W,20)
 return [s,p===1?'再生が終わっても、扉は開いたままです':'金の印が記録した位置。間の位置は自動で決まります']
}

function camera(t){
 // Side view. The camera stays 5 units behind the centre and 6 above it.
 const p=at(t,.45,4.5), x=245+p*210, cx=x-150
 let s=text(300,30,'横から見た図　　　奥（＋Z）→',W,20)
 s+=line('M24 267H576','#94a5bd',2)
 s+=line('M'+cx+' 72V252H'+x,G,2,'stroke-dasharray="6 6"')
 s+=line('M'+cx+' 72L'+x+' 252','#789ac2',2)
 s+=text(cx-43,171,'上に 6',G,20)+text(cx+73,242,'後ろに 5',G,19)
 s+=group(cx,72,'<g transform="rotate(50)">'+rect(-20,-13,34,26,4,'#294556',M)+'<path d="M14 0L29 -12V12Z" fill="#83e7d0"/></g>')
 s+=text(cx+88,73,'カメラ',M,20)+rollingBall(x,252,15,p*210/15*180/Math.PI)
 return [s,'玉が動いても、カメラとの位置関係は同じです']
}

function anchor(width){
 // A 360-unit-high canvas scaled uniformly to fit the demonstration.
 const x=(600-.6*width)/2
 return rect(x,30,width*.6,216,4,'#192e49',I)+
  rect(x+18,48,192,48,4,'#213c50',M)+text(x+114,80,'0 / 3',W,23,700)+
  line('M'+x+' 30h18v18',G,3)+circle(x,30,5,G)+circle(x+18,48,5,M)+
  text(x+75,23,'右に 30',G,19)+text(x+58,126,'下に 30',G,19)+
  text(300,216,width+' × 360',W,21)+text(300,270,'左上の角からの距離は一定です',I,19)
}

return {
 commit:[9.6,commit], branch:[10,branch], revert:[6.7,revert],
 coroutine:[3,coroutine,.5], vector:[6,vector], diagonal:[4.6,diagonal],
 physics:[3.7,physics], door:[1.6,door,.5], camera:[5.4,camera], anchor
}
})()
