;(() => {
  const element = name => document.getElementById('fb-' + name)
  const panel = element('panel')
  const form = element('form')
  const categoryField = element('category')
  const pageField = element('page')
  const headingField = element('heading')
  const site = 'サイト全体'
  const pages = new Map()
  const addPage = (key, title, category) => pages.set(key, {title, category})
  addPage('*', site, site)
  addPage('Home', 'ホーム', site)
  addPage('updates', '更新履歴', site)
  addPage('astrarium', 'Astrarium', site)
  addPage('all', '記事一覧', site)
  addPage('saved', '保存した記事', site)
  sections.forEach(({name}, index) => addPage('s' + index, name + 'の入口', name))
  for (const [key, item] of Object.entries(library)) addPage(key, item.title, groups[item.cat])
  for (const name of [site, ...groups]) categoryField.add(new Option(name, name))

  let draftPage = null
  function populatePages(key) {
    pageField.replaceChildren()
    for (const [id, page] of pages) {
      if (page.category === categoryField.value) pageField.add(new Option(page.title, id))
    }
    if (key && pages.get(key)?.category === categoryField.value) pageField.value = key
  }

  // Read remote article choices from the same decorated table of contents as the reader.
  const headingCache = new Map()
  function headings(key) {
    if (!library[key]) return []
    if (!headingCache.has(key)) {
      const template = document.createElement('template')
      template.innerHTML = reader(key).html
      const entries = [...template.content.querySelectorAll('.toc nav a')].map(link => ({
        id: decodeURIComponent(link.getAttribute('href').split('/').at(-1)),
        title: link.lastElementChild.textContent.trim()
      }))
      headingCache.set(key, entries)
    }
    return headingCache.get(key)
  }
  function populateHeadings(id) {
    const entries = headings(pageField.value)
    headingField.replaceChildren(new Option('ページ全体', ''))
    for (const item of entries) headingField.add(new Option(item.title, item.id))
    if (entries.some(item => item.id === id)) headingField.value = id
    headingField.disabled = !entries.length
    updateLocation()
  }
  function updateLocation() {
    const page = pages.get(pageField.value)
    const labels = [...new Set([page.category, page.title])]
    if (headingField.value) labels.push(headingField.selectedOptions[0].text)
    element('location').textContent = labels.join(' › ')
  }
  function changePage() {
    populateHeadings()
    element('quote').value = ''
    element('quote-box').hidden = true
  }
  categoryField.onchange = () => { populatePages(); changePage() }
  pageField.onchange = changePage
  headingField.onchange = updateLocation

  const bug = () => form.elements.kind.value === 'バグ報告'
  function updatePrompts() {
    const isBug = bug()
    element('detail').placeholder = isBug ? 'どんな操作をしたとき、何が起きましたか？' : '何ができるようになると便利ですか？'
    element('more-label').textContent = isBug ? '再現手順や期待した結果を追加（任意）' : '利用場面や完了の目安を追加（任意）'
    element('extra-label').textContent = isBug ? '再現手順・利用環境' : '利用場面・困っていること'
    element('goal-label').textContent = isBug ? '期待した結果' : 'こうなれば完了'
  }
  const supplements = new Map()
  let priorKind = '要望'
  form.addEventListener('change', event => {
    if (event.target.name !== 'kind') return
    supplements.set(priorKind, [element('extra').value, element('goal').value])
    priorKind = form.elements.kind.value
    const [extra, goal] = supplements.get(priorKind) || ['', '']
    element('extra').value = extra
    element('goal').value = goal
    updatePrompts()
  })
  element('detail').oninput = () => element('detail').setCustomValidity('')

  function selectedPassage() {
    const article = document.querySelector('article')
    const selection = window.getSelection()
    if (!article || !selection?.rangeCount || selection.isCollapsed) return null
    const range = selection.getRangeAt(0)
    if (!article.contains(range.commonAncestorContainer)) return null
    const text = selection.toString().trim()
    if (!text) return null
    let heading = ''
    for (const node of article.querySelectorAll('h2[id],h3[id]')) {
      if (range.comparePoint(node, 0) > 0) break
      heading = node.id
    }
    return {text, heading}
  }

  const openLabel = element('open').querySelector('span')
  document.addEventListener('selectionchange', () => {
    const selection = window.getSelection()
    const article = document.querySelector('article')
    const canQuote = article && selection?.rangeCount && !selection.isCollapsed &&
      article.contains(selection.getRangeAt(0).commonAncestorContainer)
    const button = element('open')
    button.classList.toggle('has-quote', !!canQuote)
    button.title = openLabel.textContent = canQuote ? '選択箇所を引用して報告' : '要望・バグ報告'
    button.setAttribute('aria-label', button.title)
  })
  function openReport(suggest) {
    const key = pages.has(route) ? route : '*'
    const passage = selectedPassage()
    const newDraft = draftPage !== key || !element('detail').value.trim()
    if (newDraft) {
      form.reset()
      supplements.clear()
      priorKind = form.elements.kind.value
      element('more').open = false
      element('detail').setCustomValidity('')
      draftPage = key
    }
    if (newDraft || passage) {
      categoryField.value = pages.get(key).category
      populatePages(key)
      populateHeadings(passage ? passage.heading : anchor)
      element('quote-box').hidden = !passage
      if (passage) element('quote').value = Array.from(passage.text).slice(0, 300).join('')
      element('target').open = false
      element('status').textContent = passage && Array.from(passage.text).length > 300 ? '引用は先頭の300文字までです。' : ''
    }
    element('manual').hidden = true
    const articleRequest = suggest || !element('quote-box').hidden
    element('title').textContent = articleRequest ? '記事の修正・加筆を頼む' : '要望・バグ報告'
    updatePrompts()
    if (articleRequest && !bug()) element('detail').placeholder = 'どこで迷いましたか？　直してほしい点や、追加してほしい説明を書いてください。'
    panel.showModal()
    element('detail').focus()
  }
  element('open').onclick = () => openReport(false)
  document.addEventListener('click', event => {
    if (event.target.closest('[data-suggest]')) openReport(true)
  })
  element('close').onclick = () => panel.close()
  panel.addEventListener('keydown', event => { if (event.key === '/') event.stopPropagation() })
  function reportText() {
    const detail = element('detail').value.trim()
    const pageKey = pageField.value
    const page = pages.get(pageKey)
    const lines = ['該当ページ　' + page.title, 'カテゴリー　' + page.category]
    if (pageKey !== '*') {
      const suffix = headingField.value ? '/' + encodeURIComponent(headingField.value) : ''
      if (library[pageKey]) lines.push('記事ファイル　articles/' + pageKey + '.html')
      if (headingField.value) lines.push('見出し　' + headingField.selectedOptions[0].text)
      lines.push('対象ページ　https://ludorchester.github.io/#' + pageKey + suffix)
    }
    const quote = element('quote').value.trim()
    if (quote) lines.push('', '【該当箇所】', quote.split('\n').map(line => '> ' + line).join('\n'))
    lines.push('', '【詳細】', detail)
    for (const id of ['extra', 'goal']) {
      const value = element(id).value.trim()
      if (value) lines.push('', '【' + element(id + '-label').textContent + '】', value)
    }
    return lines.join('\n')
  }
  function valid() {
    if (!element('detail').value.trim()) element('detail').setCustomValidity('報告の詳細を入力してください。')
    return form.reportValidity()
  }
  function selectReport(body) {
    const manual = element('manual')
    manual.hidden = false
    manual.value = body
    manual.focus()
    manual.select()
  }
  element('copy').onclick = async () => {
    if (!valid()) return
    const body = '報告の種類　' + form.elements.kind.value + '\n' + reportText()
    try {
      await navigator.clipboard.writeText(body)
      element('status').textContent = '報告文をコピーしました。'
    } catch {
      selectReport(body)
      element('status').textContent = '選択中の報告文をコピーしてください。'
    }
  }
  form.onsubmit = event => {
    event.preventDefault()
    if (!valid()) return
    const url = new URL('https://github.com/Ludorchester/ludorchester.github.io/issues/new')
    const title = '【' + form.elements.kind.value + '】' + pages.get(pageField.value).title
    url.searchParams.set('title', title)
    const body = reportText()
    url.searchParams.set('body', body)
    if (url.href.length > 7500) {
      url.searchParams.delete('body')
      selectReport(body)
      element('status').textContent = '長い報告文は「報告文をコピー」でコピーし、GitHub の本文欄に貼り付けてください。'
    }
    window.open(url.href, '_blank', 'noopener,noreferrer')
  }
})()
