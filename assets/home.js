;(() => {
  const en = document.documentElement.lang === 'en'
  const language = document.querySelector('.language')
  const charts = document.querySelector('.options')
  function select(button) {
    for (const choice of charts.querySelectorAll('button')) {
      const shown = button === choice
      choice.setAttribute('aria-pressed', String(shown))
      document.getElementById(choice.getAttribute('aria-controls')).hidden =
        !shown
    }
  }
  for (const choice of charts.querySelectorAll('button')) {
    choice.addEventListener('click', () => select(choice))
  }
  charts.hidden = false
  for (const panel of document.querySelectorAll('.cases')) {
    const all = panel.querySelectorAll('details')
    const button = panel.querySelector('.expand')
    const opened = () => [...all].every((item) => item.open)
    function label() {
      button.textContent = opened()
        ? en
          ? 'Collapse all'
          : '모두 접기'
        : en
          ? 'Expand all'
          : '모두 펼치기'
    }
    button.hidden = false
    button.addEventListener('click', () => {
      const state = !opened()
      for (const item of all) item.open = state
      label()
    })
    for (const item of all) item.addEventListener('toggle', label)
    label()
  }
  function follow() {
    const target = document.getElementById(location.hash.slice(1))
    language.hash = target?.id || ''
    if (!target?.matches('.cases article')) return
    target.querySelector('details').open = true
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start' })
  }
  for (const a of document.querySelectorAll('a[href^="#"]')) {
    a.addEventListener('click', (event) => {
      if (
        event.button === 0 &&
        !(event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) &&
        a.hash === location.hash
      )
        follow()
    })
  }
  window.addEventListener('hashchange', follow)
  follow()
  const links = [...document.querySelectorAll('.bar-top nav a[href^="#"]')]
  const sections = links.map((link) =>
    document.getElementById(link.hash.slice(1)),
  )
  let pending = false
  function highlight() {
    const y =
      document.querySelector('.bar-top').getBoundingClientRect().bottom + 40
    const active = sections.findLast((s) => s.getBoundingClientRect().top <= y)
    const end =
      window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4
    for (const [i, anchor] of links.entries()) {
      if (sections[i] === (end ? sections.at(-1) : active))
        anchor.setAttribute('aria-current', 'location')
      else anchor.removeAttribute('aria-current')
    }
    pending = false
  }
  function schedule() {
    if (!pending) requestAnimationFrame(highlight)
    pending = true
  }
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  highlight()
})()
