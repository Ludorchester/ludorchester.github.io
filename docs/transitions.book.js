// 本の灯り — keep the previous page until the book covers the text.
// Rendering under the opaque sky also works offline without View Transitions.
;(() => {
  if (location.href==='about:srcdoc' || !window.Path2D) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const enabled = () => !document.hidden && !reduced.matches && !document.body.classList.contains('still')
  const beat = 320
  function smooth(a,b,t) {
    const u = Math.min(1,Math.max(0,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  const pulse = (t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))
  const cream = '#fff3cc', honey = '#efc684'
  const sparkle = new Path2D('M0 -1.35C.08 -.22 .15 -.1 1 0C.16 .09 .08 .19 0 1.35C-.08 .2 -.15 .1 -1 0C-.16 -.09 -.08 -.19 0 -1.35Z')

  function glow(ctx,x,y,r,color,strength) {
    const haze = ctx.createRadialGradient(x,y,0,x,y,r)
    haze.addColorStop(0,color)
    haze.addColorStop(.27,color+'72')
    haze.addColorStop(1,color+'00')
    ctx.save()
    ctx.globalAlpha *= strength
    ctx.fillStyle = haze
    ctx.fillRect(x-r,y-r,r*2,r*2)
    ctx.restore()
  }
  function star(ctx,x,y,r,alpha) {
    ctx.save()
    ctx.globalAlpha *= alpha
    ctx.translate(x,y)
    if (r>3) glow(ctx,0,0,r*4,honey,.5)
    ctx.scale(r,r)
    ctx.fillStyle = cream
    ctx.fill(sparkle)
    ctx.restore()
  }
  function stroke(ctx,path,color,width=1) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke(path)
  }
  function paint(ctx,path,color) {
    ctx.fillStyle = color
    ctx.fill(path)
  }
  // Several individually curved leaves settle into an open miniature book.
  function lamp(ctx,t,unit,x,y) {
    const alpha = pulse(t,.07,.28,.555,.78)
    const open = smooth(.08,.49,t)
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(x,y+20*unit)
    ctx.scale(unit,unit)
    glow(ctx,0,-16,110,'#d9a667',.16)
    for(const side of [-1,1]) {
      ctx.save()
      ctx.scale(side,1)
      for(let i=0;i<4;i++) {
        const theta = (.08+1.44*smooth(.065+i*.042,.36+i*.044,t))*(1-.095*i)
        const dx = 42*Math.sin(theta)
        const y = 40*Math.cos(theta)
        const leaf = new Path2D()
        leaf.moveTo(0,2)
        leaf.quadraticCurveTo(dx*.43,-11-y*.64,dx,-y)
        leaf.lineTo(dx*.93,-y-23)
        leaf.quadraticCurveTo(dx*.46,-35-y*.76,0,-21)
        leaf.closePath()
        paint(ctx,leaf,i===3 ? '#383443' : '#151c2b')
        stroke(ctx,leaf,i===3 ? cream : '#dcb77b',i===0 ? 1.65 : .9)
        if (i===3) for(let j=0;j<2;j++) {
          const line = new Path2D()
          line.moveTo(dx*.22,-19-j*6)
          line.quadraticCurveTo(dx*.54,-22-y*.66-j*6,dx*.78,-12-y-j*6)
          stroke(ctx,line,'#eed5a58c',.9)
        }
      }
      ctx.restore()
    }
    star(ctx,0,-28-38*open,12*open,open)
    star(ctx,-26,-37-22*open,4*open,open*.9)
    star(ctx,23,-38-16*open,3.2*open,open*.86)
    ctx.restore()
  }


  function draw(canvas,ctx,t) {
    const w = innerWidth, h = innerHeight
    const top = Math.max(0,document.querySelector('header').getBoundingClientRect().bottom)
    const unit = Math.max(.65,Math.min(1.14,w/535,(h-top)/500))
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    ctx.clearRect(0,0,w,h)
    const fade = pulse(t,0,.365,.48,.83)
    ctx.globalAlpha = fade
    ctx.fillStyle = '#080d1a'
    ctx.fillRect(0,0,w,h)
    const sky = document.getElementById('stars')
    if (sky?.width && sky.height) {
      ctx.globalAlpha = fade*.42
      ctx.drawImage(sky,0,0,w,h)
    }
    ctx.globalAlpha = 1
    lamp(ctx,t,unit,w/2,(h+top)/2)
  }

  let current, clicked
  let entry = window.navigation?.currentEntry
  function reveal(trip) {
    const render = trip.render
    trip.render = null
    if (render && trip.hash===location.hash) render()
  }
  function finish(commit=true) {
    const trip = current
    if (!trip) return
    current = null
    clearTimeout(trip.timer)
    cancelAnimationFrame(trip.frame)
    trip.source?.classList.remove('passage-selected')
    trip.canvas?.remove()
    if (commit) reveal(trip)
  }
  function begin(trip,back) {
    if (trip!==current) return
    trip.source?.classList.remove('passage-selected')
    if (!enabled() || innerWidth===0 || innerHeight===0) return finish()
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return finish()
    const ratio = Math.min(devicePixelRatio,1.6,Math.sqrt(2400000/(innerWidth*innerHeight)))
    canvas.width = Math.round(innerWidth*ratio)
    canvas.height = Math.round(innerHeight*ratio)
    canvas.className = 'book-light'
    canvas.setAttribute('aria-hidden','true')
    trip.canvas = canvas
    document.body.append(canvas)

    const travel = back ? 650 : 780
    const rest = back ? 160 : 205
    const centre = travel*.44+rest/2
    const duration = travel+rest
    const start = performance.now()
    let last = start, elapsed = 0
    function tick(now) {
      if (trip!==current) return
      if (!enabled()) return finish()
      elapsed += Math.min(42,Math.max(0,now-last))
      last = now
      const time = Math.max(elapsed,now-start-220)
      if (time>=duration) return finish()
      const ms = back ? duration-time : time
      const t = (ms-rest*smooth(centre-rest,centre+rest,ms))/travel
      // Switch exactly once, including when the browser skips the middle frame.
      const switchPage = trip.render && (back ? t<=.42 : t>=.42)
      draw(canvas,ctx,switchPage ? .42 : t)
      if (switchPage) reveal(trip)
      trip.frame = requestAnimationFrame(tick)
    }
    trip.frame = requestAnimationFrame(tick)
  }
  function change(render,immediate) {
    finish(false)
    const previous = entry
    entry = window.navigation?.currentEntry
    const source = clicked?.hash===location.hash ? clicked : null
    clicked = null
    if (immediate || !enabled()) return render()
    const back = !source && (!entry || !previous || entry.index<previous.index)
    const trip = current = {source,hash:location.hash,render}
    source?.classList.add('passage-selected')
    trip.timer = setTimeout(()=>begin(trip,back),beat)
  }

  document.addEventListener('click',e=>{
    if (e.button || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    const a = e.target.closest('a[href^="#"]')
    clicked = a && a.hash!==location.hash ? a : null
  },true)
  // A newer link takes precedence. Other input can cut the effect short.
  addEventListener('click',e=>{
    if (!e.target.closest('a[href^="#"]')) finish()
  })
  for (const event of ['wheel','touchmove','resize','pagehide']) {
    addEventListener(event,()=>finish(),{passive:true})
  }
  addEventListener('keydown',e=>{ if (!e.isComposing) finish() },true)
  document.addEventListener('visibilitychange',()=>finish())
  reduced.addEventListener('change',()=>finish())
  window.stellaBook = {change,cancel:()=>finish(false)}
})()
