// Reuse the contact details previously published in the portfolio.
;(() => {
  const mail = ['koreaworldclass', 'gmail.com'].join('@')
  for (const link of document.querySelectorAll('[data-mail]')) {
    link.href = 'mailto:' + mail
    link.hidden = false
    if (link.hasAttribute('data-address')) link.textContent = mail
  }
})()
