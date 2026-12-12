import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  dateInSeoul,
  snapshot,
  group,
  validate,
  projects,
  prUrl,
} from './records.mjs'
import { contributions, stories } from './content.mjs'
import { files, serve } from './preview.mjs'

const data = JSON.parse(readFileSync('_studio/merged.json'))
const { through, records } = data
const select = (key) => records.filter((x) => group(x.repo) === key)
test('Counts include ports but not companion projects and study groups', () => {
  assert.equal(validate(data), data)
  assert.equal(
    records.length,
    select('wigul').length + select('beach').length + select('external').length,
  )
  if (through === '2026-12-12') {
    assert.deepEqual(
      ['wigul', 'beach', 'external'].map((key) => select(key).length),
      [110, 79, 110],
    )
    assert.equal(new Set(select('external').map((x) => x.repo)).size, 79)
  }
  for (const repo of [
    'PHJ2000/test',
    'beach-Complex/other',
    'ApptiveDev/workshop-git',
    '2025-PULSE/AtCoder-Study',
    'SaGongSa-404/404_FE',
  ])
    assert.equal(group(repo), null)
})
test('Calendar day ends at 15:00 UTC', () => {
  assert.equal(dateInSeoul('2026-12-12T14:59:59Z'), '2026-12-12')
  assert.equal(dateInSeoul('2026-12-12T15:00:00Z'), '2026-12-13')
  assert.throws(() => dateInSeoul('2026-02-29T00:00:00Z'))
})
test('Snapshots are ordered, scoped, unique and cannot include future entries', () => {
  assert.deepEqual(snapshot(records.slice().reverse(), through), data)
  assert.throws(() =>
    validate({ through, records: [...records, records.at(-1)] }),
  )
  for (const edit of [
    { heading: ' ' },
    { id: -1 },
    { repo: '../other/a' },
    { repo: 'x/<evil>' },
    { repo: 'A/x?y' },
    { merged: '9999-01-01T00:00:00Z' },
    { heading: 'Invalid\u202e' },
  ]) {
    assert.throws(() =>
      validate({ through, records: [{ ...records[0], ...edit }] }),
    )
  }
})
test('Every case points to the same source in both translations', () => {
  function evidence(en) {
    const facts = stories(en).flatMap((p) =>
      p.cases.map((c) => [
        c.id,
        c.prs.map((n) => prUrl(projects[p.id], n)),
        (c.sources || []).map((s) => s[1]),
      ]),
    )
    facts.push(
      ...contributions(en).map((c) => [
        c.repo,
        c.prs.map((n) => prUrl(c.repo, n)),
      ]),
    )
    return facts
  }
  assert.equal(evidence(false).length, 12)
  assert.deepEqual(evidence(false), evidence(true))
})
test('All static files fit the portable bundle, preview exposes only runtime files', async (t) => {
  const { web, url } = await serve()
  t.after(() => web.close())
  for (const file of files) {
    const r = await fetch(url + file)
    assert.equal(r.status, 200)
    const payload = await r.arrayBuffer()
    assert.ok(payload.byteLength)
    assert.ok(payload.byteLength < (file.endsWith('pdf') ? 1500000 : 500000))
  }
  for (const name of [
    '_studio/merged.json',
    '.git/HEAD',
    'package.json',
    '_studio/cloudflare.html',
    '.work/qa.pdf',
  ])
    assert.equal((await fetch(url + name)).status, 404)
  assert.equal((await fetch(url, { method: 'POST' })).status, 405)
})
test('Case citations and local assets are present without third-party scripts', () => {
  for (const file of ['index.html', 'en.html', 'prs.html', 'prs-en.html']) {
    const html = readFileSync(file, 'utf8')
    for (const [, src] of html.matchAll(/\bsrc="([^"]+)"/g))
      assert.ok(files.includes(src.replace(/^\.\//, '')))
    assert.ok(!html.includes('cloudflareinsights.com'))
    assert.ok(!html.includes('undefined'))
    if (file.startsWith('prs')) {
      for (const x of records)
        assert.ok(html.includes('href="' + prUrl(x.repo, x.id) + '"'))
    } else {
      for (const id of [
        'wigul-query',
        'wigul-deploy',
        'beach-email',
        'beach-reservation',
        'skills',
        'oss',
        'wigul',
        'beach',
      ])
        assert.ok(html.includes('id="' + id + '"'))
    }
  }
})
