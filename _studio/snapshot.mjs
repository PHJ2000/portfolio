import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dateInSeoul, snapshot, prUrl } from './records.mjs'

// Writes a candidate for review. Never publishes or replaces the curated index.
const through =
  process.argv[2] ||
  dateInSeoul(
    new Date(Date.now() - 86400000).toISOString().replace(/\.\d{3}Z/, 'Z'),
  )
if (
  dateInSeoul(through + 'T00:00:00Z') !== through ||
  Date.parse(through + 'T15:00:00Z') > Date.now()
)
  throw Error('Pass a complete calendar day in Seoul, YYYY-MM-DD.')
const cutoff = new Date(Date.parse(through + 'T15:00:00Z') - 1000)
  .toISOString()
  .replace('.000', '')
const items = []
let count
for (let page = 1; page <= 10; page++) {
  const query =
    'is:pr author:PHJ2000 is:merged is:public -user:PHJ2000 merged:<=' + cutoff
  const response = JSON.parse(
    execFileSync(
      'gh',
      [
        'api',
        '--method',
        'GET',
        'search/issues',
        '-f',
        'q=' + query,
        '-f',
        'sort=created',
        '-f',
        'order=desc',
        '-f',
        'per_page=100',
        '-f',
        'page=' + page,
      ],
      { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
    ),
  )
  count ??= response.total_count
  if (
    response.total_count !== count ||
    count > 1000 ||
    response.incomplete_results
  )
    throw Error(
      'Incomplete or changing search. Split by merge date before updating.',
    )
  for (const pr of response.items) {
    const repo = new URL(pr.html_url).pathname.split('/').slice(1, 3).join('/')
    if (
      pr.user?.id !== 105151063 ||
      !pr.pull_request?.merged_at ||
      pr.html_url !== prUrl(repo, pr.number)
    )
      throw Error('Unexpected author, state or URL')
    items.push({
      repo,
      id: pr.number,
      heading: pr.title,
      merged: pr.pull_request.merged_at,
    })
  }
  if (items.length === count) break
}
if (
  items.length !== count ||
  new Set(items.map((x) => prUrl(x.repo, x.id))).size !== count
)
  throw Error('Incomplete result')
const next = snapshot(items, through)
const old = JSON.parse(readFileSync(new URL('merged.json', import.meta.url)))
const previous = new Set(old.records.map((item) => item.repo))
mkdirSync('.work', { recursive: true })
writeFileSync('.work/candidate.json', JSON.stringify(next, null, 2) + '\n')
console.log(
  'Review .work/candidate.json and classify new repositories before replacing _studio/merged.json.',
)
console.log({
  through,
  records: next.records.length,
  newRepositories: [
    ...new Set(
      next.records
        .map((item) => item.repo)
        .filter((repo) => !previous.has(repo)),
    ),
  ],
})
