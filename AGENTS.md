# Wang & Hyo Archive(WHArchive) 작업 규칙

어떤 에이전트(Claude, Codex 등)가 작업하든 이 규칙을 그대로 따른다.
이 문서의 규칙과 현재 코드가 다르면 코드를 기준으로 하고, 이 문서를 고친다.
사용자에게 보내는 답변, 보고, 커밋 메시지는 모두 한국어로 쓴다.

## 1. 프로젝트

- 성준·효진이 함께 다녀온 곳과 함께 고른 것을 기록하는 정적 아카이브다.
- 빌드 과정과 프레임워크 없이 HTML, CSS, 바닐라 JS만 쓴다. npm, React, 번들러는 추가하지 않는다.
- 배포: GitHub `WangSungJoon/WHArchive`의 main 브랜치를 그대로 GitHub Pages로 서비스한다.
  - 주소: https://wanghyo.wasement.com/ (커스텀 도메인, HTTPS 강제). 예전 `wangsungjoon.github.io/WHArchive/`는 이 주소로 넘어간다.
  - 루트의 `CNAME` 파일이 도메인 설정이다. 지우거나 바꾸지 않는다.
  - main에 push하면 바로 배포된다.
- 외부 의존은 CDN 두 개뿐이다.
  - Pretendard 폰트
  - Leaflet 지도: cdnjs에서 불러오고, 실패하면 jsdelivr로 대체한다.

## 2. 레벨 구조와 폴더

```
L0 홈              /index.html                   카테고리별 기록 목록
L1 카테고리        홈의 구역 (#trip, #coop, #recipe)     별도 페이지 없음. 한 카테고리가 6개를 넘으면 그때 분리
L2 기록 페이지     /<카테고리>/<YYYY-MM-주제>/    예: trip/2026-11-hongkong/, coop/2026-12-car/
L3 페이지 안 탭    하단 탭(.nav)                  모든 기록 페이지 공통
```

| 카테고리 | id | 들어가는 것 |
|---|---|---|
| 여행 | `trip` | 같이 다녀온 곳, 다녀올 곳 |
| 협력 | `coop` | Cooperation. 차·집처럼 함께 고르고 회의해서 정한 것 |
| 레시피 | `recipe` | 함께 해 먹은 것. 한 끼 차림을 기록 하나로 |

- **새 기록 추가**
  1. `<카테고리>/<YYYY-MM-주제>/index.html`을 만든다.
  2. `shell.js`의 `ITEMS`에 한 줄을 추가한다.
  3. 홈 목록에 자동으로 나타난다.
- **ITEMS 항목 형식**
  - `{cat, label, title, country, date, path}` 형식으로 쓴다.
  - `label`: 기록의 이름. 예: `우리들의 첫 여행지`
  - `title`: 카드 오른쪽 칸에 크게 나오는 도시나 대상. 예: `홍콩`, `차`
  - `country`: `title` 아래 작게 나오는 나라. 예: `베트남`. 여행이 아니면 생략한다.
  - `date`: `2026.11.06 – 11.09` 형식. 협력 기록처럼 기간이 없으면 `2026.12`. 아직 연도만 정해졌으면 `2027` (그해 맨 위에 '준비 중'으로 나온다)
  - 정렬은 자동으로 최신이 위다. 기간은 끝나는 날 기준이고, 월만 있는 날짜(`2026.12`)는 그 달의 구체 날짜보다 아래로 간다.
  - `path`가 없으면 점선 테두리의 '준비 중' 카드로 나온다.
- **본문 시작:** 홈과 협력 페이지 본문에는 사이트 제목, 카테고리 설명 문구, 우리·두리 인사를 두지 않고 바로 내용부터 시작한다. 홈은 카테고리 제목과 기록 카드만 있다. 사이트 이름은 상단 바 로고가 맡는다.
- **새 카테고리 추가**: `shell.js`의 `CATS`에 한 줄을 추가한다. 홈 구역이 자동으로 생긴다.
- **이미지 위치**
  - 우리·두리 이미지와 아이콘은 루트 `img/` 하나에만 둔다.
  - 한 기록에서만 쓰는 사진은 그 기록 폴더의 `img/`에 둔다. 예: `coop/2026-12-car/img/gv70/`
