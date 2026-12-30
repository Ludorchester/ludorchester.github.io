// Reading controls and typography for Stella
const num=n=>String(n).padStart(2,'0')
const star='<svg class="north" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C13 10 14 11 24 12C14 13 13 14 12 24C11 14 10 13 0 12C10 11 11 10 12 0Z" fill="currentColor"/></svg>'
function orbitBadge(i){
 return '<div class="insignia" aria-hidden="true"><svg viewBox="0 0 470 200" fill="none" stroke="currentColor"><g stroke-width=".72" opacity=".5"><path d="M0 150Q89 130 159 64T357 30T470 60 M0 40Q170 36 235 130T470 124"/><ellipse cx="260" cy="100" rx="185" ry="67" transform="rotate(-19 260 100)"/><ellipse cx="260" cy="100" rx="153" ry="38" transform="rotate(20 260 100)" stroke-dasharray="1 4"/><circle cx="260" cy="100" r="96" stroke-dasharray="2 5"/><path d="M50 99H464M260 0V200"/></g>'+Array.from({length:72},(_,j)=>'<circle cx="'+(j*79%470)+'" cy="'+((j*j*67+19*j)%195)+'" r="'+(j%3*.37+.35)+'" stroke="none" fill="currentColor" opacity="'+(.23+j%5*.13)+'"/>').join('')+'</svg>'+crest(i)+star+star+star+'</div>'
}
function dressArticle(art,k){
 const item=library[k],i=item.cat,via=guideNav(k),back=via?.i??i
 // A named figure doubles as a link directly to the illustrated example.
 for(const a of all('figure > figcaption > a[name^="git-"]',art)){
  const kind=a.name==='git-flow'?'gitflow':a.name
  if(kind==='gitflow'||stellaGit.supports(kind))a.closest('figure').dataset.motion=kind
 }
 const gloss=$('details',art)
 if(gloss&&$('summary',gloss)?.textContent.includes('用語の意味を確認')){
  gloss.classList.add('lexicon')
  const items=all('li',gloss)
  $('summary',gloss).innerHTML=ic('book')+'<strong>用語の意味を確認する</strong><span>'+items.length+'語</span>'+ic('right')
  items.forEach(li=>{
   const term=$('strong',li)
   if(!term)return
   term.remove()
   const def=li.textContent.trim()
   li.replaceChildren(term,document.createElement('span'))
   li.lastElementChild.textContent=def
  })
 }
 const origin=originInfo()
 // Keep one next step. A detour returns to the current exercise first.
 const end=art.lastElementChild
 const nextLink=end?.matches('p')&&end.textContent.startsWith('次に試す')?$('a[href]',end):null
 if(nextLink||end?.matches('p')&&end.childElementCount===1&&end.firstElementChild.matches('a[href="#Home"]')&&end.textContent.trim()===end.firstElementChild.textContent)end.remove()
 const heads=all('h2,h3',art)
 let toc=heads.map((x,j)=>{
  const id=x.querySelector('a[name]')?.name||'topic'+j
  x.id=id
  let label=x.textContent.trim(), step=label.match(/^(\d{1,2})(?:\.\s+|　+)/)
  if(k==='Learning-Roadmap'&&x.tagName==='H2')label=label.split('　')[0]
  if(x.tagName==='H3'&&step)label=label.slice(step[0].length)
  if(x.tagName==='H2'){
   if(step&&x.firstChild.nodeType===3){
    x.firstChild.textContent=x.firstChild.textContent.slice(step[0].length)
    label=x.textContent.trim()
   }else step=null
   const body=document.createElement('span')
   body.append(...x.childNodes)
   x.append(body)
   x.insertAdjacentHTML('afterbegin','<span class="chapter">'+(step?num(step[1]):star)+'</span>')
  }
  return link((via?guideUrl(back,k):k)+'/'+encodeURIComponent(id),'<span class="node">'+star+'</span>'+(step?'<b>'+num(step[1])+'</b>':'')+'<span>'+esc(label)+'</span>',x.tagName==='H3'?'indent':'')
 }).join('')
 // A guide can open a chapter below the page title.
 if(via)for(const [slug,label] of steps(back)){
  const [page,part]=slug.split('/')
  if(page!==k||!part)continue
  const heading=heads.find(h=>h.id===part)
  if(heading)(heading.querySelector(':scope > .chapter + span')||heading).insertAdjacentHTML('afterbegin','<small class="step-label">'+esc(label)+'</small>')
 }
 const next=via?via.next:nextLink?link(nextLink.getAttribute('href').slice(1),'次に試す　'+esc(nextLink.textContent)+ic('arrow')):''
 const footer=origin?resumeControl(origin):link('s'+back,ic('back')+(via?'分野ガイドに戻る':'記事一覧'))+next
 const sectionNav='<div class="readbar">'+link('s'+back,ic('back')+groups[back])+'<div class="reader-tools"><button data-size="-1" title="文字を小さく">A−</button><button data-size="1" title="文字を大きく">A＋</button>'+saveBtn(k)+'</div></div>'
 const articleTitle=esc(item.title).split(/　|(?<=[ぁ-龠]) (?=[ぁ-龠])/u).map(t=>'<span>'+t+'</span>').join('<wbr><span class="subtitle-gap"> </span>')
 const entryLabel=via?.label||item.label
 const caption=entryLabel===item.title?'':'<div class="entry-label">'+esc(entryLabel)+'</div>'
 const banner='<div class="heading-plate">'+orbitBadge(i)+'<div class="eyeline">'+star+en[i]+'<i></i></div>'+caption+'<h1>'+articleTitle+'</h1></div>'
 const heading=ic('list')+'このページの目次'
 const mobile=toc?'<details class="excerpt"><summary>'+heading+ic('right')+'</summary><nav>'+toc+'</nav></details>':''
 const editUrl='https://github.com/Ludorchester/ludorchester.github.io/edit/main/articles/'+encodeURIComponent(k)+'.html'
 const contribution=`<div class="contribute">
   <button type="button" data-suggest aria-haspopup="dialog">この記事の修正を提案</button>
   <span>本文を選んでヘッダーの「要望・バグ報告」を押すと、選んだ箇所を引用できます。</span>
   <details>
     <summary>自分で原稿を編集する</summary>
     <a href="editor/?article=${encodeURIComponent(k)}">Stella Editor でこの記事を開く →</a>
     <p>GitHub 上で直接編集する場合は、HTML のタグを残して文章を直します。<br>
     変更は新しいブランチに保存し、プルリクエスト（変更の確認依頼）を作ってください。<br>
     公開用データの更新は担当者が確認します。</p>
     <a href="${editUrl}" target="_blank" rel="noopener noreferrer">GitHub でこの記事を編集 ↗</a>
   </details>
 </div>`
 return sectionNav+banner+mobile+'<div class="reading"><div class="column"><article></article>'+contribution+'<div class="next">'+footer+'</div></div>'+(toc?'<aside class="toc"><small>'+heading+'</small><nav>'+toc+'</nav><button data-up="1">先頭に戻る <span>↑</span></button></aside>':'')+'</div>'
}
function paintLine(line){
 const re=/(\/\/.*|\$?@"(?:[^"]|"")*"|\$?"(?:\\.|[^"\\])*"|'.'|\b\d+(?:\.\d+)?[fF]?\b|[A-Za-z_]\w*)/g
 let html='',last=0
 for(const m of line.matchAll(re)){
  const s=m[0]
  const kind=s.startsWith('//')?'comment':/^[$@"']/.test(s)?'string':/^\d/.test(s)?'number':/^(using|new|class|public|private|protected|static|const|sealed|enum|if|else|foreach|for|in|return|continue|break|switch|case|default|true|false|null|this|out|ref|yield|readonly|override|as|is|while|var|try|catch)$/.test(s)?'keyword':/^\s*\(/.test(line.slice(m.index+s.length))?'fn':/^(int|uint|float|string|double|bool|void|char|[A-Z]\w*)$/.test(s)?'type':''
  html+=esc(line.slice(last,m.index))+(kind?'<span class="syn-'+kind+'">'+esc(s)+'</span>':esc(s))
  last=m.index+s.length
 }
 return html+esc(line.slice(last))
}
function decorateCode(el){
 const code=$('code',el);if(!code)return
 const source=code.textContent
 const cs=code.classList.contains('language-csharp')
 const languages={markdown:'Markdown',javascript:'JavaScript',html:'HTML',css:'CSS'}
 const type=Object.keys(languages).find(key=>code.classList.contains('language-'+key))
 const label=cs?'C#':type?languages[type]:'Text'
 const filename=cs?source.match(/\bclass\s+(\w+)\s*:\s*(MonoBehaviour|ScriptableObject)/)?.[1]:null
 const wrap=document.createElement('section');wrap.className='listing'
 wrap.innerHTML='<div class="codebar"><strong>'+label+'</strong><span>'+(filename?esc(filename)+'.cs':cs?'コード例':'')+'</span><button data-fold="1" title="長い行を折り返す" aria-label="長い行を折り返す" aria-pressed="false"><svg class="ic" viewBox="0 0 24 24"><path d="M3 5h18M3 11h14a4 4 0 0 1 0 8h-6m3-3-3 3 3 3M3 17h4"/></svg></button><button data-copy="1" aria-label="コードをコピー">'+ic('copy')+'<span>コピー</span></button></div>'
 el.before(wrap);wrap.append(el)
 const lines=source.split('\n')
 if(lines.at(-1)==='')lines.pop()
 code.innerHTML=lines.map((line,i)=>'<span class="source-line" data-line="'+(i+1)+'">'+(cs?paintLine(line):esc(line))+'</span>').join('\n')+(source.endsWith('\n')?'\n':'')
 if(innerWidth<=650){wrap.classList.add('wrapped');$('[data-fold]',wrap).setAttribute('aria-pressed','true')}
}
function bindReading(){
 let last=-1,scheduled=false,heads=[]
 function update(){
  scheduled=false
  if(!heads.length)return
  const threshold=$('header').offsetHeight+($('.excerpt')?.offsetHeight?84:56)
  let index=0
  for(let i=0;i<heads.length;i++){
   const box=heads[i].getBoundingClientRect()
   if(box.top>threshold)break
   if(box.height)index=i
  }
  if(scrollY>50&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)index=heads.length-1
  if(index===last)return
  last=index
  for(const nav of all('.toc nav,.excerpt nav')){
   const links=all('a',nav)
   links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
   const now=links[index]
   if(now&&nav.offsetHeight&&nav.closest('.toc')){
    const box=now.getBoundingClientRect(),rect=nav.getBoundingClientRect()
    if(box.top<rect.top||box.bottom>rect.bottom)nav.scrollTop+=box.top-rect.top-rect.height/3
   }
  }
 }
 const schedule=()=>{if(!scheduled&&$('article')){scheduled=true;requestAnimationFrame(update)}}
 document.addEventListener('pageready',()=>{last=-1;heads=all('article h2,article h3');schedule()})
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 document.addEventListener('toggle',schedule,true)
 document.addEventListener('click',e=>{
  const fold=e.target.closest('[data-fold]')
  if(fold)fold.setAttribute('aria-pressed',fold.closest('.listing').classList.toggle('wrapped'))
  if(e.target.closest('[data-up]'))scrollTo({top:0,behavior:document.body.classList.contains('still')?'instant':'smooth'})
  if(e.target.closest('.excerpt a'))$('.excerpt').open=false
  schedule()
 })
 document.addEventListener('keydown',e=>{if(e.target.matches('mark')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showTip(e.target)}})
 document.addEventListener('focusout',e=>{if(e.target===term)hideTip()})
}
