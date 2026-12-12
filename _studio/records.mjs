// UTC input from GitHub, Seoul calendar dates in the index.
export const projects = {
  wigul: 'SaGongSa-404/404_BE',
  beach: 'Beach-complex/Beach_complex',
}
export const excludedOwners = Object.values(projects)
  .map((value) => value.split('/')[0])
  .concat('2025-PULSE', 'ApptiveDev', 'PHJ2000')
export function group(repo) {
  const slug = repo.toLowerCase()
  for (const [key, project] of Object.entries(projects))
    if (slug === project.toLowerCase()) return key
  if (excludedOwners.some((name) => name.toLowerCase() === slug.split('/')[0]))
    return null
  return 'external'
}
export function dateInSeoul(stamp) {
  const instant = new Date(stamp)
  if (
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(stamp) ||
    !Number.isFinite(+instant) ||
    instant.toISOString().replace('.000', '') !== stamp
  )
    throw Error('Invalid GitHub timestamp')
  return new Date(+instant + 9 * 3600000).toISOString().slice(0, 10)
}
export function prUrl(repo, id) {
  if (!/^[\w-]+\/[\w.-]+$/.test(repo) || !Number.isSafeInteger(id) || id < 1)
    throw Error('Invalid pull request')
  return `https://github.com/${repo}/pull/${id}`
}
export function validate(data) {
  const { through, records } = data
  if (
    !Array.isArray(records) ||
    !records.length ||
    dateInSeoul(through + 'T00:00:00Z') !== through
  )
    throw Error('Invalid date or records')
  const urls = new Set()
  let last
  for (const { repo, id, heading, merged } of records) {
    const url = prUrl(repo, id).toLowerCase()
    if (
      !group(repo) ||
      typeof heading !== 'string' ||
      !heading.trim() ||
      heading.length > 512 ||
      /[\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(heading)
    )
      throw Error('Invalid record ' + url)
    if (urls.has(url) || dateInSeoul(merged) > through || last < merged)
      throw Error('Duplicate, future or unordered record ' + url)
    urls.add(url)
    last = merged
  }
  return data
}
export function snapshot(items, through) {
  return validate({
    through,
    records: items
      .filter((p) => group(p.repo) && dateInSeoul(p.merged) <= through)
      .map(({ repo, id, heading, merged }) => ({ repo, id, heading, merged }))
      .sort(
        (a, b) =>
          b.merged.localeCompare(a.merged) ||
          a.repo.localeCompare(b.repo, 'en') ||
          b.id - a.id,
      ),
  })
}
