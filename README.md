# Sangteol Office · 상털이 비서실

매일 굴러가는 자동화를 한 화면에서 보는 따뜻한 사무실 + 칠판 감성 대시보드입니다.

- **사무실(홈)** — 아이소메트릭 비서실 일러스트 위 말풍선, 상태 칩, KPI 4칸, **칠판 포스트잇 보드**(열려 있는 일 · 오늘의 리마인더 · 내 메모), 운영 현황 카드 5개(탭하면 상세)
- **일정** — 이번 달 주요 일정 타임라인(D-day 배지)
- **체크** — 확인만 해 주면 되는 선택 항목

모바일(390px)에서는 한 줄, PC(900px 이상)에서는 사무실·칠판 2단 + 카드 2열로 보입니다.

## 데이터 갱신

모든 내용은 `data.json`에서 읽어옵니다. `index.html`은 `./data.json`을 fetch해서 그리고,
실패하면 내장 기본값(`FALLBACK`)을 보여줍니다. 현황이 바뀌면 **`data.json`만 갱신해 커밋·푸시**하면 됩니다.

```bash
# 예시: 갱신 후 배포
git add data.json && git commit -m "chore: update dashboard data" && git push origin main
git push origin main:gh-pages
```

`data.json` 구조

| 키 | 설명 |
| --- | --- |
| `updatedLabel` | 화면 하단에 표시할 기준 시각 |
| `brand` / `hero` | 헤더 배지·제목, 사무실 말풍선 문구 |
| `kpis[]` | 상단 4칸 요약 (`label`, `value`, `unit`, `delta`) |
| `cards[]` | 현황 카드 (`title`, `status`, `headline`, `short`, `sections[]`) |
| `schedule[]` | 일정 (`date`, `time`, `title`, `note`) |
| `checks[]` | 확인 대기 항목 (`title`, `question`, `options[]`, `note`) |

`sections`는 `chips` · `rows` · `stat` · `note` · `list` · `links` 블록으로 조합합니다.

### 화면이 데이터를 쓰는 방식

| 화면 요소 | 데이터 출처 |
| --- | --- |
| 사무실 말풍선 | `hero.bubble` |
| 사무실 아래 상태 칩 | `kpis[0]` · `kpis[1]` · 가장 가까운 `schedule` · `kpis[2]` |
| KPI 4칸 | `kpis[]` (`action`으로 상세 모달·탭 연결) |
| 칠판 **열려 있는 일** | `checks[]` (앞 4건, 탭하면 체크 탭) |
| 칠판 **오늘의 리마인더** | `schedule[]` 중 오늘 이후 3건 |
| 칠판 **핵심 공지** | `hero.bubble` + `cards[].status` 한 줄 |
| 운영 현황 카드 | `cards[]` |
| 일정 탭 | `schedule[]` |
| 체크 탭 | `checks[]` |

### 칠판에 직접 붙이는 메모

사용자가 칠판의 **＋ 메모 붙이기**로 남기는 메모는 브라우저 `localStorage`에만 저장됩니다
(키 `sangteol.office.board.v1`, 최대 20개, 기기별). 서버·`data.json`과 무관하므로 갱신해도 지워지지 않습니다.
체크 탭에서 고른 답도 `sangteol.office.checks.v1`에 저장됩니다.

### 초대코드 '누구에게 줬는지' 메모

`똑똑수첩 · 초대코드 관리` 모달에서 코드 행마다 붙는 한 줄 메모는
브라우저 `localStorage`(키 `sangteol.office.inviteMemo.v1`, `{"SR8320": "내 PC"}` 형태, 기기별)에만 저장됩니다.
공개 저장소에 동료 이름이 올라가지 않게 하려는 장치이므로 서버·`data.json`으로 보내지 않습니다.
`data.json`이 매일 갱신돼도 코드(`SR-XXXX` / `SRXXXX`, 2026-12-05 v132부터의 8자리 `ABCD-2345` / `ABCD2345`)별로 자동으로 다시 그려지고, 입력하던 내용은 그대로 남습니다.

## 프라이버시

이 저장소는 **공개(Public)** 이고 GitHub Pages로 배포됩니다. 아래 정보는 코드·데이터에 넣지 않습니다.

- 실명, 전화번호, 이메일, 집·직장 주소, 차량번호
- 계좌·카드·대출·신용 등 금융 정보
- 예약·탑승·주문 상세, 판매자·거래 동네

운영 현황(품목, 금액대, 일정, 선택지)만 담습니다.

## 구성

- `index.html` — 앱 전체(스타일·스크립트 포함, 의존성 없음. 제목 글꼴만 Google Fonts 사용, 실패 시 시스템 글꼴)
- `data.json` — 표시 데이터
- `assets/office.jpg` — 사무실 뷰 아이소메트릭 일러스트(1200×936, 187KB)
- `assets/hero.jpg` · `assets/hero.png` — 이전 디자인의 히어로 일러스트(지금 화면에서는 쓰지 않음)
- `manifest.json` · `sw.js` · `assets/icon-192.png` · `assets/icon-512.png` — 홈 화면 앱(PWA)
- `.nojekyll` — GitHub Pages Jekyll 처리 생략

홈 화면에 추가(iOS: 공유 → 홈 화면에 추가 / Android: Chrome 메뉴 → 홈 화면에 추가)하면
앱처럼 전체 화면으로 열립니다.
