// 星の索引 — initialise once the reader has loaded the Wiki and its section data.
window.stellaIndex = function () {
  const feedback = document.getElementById('fb-open')
  const order = homeOrder
  const searchOrder = order.flatMap(i=>[i,...childSections(i)])

  function randomSource(seed) {
    return () => {
      seed = (Math.imul(1664525,seed) + 1013904223) >>> 0
      return seed / 4294967296
    }
  }

  // Engraved astronomical dials, using the Wiki’s section symbols.
  const repeat = (n,fn) => Array.from({length:n}, (_,i)=>fn(i)).join('')
  function seal(i) {
    const rnd = randomSource(170+i)
    const lines = repeat(60,k => '<path transform="rotate('+k*6+')" d="M0 -87v'+(k%5 ? 2.4 : 7)+'"/>')
    const dots = repeat(60,() => '<circle cx="'+(rnd()*208-104).toFixed(1)+'" cy="'+(rnd()*208-104).toFixed(1)+'" r="'+(.25+rnd()**3*1.25).toFixed(2)+'"/>')
    const star = '<path d="M0-9Q.6-.7 7 0Q.6.7 0 9Q-.6.7-7 0Q-.6-.7 0-9Z"/>'
    return '<svg class="engraving" viewBox="-112 -112 224 224" fill="none" stroke="currentColor" aria-hidden="true">' +
      '<g fill="currentColor" opacity=".65" stroke="none">'+dots+'</g>' +
      '<g class="wheel" stroke-width=".85" opacity=".74">'+lines+
      '<circle r="89"/><circle r="76" opacity=".44"/><circle r="55" stroke-dasharray="1 5"/>' +
      '<g transform="rotate('+(-24-i*4)+')"><ellipse rx="110" ry="63"/><circle cx="-110" r="3" fill="currentColor"/>' +
      '<circle cx="110" r="2" fill="currentColor"/></g></g><g class="sigil" transform="translate(-46 -46)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+
      symbols[i]+'</g><g fill="currentColor" stroke="none"><g transform="translate(60 -66)">'+star+'</g><g transform="translate(-72 52) scale(.75)">'+star+'</g></g></svg>'
  }

  // One short, interruptible sweep connects the index to its detail view.
  // The SVG and the moving star share the same coordinates, in viewport pixels.
  const indexPassage = (() => {
    let particles, hold
    const beat = 320
    const active = new Set()
    const reduced = matchMedia('(prefers-reduced-motion:reduce)')
    const canPlay = () => !document.hidden && !document.body.classList.contains('still') &&
      !reduced.matches && typeof Element.prototype.animate==='function'
    const ease = 'cubic-bezier(.2,.76,.25,1)'
    // Acknowledge the click, keeping the current surface visible for one beat.
    function settle(proceed) {
      if (!hold) return
      const {source,timer,action} = hold
      hold = null
      clearTimeout(timer)
      source?.classList.remove('passage-selected')
      if (proceed) action()
    }
    function afterBeat(source,action) {
      settle(false)
      if (!canPlay()) return action()
      source?.classList.add('passage-selected')
      const timer = setTimeout(()=>settle(true),beat)
      hold = {source,timer,action}
    }
    function cancelSelection() {
      settle(false)
      clear()
    }
    function clear() {
      particles?.remove()
      particles = null
      for (const movement of active) movement.cancel()
      active.clear()
    }
    function play(node,frames,ms,delay=0,easing=ease) {
      const animation = node.animate(frames,{duration:ms,delay,fill:'backwards',easing})
      active.add(animation)
      const finish = () => active.delete(animation)
      animation.finished.then(finish,finish)
      return animation
    }

    function light(curve,color,duration) {
      const layer = particles = document.createElement('div')
      layer.className = 'index-light'
      layer.setAttribute('aria-hidden','true')
      layer.style.color = color
      const strands = [0,1,-1,2,-2].map((n,i)=>
        '<path d="'+curve(n)+'" pathLength="1" opacity="'+[1,.6,.5,.32,.24][i]+'"/>').join('')
      layer.innerHTML = '<svg width="100%" height="100%" fill="none" stroke="currentColor" stroke-linecap="round">'+strands+'</svg><i></i>'
      document.body.append(layer)
      const travel = 'cubic-bezier(.27,.52,.52,1)'
      for (const [i,path] of Array.from(layer.querySelectorAll('path')).entries()) {
        const length = .24+.039*i
        path.style.strokeDasharray = length+' 2'
        path.style.strokeDashoffset = '-1'
        play(path,[
          {strokeDashoffset:length,easing:travel},
          {strokeDashoffset:length-1,offset:duration/(duration+105)},
          {strokeDashoffset:-1}
        ],duration+105,8*i,'linear')
      }
      const star = layer.querySelector('i')
      star.style.offsetPath = 'path("'+curve(0)+'")'
      star.style.offsetDistance = '100%'
      play(star,[{offsetDistance:'0%'},{offsetDistance:'100%'}],duration,0,travel)
      // Transform the star in its own coordinates, so the pulse never scales its path.
      const twinkle = play(star,[{opacity:0,transform:'scale(.35)'}, {opacity:1,transform:'scale(1)',offset:.18},
        {opacity:1,transform:'scale(.76)',offset:.72},{opacity:0,transform:'scale(1.65)'}],duration+120,0,'linear')
      const remove = () => { layer.remove(); if (particles===layer) particles=null }
      twinkle.finished.then(remove,remove)
    }

    function subject(pages,source,tone) {
      clear()
      if (!canPlay()) return
      const art = pages.querySelector('.engraving')
      const end = art.getBoundingClientRect()
      const block = art.parentElement.getBoundingClientRect()
      const tx = end.x + end.width*.5, ty = end.y+end.height*.5
      const x = source.x + source.width*.5, y = source.y + source.height*.5
      const join = block.left - 18, bottom = block.bottom - 4
      if (block.top < innerHeight && block.bottom>0) {
        if (matchMedia('(max-width:760px)').matches) {
          const start = block.left + 12
          light(n=>'M'+start+' '+bottom+' Q'+(tx-55)+' '+(bottom-12*n)+' '+tx+' '+ty,tone,390)
        } else {
          // Run below the selected label, up the gutter and along the card edge.
          const sy = y+20
          light(n=>'M'+x+' '+y+
            ' C'+(x+15)+' '+(sy+9*n)+' '+(join-60)+' '+(sy-5*n)+' '+(join-25)+' '+sy+
            ' C'+(join+8*n)+' '+sy+' '+(join-8*n)+' '+bottom+' '+(join+40)+' '+bottom+
            ' C'+(join+150)+' '+(bottom+9*n)+' '+(tx-45)+' '+(bottom-14*n)+' '+tx+' '+ty,tone,510)
        }
      }
      play(pages.querySelector('.wheel'),[{transform:'rotate(-32deg)'},{transform:'rotate(0)'}],690)
      play(pages.querySelector('.subject-card > div'),[{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],240)
      for (const [i,row] of Array.from(pages.querySelectorAll('.page-row')).slice(0,5).entries()) {
        play(row,[{opacity:.22,transform:'translateY(7px)'},{opacity:1,transform:'none'}],265,i*27)
      }
    }

    addEventListener('hashchange',cancelSelection)
    addEventListener('pagehide',cancelSelection)
    addEventListener('resize',clear,{passive:true})
    function finish() {
      settle(true)
      clear()
    }
    document.addEventListener('visibilitychange',finish)
    reduced.addEventListener('change',finish)
    document.addEventListener('click',e=>{ if (e.target.closest('#motion')) finish() })
    return {subject,afterBeat,cancelSelection}
  })()

  function icon(i) {
    return '<svg viewBox="0 0 92 92" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+symbols[i]+'</svg>'
  }

  const status = document.createElement('div')
  status.className = 'saved-status'
  status.setAttribute('role','status')
  document.body.append(status)
  let toast
  function savedCount() {
    const savedLink = $('.saved')
    savedLink.setAttribute('aria-label','保存した記事 '+saved.length+'件')
    savedLink.dataset.saved = saved.length || ''
  }
  function setupHeader() {
    const tools = $('.tools')
    $('.brand').setAttribute('aria-label','Ludorchester ホーム')
    $('.searchBtn').setAttribute('aria-label','記事を検索')
    $('.nav').insertAdjacentHTML('beforeend',link('astrarium','Astrarium',route === 'astrarium' ? 'here' : ''))
    $('.nav').insertAdjacentHTML('beforeend',link('updates','更新履歴',route === 'updates' ? 'here' : ''))
    $('.nav .here')?.setAttribute('aria-current','page')
    if (route === 'saved') $('.saved').setAttribute('aria-current','page')
    feedback.title = '要望・バグ報告'
    feedback.setAttribute('aria-label',feedback.title)
    tools.append(feedback)
    tools.insertAdjacentHTML('beforeend',
      '<button class="open-menu" popovertarget="small-nav" aria-label="メニュー">'+ic('list')+'</button>')
    const menu = document.createElement('nav')
    menu.id = 'small-nav'
    menu.popover = 'auto'
    menu.innerHTML = $('.nav').innerHTML + link('editor','記事を書く')
    menu.onclick = () => menu.hidePopover()
    $('header').append(menu)
    savedCount()
    sizeHeader()
  }
  function sizeHeader() {
    document.documentElement.style.setProperty('--bar-height',$('header').offsetHeight+'px')
  }
  addEventListener('resize',sizeHeader,{passive:true})
  function news() {
    const latest = updates[0]
    return latest ? '<aside class="bulletin" aria-label="最新のお知らせ">'+link('updates/'+latest.id,
      '<time>'+esc(latest.date.replaceAll('-','.'))+'</time><span>'+esc(latest.title)+'</span>'+ic('right'))+'</aside>' : ''
  }

  // Read the same data as the Wiki. No cover, route or article lists to maintain.
  const pinIcon = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3l6 6-2 1-4 3-1 5-8-8 5-1 3-4ZM10 14l-7 7"/></svg>'
  const lens = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M6 12h12M10 17h4"/></svg>'
  const shelfKey = 'Ludo-pinned'
  const pinned = new Set()
  try {
    const savedPins = JSON.parse(localStorage.getItem(shelfKey))
    if (Array.isArray(savedPins)) savedPins.forEach(id => pinned.add(id))
  } catch {}
  const isPinned = i => pinned.has(ids[i])
  const catalog = buildCatalog()
  let selected, termFilter = '', detailOpen = false
  function buildCatalog() {
    return sections.map((section,i)=>({
      articles:category(i),
      terms:[section.name,en[i],section.id,descriptions[i],...(section.aliases||[])].map(compact)
    }))
  }
  function matching(query,allGuides=false) {
    const words = queryTerms(query)
    if (!words.length) return order
    return (allGuides?searchOrder:order).filter(i => {
      const terms=allGuides?catalog[i].terms:[...catalog[i].terms,...childSections(i).flatMap(j=>catalog[j].terms),...shortcuts.filter(x=>x.i===i).flatMap(x=>x.terms)]
      return words.every(w=>terms.some(key=>key.includes(w)))
    })
  }
  function pinLabel(i) {
    const text = isPinned(i) ? 'の固定を解除' : 'を先頭に固定'
    return groups[i]+text
  }
  function pin(i) {
    return '<button class="pin" data-pin="'+i+'" title="'+esc(pinLabel(i))+'" aria-label="'+esc(pinLabel(i))+'" aria-pressed="'+isPinned(i)+'">'+pinIcon+'</button>'
  }
  function countText(i) {
    const count = catalog[i].articles.length
    if (count) return count+' 記事'
    return steps(i).length ? '参考記事' : '準備中'
  }

  // The original reader manages the query, filtering and search history.
  // A single native selector replaces an increasingly long strip of category chips.
  function addSearchTools(root) {
    const chips = $('.chips',root)
    let picker = $('select',chips)
    if (!picker) {
      picker = document.createElement('select')
      picker.setAttribute('aria-label','記事を分野で絞り込む')
      picker.add(new Option('すべての分野','-1'))
      for (const i of searchOrder) picker.add(new Option(groups[i],i))
      picker.onchange = () => {
        filter = Number(picker.value)
        sync()
      }
      chips.replaceChildren(picker)
    }
    picker.value = String(filter)
    const input = $('input[type=search]',root)
    input.placeholder = '分野・記事・操作名を検索'
    input.setAttribute('aria-label',input.placeholder)
    if (!q.trim() || filter !== -1) return
    const hits = matching(q,true)
    if (!hits.length) return
    const matches = $('.matches',root)
    const rows = hits.map(i=>link('s'+i, icon(i)+'<span>'+matchedTitle(groups[i])+'</span>'+ic('right'))).join('')
    if (!$('.row,.lookup-hits',matches)) {
      const related = [...new Set(hits.flatMap(i => catalog[i].articles))]
      matches.innerHTML = related.length ? list('分野の記事',related) : ''
    }
    const direct = $('.lookup-hits',matches)
    ;(direct||matches).insertAdjacentHTML(direct?'afterend':'afterbegin','<section class="topic-hits"><h2>分野</h2><div>'+rows+'</div></section>')
  }
  function indexSubject(i) {
    return '<div class="index-item" data-subject="'+i+'" style="--tone:'+colors[i]+'">'+
      '<button class="pick" data-pick="'+i+'" aria-controls="subject-pages">'+icon(i)+
      '<span>'+esc(groups[i])+'</span><small>'+countText(i)+'</small></button>'+pin(i)+'</div>'
  }
  function showSubject(i) {
    selected = i
    for (const el of all('[data-pick]')) el.setAttribute('aria-pressed',Number(el.dataset.pick)===i)
    const pages = $('#subject-pages')
    pages.style.setProperty('--tone',colors[i])
    const list = catalog[i].articles
    const rowFor = (key,n)=> {
      const item = library[key]
      const desc = item.label===item.title ? '' : '<p>'+esc(item.title)+'</p>'
      return '<div class="page-row">'+link(key,'<small>'+num(n+1)+'</small><div><h3>'+esc(item.label)+'</h3>'+desc+'</div>')+saveBtn(key)+'</div>'
    }
    const sets = list.length>8 ? topicSets(i) : []
    const rows = sets.length ? sets.map(([label,items])=>
      '<details class="subject"><summary>'+ic('right')+'<b>'+esc(label)+'</b><span>'+items.length+' 記事</span></summary>'+
      items.map(rowFor).join('')+'</details>') : list.length ? list.map(rowFor) : steps(i).map(([slug,title,note],n)=>
      '<div class="page-row">'+link(guideUrl(i,slug),'<small>'+num(n+1)+'</small><div><h3>'+esc(title)+'</h3><p>'+esc(note)+'</p></div>'+ic('right'))+'</div>')
    pages.innerHTML = '<button class="back-index">'+ic('back')+'分野一覧</button><div class="subject-card"><div><small>'+esc(en[i])+'</small>'+
      '<h2 aria-live="polite">'+esc(groups[i])+'</h2><p>'+esc(descriptions[i])+'</p>'+
      link('s'+i,'分野ガイドを開く'+ic('arrow'))+'</div>'+seal(i)+'</div>'+childCards(i)+operationIndex(i,true)+
      '<div class="pages-head"><strong>'+(sets.length ? '目的別に探す' : list.length ? '記事一覧' : '参考記事')+'</strong><span>'+(list.length||rows.length)+' 件</span></div>'+rows.join('')
    $('.back-index',pages).onclick = e => indexPassage.afterBeat(e.currentTarget,()=>{
      clearSnapshot()
      detailOpen = false
      $('.index-layout').classList.remove('showing-pages')
      const pick = $('.pick[aria-pressed=true]')
      pick.focus({preventScroll:true})
      // Keep the current row clear of the sticky filter.
      pick.parentElement.scrollIntoView({block:'nearest'})
    })
  }

  function contributionGuides() {
    const shortcuts = [
      ['Wiki-Writing','記事の書き方','下書きから掲載依頼まで',
        '<path d="M12 51 39 24M18 45C19 28 31 14 52 11c-1 8-4 14-8 19l-9 2 5 2c-6 6-13 10-22 11ZM15 53h24"/>'],
      ['Wiki-Feedback','修正・加筆の頼み方','気になる箇所を引用して伝える',
        '<path d="M40 36H25l-10 8v-8h-1a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5ZM18 22h18M18 28h10M51 25a5 5 0 0 1 4 5v11a5 5 0 0 1-5 5h-1v7l-9-7H26"/>']
    ]
    return '<nav class="wiki-guides" aria-label="Wiki への参加方法">'+shortcuts.map(([slug,title,note,art])=>
      link(slug,'<svg class="guide-sign" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" stroke-width=".65" opacity=".45"/>'+
        art+'<path stroke="none" fill="currentColor" d="M12 5q.5 6 6 6-5.5 0-6 6-.5-6-6-6 5.5 0 6-6M55 42q.5 8 8 8-7.5 0-8 8-.5-8-8-8 7.5 0 8-8"/></svg>'+
        '<span><strong>'+title+'</strong><small>'+note+'</small></span>'+ic('arrow'))
    ).join('')+'</nav>'
  }
  function homeCatalog(main) {
    const field = $('.sky input',main)
    field.setAttribute('aria-haspopup','dialog')
    field.setAttribute('aria-label','分野・記事・操作名を検索')
    const items = order.map(indexSubject).join('')
    const content = '<div class="index-layout"><div class="index-list">'+items+'</div><section id="subject-pages" tabindex="-1"></section></div>'
    main.insertAdjacentHTML('beforeend',
      contributionGuides()+'<section class="catalog"><div class="catalog-head"><div class="catalog-title">'+star+
      '<h2>分野から探す</h2><span class="total" role="status"></span>'+link('astrarium',ic('spark')+'Astrarium','tree-shortcut')+'</div>'+
      '<div class="catalog-tools"><label class="refine">'+lens+
      '<input type="text" aria-label="分野を絞り込む" placeholder="分野を絞り込む" autocomplete="off"></label>'+
      '<button class="clear-refine" aria-label="絞り込みを解除" hidden>'+ic('close')+'</button>'+
      link('all','全'+keys.length+'記事'+ic('right'))+'</div></div>'+content+
      '<div class="empty-subjects" hidden><p>該当する分野がありません。</p><button>絞り込みを解除</button></div></section>'+news())
    const panel = $('.catalog')
    const bar = $('.catalog-head')
    catalogScroll = new AbortController()
    const dock = () => {
      const threshold = $('header').offsetHeight
      bar.classList.toggle('docked',panel.getBoundingClientRect().top <= threshold)
    }
    // Keep a docked filter reachable with no results. Count the news and footer
    // towards the viewport height so we only reserve the missing space.
    const fit = () => {
      const tail = $('#credits').getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom
      panel.style.setProperty('--catalog-tail',tail+'px')
      dock()
    }
    window.addEventListener('scroll',dock,{signal:catalogScroll.signal,passive:true})
    window.addEventListener('resize',fit,{signal:catalogScroll.signal})
    fit()
    const group = $('.index-list')
    const input = $('.refine input')
    const nodes = new Map(all('[data-subject]',group).map(el=>[Number(el.dataset.subject),el]))
    function arrange() {
      const sorted = [...order].sort((a,b)=>Number(isPinned(b))-Number(isPinned(a)))
      for (const i of sorted) group.append(nodes.get(i))
    }
    function update() {
      termFilter = input.value
      const visible = new Set(matching(termFilter))
      for (const [i,el] of nodes) el.hidden = !visible.has(i)
      const total = visible.size
      $('.total').textContent = (termFilter ? total+' / '+order.length : total)+' 分野'
      $('.empty-subjects').hidden = total>0
      $('.clear-refine').hidden = !termFilter
      group.parentElement.classList.toggle('no-subjects',!total)
      if (total && (!visible.has(selected) || !$('.subject-card'))) {
        const visibleIds = [...visible]
        const first = visibleIds.find(isPinned) ?? visibleIds.sort((a,b)=>catalog[b].articles.length-catalog[a].articles.length)[0]
        showSubject(visible.has(selected) ? selected : first)
      }
    }
    function applyFilter(event) {
      if (event && (event.isComposing || input.value===termFilter)) return
      indexPassage.cancelSelection()
      clearSnapshot()
      // Reveal the first result under the sticky bar without undocking it.
      const offset = Math.ceil(panel.getBoundingClientRect().top - bar.getBoundingClientRect().top)
      if (offset<0) window.scrollBy({top:offset,behavior:'instant'})
      detailOpen = false
      $('.index-layout').classList.remove('showing-pages')
      group.scrollTop = 0
      update()
    }
    function reset() {
      input.value=''
      applyFilter()
      input.focus({preventScroll:true})
    }
    input.oninput = applyFilter
    input.addEventListener('compositionend',applyFilter)
    input.onkeydown = e=>{
      if (e.isComposing || e.keyCode===229) return
      if (e.key==='Escape') reset()
      if (e.key==='Enter') $('[data-subject]:not([hidden]) .pick',group)?.click()
    }
    $('.empty-subjects button').onclick = $('.clear-refine').onclick = reset
    $('.index-layout').classList.toggle('showing-pages',detailOpen)
    input.value = termFilter
    arrange()
    update()
    panel.onclick = e=>{
      const pinButton = e.target.closest('[data-pin]')
      if (pinButton) {
        const i = Number(pinButton.dataset.pin)
        if (isPinned(i)) pinned.delete(ids[i])
        else pinned.add(ids[i])
        try { localStorage.setItem(shelfKey,JSON.stringify([...pinned])) } catch {}
        pinButton.setAttribute('aria-pressed',isPinned(i))
        pinButton.title = pinLabel(i)
        pinButton.setAttribute('aria-label',pinButton.title)
        arrange()
        pinButton.focus({preventScroll:true})
        pinButton.scrollIntoView({block:'nearest'})
        return
      }
      const pick = e.target.closest('[data-pick]')
      if (!pick) return
      indexPassage.afterBeat(pick,()=>{
        clearSnapshot()
        const i = Number(pick.dataset.pick)
        showSubject(i)
        const pages = $('#subject-pages')
        if (matchMedia('(max-width:760px)').matches) {
          detailOpen = true
          $('.index-layout').classList.add('showing-pages')
        }
        const top = pages.getBoundingClientRect().top
        if (top < $('header').offsetHeight + bar.offsetHeight || (detailOpen && top > innerHeight*.45)) {
          pages.scrollIntoView({block:'start',behavior:'instant'})
        }
        indexPassage.subject(pages, $('svg',pick).getBoundingClientRect(),colors[i])
        if (!e.detail) pages.focus({preventScroll:true})
      })
    }
  }

  // Branches follow the rendered step centers, even in the vertical layout.
  let trackSize, catalogScroll
  function connectSteps(list) {
    const points = all('.waypoint',list)
    if (points.length < 2) return
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('aria-hidden','true')
    svg.classList.add('connections')
    list.parentNode.insertBefore(svg,list)
    const guide = $('.guide')
    let selected = 0
    function draw() {
      const frame = guide.getBoundingClientRect()
      const box = list.getBoundingClientRect()
      svg.style.left = box.left-frame.left+'px'
      svg.style.top = box.top-frame.top+'px'
      svg.setAttribute('width',box.width)
      svg.setAttribute('height',box.height)
      const centers = points.map(p=>{
        const b = p.getBoundingClientRect()
        return [b.left-box.left+b.width/2,b.top-box.top+b.height/2]
      })
      svg.innerHTML = centers.slice(1).map(([x,y],i)=>{
        const [u,v] = centers[i]
        const path = Math.abs(y-v) < 2 ? 'M'+u+' '+v+' C'+(u+60)+' '+(v-22)+' '+(x-60)+' '+(y+22)+' '+x+' '+y :
          'M'+u+' '+v+' C'+(u-18)+' '+(v+32)+' '+(x+18)+' '+(y-32)+' '+x+' '+y
        return '<path d="'+path+'" pathLength="1"/>'
      }).join('')
      highlight(selected)
    }
    function highlight(n) {
      selected = n
      all('path',svg).forEach((p,i)=>p.classList.toggle('traced',i<n))
      points.forEach((p,i)=>p.classList.toggle('traced',i<=n))
    }
    points.forEach((p,i)=>{
      p.parentElement.onpointerenter = () => highlight(i)
      p.parentElement.onfocus = () => highlight(i)
    })
    list.onpointerleave = () => highlight(0)
    list.onfocusout = e => { if (!list.contains(e.relatedTarget)) highlight(0) }
    trackSize = new ResizeObserver(draw)
    trackSize.observe(guide)
    trackSize.observe(list)
    draw()
  }

  // A Back entry is valid until the reader changes the filter or switches panes.
  function clearSnapshot() {
    const state = history.state
    if (state?.stella?.index) history.replaceState({...state,stella:{...state.stella,index:null}},'')
  }
  function snapshot() {
    return {selected,termFilter,detailOpen,open:all('#subject-pages details').map(d=>d.open),list:$('.index-list').scrollTop,y:scrollY}
  }
  let closeTree
  function setup() {
    closeTree?.()
    closeTree = route==='astrarium' ? astrarium($('.tree-stage'),anchor,seal) : null
    trackSize?.disconnect()
    catalogScroll?.abort()
    setupHeader()
    if (route==='Home') {
      const prior = history.state?.stella?.index
      selected = prior?.selected
      termFilter = prior?.termFilter || ''
      detailOpen = !!prior?.detailOpen
      homeCatalog($('.front'))
      if (prior) {
        all('#subject-pages details').forEach((d,j)=>d.open=!!prior.open?.[j])
        $('.index-list').scrollTop = prior.list
        scrollTo(0,prior.y)
      }
    }
    const upcoming = $('.guide > section.ideas')
    if (upcoming) $('.guide').append(upcoming)
    if ($('.trail')) connectSteps($('.trail'))
    else $('.guide > .sectiontitle:has(a[href^="#Learning-Roadmap/"])')?.remove()
    const controls = $('.reader-tools')
    if (controls) {
      const value = document.createElement('output')
      value.setAttribute('aria-label','文字サイズ')
      $('[data-size="-1"]').after(value)
      updateScale()
    }
  }
  function updateScale() {
    $('.reader-tools output').textContent = scale+'px'
    $('[data-size="-1"]').disabled = scale <= 15
    $('[data-size="1"]').disabled = scale >= 23
  }
  document.addEventListener('pageready',setup)
  addEventListener('click',e=>{
    const button = e.target.closest('button')
    if (!button) return
    if (button.hasAttribute('data-book')) {
      savedCount()
      clearTimeout(toast)
      ;(modal.open ? modal : document.body).append(status)
      status.textContent = isSaved(button.dataset.book) ? '記事を保存しました' : '保存を解除しました'
      toast = setTimeout(()=>status.textContent='',1650)
    }
    if (button.hasAttribute('data-size')) updateScale()
  })
  return {snapshot,addSearchTools}
}
