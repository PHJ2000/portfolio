import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { validate, group, prUrl, dateInSeoul, projects } from './records.mjs'
import { productUrl, stories, skills, contributions } from './content.mjs'
import {
  arrow,
  down,
  right,
  plus,
  mail,
  link,
  reservations,
  queries,
} from './draw.mjs'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const { records, through } = validate(
  JSON.parse(readFileSync('_studio/merged.json')),
)
const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const groups = Object.fromEntries(
  ['wigul', 'beach', 'external'].map((k) => [
    k,
    records.filter((x) => group(x.repo) === k),
  ]),
)
const repos = new Set(groups.external.map((x) => x.repo.toLowerCase())).size
const analytics = process.argv.includes('--analytics')
const check = process.argv.includes('--check')
for (const en of [false, true]) {
  const t = (ko, english) => (en ? english : ko)
  const lang = t('ko', 'en')
  const home = t('index.html', 'en.html')
  const pdf = t('portfolio.pdf', 'portfolio-en.pdf')
  const archive = t('prs.html', 'prs-en.html')
  const work = stories(en)
  const oss = contributions(en)
  const date = through.replaceAll('-', '.')
  const indexTitle = t('박재홍 · 백엔드 엔지니어', '박재홍 · Backend Engineer')
  const summary = t(
    'Java와 Spring으로 만든 위굴과 Beach Complex의 백엔드 사례, 테스트 코드, 외부 프로젝트 기여 기록입니다.',
    'Java and Spring backend work for Wigul and Beach Complex with tests and contributions to public projects.',
  )
  const names = {
    all: t('전체', 'All'),
    external: t('외부 기여', 'External'),
    wigul: work[0].name,
    beach: work[1].name,
  }
  const a = (url, label, cls = '') =>
    `<a href="${escape(url)}"${cls ? ' class="' + cls + '"' : ''}>${label}</a>`
  const out = (url, label, cls) => a(url, label + arrow, cls)
  const contact = (label = false) =>
    `<a class="${label ? 'button' : 'email'}" data-mail ${label ? '' : 'data-address'} hidden>${label ? mail + t('이메일', 'Email') : ''}</a>`
  const download = `<a class="button solid" href="${pdf}" download>${down} ${t('포트폴리오 PDF', 'Portfolio PDF')}</a>`
  const prs = (repo, ids) =>
    ids
      .map((id) => {
        if (!records.some((p) => p.repo === repo && p.id === id))
          throw Error('PR outside verified snapshot ' + repo + ' #' + id)
        return out(prUrl(repo, id), 'PR #' + id)
      })
      .join('')
  const sources = (repo, c) =>
    `<div class="refs">${prs(repo, c.prs)}${(c.sources || []).map(([label, url]) => out(url, label)).join('')}</div>`
  const entries = (item) =>
    `<dl class="entries">${[
      [t('문제', 'Context'), item.problem],
      [t('구현', 'Change'), item.change],
      [t('검증', 'Evidence'), item.check],
    ]
      .map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`)
      .join('')}</dl>`
  const title = (num, label) =>
    `<span class="kicker"><span>${num}</span>${label}</span>`
  const headline = t(
    '백엔드 엔지니어<br><em>박재홍</em>입니다.',
    'Backend Engineer<br><em>박재홍</em>',
  )
  const bio = t(
    '같은 예약 요청이 열 번 들어와도 한 건만 저장되도록 설계합니다. 동시 요청과 서버 재시작을 테스트로 재현하고, 로그와 지표로 배포 이후를 살핍니다.',
    'I design APIs that keep data consistent across concurrent requests and restarts. I reproduce failure cases in tests and follow requests through logs and traces.',
  )
  const criteria = t(
    'PHJ2000이 작성하고 병합된 공개 PR 기준입니다. 외부 기여에서는 본인 소유 저장소와 두 서비스의 팀 저장소, 스터디 및 워크숍을 제외했습니다. 같은 수정을 여러 브랜치에 반영한 경우 PR마다 한 건으로 셌습니다.',
    'These are merged public pull requests authored by PHJ2000. The external count excludes personal repositories, both service teams, a study group and a workshop. Separate ports of the same change count as separate PRs.',
  )
  function page(isList, content) {
    const current = isList ? archive : home
    const other = isList
      ? t('prs-en.html', 'prs.html')
      : t('en.html', 'index.html')
    const pageTitle =
      (isList ? t('병합 기록 · ', 'Merged PRs · ') : '') + indexTitle
    const path = isList ? home : ''
    const alt = (file, locale) =>
      `<link rel="alternate" hreflang="${locale}" href="./${file}">`
    const nav = [
      ['wigul', work[0].name],
      ['beach', work[1].name],
      ['oss', t('외부 기여', 'Contributions')],
      ['skills', t('기술', 'Skills')],
    ]
    return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; style-src 'self' file:; img-src 'self' file:; font-src data:; script-src 'self' file:${analytics ? ' https://static.cloudflareinsights.com' : ''}${analytics ? '; connect-src https://cloudflareinsights.com' : ''}">
<title>${pageTitle}</title>
<meta name="description" content="${summary}">
<meta name="theme-color" content="#faf9f4">
<meta property="og:title" content="${pageTitle}">
<meta property="og:description" content="${summary}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${t('ko_KR', 'en_US')}">
${alt(current, lang)}
${alt(other, t('en', 'ko'))}
<link rel="icon" type="image/svg+xml" href="./assets/mark.svg">
<link rel="stylesheet" href="./assets/type.css">
<link rel="stylesheet" href="./assets/site.css">
<link rel="stylesheet" href="./assets/print.css" media="print">
<script defer src="./assets/contact.js"></script>
<script defer src="./assets/${isList ? 'archive' : 'home'}.js"></script>
</head>
<body id="top">
<a class="skip" href="#content">${t('본문으로', 'Skip to content')}</a>
<header class="bar-top"><div class="wrap">
<a class="brand" href="${path || '#top'}"><img src="assets/mark.svg" width="31" height="31" alt="">PHJ2000</a>
<nav aria-label="${t('프로젝트와 기술', 'Projects and skills')}">
${nav.map(([id, label]) => a(path + '#' + id, label)).join('')}
<a href="${archive}"${isList ? ' aria-current="page"' : ''}>${t('PR 기록', 'PR index')}</a>
</nav>
<div class="tools"><a class="language" href="${other}" hreflang="${t('en', 'ko')}" lang="${t('en', 'ko')}">${t('English', '한국어')}</a>
${out('https://github.com/PHJ2000', 'GitHub', 'profile')}</div>
</div></header>
<main id="content" tabindex="-1">${content}</main>
<footer><div class="wrap">
 <div><h2>${indexTitle}</h2><div class="contacts">${contact()}${out('https://github.com/PHJ2000', 'GitHub')}</div></div>
 ${download}
 <a href="#top" class="to-top">${t('처음으로', 'Back to top')} ↑</a>
</div></footer>
<div id="notice" role="status"></div>
${analytics ? readFileSync('_studio/cloudflare.html', 'utf8').trim() : ''}
</body>
</html>
`
  }
  const choose = t('테스트 결과 선택', 'Choose an experiment')
  const hero = `<div class="wrap hero">
 <div class="bio">
  <div class="eyebrow"><span></span>Java 21 &nbsp; / &nbsp; Spring Boot</div>
  <h1>${headline}</h1>
  <p>${bio}</p>
  <div class="actions">${download}${contact(true)}</div>
 </div>
 <div class="figure">
  <div class="figure-top"><span class="legend">TEST LOG</span>
  <div class="options" role="group" aria-label="${choose}" hidden>
   <button type="button" aria-controls="reservations" aria-pressed="true">${t('동시 예약', 'Concurrency')}</button>
   <button type="button" aria-controls="queries" aria-pressed="false">${t('쿼리 수', 'Queries')}</button>
  </div></div>
  <div id="reservations">
   <div class="drawing">${reservations(en)}</div>
   <p class="sr">${t('요청 10건 중 1건은 201, 중복 9건은 409로 응답했습니다.', 'One request returned 201 and nine duplicates returned 409.')}</p>
   <div class="caption"><div><b>${t('동시 요청 10건, 저장은 1건', 'Ten requests, one reservation')}</b><span>${t('같은 사용자 · 해수욕장 · 예약 시각', 'Same person, beach and time')}</span></div>${a('#beach-reservation', t('사례 보기', 'Read case') + right)}</div>
  </div>
  <div id="queries" hidden>
   <div class="drawing">${queries(en)}</div>
   <div class="caption"><div><b>${t('목록별 SQL 문 수', 'SQL statements per list')}</b><span>${t('각 20건 · Hibernate 통계', '20 rows each · Hibernate statistics')}</span></div>${a('#wigul-query', t('사례 보기', 'Read case') + right)}</div>
  </div>
 </div>
</div>`
  const overview = `<nav class="wrap overview" aria-label="${t('목차', 'Contents')}">${[
    [
      'wigul',
      names.wigul,
      t('구매 결정과 예산', 'Decisions and budgets'),
      groups.wigul.length,
    ],
    [
      'beach',
      names.beach,
      t('동시 예약과 작업 복구', 'Reservations and recovery'),
      groups.beach.length,
    ],
    [
      'oss',
      names.external,
      t('외부 저장소 ' + repos + '곳', repos + ' public repositories'),
      groups.external.length,
    ],
  ]
    .map(
      ([id, name, detail, count], idx) =>
        `<a href="#${id}"><span>0${idx + 1}</span><span><b>${name}${right}</b><small>${detail}</small></span><strong>${count} ${t('PR', 'PRs')}</strong></a>`,
    )
    .join('')}</nav>`
  const projectSections = work
    .map((p, idx) => {
      const repo = projects[p.id]
      const cards = p.cases
        .map(
          (c, i) => `<article id="${c.id}" tabindex="-1">
 <div class="case-heading"><span>${idx === 0 ? 'W' : 'B'}0${i + 1} &nbsp; / &nbsp; ${c.topic}</span><a class="permalink" aria-label="${c.title} · ${t('사례 링크', 'Permalink')}" href="#${c.id}">${link}</a></div>
 <h3>${c.title}</h3><p class="result">${c.result}</p>
 <details${i === 0 ? ' open' : ''}>
 <summary><span>${t('접근 방법과 검증', 'Approach and evidence')}</span>${plus}</summary>
 ${entries(c)}
 ${sources(repo, c)}
 </details>
</article>`,
        )
        .join('\n')
      return `<section class="wrap project section" id="${p.id}">
 <div class="abstract">${title('0' + (idx + 1), 'PROJECT')}
 <h2>${p.name}</h2>
 <p class="role">${p.role}</p><p class="period">${p.period}</p>
 <p class="abstract-text">${p.summary}</p>
 <ol class="flow">${p.flow.map((x) => '<li>' + x + '</li>').join('')}</ol>
 <div class="refs">${out('https://github.com/' + repo, t('저장소', 'Repository'))}${p.id === 'wigul' ? out(productUrl, 'Google Play') : ''}</div>
 ${a(archive + '#' + p.id, t('병합된 PR ' + groups[p.id].length + '건', groups[p.id].length + ' merged PRs') + right, 'browse')}
 </div>
 <div class="cases">
 <div class="detail-nav"><button type="button" class="expand" hidden>${t('모두 펼치기', 'Expand all')}</button></div>
 ${cards}
 <aside><h3>${p.extra.title}</h3><p>${p.extra.description}</p><div class="refs">${prs(repo, [p.extra.pr])}</div></aside>
 </div></section>`
    })
    .join('\n')
  const ossCards = oss
    .map(
      (c) => `<article>
 ${out('https://github.com/' + c.repo, c.repo, 'repo')}
 <code>${escape(c.example)}</code>
 <h3>${c.title}</h3>
 <p>${c.detail}</p>
 <p class="verify">${c.verify}</p>
 ${sources(c.repo, c)}
 </article>`,
    )
    .join('\n')
  const external = `<section class="wrap section contributions" id="oss">
 <div class="oss-top"><div>${title('03', 'CONTRIBUTIONS')}
 <h2>${t('외부 프로젝트 기여', 'Public contributions')}</h2>
 <p>${t('외부 저장소 ' + repos + '곳에서 PR ' + groups.external.length + '건이 병합됐습니다. 아래 네 사례의 검증 결과는 각 PR에 남긴 기록입니다.', groups.external.length + ' PRs merged across ' + repos + ' external repositories. The checks below come from my notes on each PR.')}</p></div>
 ${a(archive + '#external', t('외부 기여 전체 보기', 'Browse contributions') + right, 'button')}
 </div>
 <div class="oss-grid">${ossCards}</div>
 <p class="fine">${date} KST · ${criteria}</p>
</section>`
  const skillBlock = `<section class="wrap section skills" id="skills">
 <div>${title('04', 'STACK')}<h2>${t('사용 기술', 'Technology')}</h2></div>
 <dl>${skills.map(([kind, list]) => `<div><dt>${kind}</dt><dd>${list}</dd></div>`).join('')}</dl>
 </section>`
  const list = `<section class="wrap listing">
 ${title('PR', 'PHJ2000 / ' + date + ' KST')}
 <h1>${t('병합 기록', 'Merged pull requests')}</h1>
 <p class="summary">${criteria}</p>
 <div class="controls" hidden>
  <div class="filters" role="group" aria-label="${t('활동 범위', 'Scope')}">
  ${Object.entries(names)
    .map(
      ([key, label]) =>
        `<button type="button" data-group="${key}" aria-pressed="${key === 'all'}">${label} <span>${groups[key]?.length ?? records.length}</span></button>`,
    )
    .join('')}
  </div>
  <div class="search">
   <label><span class="sr">${t('저장소, 제목, PR 번호로 검색', 'Search repository, title, PR number')}</span>
   <input type="search" maxlength="128" placeholder="${t('저장소, 제목 또는 #번호', 'Repository, title or #number')}" autocomplete="off" spellcheck="false"></label>
   <label><span class="sr">${t('정렬', 'Sort')}</span><select>
    <option value="new">${t('최근 병합순', 'Newest')}</option>
    <option value="old">${t('오래된 순', 'Oldest')}</option>
    <option value="repo">${t('저장소순', 'Repository')}</option>
   </select></label>
  </div>
  <div class="match"><span role="status"></span><button type="button" class="clear">${t('초기화', 'Reset')}</button></div>
 </div>
 <noscript>${t('브라우저의 페이지 내 검색으로 제목이나 저장소를 찾을 수 있습니다.', 'Use Find in page to locate a title or repository.')}</noscript>
 <h2 class="sr" tabindex="-1" id="results">${t('병합된 PR 목록', 'Pull requests')}</h2>
 <ul class="records">
 ${records
   .map(
     ({ repo, id, heading, merged }) => `<li data-scope="${group(repo)}">
  <a href="${prUrl(repo, id)}">
   <time datetime="${merged}">${dateInSeoul(merged)}</time>
   <span class="owner">${escape(repo)}</span><span class="subject" dir="auto">${escape(heading)}</span><b>#${id} ${arrow}</b>
  </a></li>`,
   )
   .join('\n')}
 </ul>
 <p class="empty" hidden>${t('일치하는 PR이 없습니다. 활동 범위를 바꾸거나 검색어를 줄여 보세요.', 'No matching PRs. Try a wider scope or fewer search terms.')}</p>
 <nav class="pages" aria-label="${t('결과 페이지', 'Pagination')}" hidden>
  <button type="button" class="prev">${t('이전', 'Previous')}</button><span></span><button type="button" class="next">${t('다음', 'Next')}</button>
 </nav>
</section>`
  const print = await import('./paper.mjs')
  const paper = print.render({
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
  })
  const outputs = [
    [
      home,
      page(
        false,
        '<div class="screen">' +
          hero +
          overview +
          projectSections +
          external +
          skillBlock +
          '</div>' +
          paper,
      ),
    ],
    [archive, page(true, list)],
  ]
  for (const [file, html] of outputs) {
    if (check) {
      if (html !== readFileSync(file, 'utf8'))
        throw Error(file + ' is out of date. Run npm run build.')
    } else writeFileSync(file, html)
  }
}
