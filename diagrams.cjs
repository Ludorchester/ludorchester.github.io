// Editable originals for the PNGs shared by the reader, ZIPs and Stella Editor.
// Coordinates are CSS pixels at a 360px reading width. Export at 4x for zoom.
const {chromium}=require('playwright-core')
const diagrams=new Map()
const ink='#f0f5ff', dim='#b6c7da', edge='#405474', paper='#101b2c', well='#091323'
const gold='#ffda91', mint='#82e8cd', blue='#91caff', coral='#ffac98', green='#1c403e'
const rect=(x,y,w,h,fill,stroke='none',rx=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`
const disc=(x,y,r,fill,stroke='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const path=(d,stroke=edge,w=2,fill='none',dash='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}" stroke-dasharray="${dash}" stroke-linejoin="round" stroke-linecap="round"/>`
const txt=(x,y,label,color=ink,size=18,anchor='middle',mono=false)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-weight="600" ${mono?'font-family="Consolas, monospace"':''}>${label}</text>`
const left=(x,y,label,color,size)=>txt(x,y,label,color,size,'start')
const code=(x,y,label,color=ink,size=21)=>txt(x,y,label,color,size,'middle',true)
const row=(items,draw)=>items.map(draw).join('')
const at=(x,y,art,scale=1,rotation=0)=>`<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${art}</g>`
const arrow=(x,y,X,Y,color=mint,w=2)=>path(`M${x} ${y}L${X} ${Y}`,color,w)+at(X,Y,path('M-7 -5L0 0L-7 5',color,w),1,Math.atan2(Y-y,X-x)*180/Math.PI)
const bar=(x,y,w,label,c=ink,bg=well)=>rect(x,y,w,36,bg,edge,6)+txt(x+w/2,y+24,label,c)
const key=(x,y,label,c)=>rect(x-19,y-17,38,38,'#233650',c,7)+rect(x-19,y-20,38,36,paper,c,7)+code(x,y+5,label,c,23)
const coin=(x,y,label='')=>disc(x,y+3,15,'#9f6125')+disc(x,y,15,'#ffc85a','#fff0ab',1.5)+disc(x,y,11,'none','#ce8728')+(label!==''?code(x,y+6,label,'#522c0b',19):at(x,y,path('M0 -7L5 0L0 7L-5 0Z','#8e541d',1,'#ffe9a5')))
const ball=(x,y)=>disc(x,y+4,13,well)+disc(x,y,13,'url(#ball)','#b7e5ff',1.2)
const folder=(x,y,c=gold)=>at(x,y,path('M0 0H9L13 4H25V20H0Z',c,1.5,'#2a3541')+path('M1 8H24',c,1.5))
const cube=(x,y,s=1,warm=false)=>at(x,y,
 path('M0 -21L22 -11V12L0 23L-22 12V-11Z','none',0,warm?'#d28b43':'#4a87bd')+
 path('M0 -21L22 -11L0 0L-22 -11Z','none',0,warm?gold:'#b2d9ff')+
 path('M0 0L22 -11V12L0 23Z','none',0,warm?'#a75e31':'#2f5d97')+
 path('M0 -21L22 -11V12L0 23L-22 12V-11ZM-22 -11L0 0L22 -11M0 0V23',warm?'#fcd895':'#9bd2ff',1.4),s)
const grid=(x,y,n,m,d)=>at(x,y,
 row(Array.from({length:n+1}),(_,i)=>path('M'+i*d+' 0v'+m*d,'#344963',1))+
 row(Array.from({length:m+1}),(_,i)=>path('M0 '+i*d+'h'+n*d,'#344963',1)))
function add(name,h,drawing){
 diagrams.set(name,`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="${h}" style="display:block;background:${paper};font-family:'Yu Gothic UI',Meiryo,sans-serif">
  <defs><radialGradient id="ball" cx=".32" cy=".23" r=".79"><stop stop-color="#e6f6ff"/><stop offset=".4" stop-color="#76c2ff"/><stop offset="1" stop-color="#265394"/></radialGradient></defs>${drawing}</svg>`)
}

// C# — connect the exact token, index or input to its meaning.
add('first-line',174,
 rect(14,54,332,61,well)+code(54,92,'int',blue,26)+code(139,92,'coins',mint,26)+code(214,92,'=',dim,26)+code(255,92,'3',gold,26)+code(279,92,';',coral,26)+
 path('M54 63V42',blue)+txt(54,33,'整数',blue)+path('M139 106V128',mint)+txt(139,153,'変数名',mint)+
 path('M255 63V42',gold)+txt(255,33,'初期値',gold)+path('M279 106V128',coral)+txt(279,153,'文末',coral))
add('array-index',195,
 left(21,48,'番号',dim)+left(21,109,'値',dim)+
 row([0,3,5],(v,i)=>{
  const x=110+i*88,c=i===1?gold:ink
  return code(x,48,'['+i+']',c)+rect(x-38,65,76,63,i===1?'#453528':well,i===1?gold:edge)+code(x,106,v,c,30)
 })+code(161,171,'stageCosts[1]',ink,22)+arrow(252,165,276,165,gold)+code(305,173,'3',gold,25))
add('coin-loop',212,
 row([1,2,0,1,3,2],(v,i)=>{
  const x=84+46*i,c=i===5?dim:i===2?coral:gold
  return (i===5?code(x,48,v,dim):coin(x,42,v))+
   (i<5?arrow(x,69,x,96,c):path('M298 34l32 18',coral))+
   code(x,130,[1,3,3,4,5,'–'][i],i===4?mint:c,25)
 })+left(12,48,'入力',dim)+left(12,129,'合計',dim)+
 path('M176 142v12h-42',coral)+txt(111,186,'0 は飛ばす',coral)+
 path('M268 142v12',mint)+txt(266,186,'5 で終了',mint))
// Old downloads and drafts still reference this filename. The live example uses HTML.
add('error-location',185,
 left(20,34,'Player.cs(25,10)',gold,21)+left(20,65,'error CS1002: ; expected',dim)+
 rect(16,82,328,52,well)+code(46,116,25,dim)+path('M73 91v34')+
 code(155,116,'int n = 3',ink,24)+rect(216,91,20,36,'#463829',gold,2)+code(226,116,';',gold,24)+
 path('M226 128v28h-16',gold)+txt(125,164,'25 行目・10 列目',gold))

// Top views use X to the right and Z upwards.
add('garden-map',266,
 grid(62,23,8,8,27)+coin(116,158,'1')+coin(224,104,'2')+coin(170,50,'3')+
 ball(170,212)+left(196,219,'出発',blue)+
 arrow(306,85,306,31,mint,3)+txt(307,109,'W',mint,20)+txt(307,133,'+Z',mint)+
 arrow(279,212,337,212,blue,3)+txt(306,195,'D',blue,20)+txt(307,242,'+X',blue)+
 row([-3,-1,1,3],z=>txt(33,131-z*27+6,z,dim,16))+row([-2,0,2],x=>txt(170+27*x,260,x,dim,16)))
add('move-input',210,
 key(45,54,'W',mint)+key(45,148,'D',blue)+
 code(131,60,'move.y',mint)+code(131,154,'move.x',blue)+
 path('M18 101H174',edge,1)+grid(209,47,4,4,25)+
 arrow(234,122,234,51,mint,3)+arrow(234,122,305,122,blue,3)+ball(234,122)+
 txt(234,32,'+Z',mint,20)+txt(325,129,'+X',blue,20)+txt(260,184,'床を上から見る',dim,17))
add('local-forward',218,
 row([0,90],(deg,i)=>{
  const x=i?266:88
  return txt(x,32,'Y = '+deg+'°',ink,21)+disc(x,121,65,well,edge)+
   arrow(x,121,x,59,dim)+arrow(x,121,x+64,121,dim)+
   at(x,121,arrow(0,0,0,-51,mint,5)+path('M0 -20L17 17L0 11L-17 17Z',mint,2,green),1,deg)+
   txt(x-47,65,'+Z',dim,16)+txt(x+55,150,'+X',dim,16)+txt(x,207,i?'正面は右':'正面は上',mint)
 })+path('M177 15V200',edge,1))
add('feet-ray',222,
 row([0,1],i=>{
  const x=i?269:91,y=i?159:121
  return rect(x-30,19,60,67,'#234461',blue,24)+disc(x,86,5,gold)+txt(x+51,65,'Feet',gold,17)+path('M'+(x+46)+' 71v15h-37',gold,1.3)+
   arrow(x,92,x,141,gold,3)+txt(x-36,110,'0.15',gold,17)+
   rect(x-72,y,144,21,green,'none',0)+path('M'+(x-72)+' '+y+'h144',mint,3)+
   (i?'':disc(x,y,6,paper,mint,3)+txt(x,167,'Ground',dim))+
   txt(x,207,i?'届かない':'床に届く',i?ink:mint)
 })+path('M180 19V204',edge,1))
add('score-anchor',209,
 rect(29,35,301,146,well,edge)+rect(53,59,256,64,'#20374b',mint)+
 disc(29,35,6,gold)+path('M29 35H53V59',gold,2,'none','3 4')+disc(53,59,5,mint)+
 txt(128,28,'Anchor  (0, 1)',gold)+txt(135,81,'Pivot  (0, 1)',mint)+
 code(92,111,'0 / 3',ink,24)+left(51,159,'X  +30',gold,19)+left(198,159,'Y  −30',gold,19))
add('platform-points',214,
 left(17,33,'Hierarchy',dim)+path('M24 52V172M24 73H43M24 122H43M24 172H43')+
 left(51,80,'Platform',gold)+left(51,129,'Point A',blue)+left(51,179,'Point B',blue)+
 path('M151 18V196',edge,1)+arrow(184,66,326,66,gold)+arrow(326,85,184,85,gold)+
 path('M182 131H327',dim,2,'none','4 5')+rect(220,121,65,20,'#885938',gold,2)+
 row([182,327],(x,i)=>disc(x,131,7,paper,blue,3)+txt(x,171,i?'B':'A',blue,21)))

// Unity — compare the state of the object with the value being edited.
add('prefab-scope',236,
 left(17,35,'Scene',blue,20)+left(17,148,'Prefab',gold,20)+
 left(17,64,'位置',dim)+left(17,177,'色',dim)+path('M17 116H343',edge,1)+
 row([147,226,305],(x,i)=>cube(x,i===1?33:76,.9)+cube(x,174,.9,true))+
 rect(207,61,38,38,'none',edge,1)+arrow(226,88,226,60,blue)+
 path('M147 204v7h158v-7M226 204v7',gold))
const tree=path('M35 65V172M35 82H56M35 127H56M35 172H56')
add('unity-root',211,
 rect(15,13,330,46,'#233c46',mint)+folder(26,25,mint)+left(64,44,'MyGame',ink,21)+left(211,43,'ここを選ぶ',mint)+tree+
 row(['Assets','Packages','ProjectSettings'],(s,i)=>folder(64,72+i*45)+left(103,89+i*45,s)))
add('ci-path',209,
 left(18,34,'リポジトリ直下',ink,20)+
 path('M36 49V126M36 74h22M36 126h22M79 145v31h22')+
 folder(67,64,coral)+left(104,81,'Assets',coral)+left(189,81,'← 検査した先',coral)+
 folder(67,116)+left(104,133,'Roll-a-Ball')+
 folder(110,166,mint)+left(149,183,'Assets',mint)+left(219,183,'← 実際の場所',mint,17))
add('scene-parts',201,
 left(17,36,'Hierarchy',dim)+left(165,36,'Inspector',dim)+path('M144 16V183',edge,1)+
 rect(15,55,111,41,'#213b52',blue)+cube(36,75,.55)+left(56,81,'Player',blue)+arrow(125,75,156,75,mint)+
 row(['Transform','Mesh Renderer','Box Collider'],(s,i)=>bar(166,56+45*i,176,s,i===1?gold:ink)))
add('script-wire',194,
 rect(14,16,191,161,well,edge)+left(28,48,'Manager',blue,21)+path('M14 64H205')+
 left(28,95,'ReadTarget')+left(28,147,'Target',dim)+bar(94,122,97,'Cube',gold,'#3e3327')+
 cube(286,61,1.25,true)+txt(286,112,'Cube',gold,20)+
 path('M286 124v16h-67',gold)+arrow(219,140,196,140,gold)+txt(285,168,'X = 2',dim))
add('shared-data',216,
 code(180,39,'Gold',gold,25)+rect(60,53,240,47,well,edge)+
 left(79,83,'Points',dim)+code(184,84,'5')+arrow(203,76,234,76,mint)+code(259,84,'8',mint,24)+
 path('M180 100v22M89 122H271',mint)+row([89,271],x=>arrow(x,122,x,147,mint)+coin(x-19,177)+code(x+21,185,'8',mint,26)))
add('scene-cycle',218,
 txt(55,34,'Scene',dim)+txt(164,34,'ボタン',gold)+txt(286,34,'Destination',mint,17)+
 row(['Title','Game','Result'],(s,i)=>{
  const y=76+i*54
  return txt(55,y,s)+bar(121,y-25,86,['Start','Finish','Retry'][i],gold,'#382f24')+
   arrow(218,y-7,237,y-7,mint)+txt(286,y,['Game','Result','Title'][i],mint,19)
 }))
add('unity-events',240,
 left(18,34,'有効な状態で開始',dim)+
 code(56,75,'Awake',blue,19)+arrow(92,69,117,69,blue)+code(171,75,'OnEnable',blue,19)+
 arrow(224,69,250,69,blue)+code(290,75,'Start',blue,19)+
 path('M291 87v15H65',blue)+arrow(65,102,65,133,blue)+
 code(65,162,'Update',mint,20)+arrow(114,155,179,155,mint)+code(255,162,'LateUpdate',mint,20)+
 path('M255 176v18H65',mint)+arrow(65,194,65,178,mint)+txt(168,226,'次のフレーム',mint))
const tile=path('M0 0H60V60H0Z','none',0,'#805434')+
 path('M0 0H60V12H50V19H42V12H29V23H20V12H9V18H0Z','none',0,'#61c891')+
 path('M0 0H60V5H0Z','none',0,'#b9ed83')+rect(9,26,9,6,'#ae7c48','none',0)+rect(35,34,14,7,'#583927','none',0)+rect(21,47,9,6,'#b98451','none',0)
add('tile-scale',231,
 row([0,1],i=>{
  const x=i?267:93
  return txt(x,32,i?'16 PPU':'32 PPU',ink,21)+at(x-60,i?51:111,tile,i+1)+grid(x-60,51,2,2,60)+
   path('M'+(x-60)+' 180v6h'+(i?120:60)+'v-6',gold)+txt(x,217,i?'2 マス':'1 マス',gold,20)
 }))

// Git and file locations.
add('asset-exports',219,
 left(21,36,'編集用',dim)+left(194,36,'Unity に入れる',dim)+
 bar(15,55,116,'PSD',blue)+arrow(134,73,174,73,gold)+bar(179,55,165,'PNG',gold)+
 txt(150,107,'書き出し',gold,16)+arrow(72,100,72,155,blue)+
 left(210,123,'+  .meta',mint,19)+arrow(262,134,262,155,mint)+
 txt(77,188,'Google Drive',blue,19)+txt(262,188,'GitHub',mint,19))
const computer=(x,y)=>at(x,y,rect(-28,-21,56,38,well,blue,4)+path('M-34 22H34M-7 16h14',blue,3))
add('git-transfer',225,
 path('M147 78C119 77 120 43 143 44C146 6 203 7 209 41C244 39 244 79 216 78Z',mint,2,green)+txt(181,63,'GitHub',mint)+
 arrow(79,132,132,79,gold,3)+arrow(226,79,279,132,mint,3)+
 txt(60,91,'Push',gold,20)+txt(298,91,'Pull',mint,20)+
 computer(68,164)+computer(290,164)+code(68,168,'C1',gold,18)+code(290,168,'C1',mint,18)+
 txt(73,213,'自分の PC',blue)+txt(286,213,'相手の PC',blue)+
 path('M108 165h40',gold)+disc(148,165,6,gold)+txt(159,148,'Commit',gold))
add('git-branch',208,
 left(20,38,'master',blue,20)+path('M27 65H329',blue,3)+
 path('M62 65C102 65 96 141 135 141H224C266 141 253 65 298 65',mint,3)+
 row([62,298],x=>disc(x,65,9,paper,blue,3))+row([135,216],x=>disc(x,141,8,paper,mint,3))+
 txt(78,113,'分岐',dim)+txt(180,188,'feature/担当内容',mint)+txt(226,121,'PR',gold)+txt(282,38,'Merge',blue,20))
add('first-pr',231,
 left(22,37,'Issue',blue,20)+left(104,37,'ジャンプ操作を追記')+
 path('M43 52v103',edge)+disc(43,86,6,blue)+left(68,93,'README.md',dim,21)+
 rect(63,109,278,46,green)+left(78,139,'＋ Space でジャンプ',mint,20)+
 arrow(43,155,43,186,blue)+left(18,214,'PR',blue,21)+left(69,214,'変更はこの 1 行だけ？',ink,19))

add('case-build',257,
 row(['開始','移動','落下','再開'],(s,i)=>txt(145+i*57,36,s,gold))+
 row(['Editor','Windows','ブラウザー'],(s,i)=>{
  const y=75+i*57
  return left(12,y+6,s,ink,17)+path('M145 '+y+'h171',edge,2)+
   row([145,202,259,316],(x,j)=>{
    if(i===2&&j>1)return code(x,y+6,'–',dim)
    const error=i===2&&j===1
    return disc(x,y,14,error?'#482f30':green,error?coral:mint)+at(x,y,error?
     path('M-5 -5L5 5M-5 5L5 -5',coral,2.5):path('M-7 0L-2 5L7 -6',mint,2.5))
   })
 })+txt(180,239,'例　ブラウザーだけ移動できない',coral,18))
const island=(x,y,w)=>at(x,y,rect(0,0,w,29,'#704b36','none',2)+rect(0,0,w,9,'#6bc09a','none',2))
add('case-path',215,
 island(13,110,186)+island(269,110,79)+ball(53,96)+
 path('M153 110V36h37l-9 12 9 12h-37',gold,2,'#a46f30')+
 path('M73 96H216Q230 96 230 119V158',blue,2,'none','5 5')+
 arrow(230,145,230,166,blue)+txt(272,174,'落下',blue)+
 path('M218 178Q153 226 153 156',mint,3)+arrow(153,156,153,143,mint,3)+
 txt(115,183,'再開',mint)+left(16,46,'通過を記録',gold))
add('learning-roadmap',198,
 path('M43 136H317',edge,2)+
 cube(44,78)+code(135,86,'1+2',blue,22)+coin(225,78)+
 path('M301 101V54h34l-9 13 9 13h-34',mint,2,green)+
 row(['箱を置く','計算する','数える','クリア'],(s,i)=>{
  const x=44+i*90
  return disc(x,136,14,well,gold)+code(x,142,i+1,gold,17)+txt(x,181,s,ink,17)
 }))

async function exportDiagrams(){
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'msedge'})
 try{
  const page=await browser.newPage({viewport:{width:360,height:300},deviceScaleFactor:4})
  for(const [name,svg] of diagrams){
   await page.setContent('<!doctype html><meta charset="utf-8"><body style="margin:0">'+svg)
   const clipped=await page.evaluate(async()=>{
    await document.fonts.ready
    const frame=document.querySelector('svg').getBoundingClientRect()
    return [...document.querySelectorAll('text')].filter(node=>{
     const box=node.getBoundingClientRect()
     return box.left<0||box.top<0||box.right>frame.right||box.bottom>frame.bottom
    }).map(node=>node.textContent)
   })
   if(clipped.length)throw Error(name+' / '+clipped.join(', '))
   await page.locator('svg').screenshot({path:'docs/diagrams/'+name+'.png'})
  }
 }finally{await browser.close()}
}
exportDiagrams().catch(error=>{console.error(error);process.exitCode=1})
