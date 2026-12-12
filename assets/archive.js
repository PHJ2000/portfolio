;(() => {
  const en = document.documentElement.lang === 'en'
  const controls = document.querySelector('.controls')
  const language = document.querySelector('.language')
  const search = controls.querySelector('input')
  const order = controls.querySelector('select')
  const status = controls.querySelector('[role=status]')
  const list = document.querySelector('.records')
  const filters = [...controls.querySelectorAll('[data-group]')]
  const pages = document.querySelector('.pages')
  const prev = pages.querySelector('.prev')
  const next = pages.querySelector('.next')
  const size = 20
  const normalize = (s) => s.normalize('NFKC').toLowerCase().trim()
  const records = [...list.children].map((node, index) => {
    const repo = node.querySelector('.owner').textContent
    const title = node.querySelector('.subject').textContent
    const id = node.querySelector('b').textContent.trim()
    const day = node.querySelector('time').textContent
    return {
      node,
      index,
      repo,
      id,
      text: normalize([repo, title, id, day].join(' ')),
      scope: node.dataset.scope,
    }
  })
  let scope = 'all'
  let page = 1
  function restore() {
    const [part, params] = location.hash.slice(1).split('?')
    const options = new URLSearchParams(params)
    scope = filters.some((f) => f.dataset.group === part) ? part : 'all'
    order.value = ['old', 'repo'].includes(options.get('sort'))
      ? options.get('sort')
      : 'new'
    search.value = (options.get('q') || '').slice(0, 128)
    const n = Number(options.get('page'))
    page = Number.isSafeInteger(n) && n > 0 ? n : 1
    render()
  }
  function render() {
    const terms = normalize(search.value).split(/\s+/)
    const matches = records.filter(
      (r) =>
        (scope === 'all' || r.scope === scope) &&
        terms.every((term) =>
          /^#\d+$/.test(term) ? r.id === term : r.text.includes(term),
        ),
    )
    if (order.value === 'old') matches.reverse()
    if (order.value === 'repo')
      matches.sort(
        (a, b) => a.repo.localeCompare(b.repo, 'en') || a.index - b.index,
      )
    const total = Math.ceil(matches.length / size)
    page = Math.min(page, total || 1)
    const start = (page - 1) * size
    list.replaceChildren(
      ...matches.slice(start, start + size).map((m) => m.node),
    )
    status.textContent = en
      ? matches.length + (matches.length === 1 ? ' result' : ' results')
      : '검색 결과 ' + matches.length + '건'
    document.querySelector('.empty').hidden = matches.length !== 0
    pages.hidden = total <= 1
    pages.querySelector('span').textContent = page + ' / ' + total
    prev.disabled = page === 1
    next.disabled = page >= total
    for (const button of filters)
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.group === scope),
      )
    const options = new URLSearchParams()
    if (search.value) options.set('q', search.value)
    if (order.value !== 'new') options.set('sort', order.value)
    if (page !== 1) options.set('page', page)
    const hash = '#' + scope + (options.size ? '?' + options : '')
    language.hash = hash
    // The fragment stays in the browser. It is never submitted to a server.
    if (hash !== location.hash && (location.hash || hash !== '#all')) {
      try {
        history.replaceState(null, '', hash)
      } catch {
        /* Search also works with history disabled. */
      }
    }
  }
  controls.hidden = false
  for (const button of filters)
    button.addEventListener('click', () => {
      scope = button.dataset.group
      page = 1
      render()
    })
  search.addEventListener('input', () => {
    page = 1
    render()
  })
  order.addEventListener('change', () => {
    page = 1
    render()
  })
  controls.querySelector('.clear').addEventListener('click', () => {
    search.value = ''
    order.value = 'new'
    scope = 'all'
    page = 1
    render()
    search.focus()
  })
  function move(delta) {
    page += delta
    render()
    const target = document.querySelector('#results')
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start' })
  }
  prev.addEventListener('click', () => move(-1))
  next.addEventListener('click', () => move(1))
  window.addEventListener('hashchange', restore)
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) restore()
  })
  restore()
})()
