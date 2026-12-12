export const arrow =
  '<svg aria-hidden="true" viewBox="0 0 18 18" width="16" height="16"><path d="M4 14 14 4M4 4h10v10"/></svg>'
export const down =
  '<svg aria-hidden="true" viewBox="0 0 18 18" width="17" height="17"><path d="M9 2v10m-4-4 4 4 4-4M3 13v3h12v-3"/></svg>'
export const right =
  '<svg aria-hidden="true" viewBox="0 0 18 18" width="17" height="17"><path d="M2 9h14m-6-6 6 6-6 6"/></svg>'
export const plus =
  '<svg aria-hidden="true" viewBox="0 0 18 18" width="22" height="22"><path d="M3 9h12"/><path class="vertical" d="M9 3v12"/></svg>'
export const mail =
  '<svg aria-hidden="true" viewBox="0 0 18 18" width="18" height="18"><rect x="1" y="3" width="16" height="12" rx="2"/><path d="m2 4 7 6 7-6"/></svg>'
export const link =
  '<svg aria-hidden="true" viewBox="0 0 18 18" width="16" height="16"><path d="M6.5 5.5 9 3a4.25 4.25 0 0 1 6 6l-2 2M5 7 3 9a4.25 4.25 0 0 0 6 6l2.5-2.5m-6-1 7-7"/></svg>'

export function reservations(en) {
  const paths = Array.from({ length: 10 }, (_, i) => {
    const y = 30 + i * 16
    return `<path d="M38 ${y} H65 C124 ${y} 120 102 182 102" stroke="#74c6af" stroke-width="1.3" opacity=".62"/>
  <circle cx="34" cy="${y}" r="4" fill="#a0efc2"/>`
  }).join('')
  return `<svg class="requests" viewBox="0 0 482 207" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <g fill="none">
 ${paths}
 <circle cx="196" cy="102" r="47" fill="#113f39" stroke="#528e7c" stroke-dasharray="3 5"/>
 <circle cx="196" cy="102" r="38" fill="#173f39" stroke="#a0efc2" stroke-width="1.5"/>
 <g stroke="#bff8c9" stroke-width="2">
 <ellipse cx="196" cy="90" rx="16" ry="6"/>
 <path d="M180 90v24a16 6 0 0 0 32 0V90m-32 12a16 6 0 0 0 32 0"/>
 </g>
 <path d="M234 102C280 102 280 49 317 49h15" stroke="#a7f7b6" stroke-width="2"/>
 <path d="M234 102C280 102 280 155 317 155h15" stroke="#a6cfc7" stroke-width="2" stroke-dasharray="5 5"/>
 <circle cx="335" cy="49" r="6" fill="#baffbd"/>
 <circle cx="335" cy="155" r="6" fill="#c9dbd8"/>
 </g>
 <g font-size="16" font-family="PHJ,system-ui,sans-serif" fill="#cbe2db">
 <text x="10" y="201">10 POST</text>
 <text x="196" y="173" text-anchor="middle" font-size="15" letter-spacing="1.2">UNIQUE</text>
 <text x="356" y="45" fill="#baffbd" font-size="24" font-weight="740">201 × 1</text>
 <text x="356" y="69">${en ? 'Created' : '예약 성공'}</text>
 <text x="356" y="151" fill="#f1f9f8" font-size="24" font-weight="740">409 × 9</text>
 <text x="356" y="175">${en ? 'Conflict' : '중복 요청'}</text>
 </g></svg>`
}

export function queries(en) {
  const t = (k, e) => (en ? e : k)
  const bars = (before, after) =>
    [before, after]
      .map(
        (n, i) =>
          `<div><span>${i ? t('개선 후', 'After') : t('개선 전', 'Before')}</span><i aria-hidden="true" class="bar count-${n}"></i><strong>${n}</strong></div>`,
      )
      .join('')
  return `<div class="queries">
 <div><b>${t('투표한 게시글', 'Voted posts')}</b>${bars(44, 4)}</div>
 <div><b>${t('내 게시글', 'My posts')}</b>${bars(24, 5)}</div>
 </div>`
}
