# Random IF 설계문서

> 만약 내가 랜덤으로 정해진다면?
> 슬롯이 정해 주는 설정(성별 → 나이 → 직업 …)에 맞춰 즉석으로 멘트를 쓰는 연기 놀이입니다. 다 만든 플레이는 예능 프로그램처럼 다시 재생해 볼 수 있고, 다른 사람의 플레이에 좋아요를 누를 수 있습니다.

## 1. 기술 스택과 현재 상태

| 항목 | 내용 |
|---|---|
| 프레임워크 | Next.js 16 (App Router, `src/`). 설정은 `cacheComponents: true`, `reactCompiler: true` |
| 스타일 | Tailwind v4. 디자인 토큰은 `src/app/globals.css`에 있음 |
| DB | Neon Postgres (싱가포르), Drizzle ORM, `@neondatabase/serverless` (neon-http 드라이버) |
| 배포 | Vercel, Function Region은 `sin1` |
| 이미 구현됨 | DB 스키마와 마이그레이션, 포맷 2개 시드, `/api/health`, 디자인 시스템과 UI 컴포넌트(`src/components/ui`) |

### Next 16 주의사항
- `export const dynamic = "force-dynamic"`을 쓰면 빌드가 실패합니다. 쓰지 마세요.
- DB를 읽는 서버 컴포넌트는 `<Suspense>`로 감싸야 합니다. 요청마다 새로 읽어야 하면 `await connection()`(`next/server`)을 쓰세요.
- 포맷 목록처럼 거의 바뀌지 않는 데이터는 `"use cache"`와 `cacheLife("hours")`로 캐시하세요.

## 2. 화면 구성

| 경로 | 화면 | 렌더링 |
|---|---|---|
| `/` | 홈: 히어로, 포맷 선택, 인기 플레이 미리보기 | 서버 |
| `/play/[formatId]` | 플레이: 슬롯 → 멘트 입력을 반복 | 클라이언트 |
| `/p/[playId]` | 재생: 완성된 플레이를 예능처럼 재생 | 서버 데이터 + 클라이언트 재생 |
| `/feed?sort=top\|new&format=` | 피드: 인기순/최신순, 포맷 필터 | 서버, 커서 페이지네이션 |

## 3. 플레이 흐름 (`/play/[formatId]`)

```
[인트로] 포맷 제목 + "시작!" 버튼
   ↓
[단계 i] 질문 라벨 표시 (예: "나이는?")
   → "돌려!" 버튼 → SlotReel이 돌다가 결과에 멈춤 (예: 88세)
   → 결과가 Caption(pop)으로 튀어나옴
   → NextQuestionChip으로 다음 질문을 미리 보여줌 (마지막 단계면 "마지막!" 표시)
   → 멘트 입력 textarea (1~120자, 필수)
   → "다음" 버튼으로 i+1 단계로
   ↓
[완료] 닉네임 입력 (1~12자, 기본값은 랜덤 닉네임) → 저장 → /p/[id]로 이동
```

- **다시하기:** 어느 단계에서든 누를 수 있습니다. 확인 UI를 거친 뒤 상태를 초기화하고 1단계부터 다시 시작합니다. 브라우저 `confirm()`이 아니라 화면 안의 확인 UI를 쓰세요.
- **결과 추첨은 클라이언트에서 해도 됩니다.** 경쟁 요소가 없어서 서버 검증까지는 필요 없습니다.
  - `pick` 타입은 `options` 중 균등 확률로 하나를 고릅니다.
  - `range` 타입은 `min`~`max` 사이 정수를 고르고 `suffix`를 붙입니다.
- **SlotReel의 `items`:**
  - `pick` 타입은 `options` 전체를 넘깁니다.
  - `range` 타입은 범위 안의 랜덤 숫자 8개를 넘깁니다.
- 진행 중인 상태는 `sessionStorage`에 저장해서 새로고침해도 이어갈 수 있게 합니다. 접근은 반드시 try/catch로 감싸세요.
- 상태는 불변으로 업데이트합니다(`useReducer` 권장).

## 4. 재생 화면 (`/p/[playId]`)