- 기록마다 페이지 전용 CSS를 둔다.
  - 여행 페이지는 루트 `common.css`를 함께 쓴다.
  - 협력(차) 페이지는 자체 `style.css`를 쓴다.
  - 레시피 페이지는 여행 페이지 틀(`common.css`, 가로 스와이프)을 쓴다. 순서 그림은 색연필 화풍으로, 기록 폴더의 `img/draw.html`에서 고치고 `img/draw.sh`로 webp를 다시 뽑는다.

## 3. 공통 셸 (shell.js · shell.css)

모든 페이지에서 반드시 지키는 틀이다.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="(상대경로)/shell.css">   <!-- 페이지 CSS보다 먼저 -->
<link rel="stylesheet" href="페이지.css">
...
<body>
<script src="(상대경로)/shell.js"></script>          <!-- body 바로 다음 줄, defer·async 금지 -->
```

- **상단 바**
  - 홈 왼쪽 위에는 Wang & Hyo Archive 로고(아이콘 + 글자)를 테두리 없이 둔다.
  - 기록 페이지 왼쪽 위에는 로고 대신 뒤로가기 아이콘 버튼(‹, 44px, 테두리 없음)을 둔다. 홈 목록의 그 카테고리 구역(`#trip`, `#coop`)으로 간다. 오른쪽에는 `카테고리 › 기록` 현재 위치를 표시한다.
  - 메뉴 버튼과 메뉴는 두지 않는다. 다른 기록으로 가는 길은 뒤로가기 → 홈 목록 하나다.
  - 로고 글자는 React Bits SplitText(rise)를 CSS로 옮긴 첫 등장 애니메이션을 쓴다. 글자마다 아래 40px에서 50ms 간격으로 1.25초 동안 떠오른다. 홈에서 방문(탭 세션)당 처음 한 번만 재생하고(`sessionStorage` `wh_intro`), 폰트가 준비된 뒤 시작한다.
  - 바는 sticky로 흐름 안에 자리를 차지한다. 화면 위에 떠서 본문을 가리면 안 된다.
- 페이지에서 상단 바를 따로 만들거나 고치지 않는다. 바꿀 것이 있으면 `shell.js`와 `shell.css`에서 고친다.
- **하단 탭**
  - 모든 기록 페이지가 `.nav > .nav-in > .btn.raise` 구조를 같이 쓰고, 각 버튼은 `<b>번호</b>이름` 형식이다.
  - 탭은 4개를 기준으로 한다.
  - 하단 탭에도 메뉴(☰) 버튼을 두지 않는다.
- **쌓임 순서 (z-index)**: 아래 순서를 지킨다.
  - 본문은 10 이하로 둔다. 지도 `.map`은 1이다.
  - 하단 탭 1100
  - 상단 바 1200
  - `<dialog>`는 top layer에 뜬다.
  - 위 값과 겹치는 z-index를 새로 만들지 않는다.
- **하단 여백**: 본문 맨 아래에 `calc(100px + env(safe-area-inset-bottom))` 여백을 둔다. 하단 탭이 마지막 내용을 가리지 않게 하기 위해서다.
- **두 가지 페이지 틀**
  - 여행: `body`를 100dvh로 고정하고, `.pages`를 가로 스와이프(scroll-snap)로 넘긴다. 각 `.page`가 세로로 스크롤되고, 주소는 `#p1`~`#p4`를 쓴다.
  - 협력: 창 전체가 스크롤되고, `#home` 같은 해시로 탭을 바꾼다.

## 4. 디자인 시스템

- **색은 토큰만 쓴다.** 새 색을 직접 쓰지 않는다.

