// A dedicated A4 layout uses the same source objects as the responsive site.
export function render(v) {
  const {
    en,
    t,
    title,
    indexTitle,
    date,
    groups,
    work,
    entries,
    ossCards,
    skills,
    contact,
    criteria,
    bio,
    projects,
    sources,
    out,
    prs,
    productUrl,
    reservations,
    queries,
    repos,
  } = v
  const page = (
    number,
    section,
    body,
  ) => `<section class="sheet sheet-${number}">
 <div class="mast"><strong>PHJ2000</strong><span>${section}</span><span>${date} · KST</span></div>
 <div class="paper-body">${body}</div>
 <div class="folio"><span>${indexTitle}</span>${out('https://github.com/PHJ2000', 'github.com/PHJ2000')}<b>0${number} / 04</b></div>
 </section>`
  const intro = page(
    1,
    'BACKEND ENGINEERING',
    `
 <h1>${en ? '박재홍 <small>Backend Engineer</small>' : '박재홍 <small>백엔드 엔지니어</small>'}</h1>
 <p class="paper-bio">${bio}</p>
 <div class="contacts">${contact()}${out('https://github.com/PHJ2000', 'github.com/PHJ2000')}</div>
 <div class="paper-fig">
  <div><b>Beach Complex</b>${reservations(en)}<strong>${t('동시 요청 10건, DB 저장 1건', 'Ten requests, one row stored')}</strong><span>${t('같은 사용자와 해수욕장, 같은 예약 시각', 'Same user, beach and reservation time')}</span></div>
  <div><b>${work[0].name}</b>${queries(en)}<strong>${t('각 20건을 조회할 때의 SQL 문 수', 'Statements per 20-row list')}</strong><span>${t('Hibernate 통계로 측정', 'Measured with Hibernate statistics')}</span></div>
 </div>
 <h2>${t('프로젝트와 기여', 'Selected work')}</h2>
 <div class="paper-menu">
 ${work.map((p, i) => `<div><span>0${i + 2}</span><b>${p.name}</b><span>${p.role}</span><strong>${groups[p.id].length} ${t('PR', 'PRs')}</strong></div>`).join('')}
 <div><span>04</span><b>${t('외부 기여', 'Contributions')}</b><span>${t('외부 저장소 ' + repos + '곳', repos + ' public repositories')}</span><strong>${groups.external.length} ${t('PR', 'PRs')}</strong></div>
 </div>
 <h2>${t('사용 기술', 'Technology')}</h2>
 <dl class="print-skills">${skills.map(([kind, list]) => `<div><dt>${kind}</dt><dd>${list}</dd></div>`).join('')}</dl>
 <p class="fine">${t('PR 수는 위 날짜까지 직접 작성하고 병합된 공개 PR 기준입니다. 본문의 PR 번호와 테스트 이름을 누르면 GitHub 원문이 열립니다.', 'Figures cover my merged public pull requests through the date above. Follow the PR numbers and test links for the original evidence.')}</p>`,
  )
  const cases = work
    .map((p, i) =>
      page(
        2 + i,
        'PROJECT 0' + (i + 1),
        `<div class="paper-header">
 <h2>${p.name}</h2><span>${p.period}</span></div>
 <div class="paper-role">${p.role} · ${groups[p.id].length} ${t('PR', 'PRs')} <span>${out('https://github.com/' + projects[p.id], projects[p.id])}${p.id === 'wigul' ? out(productUrl, 'Google Play') : ''}</span></div>
 <p>${p.summary}</p>
 <div class="paper-cases">
 ${p.cases
   .map(
     (c, idx) => `<article>
 <h3><small>0${idx + 1}</small> ${c.title}</h3>
 <p class="result">${c.result}</p>
 ${entries(c)}
 ${sources(projects[p.id], c)}
 </article>`,
   )
   .join('')}
 </div>
 <div class="extra"><b>${p.extra.title}</b> ${p.extra.description} ${prs(projects[p.id], [p.extra.pr])}</div>
 `,
      ),
    )
    .join('')
  const publicWork = page(
    4,
    'CONTRIBUTIONS',
    `
 <h2>${t('외부 프로젝트 기여', 'Public contributions')}</h2>
 <p>${t('외부 저장소 ' + repos + '곳에서 PR ' + groups.external.length + '건이 병합됐습니다. 아래 검증 결과는 각 PR에 적은 기록입니다.', groups.external.length + ' PRs merged across ' + repos + ' external repositories. Checks below are from my PR notes.')}</p>
 <div class="paper-oss">${ossCards}</div>
 <p class="fine">${criteria}</p>
 <div class="closing"><strong>${t('박재홍', 'PHJ2000')}</strong> ${contact()} ${out('https://github.com/PHJ2000', 'GitHub')}</div>
 `,
  )
  return '<div class="paper">' + intro + cases + publicWork + '</div>'
}