- TvFrame 안에서 단계를 순서대로 자동 재생합니다.
  1. 질문 라벨
  2. 슬롯 회전 (`durationMs` 1200)
  3. 결과 Caption(pop)
  4. 멘트를 SubtitleLine에 타이핑 효과로 출력 (글자당 40ms)
  5. 1.2초 쉬고 다음 단계로
- 컨트롤: 재생/일시정지, 처음부터, 건너뛰기(전체 결과 한 번에 보기)
- 마지막에 전체 요약을 보여줍니다. 예: "88세 · 여 · 우주비행사 · 브라질". 그 아래에 LikeButton, 공유 버튼(링크 복사, Web Share API), "나도 해보기" 버튼을 둡니다.
- `generateMetadata`로 OG 정보를 채웁니다. 예: `"소개팅 | 88세 여 우주비행사"` + 첫 멘트. OG 이미지(`opengraph-image.tsx`)는 2차 작업입니다.

## 5. 피드 (`/feed`)

- 정렬: `top`은 `like_count desc, created_at desc`, `new`는 `created_at desc` (인덱스 있음)
- 20개씩 불러오고, 커서 기반으로 "더 보기" 또는 무한 스크롤
- 카드는 `PlayCard`를 쓰고, `likeSlot`에 `LikeButton`을 넣습니다.

## 6. API

응답 형식은 `{ success: boolean, data?: T, error?: string }`로 통일합니다. 입력은 전부 zod로 검증합니다.

| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/api/formats` | 포맷 목록 (서버 컴포넌트에서 DB를 직접 읽는다면 생략 가능) |
| POST | `/api/plays` | 플레이 저장. body는 `{formatId, nickname, steps:[{question,result,line}]}`. steps 개수가 포맷의 질문 수와 같아야 하고, 각 `question`이 포맷의 라벨과 일치해야 함. 결과로 `{id}` 반환 |
| GET | `/api/plays?sort&format&cursor` | 피드 목록 |
| POST | `/api/plays/[id]/like` | 좋아요 토글. 결과로 `{liked, likeCount}` 반환 |

### 좋아요와 익명 식별
- 처음 방문할 때 `rif_vid` 쿠키를 발급합니다. 값은 랜덤 UUID이고, httpOnly, SameSite=Lax, 유효기간 1년입니다. 이 값을 `voter_id`로 씁니다.
- 좋아요 토글은 **하나의 트랜잭션(또는 CTE)** 으로 처리합니다. `likes` 테이블에 insert하거나 delete하고, `plays.like_count`를 ±1 합니다. `likes`의 PK가 `(play_id, voter_id)`라서 중복 좋아요가 막힙니다.
  - neon-http 드라이버는 대화형 트랜잭션을 지원하지 않습니다. `db.batch([...])`나 CTE 단일 쿼리를 쓰세요.
- 레이트 리밋: 우선 같은 `voter_id`의 좋아요를 1초에 1회로 제한합니다(메모리 기반으로 충분). 저장 API는 IP당 분당 5회로 제한합니다.

## 7. 욕설 마스킹

- **입력은 막지 않습니다.** 원문은 그대로 DB에 저장하고, **화면에 보여줄 때 서버에서 마스킹**합니다. 원문은 클라이언트로 보내지 않습니다.
- 마스킹 규칙: 첫 글자만 남기고 나머지는 `*`로 바꿉니다. 예: `시발` → `시*`, `개새끼` → `개**`
- `SubtitleLine`이 `*`로 된 구간을 빨간 "삐-" 박스로 표시합니다.
- 구현 위치: `src/lib/profanity.ts`의 `maskProfanity(text: string): string` (순수 함수)
  - 사전과 정규식을 함께 써서 변형 표현도 잡습니다.
    - 글자 사이의 공백, 숫자, 특수문자: `시1발`, `시 발`, `시.발`
    - 자모 축약: `ㅅㅂ`, `ㅂㅅ`, `ㅈㄴ`
    - 영어 섞기: `시bal`
    - 된소리와 유사 글자: `씨발`, `싀발`, `쉬발`
  - 정상 단어가 잘못 걸리지 않게 하세요. 예: "시발점", "수박"은 마스킹하면 안 됩니다.
- 단위 테스트를 반드시 작성합니다(vitest). 마스킹 대상 케이스 20개 이상, 정상 단어 케이스 10개 이상.
- 닉네임에도 같은 마스킹을 적용합니다.

## 8. 시드 데이터 개선

지금은 두 포맷의 질문 구성이 똑같습니다. 포맷마다 다르게 바꾸세요. 시드 스크립트는 upsert 방식으로 수정합니다.

- **소개팅** (blind-date): 성별, 나이, 직업, 국적, 취미, 이상형, 첫마디 무드
- **이직면접** (job-interview): 지원 직무, 나이, 경력(연차), 전 직장, 퇴사 사유, 희망 연봉, 특기
- 옵션은 웃긴 조합이 나오도록 평범한 것과 황당한 것을 섞습니다. 예: 직업에 "공무원"과 "은퇴한 악당"을 함께 넣기

## 9. 디자인 시스템 (반드시 지킬 것)

**콘셉트는 "TV 예능 자막"입니다.** 크림색 종이 배경에 점 패턴을 깔고, 그 위에 어두운 방송 화면(TvFrame)을 올립니다. 텍스트는 굵은 외곽선이 들어간 자막 스타일입니다.

- **토큰** (Tailwind 클래스로 사용)
  - 색: `ink`, `ink-2`, `ink-3`, `paper`, `paper-2`, `cap-yellow`, `cap-pink`, `cap-sky`, `cap-lime`, `cap-red`, `muted`
  - 폰트: `font-display` (Black Han Sans), `font-sans` (Noto Sans KR)
  - 그림자: `shadow-chunk`, `shadow-chunk-sm`
- **컴포넌트** (`@/components/ui`)
  - `Caption`: 자막 텍스트. color, size, tilt, pop 속성
  - `TvFrame`: 방송 화면. channel에 포맷명, progress에 "3 / 6"
  - `SlotReel`: 표시 전용. 추첨은 바깥에서 하고 `result`를 넘긴 뒤 `spinning=true`로 바꾸면 돌기 시작합니다. 멈추면 `onSettled`가 호출됩니다. `onSettled`는 `useCallback`으로 고정하세요.
  - `ChunkyButton`: 주요 동작 버튼. variant는 yellow, pink, sky, ghost
  - `SubtitleLine`: 멘트 자막바. 마스킹된 텍스트를 넘기면 됩니다.
  - `NextQuestionChip`, `StatChip`, `LikeButton`, `PlayCard`
- **규칙**
  - 새 색이나 폰트를 추가하지 마세요. 필요하면 토큰부터 추가합니다.
  - 화면마다 강조 동작은 하나만 둡니다. 노란 ChunkyButton은 화면당 1개입니다.
  - 모바일 우선입니다. 기준 폭 390px이고, 콘텐츠 최대 폭은 `max-w-md`(플레이·재생)와 `max-w-5xl`(피드)입니다.
  - 컴포넌트 수정은 Claude 담당입니다. 기능상 꼭 필요한 경우에만 props 추가 정도로 최소한만 고치세요.
- **히어로 카피**
  - 메인: "만약 내가 **랜덤**이라면?"
  - 서브: "슬롯이 정해준 인생으로 즉석 연기!"

## 10. 코드 규칙

- 파일은 400줄 이하, 함수는 50줄 이하로 유지합니다. 기능 단위로 나눕니다(`src/features/play`, `src/features/feed` …).
- 객체를 직접 변경하지 말고 불변 업데이트를 씁니다. `console.log`를 남기지 마세요.
- 에러는 사용자에게 친절한 메시지로 보여주고, 서버 로그에는 상세 내용을 남깁니다.

## 11. 완료 기준

1. `npm run build`와 `npm run lint`가 통과합니다.
2. vitest 단위 테스트가 통과합니다. 대상은 마스킹, 추첨, zod 스키마이고 핵심 로직 커버리지는 80% 이상입니다.
3. 실제 DB로 다음 흐름이 동작합니다: 포맷 선택 → 6~7단계 플레이 → 저장 → `/p/[id]` 재생 → 좋아요 토글(새로고침해도 유지, 중복 불가) → 피드에서 인기순/최신순 반영
4. 욕설이 들어간 멘트를 저장하면 재생 화면과 피드에서 `시*`처럼 보입니다.
5. 390px 폭에서 가로 스크롤이 생기지 않습니다.