| 토큰 | 값 | 용도 |
|---|---|---|
| `--bg` | `#e5e3dc` | 종이 배경 |
| `--fg` / `--line` | `#2a2926` | 먹 글자, 먹 선 |
| `--surface` | `#d9d6cc` | 눌림, hover, 입력칸 면 |
| `--muted-fg` | `#4a4843` | 보조 글자 |
| `--line-soft` | 먹 25% | 목록 구분선 |
| `--accent` | `#a93a20` | 주홍 먹. **글자와 글자가 올라가는 면에만** 쓴다 |
| `--mark` | `#e14d2a` | 주홍. **장식(글자가 아닌 것)에만** 쓴다. h2 앞 네모, 바 등 |
| `--positive` / `--warning` | `#2e6a3e` / `#7a5200` | 확정·좋음 / 주의 |

- **모양**
  - 모서리는 0이다.
  - 그림자 대신 '솟는 상자'(`.raise`)를 쓴다.
  - 선은 1.5px 먹 선이다.
- **솟는 상자 `.raise`**
  - 누를 수 있는 것(버튼, 링크 카드, 체크 상자)에 쓴다.
  - hover, focus, active 상태와 선택된 항목은 `--d:0px`로 내려앉는다.
  - 선택된 항목은 먹 반전(`--fg` 배경, `--bg` 글자)으로 표시한다.
- **현재 보고 있는 기록**: 뱃지를 쓰지 않고 주홍 테두리(`--accent`)로만 표시한다.
- **글자 크기**
  - `--t-display 28 / title 20 / section 16 / body 15 / label 13 / meta 12`
  - 640px 이하에서는 display 24, title 18
- **글꼴**: Pretendard를 쓰고, `word-break:keep-all`로 단어 중간에서 줄이 바뀌지 않게 한다. 숫자 열에는 `.num`(tabular-nums)을 쓴다.
- **h2 제목**: 앞에 12px `--mark` 네모를 붙인다. 우리·두리 이미지가 있는 h2는 네모 대신 그 이미지가 레이블이 된다(5장, `shell.css` 제목 레이블).
- **상단 머리말**: 여행 페이지 첫 화면에는 `.eyebrow`(`WANG ♥ HYO · 도시`)를 쓴다.
- **화면 크기**
  - 모바일 375px을 먼저 맞추고, 데스크톱은 본문 최대 폭 880px 기준으로 맞춘다. 협력 페이지는 1120px이다.
  - 중단점은 640, 760, 860, 900px을 쓴다.
- **hover**: `@media (hover:hover) and (pointer:fine)` 안에서만 정의한다. 모바일에서 hover가 눌린 채로 남지 않게 하기 위해서다.
- **움직임**
  - `--curve-out` 곡선을 쓰고, 지속 시간은 120~500ms로 한다.
  - `prefers-reduced-motion`이 켜져 있으면 움직임을 끈다.
- **다크 모드**
  - 여행 페이지는 라이트 전용이다.
  - 협력 페이지는 토큰을 바꿔서 다크 모드를 지원한다.
  - 공통 셸은 토큰만 쓰므로 두 경우 모두 자동으로 맞는다.

## 5. 우리·두리 (마스코트)

- **우리 `woori_*`**(턱시도)와 **두리 `doori_*`**(리본·니트, 장면에서는 드레스)는 그 자체로 존재하는 캐릭터다. 특정 사람을 나타내지 않는다.
- 파일은 루트 `img/wd/`에 있다. 지금 있는 파일만 쓰고, 새 이미지를 임의로 만들지 않는다.
  - 원본은 `~/Documents/loadofmarriage/wooridoori/`(감정 `woori|doori/emotion/png/`, 장면 `together/scene/png/`, 320px 투명 PNG)이다. 감정은 144px, 장면은 192px webp로 바꿔 넣는다(`cwebp -q 82 -alpha_q 90 -resize`).
  - 감정 `<woori|doori>_<감정>.webp` — 우리·두리 모두 같은 16종: happy, love, affection, confident, laughing, celebrating, yummy, touched, sad, hurt, angry, flustered, shy, pondering, sleepy, thankful
  - 장면 `scene_<장면>.webp` — 둘이 함께 나오는 16종: proposal(청혼), kiss, puzzle(하트 퍼즐), sulking(삐짐), calendar(달력 가리키기), budget(계산기·영수증), comfort(위로), march(꽃잎 속 행진), honeymoon(선글라스·캐리어), fortune(수정구), compatibility(궁합 98%), whisper(귓속말), forever(노부부), umbrella(우산), relax(소파 낮잠), bow(인사)
