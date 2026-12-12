import { projects } from './records.mjs'

export const productUrl =
  'https://play.google.com/store/apps/details?id=com.sa0sa.wigul&hl=ko&gl=KR'
const wigulTests =
  'https://github.com/' +
  projects.wigul +
  '/blob/9f87823e9f26fbcc84ecd6a0fbb74f54f5351d95/src/test/java/com/sagongsa/backend/'
const beachTests =
  'https://github.com/' +
  projects.beach +
  '/blob/35123a7a0120f009fe55fde35a5c30b14393b835/src/test/java/com/beachcheck/'
const beachRun = 'https://github.com/' + projects.beach + '/actions/runs/'

export const skills = [
  [
    'Backend',
    'Java 21 · Spring Boot · MVC · Security · JPA · Hibernate · JdbcTemplate · JWT · OAuth',
  ],
  ['Data', 'PostgreSQL · PostGIS · Flyway · Caffeine'],
  ['Testing', 'JUnit 5 · MockMvc · Testcontainers · JaCoCo'],
  [
    'Delivery',
    'GitHub Actions · Docker · GHCR · AWS EC2 · GCP VM · Caddy · systemd',
  ],
  [
    'Observability',
    'Micrometer Tracing · OpenTelemetry · Tempo · Alloy · Loki · Grafana',
  ],
]

