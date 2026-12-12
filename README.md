# 박재홍 · Backend Engineer

[한국어](index.html) · [English](en.html) · [한국어 PDF](portfolio.pdf) · [English PDF](portfolio-en.pdf)

위굴과 Beach Complex에서 맡은 백엔드 작업 8건과 외부 프로젝트에 기여한 사례 4건을 정리했습니다. 첫 화면에서 동시 예약 테스트와 목록 조회 SQL 수를 전환할 수 있습니다. 근거 링크는 해당 PR과 공개 테스트 파일의 특정 커밋을 가리킵니다.

## 읽기

`index.html`을 브라우저에서 열면 됩니다. 정적 파일만 사용하므로 별도 서버나 계정이 필요하지 않습니다. 외부 링크를 따라갈 때는 인터넷 연결이 필요합니다.

- 사례 오른쪽의 링크 아이콘으로 해당 사례를 바로 여는 주소를 선택합니다. 언어를 바꿔도 같은 사례로 이동합니다.
- [PR 기록](prs.html)에서 `networknt #1291`처럼 프로젝트와 PR 번호를 함께 입력하거나 날짜로 찾습니다. 원문 제목은 번역하지 않습니다. 검색, 정렬, 페이지 번호는 URL의 `#` 뒤에 남으므로 공유 전에 확인하세요.
- 스크립트를 꺼도 근거와 목록 전체를 읽을 수 있습니다. 이때는 브라우저의 페이지 검색을 사용합니다. 사이트의 이메일 링크는 스크립트로 조합합니다. PDF에도 기존에 공개한 연락처를 실었습니다.
- 인쇄할 때는 본문에서 A4, 배율 100%, 브라우저 머리글과 바닥글 끄기를 권장합니다. 미리 만든 PDF는 언어별로 4쪽입니다. 기록 목록에서 인쇄하면 현재 표시한 행만 인쇄합니다.

## 집계 근거

2026년 12월 12일 한국 시각까지 PHJ2000이 직접 작성하고 병합된 공개 PR을 셌습니다. [GitHub 검색](https://github.com/search?q=is%3Apr+is%3Amerged+is%3Apublic+author%3APHJ2000+-user%3APHJ2000+merged%3A%3C%3D2026-12-12T14%3A59%3A59Z&type=pullrequests)의 모수가 바뀔 수 있어 저장소, 번호, 제목과 병합 시각을 [스냅샷](./_studio/merged.json)에 보존했습니다.

| 범위 | 병합 PR |
| --- | ---: |
| [위굴 백엔드](https://github.com/SaGongSa-404/404_BE) | 110 |
| [Beach Complex 백엔드](https://github.com/Beach-complex/Beach_complex) | 79 |
| 외부 공개 저장소 79곳 | 110 |

본인 소유 저장소는 검색에서 제외합니다. 외부 기여에서는 두 서비스의 다른 팀 저장소와 2025-PULSE 및 ApptiveDev의 활동 9건도 제외했습니다. 같은 수정을 다른 브랜치에 반영한 경우 PR별 한 건으로 집계합니다. 목록 조회 수치는 Hibernate가 목록별 20건을 읽을 때 준비한 SQL 문 수입니다. 테스트와 배포의 확인 범위, SMTP 중복 발송 가능성, 마지막 EC2 접속 실패는 각 사례에 적었습니다.

## 편집과 검증

Node.js 22 이상에서 저장소 루트를 기준으로 실행합니다. 원본은 `_studio/content.mjs`, `_studio/build.mjs`, `_studio/paper.mjs`, `assets/`입니다. 웹과 인쇄물을 같은 자료에서 만듭니다. 생성한 HTML과 PDF도 함께 커밋합니다.

```sh
npm ci
npx playwright install chromium
npm run build
npm run preview
```

미리보기는 `http://127.0.0.1:4173/portfolio/`에서 런타임 파일만 제공합니다. 다른 포트가 필요하면 `PORT`를 지정합니다. 이미 설치한 Chrome으로 검사하려면 `PLAYWRIGHT_CHANNEL=chrome`을 설정합니다.

```sh
npm run check
npm run pdf
npm test
python3 _studio/package.py
```

- `check`는 생성본 일치, 집계 분류, 날짜, 중복, 근거 링크와 미리보기 파일 범위를 검사합니다.
- `pdf`는 네 쪽 모두의 여백과 글꼴 로딩을 검사합니다. 한 언어라도 검사에 실패하면 두 파일 모두 덮어쓰지 않습니다.
- `test`는 320~1600px의 10개 너비에서 기능을 점검합니다. 390px과 1376px에서는 axe 검사와 전체 PR 목록 대조를 추가합니다. 자동 검사로 모든 접근성 문제를 찾을 수는 없습니다.
- `package.py`는 Python 표준 라이브러리와 Node를 사용해 `.work/PHJ2000-portfolio.zip`을 만듭니다. 압축을 풀어 `index.html`을 여세요. GitHub Pages 하위 경로에도 같은 파일 구조를 사용할 수 있습니다.

### 기록 갱신

GitHub CLI에 로그인한 환경에서 `npm run snapshot -- 2026-12-12`처럼 기준일을 지정합니다. 지정하지 않으면 한국 시각 어제까지 조회합니다. 공개 PR 목록만 조회하며 저장소에는 쓰지 않습니다. GitHub 검색 결과가 1,000건을 넘거나 페이지 간 합계가 맞지 않으면 중단합니다. 그 경우 병합 날짜 구간을 나눠 조회하고 중복과 누락을 확인해야 합니다.

1. `.work/candidate.json`을 기존 자료와 비교합니다. 새 저장소가 팀 활동, 스터디, 외부 기여 중 어디에 속하는지 확인하고 `_studio/records.mjs`의 분류를 검토합니다.
2. 검토한 결과로 `_studio/merged.json`을 교체합니다. 활동 기간과 배포 기록은 자동으로 바뀌지 않으므로 원문을 확인해 사례와 이 표를 갱신합니다.
3. 사이트, 글꼴, PDF 순으로 다시 만들고 두 언어를 검사합니다.

### 글꼴과 외부 연결

기존 사이트에서 쓰던 [Pretendard v1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9/packages/pretendard/dist/web/variable)를 사용 글자에 맞춰 줄이고 PHJ Type으로 이름을 바꿨습니다. [SIL Open Font License 1.1](assets/OFL.txt) 문서를 함께 둡니다. 새 글자로 바꾼 뒤에는 다음 절차로 CSS를 재생성합니다. 출력물에 없는 문자는 시스템 글꼴로 표시합니다.

```sh
mkdir -p .work
curl -fL https://raw.githubusercontent.com/orioncactus/pretendard/v1.3.9/packages/pretendard/dist/web/variable/woff2/PretendardVariable.woff2 -o .work/PretendardVariable.woff2
python3 -m venv .work/env
.work/env/bin/python -m pip install 'fonttools[woff]==4.69.1' 'brotli==1.2.1'
.work/env/bin/python _studio/fonts.py
```

기본 빌드는 통계 수집 스크립트를 넣지 않습니다. 기존 Cloudflare Web Analytics의 공개 사이트 설정은 `_studio/cloudflare.html`에 남겨 두었습니다. 해당 설정과 개인정보 안내를 검토한 뒤 별도로 `npm run build -- --analytics`를 실행해야 포함됩니다. 이 경우 페이지 방문 정보가 외부로 전송될 수 있습니다. 검증 및 ZIP 제작은 기본 빌드 기준입니다.