- 모두 장식용 이미지다. 항상 `alt="" aria-hidden="true"`를 붙이고, 정보를 이미지로만 전달하지 않는다.

**감정·장면 → 쓰는 곳**

| 이미지 | 쓰는 곳 | 실제 예 |
|---|---|---|
| 장면 (honeymoon·kiss·march 등) | 여행 첫머리 | 홍콩 honeymoon, 호짬 kiss, 호치민 2027 march |
| scene_calendar | 일정, 방문 계획 | 일자별 상세 일정, 지점 목록(마곡·영등포·종로) |
| scene_whisper | 회화 | 상황별 여행 회화 |
| scene_budget | 돈, 가격 | 트림별 가격 |
| scene_bow | 떠나보낸 것, 작별 | 당근에 판 것 |
| happy | 좋은 것, 준비물 | 준비물(사람별), 좋은 점 |
| celebrating | 채택, 들인 것, 큰 날 | 최종 채택, 들인 것, 일정 중 하이라이트 날 |
| yummy | 간식·쇼핑, 먹는 날 | 간식 · 쇼핑 리스트 |
| confident | 사람 이름표, 직접 해볼 것 | 항공편 이름표, "전시차·시승 직접 확인" |
| love · affection | 마음에 드는 것, 보고 싶은 것 | GV70 실물, 색상 계열 비교, 효진이네 집 |
| pondering | 고민, 비교 | 한눈에 비교, 1·2·3안, 내장 색상 |
| laughing · flustered | 신나는 날, 반전 | 일정 중 눈에 띄는 날 |
| sad · hurt | 아쉬운 점, 마지막 날 | 아쉬운 점, 마지막 날 |
| sleepy | 이동·도착만 있는 날, 허탕 | 여행 첫날(이동일), 지점 전시(전시차 없음) |
| angry | 금지, 주의, 반입 불가 | 반입 주의 — 사기 전에 |

**배치 위치와 크기**

| 위치 | 클래스 | 크기 | 규칙 |
|---|---|---|---|
| 홈 카테고리 제목 h2 | `.mi` | 44px | `shell.js` CATS의 `mi` (여행 honeymoon, 협력 compatibility, 레시피 두리 yummy). 자리는 섹션 제목과 같다 |
| 여행 페이지 첫머리 h1 | `.duo` | 80px | 장면 하나, 오른쪽 끝 |
| 탭(페이지) 제목 h1 | `.mi.h` | 48px | 감정 하나 또는 장면 하나, 오른쪽 끝 |
| 섹션 제목 h2·h3 | `.mi` | h2 44px, h3 36px | 감정 하나 또는 장면 하나. 주홍 네모 대신 제목 앞(좌상단, 위로 살짝 올림)에 두고 글자와 8px 띄운다. 겹치지 않는다. 규칙은 `shell.css` 한 곳(`h2>img.mi`, `h3>img.mi`)에만 둔다 |
| 사람 이름표 `.who` | `.mi` | 32px | 이름 앞. 성준이면 우리, 효진이면 두리 |
| 여행 일자 머리줄 | `mascot:{일차:'이름_감정'}` | 32px | 그날 분위기에 맞는 감정 |
| 데이터로 그리는 제목 | 항목의 `mi:'이름'` | 32px | 회화·쇼핑 그룹(`{h:'커피', mi:'woori_affection', …}`). 구역 이름처럼 카드 안 소제목에는 넣지 않는다 |

- **규칙**
  - 제목 하나에 이미지는 하나만 둔다. 둘이 함께 나올 때는 따로 놓지 않고 장면(`scene_*`) 하나를 쓴다.
  - 본문 문장이나 표 안에는 넣지 않는다.
  - 바로 이어지는 섹션에는 같은 감정·장면을 반복하지 않는다.
  - 한 화면(스크롤 한 번 분량)에 이미지는 2~3개를 넘기지 않는다.