export function stories(en) {
  const t = (ko, english) => (en ? english : ko)
  const test = t('통합 테스트', 'Integration test')
  return [
    {
      id: 'wigul',
      name: t('위굴', 'Wigul'),
      role: t('백엔드 · 배포 및 운영', 'Backend · Deployment & operations'),
      period: '2026.03 — 2026.11',
      summary: t(
        '구매 전 예산과 질문으로 충동구매를 줄이는 소비 기록 서비스입니다. 인증부터 위시 저장, 구매 결정, 7일 후 알림과 회고까지 백엔드를 맡았습니다.',
        'A spending journal with a budget check. I built sign-in, saved items, purchase decisions and a seven-day follow-up.',
      ),
      flow: t(
        ['위시 저장', '예산 확인', '구매 결정', '7일 후 회고'],
        ['Save', 'Check budget', 'Decide', 'Reflect in 7 days'],
      ),
      extra: {
        pr: 180,
        title: t('위시 등록의 멱등성', 'Idempotent requests'),
        description: t(
          '사용자와 Idempotency-Key를 묶어 재전송에는 기존 결과를 돌려주고, 같은 상품을 별도로 저장하는 요청은 허용했습니다.',
          'I combined the user and Idempotency-Key so retries return the saved result. A separate request can still save the same item again.',
        ),
      },
      cases: [
        {
          id: 'wigul-query',
          topic: 'JPA',
          title: t(
            '목록 20건의 쿼리 수를 줄인 방법',
            'Reducing queries for a 20-item page',
          ),
          result: t(
            '투표 목록 44 → 4회 · 내 게시글 24 → 5회',
            'Voted posts 44 → 4 · My posts 24 → 5',
          ),
          problem: t(
            '마이페이지에서 게시글을 하나 읽을 때마다 투표를 다시 조회했습니다. 투표 목록의 작성자와 상품도 개별 쿼리로 불러왔습니다.',
            'The profile page fetched votes per post. The votes page fetched authors and items one at a time.',
          ),
          change: t(
            '현재 페이지의 게시글 ID로 투표를 한 번에 조회했습니다. 투표 목록은 fetch join으로 게시글과 작성자, 상품을 함께 읽고 활성 투표에 부분 인덱스를 추가했습니다.',
            'I batched votes for all post IDs, fetched posts with authors and items in one join, and indexed active votes by user and date.',
          ),
          check: t(
            'PostgreSQL에 목록별 20건을 넣고 Hibernate 통계를 초기화한 뒤 준비한 SQL 문 수를 셌습니다. 응답 시간은 측정 범위에서 제외했습니다.',
            'The PostgreSQL test resets Hibernate statistics and counts prepared statements for 20 rows per list. It does not measure latency.',
          ),
          prs: [246],
          sources: [
            [
              test,
              wigulTests +
                'mypage/MypageQueryCountIntegrationTest.java#L45-L89',
            ],
          ],
        },
        {
          id: 'wigul-decision',
          topic: 'PostgreSQL',
          title: t(
            '결정과 예산을 함께 저장하기',
            'Keeping decisions and budgets together',
          ),
          result: t(
            '저장 실패 시 전체 취소 · 중복 차감 방지',
            'All-or-nothing writes · One budget change',
          ),
          problem: t(
            '구매를 확정하면 위시 상태, 월 예산, 알림과 결정 이력이 바뀝니다. 알림만 저장에 실패해도 예산과 이력이 어긋날 수 있습니다.',
            'Confirming a purchase updates an item, the budget, a reminder and an event. A partial write could leave the balance out of sync.',
          ),
          change: t(
            '네 변경을 하나의 트랜잭션에 넣고 결정 시점의 기록을 결과로 돌려줬습니다. 금액 범위와 중복 조건은 PostgreSQL 제약으로도 검사했습니다.',
            'I committed the four writes in one transaction and returned a snapshot of the decision. Database constraints also enforce amount ranges and uniqueness.',
          ),
          check: t(
            'Testcontainers에서 PostgreSQL과 Flyway를 실행했습니다. 알림 저장이 실패하면 앞선 쓰기도 취소되고, 같은 결정을 동시에 완료해도 예산이 한 번만 바뀌는지 확인했습니다.',
            'On PostgreSQL in Testcontainers, I checked rollback after a failed reminder write and a single budget change for concurrent confirmations.',
          ),
          prs: [6, 20, 48],
          sources: [
            [
              test,
              wigulTests + 'decision/DecisionApiIntegrationTest.java#L51-L96',
            ],
          ],
        },
        {
          id: 'wigul-queue',
          topic: 'Worker',
          title: t(
            '늦게 끝난 워커의 덮어쓰기 차단',
            'Rejecting stale worker results',
          ),
          result: t(
            '재선점 후 이전 시도의 성공과 실패 모두 차단',
            'Old attempts cannot finish a reclaimed job',
          ),
          problem: t(
            '상품 수집 작업이 지연돼 다른 워커가 작업을 이어받아도 이전 워커가 뒤늦게 성공이나 실패를 기록할 수 있었습니다.',
            'After a slow import was reclaimed, the old worker could still write its result.',
          ),
          change: t(
            '요청에는 202와 조회 주소를 반환하고 PostgreSQL 큐에서 SKIP LOCKED로 작업을 가져왔습니다. 같은 URL은 한 번만 수집하고, 시도 번호가 맞아야 대표 작업과 연결된 작업을 갱신합니다.',
            'I returned 202 and a status URL, claimed work with SKIP LOCKED and coalesced identical URLs. The attempt number guards writes to the lead job and its followers.',
          ),
          check: t(
            '작업을 만료시킨 뒤 이전 시도의 성공과 실패를 각각 전달했습니다. 새 작업과 대기 중인 후속 작업이 모두 바뀌지 않는지 확인했습니다.',
            'I expired the claim and replayed both success and failure from the old worker. Neither could overwrite the new job or its followers.',
          ),
          prs: [191, 224, 260],
          sources: [
            [
              test,
              wigulTests +
                'itemimport/job/ShoppingImportJobOwnershipIntegrationTest.java',
            ],
          ],
        },
        {
          id: 'wigul-deploy',
          topic: 'Caddy',
          title: t(
            '트래픽 전환 전에 새 버전 확인하기',
            'Checking health before switching traffic',
          ),
          result: t(
            '단일 QA 가상 머신에서 전환과 복귀 확인',
            'Switch and return rehearsed on one QA VM',
          ),
          problem: t(
            'QA 서버의 기존 프로세스를 바로 교체하면 새 버전이 준비되는 동안 요청이 실패할 수 있었습니다.',
            'Replacing the running QA process directly could drop requests while the new version started.',
          ),
          change: t(
            '8081에서 새 버전을 실행하고 /health를 확인한 뒤 Caddy를 전환했습니다. 8080 교체가 끝나면 원래 포트로 돌아가고, 실패하면 8081로 요청을 보냅니다.',
            'I started the new build on 8081, checked /health and switched Caddy. It routes back after 8080 recovers and stays on 8081 if replacement fails.',
          ),
          check: t(
            'GCP QA 서버에서 포트 전환과 복귀를 리허설했습니다. 단일 서버 장애는 남으며, 스키마 변경 시 두 버전의 호환성을 별도로 확인해야 합니다.',
            'I rehearsed both switches on the GCP QA server. A host failure still affects both processes. Schema changes require a compatibility check.',
          ),
          prs: [174],
          sources: [
            [
              t('요청 제한 및 지표 · #253', 'Rate limits & metrics · #253'),
              'https://github.com/' + projects.wigul + '/pull/253',
            ],
          ],
        },
      ],
    },
    {
      id: 'beach',
      name: 'Beach Complex',
      period: '2025.10 — 2026.11',
      role: t('백엔드 · 인프라', 'Backend · Infrastructure'),
      summary: t(
        '위치에 따라 가까운 해수욕장의 날씨와 혼잡도를 보여주고 예약과 알림을 제공하는 서비스입니다. 백엔드와 AWS 배포, 로그와 요청 추적 환경을 맡았습니다.',
        'A location-based service for beach conditions, reservations and alerts. I worked on the backend, AWS delivery, logging and distributed tracing.',
      ),
      flow: t(
        ['날씨 수집', '위치 검색', '예약', '알림'],
        ['Collect', 'Find nearby', 'Reserve', 'Notify'],
      ),
      extra: {
        pr: 96,
        title: t('외부 데이터 수집', 'Collecting conditions'),
        description: t(
          '혼잡도와 날씨를 주기적으로 수집해 관측 이력과 조회용 현재 상태를 분리했습니다. 응답이 없는 지점은 건너뛰고 다른 지점을 계속 처리합니다.',
          'I separated observations from the current state used for reads. Collection continues at other stations when one station does not respond.',
        ),
      },
      cases: [
        {
          id: 'beach-reservation',
          topic: 'Concurrency',
          title: t(
            '동시에 들어온 예약 10건을 처리하는 법',
            'Handling ten concurrent reservations',
          ),
          result: t(
            '201 응답 1건 · 409 응답 9건 · DB 저장 1건',
            'One 201 · Nine 409s · One row stored',
          ),
          problem: t(
            '같은 사용자가 같은 해수욕장과 시각을 예약하면 두 요청이 사전 조회를 모두 통과할 수 있습니다. 중복 응답도 충돌 시점에 따라 달랐습니다.',
            'Two requests for the same person, beach and time could both pass the first lookup. The response depended on when the conflict surfaced.',
          ),
          change: t(
            'DB의 UNIQUE 제약을 유지하고, 저장 중에 중복이 확인돼도 HTTP 409와 오류 코드 RESERVATION_DUPLICATE를 돌려주도록 통일했습니다.',
            'I kept the UNIQUE constraint and mapped duplicates, including conflicts detected at write time, to HTTP 409 with RESERVATION_DUPLICATE.',
          ),
          check: t(
            '고정 시각과 실제 저장소를 사용해 MockMvc에서 스레드 10개로 요청했습니다. 응답 수와 최종 DB 행을 함께 검사하고, 취소 뒤 재예약도 확인했습니다.',
            'I used MockMvc with a fixed clock, a real repository and ten threads. I asserted the responses and final row count, and tested rebooking after cancellation.',
          ),
          prs: [155],
          sources: [
            [
              test,
              beachTests +
                'reservation/integration/ReservationControllerIntegrationTest.java#L511-L599',
            ],
          ],
        },
        {
          id: 'beach-email',
          topic: 'Retry',
          title: t(
            '재시작 후에도 이어지는 인증 메일',
            'Resuming verification emails after restart',
          ),
          result: t(
            '작업과 시도 이력을 보존하고 최대 4회 시도',
            'Durable history · Up to four attempts',
          ),
          problem: t(
            '서버가 꺼지면 메모리에서 대기하던 발송 작업과 재시도 상태가 함께 사라졌습니다.',
            'Stopping the server discarded pending messages and their retry state.',
          ),
          change: t(
            '인증 토큰과 암호화한 메일 작업을 함께 저장했습니다. 워커는 시도 번호를 먼저 기록하고 트랜잭션 밖에서 SMTP를 호출합니다. 점유 기간이 만료되면 다른 워커가 이어받습니다.',
            'I stored the token and encrypted job together. Workers commit the attempt number before calling SMTP outside the transaction. An expired lease allows recovery.',
          ),
          check: t(
            '같은 DB로 서버 컨텍스트를 다시 띄우고 두 워커의 동시 실행과 늦은 완료를 재현했습니다. SMTP 수락 뒤 DB 기록이 실패하면 메일이 중복 발송될 수 있습니다.',
            'I restarted the application context against the same database and tested two workers and stale completions. A failed write after SMTP acceptance can still cause duplicate delivery.',
          ),
          prs: [271],
          sources: [
            [
              test,
              beachTests +
                'auth/integration/EmailJobIntegrationTest.java#L73-L298',
            ],
          ],
        },
        {
          id: 'beach-trace',
          topic: 'Tracing',
          title: t(
            '비동기 작업까지 요청 흐름 추적하기',
            'Following a request across async work',
          ),
          result: t(
            'Grafana에서 요청 로그와 Trace를 양방향으로 연결',
            'Linked logs and traces in both directions',
          ),
          problem: t(
            'HTTP 요청, 이메일, 스케줄러가 따로 로그를 남겨 어느 단계부터 처리가 지연됐는지 파악하기 어려웠습니다.',
            'Separate HTTP, email and scheduler logs made it hard to tell where processing had stalled.',
          ),
          change: t(
            'Micrometer와 OpenTelemetry로 구간을 나누고 로그에 trace ID를 연결했습니다. 복구한 이메일은 원래 요청과 Span Link로 잇고 Alloy와 Loki로 로그를 수집했습니다.',
            'I instrumented spans with Micrometer and OpenTelemetry, included trace IDs in logs, linked recovered jobs to their origin and shipped logs via Alloy to Loki.',
          ),
          check: t(
            '메모리 내보내기 도구로 부모 구간과 오류 전달, 작업이 끝난 뒤 로그 문맥 정리를 확인했습니다. 스케줄러 결과는 성공, 건너뜀, 오류 세 값으로 제한했습니다.',
            'An in-memory exporter verified parent spans, propagated errors and log-context cleanup. I limited scheduler outcomes to success, skipped and error.',
          ),
          prs: [236, 237, 243, 244, 246, 264],
        },
        {
          id: 'beach-deploy',
          topic: 'AWS',
          title: t(
            '빌드부터 EC2 배포까지 실패 지점 기록',
            'Locating failures in the EC2 pipeline',
          ),
          result: t(
            '9월 18일 배포 성공 · 11월 1일 SSH 단계 실패',
            'Sep 18 deployed · Nov 1 stopped at SSH',
          ),
          problem: t(
            '이미지 빌드가 끝나도 서버 접속이나 설정 문제로 서비스가 시작되지 않을 수 있습니다.',
            'A completed image build can still be followed by a connection or startup failure.',
          ),
          change: t(
            '이미지에 커밋 SHA를 붙여 GHCR에 올리고 EC2에서는 환경 파일로 설정을 주입했습니다. 배포 뒤 Actuator로 상태를 확인하고 실패하면 컨테이너 상태와 로그를 남겼습니다.',
            'I tagged images by commit SHA, pushed to GHCR and loaded settings on EC2. After deployment I checked Actuator health and captured container state and logs on failure.',
          ),
          check: t(
            '2026년 11월 1일 실행은 이미지 업로드 후 EC2 SSH 연결에서 멈췄습니다. 이후 배포가 복구됐다는 기록은 집계일에 확인하지 못했습니다.',
            'The November 1, 2026 run reached the registry but stopped at EC2 SSH. I could not verify a successful recovery by the snapshot date.',
          ),
          prs: [209, 216],
          sources: [
            ['09.18 · ' + t('성공', 'Success'), beachRun + '35329635508'],
            ['11.01 · ' + t('실패', 'Failure'), beachRun + '41298701025'],
          ],
        },
      ],
    },
  ]
}
export function contributions(en) {
  const t = (ko, english) => (en ? english : ko)
  return [
    {
      repo: 'networknt/json-schema-validator',
      prs: [1290, 1291],
      example: '9007199254740993 % 2',
      title: t('큰 정수의 배수 판정 오류', 'Keeping large integers exact'),
      detail: t(
        '정수 9007199254740993이 double 변환으로 짝수가 되던 문제를 고쳤습니다. multipleOf 검사에서 정수와 BigDecimal을 보존합니다. JSON을 읽을 때 이미 잃은 정밀도는 복구할 수 없습니다.',
        'Rounding through a double made 9007199254740993 appear even. I preserved integer and BigDecimal values in multipleOf checks. Digits lost by the reader cannot be recovered.',
      ),
      verify: t(
        'master 138건, 2.x 136건 회귀 테스트 통과',
        '138 regression cases on master and 136 on 2.x passed',
      ),
    },
    {
      repo: 'RoaringBitmap/RoaringBitmap',
      prs: [853],
      example: 'Roaring64Bitmap.remove()',
      title: t(
        '삭제 뒤 깨지는 직렬화 결과',
        'A broken round trip after removal',
      ),
      detail: t(
        '요소를 지울 때 비트맵 컨테이너가 배열로 바뀌어도 이전 참조가 남았습니다. 교체한 컨테이너를 반영해 직렬화한 데이터를 다시 읽을 수 있게 했습니다.',
        'Removing a value could replace a bitmap container with an array while leaving a stale reference behind. I retained the replacement so portable serialization round-trips correctly.',
      ),
      verify: t(
        '서로 다른 상위 키 3개로 전환 임계값 재현',
        'Reproduced the transition with three high keys',
      ),
    },
    {
      repo: 'javaparser/javaparser',
      prs: [5151],
      example: '- -x   ≠   --x',
      title: t(
        '출력 과정에서 바뀌는 연산자',
        'Preserving unary operator boundaries',
      ),
      detail: t(
        '단항 마이너스 두 개가 감소 연산자로 합쳐져 식의 의미가 달라졌습니다. 프린터 세 곳에서 토큰 경계를 지키고 기존 증가·감소 연산자를 유지했습니다.',
        'Two unary minus signs could become a decrement. I fixed token boundaries in three printers while preserving existing increment and decrement operators.',
      ),
      verify: t(
        '회귀 테스트 33건 중 수정 전 22건 실패, 수정 후 모두 통과',
        '22 of 33 regressions failed before the fix. All 33 passed after it.',
      ),
    },
    {
      repo: 'jdbc-observations/datasource-proxy',
      prs: [135],
      example: 'NUL   →   \\u0000',
      title: t(
        '제어 문자가 든 JDBC 로그',
        'Valid JSON logs for control characters',
      ),
      detail: t(
        'SQL에 NUL 같은 제어 문자가 있으면 JSON 로그를 읽을 수 없었습니다. 짧은 이스케이프는 유지하고 나머지 제어 문자를 유니코드로 이스케이프했습니다.',
        'Control characters in SQL broke JSON logs. I retained short escapes and used Unicode escapes for the remaining characters below U+0020.',
      ),
      verify: t(
        'Java 8 테스트 533건 통과, JSON 파서로 원문 복원 확인',
        '533 tests passed on Java 8. JSON parsing recovered the original SQL.',
      ),
    },
  ]
}