- 셸 로고에는 `img/icon.png`(march 장면 192px, 투명 배경)를 쓴다. 파비콘(브라우저 탭)과 홈 화면 아이콘도 같은 파일이다.

## 6. 문구와 표기

- 한국어로 짧게 쓴다. 제목과 항목은 명사형으로 쓴다(예: "가득 주유", "출발 전 확인"). 긴 설명은 접어 두는 '펼침'으로 숨긴다.
- **날짜**
  - 목록(ITEMS): `2026.11.06 – 11.09`. 줄표(–) 앞뒤에 공백을 둔다.
  - 페이지 안 알약: `11/06 (금) – 11/09 (월) · 3박 4일`
  - D-day 표시: `출발까지 D-n` → `여행 n일차` → `다녀왔어요 💕`
- **금액**: `toLocaleString('ko-KR') + '원'`으로 쓰고, 현지 통화 옆에는 원화 환산을 괄호로 붙인다. 여행 페이지 맨 위에는 환율 계산기(`.fx`)를 고정한다.
- 조사한 데이터 블록 위에는 `/* 조사 기준일 YYYY-MM-DD — 출처 */` 주석을 단다.
- **외부 링크**: `target="_blank" rel="noopener"`를 붙인다. 지도는 구글맵 검색 링크(`gmapQ`)를 쓴다.
- 페이지 `<title>`은 `<기록 이름> · Wang & Hyo Archive` 형식이다. HTML에서는 `&amp;`로 쓴다.

## 7. 데이터와 저장

- localStorage 키는 기록마다 다른 접두어를 쓴다. 예: `hk_`(홍콩), `vn_`(호짬), `hcm_`(호치민 2027), `car_`(차), `xmas_`(2026 크리스마스)
- **이미 쓰고 있는 키의 이름이나 형식은 바꾸지 않는다.** 바꾸면 사용자가 체크해 둔 내용이 사라진다. 형식을 바꿔야 하면 `_v2`처럼 새 키를 만든다.
- 저장소 접근은 `store.get/set`(try/catch로 감싼 것)으로만 한다.
- 협력(차) 페이지 데이터는 `data/*.json`에서 고치고 `python merge.py`로 `data.js`를 다시 만든다. fetch 대신 이렇게 하는 것은 file://로 열어도 동작하게 하기 위해서다.

## 8. 접근성

- 탭은 `role="tab"`과 `aria-selected`, 또는 `aria-current="page"`로 상태를 알린다.
- 터치 영역은 최소 44px로 한다. 입력칸 글자는 16px로 한다(iOS 확대 방지).
- 팝업은 네이티브 `<dialog>`를 쓴다. 키보드 포커스 표시는 `:focus-visible`로 한다.
- safe-area를 처리한다. 상단은 셸 바가 맡고, 하단은 하단 탭과 본문 여백이 맡는다.

## 9. 메타 (모든 페이지 공통)

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#e5e3dc">
<meta name="robots" content="noindex,nofollow">        <!-- 검색 노출 금지 -->
<link rel="icon" type="image/png" href="(상대경로)/img/icon.png">
<link rel="apple-touch-icon" href="(상대경로)/img/icon.png">
```

## 10. 작업 절차

- **확인**: 수정한 뒤에는 폰(375px)과 데스크톱(1280px)에서 다음을 확인한다.
  - 상단 바(홈 로고 첫 등장, 기록 페이지 뒤로가기), 하단 탭
  - 가려지는 영역이 없는지
- **커밋 메시지**: 한국어로 무엇을 어떻게 바꿨는지 한 줄로 쓴다. 범위가 있으면 앞에 붙인다. 예: `여행 목록: 버튼 그림자 여백 확보 — hover 시 스크롤 생기지 않게`
- main에 push하면 바로 배포된다. 사용자가 요청했을 때만 push한다.
