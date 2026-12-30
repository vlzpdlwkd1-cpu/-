/* 똑똑수첩 — 오프라인 캐시 */
/* 2026-12-30 — v2.6.5(v26500) · 런처 v142 · 서버 v18 유지: 360px 미니창 상단 탭바 겹침 수정(탭 숨김·순서 변경 기기 대응).
   · css/rf.css @media (max-width: 479px) — 상단 탭 칸 폭을 자리 순서 고정 비율(.79fr 1.26fr 1.18fr 1fr 1fr .82fr) 대신
     지금 보이는 탭 글자에 맞추는 auto 칸 + justify-content:space-between 으로 바꿔, 탭을 숨기거나 순서를 바꾼 기기에서
     긴 이름(예: 계산기·타이머)이 옆 탭 이름과 겹치던 문제를 고쳤습니다(기본 순서 간격·글자 크기·6열 그대로 · 탭 칸 overflow hidden).
     캐시 v26400 → v26500. 런처 v142 · 서버 v18 그대로 */
/* 2026-12-30 — v2.6.4(v26400) · 런처 v142 · 서버 v18 유지: 10 송수신 현장용 초간결 개편 + 4 키스트링 · 빠른조회/HUD 스펙 1줄 띠.
   · 10 송수신 1 수치 판별 — 주소 검색 · 지도(Leaflet/OSM/Nominatim) · [내 위치] · 위치 기록 · JSON 백업 완전 제거(외부 요청 0건 · 100% 로컬) ·
     상단 입력 금지 pill · 함께 확인할 것 체크박스 4개 줄 제거 · 수치 입력 → 참고 판정 → 고객 안내 멘트 복사 전폭 한 화면 ·
     3구간 막대 · 방향 화살표 · RPLMN 힌트 · 고객 안내 멘트는 그대로.
   · 4 키스트링 서브탭 신설 — 공개 갤럭시 현장 점검 코드 7종(*#0011# · *#0*# · *#06# · *#1234# · *#12580*369# · *#9900# · *#2663#) ·
     검색 · 분류 칩 · 1탭 복사 · 360 미니창 대응(*#0808# · *#7353# · *#0228# 미수록).
   · 빠른조회/HUD 예상수리비 팝업 — 모델명 바로 아래 방수·eSIM·무선충전·W 1줄 스펙 띠(hd.js hdSpecHtml · app.css .hd-spec 라이트/다크) ·
     기존 window.__modelSpec(data/model-specs.json 125종) 사용 · 표에 없는 기종은 숨김.
     캐시 v26300 → v26400. 런처 v142 · 서버 v18 그대로 */
/* 2026-12-30 — v2.6.3(v26300) · 런처 v142 · 서버 v18 유지: 10 송수신 3구간 막대·도로명 자동 재검색.
   · 수치별 약전계 막대를 3구간(약함·보통·양호) 범위 트랙으로 직관화 — 구간 색(약함 연한 레드-그레이 #FEE2E2 ·
     보통 뉴트럴 그레이 · 양호 연한 블루 · 다크 저채도) + 막대 안 구간 이름·범위 텍스트 + 현재 값 마커 + 행별 방향 화살표
     (RSRP/RSRQ/SINR/RSCP/ECIO ← 약함 | 보통 | 양호 → · BLER ← 양호 | 보통 | 약함 →) ·
     기준: RSRP/RSCP ≤ -100 약함 · -99~-85 보통 · ≥ -84 양호 / RSRQ ≤ -19 · -18~-13 · ≥ -12 /
     SINR ≤ 0 · 1~12 · ≥ 13 / BLER ≤ 10% 양호 · 11~49% 보통 · ≥ 50% 약함 / ECIO ≤ -15 · -14~-10 · ≥ -9 ·
     배지 3단계(약전계 해당 / 보통 범위 / 양호 범위 / 입력 전) · 고객 안내 멘트도 3구간 항목명에 맞춰 정확히 ·
     360 미니창 타일도 3구간 미니 막대 + 현재 값 점 + 방향 안내 한 줄 ·
     도로명 띄어쓰기 자동 붙여쓰기 재검색(첫 검색 0건이면 "로/길 + 번길" 공백을 붙여 1회 재검색 — 화정천동로 5안길 6 → 화정천동로5안길 6).
     캐시 v26200 → v26300. 런처 v142 · 서버 v18 그대로 */
/* 2026-12-30 — v2.6.2(v26200) · 런처 v142 · 서버 v18 유지: 10 송수신 기본값·힌트·문구 개선.
   · 통신사·장소 칩 기본값 비움(SKT·집 자동 선택 해제 · 누른 칩만 선택 · 다시 누르면 해제) · 기록 저장 시 빈 값은 빈칸으로 저장 ·
     통신사 칩 아래 RPLMN 코드 힌트 한 줄(45005 SKT · 45008 KT · 45006 LGU+ · *#0011# 참고) ·
     수치 라벨 한글 뜻 병기(RSRP (신호 세기) · RSRQ (신호 품질) · SINR (잡음 대비 선명도) · BLER (전송 오류율) · 3G RSCP/ECIO) ·
     기준 충족→약전계 해당 · 기준 밖→양호 범위 · 제목 '수치별 약전계 여부' ·
     고객 안내용 멘트를 판정(양호·일부 주의·약전계 의심)과 실제 약전계 항목명에 따라 달라지는 현장용 문구로 보강.
     캐시 v26100 → v26200. 런처 v142 · 서버 v18 그대로 */
/* 2026-12-29 — v2.6.1(v26100) · 런처 v142 · 서버 v18 유지: 핫픽스 — css/rf.css · js/rf.js · index.html 하단 표기.
   · v2.6.1: v2.css 전역 리셋(body * · button font-weight !important)에 밀려 투명하게 풀리던 10 송수신의
     [검색] · [내 위치] · [+ 이 위치·수치 기록] · 서브탭 3개 · LTE/5G|3G · SKT/KT/LGU+/알뜰폰 · 집/회사/야외 칩 ·
     [복사] · 기록/내보내기 버튼 복구(#page-rf button 기본 리셋을 :where() 로 낮추고 font-weight !important).
     수치 입력 6칸(#EEF1F5 + 1px #D6DCE5 / 다크 #1C2330 + #303A4A · 포커스 #0381FE / #4C9AFF) ·
     검색창 · 실내/실외/층수 입력칸 테두리(#CBD5E1 / #303A4A) · 하단 제작 표기 삭제 ·
     [내 위치] 오차 500m 초과(PC IP 위치) 경고 문구(js/rf.js). 캐시 v26000 → v26100. 런처 v142 · 서버 v18 그대로 */
/* 2026-12-29 — v2.6.0(v26000) · 런처 v142 · 서버 v18 유지: 10 송수신 · 송수화 판별기 메인 탭 신설(홈 + 00~10 = 12탭 · 상단 내비 6열 × 2줄).
   · 새 파일 css/rf.css · js/rf.js 를 CORE 프리캐시에 등록. 1 수치 판별(위치 검색 & 메모 · Leaflet 미니 지도 +
     Stadia Alidade Smooth/Smooth Dark → 실패 시 OSM 타일 폴백 · 검색 버튼 클릭 시에만 OSM Nominatim 1회 ·
     내 위치 Geolocation · *#0011# (전화 앱) 또는 사내 진단툴 '송수화묵음 진단' 입력 안내 · LTE/5G ↔ 3G ·
     STEP 2 참고 판정(0개 정상 범위 · 1~2개 일부 주의 · 3개+ 지역(약전계) 환경 의심 · 확답 금지) · 수치별 기준 바 ·
     함께 확인할 것 4항 · 고객 안내용 멘트 복사 · 필수 확인 통화중 터치/종료사유 · [+ 이 위치·수치 기록] →
     localStorage 'st_rf_logs_v1' · 동일 PCI·Band 이전 기록 수 · 목록/삭제 · JSON 백업 내보내기/불러오기) ·
     2 증상 가이드 8카드 + 비교 2종 · 3 주파수·주의사항(5G 공동망 A/B/C · 5G VoNR · 3사 주파수 21행 · 4계명).
   · 다크 모드(st_theme) 전 서브탭 대응 · 340~360px 미니창 비례 탭 배분(.79fr 1.26fr 1.18fr 1fr 1fr .82fr) ·
     1280px PC 완결 · 다른 탭(00~09) · 단가표 129종 · 런처 v142 · 서버 v18 그대로 */
/* 2026-12-29 — v2.5.5(v25500) · 런처 v142 · 서버 v18 유지: 퀵뷰 진단기 칩·카드 복원 · 04 유용한 정보 좁은 창 스크롤 수정.
   · 실기 사진 4장("이거 퀵뷰모드에서 보는건데 다 뭔가 정렬이 안되있는 느낌? 4번째사진은 밑으로 더이상안내려가네 유용한정보탭에서"):
     v2.3.0~v2.5.0 자동 레이어가 현장 즉답 진단기 창(#kqCM 초고속 충전 판별기 두 탭 · #kqMM 모델코드 · #kqWM 침수·방수)의
     칩·닫기·결과 카드 경계를 border:0·투명으로 지워 맨 글씨만 뜨던 문제 → css/v2.css 맨 끝 v2.5.5 레이어.
     라이트: 시트 #ECEFF4 · 칩/닫기/결과/멘트 카드 #FFFFFF + 1px #CBD5E1 + radius 8~14 · 선택(.on) #E8F3FF + 1.5px #0381FE + #1E40AF
     · 활성 탭 #0381FE + 흰 글씨 · 라벨 11.5px 600 · 번호 배지 18px · 결과 카드 가능/제외/노후 배지 색 구분 · 1/2/3 원형 번호.
     다크: 시트 #0E1117 · 카드 #161B22/#1E2530 + 1px #2B3340/#3A4759 · 선택 #1B3A63 + 1.5px #4C9AFF + 흰 글씨 · 활성 탭 #2F6FD6.
   · 04 유용한 정보 하위 메뉴(19개): 모든 폭에서 도구 3개(충전 판별·모델코드·침수·방수) 소프트 블루 칩 복원 ·
     좁은 창(≤420px)은 4열 컴팩트 칩 그리드(흰 칩 + 1px #CBD5E1 · 활성 #E8F3FF + 1.5px #0381FE)로 6줄(221px)→5줄(173px) ·
     본문(.isub.scroll) 아래 여백 10px · js/info.js 휠 전달(메뉴 위에서 휠을 굴려도 열린 본문이 이어서 스크롤) ·
     PC 1280px 2줄 유지. 02 예상수리비 · 퀵뷰 #qvPanel(v2.5.3) · 런처 v142 · 단가표 129종 · 서버 v18 그대로 */
/* 2026-12-29 — v2.5.4(v25400) · 런처 v142 · 서버 v18 유지: 02 예상수리비에 SM-A176L(갤럭시 A17 5G (버디5)) 추가 · 단가표 128 → 129종.
   · AI CS Bot 2026-12-29 공개 단가 + 사용자 확정: 전면 액정 반납 96,500 / 미반납 141,000 · 배터리 61,500(봇 59,000 + 현장 KIT 2,500) ·
     후면커버 23,500 · 메인보드 128GB 337,000 · 삼케플 sc 35,250 / 30,000(미반납 25% / 15%, 최소 30,000).
   · A 시리즈 숫자 내림차순 자리(SM-A175N 바로 위 · js/repair.js ORDER.A) · model-specs(2026 · IP54 · 25W · eSIM ✕ · 무선충전 ✕) ·
     price-changes 신규 모델 편입 1건 · price-meta models 129 · 기존 128종 단가·계산식·화면·런처 v142는 그대로 */
/* 2026-12-29 — v2.5.3(v25300) · 런처 v142: 라이트 모드 현장 퀵 뷰(#qvPanel) 또렷하게 · 네이티브 슬림바 다크 모드 · 패널 타이틀바/2중 표시 수정.
   · 승규 님 12-29 실기 사진("여기 뭔가 다 연하지않냐?"): 라이트 현장 퀵 뷰가 창 뒤 eZone 글씨가 비칠 만큼 옅고 칩·카드·검색창이
     테두리 없이 맨 글씨로 떠 보였습니다 → css/v2.css 맨 끝 v2.5.3 레이어(html:not([data-theme="dark"]) #qvPanel 스코프):
     시트 #ECEFF4 불투명 · 닫기/검색창/용량 칩/삼케플 칩/QR 카드/부품 카드 #FFFFFF + 1px #CBD5E1 · 선택 #E8F3FF + 1.5px #3182F6 + #1D4ED8 ·
     보조 라벨 #475569~#334155 · 스크림 blur 제거. 다크 모드·다른 화면은 그대로.
   · js/hud.js postHudSync() 에 theme(data-theme 'dark'/'light') 추가 · js/theme.js apply() 끝에서 __hudBar.postHudSync() 호출 →
     런처 v142 가 /win/hud-sync 의 theme 을 읽어 네이티브 슬림바(HudBarForm)를 다크 토큰(#10151C · #242C37 · #161B22+#2C4668 ·
     #1E2530+#303949 · #1A2637+#4C9AFF · #E6EDF3 · #9BA6B2)으로 다시 칠하고 hud-theme.txt 에 기억합니다.
   · 런처 v142: Show-HudPanel 이 프레임 재계산(SWP_FRAMECHANGED) 뒤 Set-HudPanelRgn 재적용 + 80ms 틱 재적용(타이틀바 노출 수정 · 로그 '영역 적용/미적용!'),
     이미 열려 있고 불투명·사각형 같으면 종류만 갱신(검색 Enter [find]→[repair] 2중 표시 제거). /parcs·Invoke-ParcsProxy·parking.js 0건 수정.
   · v2.5.2 7자리 금액 한 줄 · v2.5.1 다크 패널 · v2.5.0 매트 다크 모드 · 라이트 화면 · 단가표 128종 · 서버 v18 유지 */
/* 2026-12-29 — v2.5.2(v25200) · 런처 v141 · 서버 v18 유지: 02 예상수리비(퀵뷰) 하단 정리 · 7자리 금액 한 줄 마감.
   · 실기 사진(12-29): 퀵뷰 하단의 [수리모드] · [유심 안내] 바로가기 2개를 index.html 에서 뺐습니다(04 유용한 정보 · 09 유심 각인 탭 기능은 그대로).
     남은 [제보하기]는 아이콘+글씨 가로 한 줄 전체 폭 버튼으로 정돈 · js/quickview.js 의 쓰지 않는 바로가기 분기 정리.
   · 좁은 미니창에서 '메인보드 256GB 1,133,000 / 원' 처럼 원 단위만 다음 줄로 떨어지던 문제:
     css/v2.css 맨 끝 v2.5.2 레이어 — .qv-card b 한 줄 고정(white-space:nowrap) + clamp(13px, 8.5vw − 8px, 22px) 글자 크기 ·
     .qv-acts 한 줄 전체 폭(1fr) · .qv-act 가로 배치(높이 40px).
   · v2.5.1 다크 패널 토큰 · v2.5.0 다크 모드 · v2.4.x 라이트 화면 · 런처 v141 · 단가표 128종 무수정 */
/* 2026-12-29 — v2.5.1(v25100) · 런처 v141 · 서버 v18 유지: 다크 슬림바 아래 패널(퀵뷰 · [repair] 예상수리비) 배경 복구.
   · 실기 사진: 네이티브 슬림바(HudBarForm) 아래 Edge 패널(body.hud-on.hud-native.hud-panel)이 v2.5.0 자동 레이어의
     #17263B 바탕 + border:0 (#1E2530) 버튼에 덮여 부품 행·15~35% 칩·[함께 교체]·하단 버튼·Esc 로 닫기 가 바탕에 묻혔습니다.
   · css/v2.css 맨 끝 v2.5.1 레이어(html[data-theme="dark"] 스코프)만 추가 — 다크 02 예상수리비 시안 토큰:
     바탕 #0E1117 · 헤더 #10151C + 경계 #242C37 · 카드(행) #161B22 + 1px #2B3340 · 버튼·칩 #1E2530 + 1px #303949 ·
     선택 행 #1A2637 / 선택 칩 #16273F + #4C9AFF 테두리 · Primary 1개 #2F6FD6([안내 복사]) · 본문 #E6EDF3 · 보조 #9BA6B2.
   · 라이트 모드(기본값)·v2.5.0 다크 토큰·스위치·01 폭 고정은 그대로 · 런처 v141 · 단가표 128종 무수정 */
/* 2026-12-29 — v2.5.0(v25000) · 런처 v141 · 서버 v18 유지: 매트 다크 모드(⋯ 더보기 > 다크 모드 ON/OFF · 기본 OFF).
   · ⋯ 더보기 메뉴 맨 첫 줄에 달 아이콘(i-moon) + '다크 모드' ON/OFF 스위치 · 헤어라인 1개 · 켠 기기에만 localStorage st_theme='dark' 저장 ·
     <head> 인라인 스크립트가 본문 전에 복원(깜빡임 0) · js/theme.js(CORE 등록) · 메뉴는 스위치를 눌러도 열어 둔 채 ON/OFF.
   · css/v2.css 맨 끝 v2.5.0 레이어: html[data-theme="dark"] 스코프 — 토큰(바탕 #0E1117 · 상단바 #10151C · 카드 #161B22+1px #2B3340 ·
     트랙 #1E2530+1px #303949 · 본문 #E6EDF3 · 보조 #9BA6B2 · 포인트 #4C9AFF · Primary #2F6FD6 · 선택 행 #1A2637) +
     기존 app.css·v2.css 색 규칙을 옮긴 자동 레이어 + 주요 면 수동 보정 — 전 탭(홈·00~09·퀵뷰·슬림바·모달) 다크 커버.
   · 01 계산기·타이머 탭에서도 상단 틀 폭 1040px 고정(@media ≥660px body:not(.hud-on) .shell max-width 1040px !important) — 탭 전환 시 폭 점프 0px · 계산기 숫자판 560px 그대로.
   · 라이트 모드(기본값)는 v2.4.3과 100% 같습니다 — v2.4.2 숨긴 탭 복구·v2.4.3 .itabs 19개 줄바꿈 규칙 그대로 · 런처 v141 · 단가표 128종 무수정 */
/* 2026-12-29 — v2.4.0(v24000) · 런처 v140 · 서버 v18: UI v3 플래그십(차분한 편집 지면) 전면 적용 + 반응속도 패치.
   · 머리 슬림화(유틸바 38 + 홈 안내 줄 30 + 00~09 내비 62px · 숫자+라벨 한 줄) · 크롬 이모지 0(선형 SVG #icSprite · js/icons.js) · 11px 미만 글자 0.
   · 02 예상수리비: 기종 선택 카드(트랙·상자 없는 모델 행·스펙·용량) + 56px 1열 부품 리스트(가격 우측 1선 정렬·제보 깃발) + 40px 파이프라인 줄 + 46px 합계 · 3단 버튼(안내 복사·감열 출력·원불 출력).
   · 04 응대 멘트: 하위 탭 가로 레일 · 헤어라인 편집 지면 · 본문 Pretendard 400/15px/1.65/#333D4B · 핵심 첫 문장 2px 밑줄(.em).
   · 00 메모장 머리글 '메모장 폴더 자유 추가 · 삭제' 간격(gap 8px) 회귀 수정 · 02 배터리 KIT −2,000원 표기를 파이프라인·합계 설명·안내 복사가 똑같이(부품 합계 112,000원 + 통합 공임 +20,000원 · 배터리 KIT −2,000원 제외 = 130,000원 · 계산식 그대로).
   · sw.js: install 이 필수 코어(ESSENTIAL — index·Pretendard·js/css)만 받고 바로 skipWaiting, 나머지(LAZY — 아이콘·썸네일·교육자료·단가 JSON)는 활성화를 막지 않고 뒤에서 채웁니다.
   · 런처 v140: 주차 콘솔 /parcs 호출을 백그라운드 runspace 로 돌려 주차 등록 직후에도 UI 스레드·35ms F1 폴 타이머가 멈추지 않습니다.
   · 단가표 128종(변동 89건) · 계산식 · 단축키(F1·Alt+Q·Ctrl+K) · 초대코드 게이트 · 주차할인 로직 · localStorage · 출력은 그대로입니다 */
/* 2026-12-28 — v2.2.117(v22117) · 런처 v139 · 서버 v18 유지: 06 주차할인·슬림바·통합검색 주차 카드를 단순화했습니다.
   · v2.2.115 의 '적용 전 → 적용 후 총 무료 시간' 박스(.pk-ft)·슬림바 요약(.hd-pk-ft)·기본 무료 설정(pkBaseFree)을 모두 삭제.
   · 대신 한 줄 상태만 — '입차 N분 경과'(60분 이상 'N시간 M분 경과') · '2시간 등록됨/1시간 등록됨/2시간+1시간 등록됨/미등록'
     (적용 내역 use.list 의 appliedCount 우선 rowCount × ratioValue 합 그대로 · CANCEL 제외).
   · 1시간/2시간 등록은 2차 확인 창 없이 누르는 즉시 등록(06 탭 [할인 적용] · 슬림바 · Ctrl+K 공통, 실행 중에만 disabled).
   · Ctrl+K 주차 카드 아래 링크 '00 주차할인 탭 →' → '로그인 →' · 동적 탭 번호(tabNo) 표기 제거 · 누르면 06 주차할인 탭 이동 그대로.
   · 버그 수정: '입차당 할인 한도 적용 불가' 같은 MHP API 응답 오류가 평범한 Error 로 떨어져
     'PC에서 똑똑수첩 위젯(런처)이 켜져 있어야…' 안내로 감싸지던 문제 — apiFail 표시로 구분해 실제 사유만 짧게 표시(노란 상자 대신 한 줄·토스트).
   · 런처 v139 · 서버 v18 · 단가표 128종·계산식·다른 탭은 v2.2.116 그대로입니다 */
/* 2026-12-27 — v2.2.115(v22115) · 런처 v139 · 서버 v18 유지: 06 주차할인 차량 카드와 슬림바 주차 패널에
   '적용 전 → 적용 후 총 무료 시간' 요약줄(.pk-ft · .hd-pk-ft)과 계정 할인 한도(최대 3시간 · 2시간×1 + 1시간×1)를
   넣었습니다.
   · 무료 합(분) = use.list 중 discountUseState !== 'CANCEL' 행의 ratioValue × 매수(appliedCount, 없으면 applyCount) — ratioType 'T' 기준.
   · 할인권·매수(+/−)를 바꾸면 '적용 후' 미리보기가 바로 갱신 · 적용 성공 후 loadHistory 합으로 확정.
   · 기본 무료 분은 API 에 없는 값이라 이 기기 localStorage(기본 0분)에서만 읽는 작은 설정(pkBaseFree).
   · 한도 안내: 2시간×1 적용 → '남은 할인: 1시간×1' · 둘 다 → '한도 완료 (3시간)' · 초과 선택은 빨간 안내만(적용은 막지 않음).
   · 알약: 추가 요금 0원(초록) / 무료 초과 N분(빨강 — API 단가 없음 · 원 금액 표기 안 함).
   · 덤 버그 수정: 적용 내역 매수 표시 r.applyCount || 1 → appliedCount 우선(rowCount).
   · 단가표 128종·계산식·런처(v139)·서버(v18)·다른 탭은 v2.2.114 그대로입니다 */
/* 2026-12-27 — v2.2.114(v22114) · 런처 v139 · 서버 v18 유지: 02 예상수리비 부품 카드 가격 옆에
   '최근 7일 단가 변경' 초소형 알약 배지를 붙였습니다.
   · data/price-changes.json 각 항목에 date(YYYY-MM-DD — git 이력의 실제 변경일)를 넣고,
     0 <= 오늘(KST) − date < 7 인 변경만 표시합니다. 7일이 지나면 저절로 사라집니다.
   · 인상 ▲+3,000(#FEF2F2 · #DC2626) · 인하 ▼-7,000(#EFF6FF · #2563EB) · 예) SM-G998N 배터리 ▲+3,000,
     SM-S928N 배터리 ▼-7,000, SM-S916N 배터리 ▲+2,000, SM-T870N 전면 액정 반납가 ▼-2,500.
   · 같은 모델·부품에 여러 건이면 가장 최근 1건만 · 액정 반납/미반납 두 줄은 해당 줄 옆에 · title 툴팁
     '12.26 변경: 79,000원 → 82,000원 (7일간 표시)'. 미니 띠 · Ctrl+K 검색 배지는 넣지 않았습니다.
   · 단가표 128종·계산식·런처(v139)·서버(v18)는 v2.2.113 그대로입니다 */
/* 2026-12-27 — v2.2.113(v22113) · 런처 v139 · 서버 v18 유지: 맨 위 홈 탭 캡슐 문구를 연말 버전으로 바꿨습니다.
   · 문구: 홈(이번 주가 올해 마지막 주!! 연말 마무리 잘 하세요🎆)
     — '마지막 주'만 빨간 굵은 글씨(#D92D20 · font-weight:900)로 강조합니다(기존 '공휴일' 빨강 스타일 그대로).
   · .tab[data-tab="home"] 은 flex 배치라 전체 문구를 인라인 <span> 하나로 감싸
     '마지막 주' 앞뒤가 벌어지지(0px) 않게 딱 붙여 보여 줍니다.
   · 탭 이름(aria-label) · 탭 설정(tab-order.js DEFS 라벨 — 글자만, HTML 없이) · 홈 화면 aria-label 도 같은 문구.
   · 그 밖의 탭·단가표·계산식·출력·런처(v139)·서버(v18)는 v2.2.112 그대로입니다 */
/* 2026-12-26 — v2.2.112(v22112) · 런처 v139 · 서버 v18 유지: 퀵 뷰 아래 [🖨️ 감열 출력] 옆에 [🧾 원불 출력] 버튼을
   2열로 나란히 추가했습니다. 02 예상수리비의 원불 출력(원자재불량 육안검사 확인서 · data-wb-open → js/wonbul.js)과 같은 창을
   그대로 열며 선택한 모델·부품 합계나 100원 절사(v2.2.110) 계산은 건드리지 않았습니다(단가표 128종 · 100% 로컬 동작). */
/* 2026-12-26 — v2.2.111(v22111) · 런처 v139 · 서버 v18 유지: 02 예상수리비 갤럭시 S21 Ultra(SM-G998N) 배터리
   79,000 → 82,000원(사용자 확정 · data/repair-prices.json · price-changes.json 변동 1건 추가 · 단가표 128종 그대로).
   전면 액정 반납 379,000 / 미반납 491,000 · 후면커버 78,500 · 메인보드 256/512GB(458,000/511,000) · 삼성케어 자기부담금 122,750/73,650원은 그대로.
   100원 절사 계산(v2.2.110) · 서버 v18 · 런처 v139 · 다른 기종·다른 탭 그대로. */
/* 2026-12-25 — v2.2.110(v22110) · 런처 v139 · 서버 v18 유지: 삼케플 자기부담금 · 임직원 25% 할인가를
   100원 절사(버림)로 바꿨습니다(예: 118,125 → 118,100). 02 예상수리비(repair.js floor100) · 모바일 퀵 뷰 ·
   슬림바(HUD) · 통합검색 즉답 카드 · 안내 복사 · 감열 출력이 모두 같은 규칙을 씁니다.
   런처 v139 · 서버 v18 · 단가표 128종 그대로. */
/* 2026-12-24 — v2.2.109(v22109) · 런처 v139 · 서버 v18 유지: 04 유용한 정보 하위 메뉴에
   'USB 업로드모드 제한' 카드를 추가했습니다(화면 색 3초 판별 · 버튼 조합 · 문의 전 체크 4종 ·
   요청 문구 복사 · OTP 입력 순서 · 적용 모델 요약). 100% 로컬(외부 요청 0건) · 통합검색 즉답 카드는 그대로.
   서버 v18 · 런처 v139 · 단가표 128종 그대로. */
/* 2026-12-24 — v2.2.108(v22108) · 런처 v139 · 서버 v18 유지: 03 발송 스케줄 카드 순서만 정리.
   · 탭 맨 위 = 기존 메인 그리드: 왼쪽 01 발송 예정일 계산기 + 04 주간 발송표 · 오른쪽 05 2027년 공휴일.
   · 아래 = .sch-pair 한 줄: 02 재서비스 90일 內 기간 + 03 자급제폰 27개월 초과(폰 390px 에서는 1열 자연 스택).
   · 내부 DOM ID·계산식·기능·문구·스타일은 그대로(html 순서 이동 + css 주석만). 서버 v18 · 런처 v139 · 단가표 128종 그대로. */
/* 2026-12-24 — v2.2.105(v22105) · 런처 v139 유지: 02 예상수리비 갤럭시 S23+(SM-S916N) 배터리
   76,000 → 78,000원(사용자 확정 · data/repair-prices.json · price-changes.json 변동 1건 추가 · 단가표 128종 그대로).
   전면 액정 반납 208,000 / 미반납 275,000 · 후면커버 56,500 · 메인보드 256/512GB(769,000/882,000) · 삼성케어 자기부담금 68,750/41,250원은 그대로.
   서버 v18 · 런처 v139 · 다른 기종·다른 탭 그대로. */
/* 2026-12-24 — v2.2.104(v22104) · 런처 v139 유지: 02 예상수리비 갤럭시 탭 S7 Wi-Fi(SM-T870N) 전면 액정 반납가
   214,500 → 212,000원(사용자 확정 · data/repair-prices.json · price-changes.json 변동 1건 추가 · 단가표 128종 그대로).
   미반납가 314,500 · 배터리 90,500 · 후면커버 186,000 · 메인보드 128/256/512GB · 삼성케어 자기부담금 78,625원은 그대로.
   서버 v18 · 런처 v139 · 다른 탭 그대로. */
/* 2026-12-23 — v2.2.103(v22103) · 런처 v139 · 서버 v18 유지: 🗑️ 10 실전 꿀팁 탭 완전 제거.
   · 상단 탭바의 [10 실전 꿀팁] 버튼 · #page-tips 화면 · #ftModal 팁 등록 창 · 노란 주의 띠를 삭제.
   · js/fieldtips.js 삭제(오프라인 캐시 ASSETS 에서도 뺌) · css/app.css .ft-* 스타일 삭제.
   · js/core.js(tips 화면·해시·__ftOnShow) · js/tab-order.js(10 실전 꿀팁, 옛 저장본의 tips 는 버림) ·
     js/search.js(TAB_KEYS tips · Ctrl+K 꿀팁 검색창 분기) 삭제 — Ctrl+K 는 모든 탭에서 통합 검색창 하나로.
   · 표 넓은 창의 6열 탭(@media min-width:760px)을 빼서 홈 + 00~09 10탭이 5열 × 2줄로 돌아옵니다.
   · v2.2.98~102 기능(SM-S918N 81,000원 · 자유 제보 · 03 재서비스 90일 동기화 · invite-gate 일시 오류 유지)은 그대로. */
/* 2026-12-23 — v2.2.102(v22102) · 런처 v139 유지: ① 10 실전 꿀팁 삭제 확인을 누르는 순간 화면에서 바로 삭제
   (optimistic delete — 서버 tipsDelete 는 뒤에 보내고, 실패하면 원래 자리대로 복원) ·
   ② 🚩 제보는 모델명 없이도 — #rpFlagModal 에 [모델명 빼기]↔[모델명 넣기] 전환 추가(메모 한 줄이면 자유 제보로 접수 ·
   기존 기종·부품 단가 제보 그대로) · 슬림바 모든 패널 머리줄 [🚩 제보]로 모델명 없이 자유 제보 창을 엽니다 ·
   ③ 03 발송 스케줄: 발송 예정일 계산기 [오늘]·[내일]·기준일을 바꾸면 재서비스 90일 기준일도 같은 날짜로 동기화 ·
   ④ 초대코드 백그라운드 재확인: 일시적 서버 오류(busy·throttle·codes_corrupt 등)로는 강제 로그아웃하지 않고
   기존 인증 유지 — invalid/already_used/locked 일 때만 잠금(invite-gate.js).
   서버 v17 · 런처 v139 · 단가표 128종 · 다른 탭 그대로. */
/* 2026-12-23 — v2.2.101(v22101) · 런처 v139 유지: 갤럭시 S23 Ultra(SM-S918N) 배터리 79,000 → 81,000원
   (data/repair-prices.json · price-changes.json 변동 1건 추가 · 단가표 128종 그대로) +
   슬림바(HUD) 예상수리비 패널·⚡ 퀵뷰 패널 아래 [🚩 제보] 버튼 — 지금 보고 있는 기종·부품·금액을
   그대로 채운 🚩 단가 제보 창(#rpFlagModal · repair.js __priceReport.flag)을 엽니다(02 화면 상태는 그대로).
   제보 창이 떠 있을 때 Esc 는 제보 창부터 닫습니다. 서버 v17 · 런처 v139 · 다른 탭 그대로. */
/* 2026-12-23 — v2.2.100(v22100) · 런처 v139 유지: 02 예상수리비에 갤럭시 A37 5G(SM-A376N)를 추가 —
   전면 액정 반납 132,500 / 미반납 197,500 · 후면커버 38,500 · 메인보드 128GB 393,000 ·
   삼성케어 자기부담금 49,375 / 30,000 · 단가표 128종 · js/repair.js ORDER.A 에 SM-A376N 등록.
   배터리는 공식 공개 단가가 확인되지 않아 넣지 않았습니다. 서버 v17 · 런처 v139 · 다른 탭 그대로. */
/* 2026-12-23 — v2.2.99(v2299) · 런처 v139 유지: 03 발송 스케줄에 12/28~31 변경 일정만 적용 —
   12/28(월) → 11/24(화) · 12/29(화) → 11/25(수) · 12/30(수) → 11/26(목)~11/29(일) ·
   12/31(목) → 11/30(월) 완결건(js/schedule.js SCHED_CHANGE · 이 4일 밖은 기존 규칙 그대로).
   해피콜 카드에 파란 '일정 변경' 태그 · 주간 발송표에 '변경' 배지 · 발송표 아래 변경 일정 안내 상자.
   12/25(금) 성탄절은 조사 미실시 그대로. 서버 v17 · 런처 v139 · 단가표 · 다른 탭 그대로. */
/* 2026-12-23 — v2.2.98(v2298) · 런처 v139 유지: 슬림바 통합검색 패널(#hudDrop) 안에 4자리 차량번호
   (2206 · 7769 · 차량 2206) 주차 인라인 카드를 붙였습니다 — Ctrl+K 통합 커맨드 창의 같은 카드
   (search.js makeParkCard ↔ window.__gsParkCard · 같은 __parkQuick.state/search/apply)를 그대로 빌려
   입차 사진 · 차량번호 전체 · 입차 시각 · 경과 시간 · [1시간 등록]/[2시간 등록] · 실제 할인 등록(1매).
   검색창에 4자리를 넣으면 Enter 없이 패널이 열리고(바 찾기 칸 · 패널 검색칸 둘 다), 미로그인·미입차·
   조회 실패·브리지 없음·설정 없음도 카드 안에서 안내합니다. 다른 검색어(수리비·교육자료·정보·메모·탭)는 그대로.
   서버 v17 · 런처 v139 · 단가표 · 다른 탭 그대로. */
/* 2026-12-23 — v2.2.97(v2297) · 런처 v139 유지: 10 실전 꿀팁 화면(#page-tips) 우측 상단
   '내 이름 … 자동 표기' 배지(#ftWho · .ft-who)를 제거했습니다. 서버 v17 CODE_NAMES 에 없는 코드의
   기본 표기('상록센터 동료')는 화면에서 중립 '동료' 로 표시(카드·댓글·등록 창). 서버 v17 · 런처 v139 ·
   단가표 · 다른 탭 · 푸터 좌측 안내('초대코드 기준 서버 자동 실명 표기 · 공개 저장소에 이름 노출 0건')는 그대로. */
/* 2026-12-23 — v2.2.96(v2296) · 런처 v139 유지: 10 실전 꿀팁 화면(#page-tips) 하단 푸터에서
   우측 '제작 · 상록센터 백승규' span(.ft-maker)만 제거 — 좌측 '초대코드 기준 서버 자동 실명 표기 ·
   공개 저장소에 이름 노출 0건' 안내는 그대로. 서버 v17 · 런처 v139 · 단가표 · 다른 탭 그대로. */
/* 2026-12-23 — v2.2.95(v2295) · 런처 v139 유지: 💡 10 실전 꿀팁 — 새 탭(홈 + 00~10 = 12개).
   · 현장에서 겪은 노하우를 실명(초대코드 기준 서버 자동 표기)으로 나누는 단일 피드 — 카테고리 칩 없음,
     정렬 칩(도움돼요 순 · 최신순) · 검색 · [+ 팁 등록] 만. 여러 줄 본문(최대 1,000자, textarea · 줄바꿈 유지) ·
     모델명은 선택(자동완성/자유 입력) · 노란 주의 띠(목록 하단 + 등록 창 상단) · 하단 우측 '제작 · 상록센터 백승규'((개인 개발) 없음).
   · 👍 따봉(글·댓글·답글 각각 1기기/초대코드 1표 토글) · 댓글 + └ 답글 · 본인 글만 삭제(두 번 눌러 확인) ·
     댓글 입력칸에 '{내 이름} 이름으로 자동 입력됨' 배지(이름은 서버 tipsWho 로만 받음).
   · Ctrl+K — 이 탭이 활성이면 통합 커맨드 창 대신 #ftSearch 로 바로 포커스 · 다른 탭(홈·00~09)에서는 기존 창 그대로.
   · 서버 v17(tipsWho·tipsList·tipsAdd·tipsLike·tipsReply·tipsDelete) — 서버가 17 미만(bad_action)이면
     친절한 '서버 v17 준비 중' 안내 배너를 띄우고 등록·따봉·댓글을 잠급니다. 실명은 서버 비공개 CODE_NAMES 에만(공개 소스 0건).
   · 이번 버전에 함께 붙은 것: js/fieldtips.js · index.html #page-tips·#ftModal · css/app.css .ft-* · core.js(tips 탭·해시) ·
     tab-order.js(10 실전 꿀팁) · search.js(TAB_KEYS · Ctrl+K 분기) · 표 넓은 창 탭 6열(홈 + 11탭 = 2줄). 런처 v139 · 단가표 그대로. */
/* 2026-12-22 — v2.2.94(v2294) · 런처 v139 유지: 02 예상수리비 가격 행 우측 끝 🚩 단가 제보 깃발 + 초간단 자동 채움 제보창.
   · ① 부품 카드(.rp-part) 오른쪽 아래에 작은 [🚩 제보] 알약(.rp-flag · 높이 19px) — 금액이 있는 부품 카드에만 붙고 '액정 반납' 토글(retCard)에는 없음.
     카드 안에 button 을 또 넣을 수 없어(HTML 파서가 바깥 button 을 먼저 닫음) 카드는 role="button" div 로 바꾸고 안쪽 글·가격은 .rp-pc 로 묶었습니다(기존 선택자 [data-part]·.on 그대로).
   · ② 깃발 클릭은 elParts 클릭 처리에서 [data-flag] 를 먼저 보고 stopPropagation() — 상위 카드 체크(선택)는 바뀌지 않음.
     #rpFlagModal(.rpr-flag) 이 열리고 모델(SM-S928N · 갤럭시 S24 Ultra) · 부품(전면(메인) 액정) · 지금 단가(반납가 323,000원 등 현재 표시 기준)가 자동 입력됨.
     입력은 바뀐 금액(선택) + 한 줄 메모 두 칸 · [취소] [🚩 제보 보내기] · 유형은 '단가 오류 제보'(price) 고정.
   · ③ 전송은 일반 제보와 같은 repPost() — action=reportprice · text/plain POST 본문 · 같은 초대코드/기기ID · 12초 타임아웃 · 잠금/폐기/구버전 응답 처리 그대로.
     기존 [✍️ 제보하기] 버튼·일반 제보창(#rpRepModal)은 그대로입니다. 런처 v139 · mini.ps1 · .bat 해시 · 단가표는 그대로입니다. */
/* 2026-12-22 — v2.2.93(v2293) · 런처 v139 유지: V·A 「W 자동」 세로 정중앙 보정 · Ctrl+K Enter ↵ 즉시 실행 · 주차 카드 인라인 조회·할인 등록.
   · ① V·A 출력 판정 .vf-w{align-items:center} + .vf-w-in{display:inline-flex;align-items:baseline} — 「25W 자동」 위·아래 여백 동일.
   · ② 즉시 답 카드가 있으면 Enter = 1차 버튼 실행(복사 또는 열기·등록) · 1차 버튼에 Enter ↵ 배지 · 하단 안내 「Enter 바로 실행 · 탭/화살표 이동 · Esc 닫기」.
   · ③ 차량번호 4자리 Ctrl+K 카드 — 그 자리에서 입차 사진 · 입차 시각 · 경과 시간 · 차량번호 전체 · [1시간 등록] [2시간 등록]
     (window.__parkQuick.state/search/apply — 06 주차할인·슬림바와 같은 경로 · 할인 이름·단위는 주차 콘솔이 주는 값 그대로 매핑).
     미로그인·조회 실패·차량 없음은 카드 안 안내 + [주차 로그인/탭 열기 →] · 비밀번호·토큰 하드코딩 0.
   · 최근 조회 칩 · 직전 조회 고정 카드(개선제안 ③·④)는 넣지 않았습니다. 런처 v139 · mini.ps1 · .bat 해시 · 단가표는 그대로입니다. */
/* 2026-12-22 — v2.2.92(v2292) · 런처 v139 유지: ✨ 말하듯 치면 바로 답 통합 커맨드 창 — #gsModal(Ctrl+K) 업그레이드.
   · 기존 전체 검색 / 📁 내 PC 폴더 검색 탭 · 추천 검색어 · 최근 본 항목 · [바로 열기] 100% 그대로.
   · 입력 즉시 결과 목록 바로 위에 「말로 읽기」 해석 칩(.gs-say-*) + 즉시 답 카드(.gs-ans / .gsc-*)를 브라우저 로컬(0.01초 · AI·서버 호출 0)로 그림:
     ① 예상수리비 — window.__repairQuote + window.__cpCalc(repair.js cpCalc 그대로 · 최소 3만 원 룰) · 반납가/미반납가 · 삼케플 15~35% · 단가 기준일(price-meta) · [📋 멘트 복사] [탭 열기 →]
     ② 충전 V·A·W — window.__kqJudgeV(kq.js judgeV 그대로) · 호박색 경고 카드 · 어댑터→케이블→기기 병목 강조 · [⚡ 판별기 열기 →](#kqCM va 탭 값 채워 열기) [📋 멘트 복사]
     ③ 응대 멘트 — window.__mentIndex(초대코드 통과 기기의 런타임 메모리만 · 원문 하드코딩 없음) · 말로 안내 / 카톡·문자 칩 · [📋 복사] [응대 멘트 열기 →]
     ④ 개통 14일 날짜 — window.__homeWarranty.calc(home.js 착하기간 로직 · SANGTEOL_HOL 공휴일 그대로) · D-day · 이월 표시 · [📋 멘트 복사] [날짜 계산 열기 →]
     ⑤ 차량번호 4자리 — 주차 즉시 카드 · [🚗 주차 조회 열기 →] → 06 주차할인 #pkPlate 번호 전달(로그인 시 조회) · 기존 검색 목록 유지
   · 손대는 곳: js/search.js · js/repair.js(__cpCalc·__repairQuote) · js/kq.js(judgeVFor·__kqJudgeV·__kqOpenVA) · index.html(#gsSay·#gsAns·#gsAnsChips·.gs-spark·하단 한 줄) · css/app.css(.gsc-*).
   · 1번 즉석 계산기/타이머 · 4번 명령어 액션은 넣지 않았습니다. 런처 v139 · mini.ps1 · .bat 해시 · 단가표는 그대로입니다. */
/* 2026-12-22 — v2.2.91(v2291) · 런처 v139 유지: ⚡ 초고속 충전 판별기 창에 상단 2탭 — 「⚡ 증상 진단」(기존 그대로) / 「🔌 V·A 출력 판정」.
   · 어댑터 출력 V×A → W 자동 계산(소수 첫째 자리에서 반올림) · 프리셋 5종 · PPS 토글 · 케이블 3종(모름=3A 보수) · 기기(빠른 칩 3 + 단가표 전체 select).
   · 판정 카드: 초고속충전 2.0(45W)/1.0(25W)/일반 고속(15W)/저속(10W) + 어댑터→케이블→기기 3칸 흐름 중 병목 한 곳 강조 + 이유·해결 팁·고객 안내 멘트(📋 복사).
   · kq.js: VF_PRESETS·VF_CAB·VF_QDEV·judgeV·renderV·setKqTab 추가 · index.html: #kqTabs·#kqPaneDx·#kqPaneVa · css/app.css: .vk-*·.vf-*·.vr-*.
   · 기존 증상 진단·모델코드·침수·방수 창과 단가표·다른 탭·런처 v139 는 그대로입니다. */
/* 2026-12-22 — v2.2.90(v2290) · 런처 v139: 설정창의 '⏳ 초미니 타이머' 토글을 네이티브 슬림바에도 연결.
   · 4번 시안(승규 님 12-22 승인 · "3번은 제외하자 4번만해") — 웹 hud.js postHudSync 가 /win/hud-sync 에 timerOn(true/false)을 싣고,
     런처 v139 가 그 값에 따라 슬림바의 ⏳10m · 20m▾ 칩을 숨깁니다(최소 폭이 그 두 칸만큼 줄어듦 · hud-timer.txt 에 기억 · 기본 ON).
   · 웹 바(브라우저 슬림바)의 기존 토글 동작·타이머 자체·단가표·다른 탭은 그대로입니다. */
/* 2026-12-21 — v2.2.84(v2284) · 런처 v138: 슬림바 전환이 첫 클릭에 안 되던 오류 수정 · 네이티브 슬림바 마우스 커서.
   · 제보(승규 님 12-21 16:01 v137 로그 사진): "슬림바변경이 한번에 안되는 오류가 있음".
   · 로그 — [16:00:59] 창 모드 전환 → mini (요청 전 /win/state 확인 없음 = 웹이 로컬 on 상태로 exit() → leaveBar → /win/mode mini)
     → [16:01:00] /win/state 확인(enter) → 사용자가 [▬ 슬림바] force:true → 네이티브 슬림바 표시.
     첫 클릭은 mini 로 빠지고 두 번째 클릭에서야 슬림바로 들어갔습니다. 직전 [지금 적용] 배너(index.html applyNow)가
     슬림바 중에 exit() 로 mini 로 내린 뒤 600ms 뒤 페이지를 새로 열었고, 새로 열린 페이지는 /win/state 의 panel:true 일 때만
     슬림바에 붙어(native:true·hud:true·panel:false 는 무시) 따로 놀았습니다.
   · 고침 — 웹 hud.js: ① [▬ 슬림바] 클릭은 로컬 on/tempOn 만 믿지 않고 /win/state 로 런처 상태를 확인해, 런처가 슬림바가
     아니면(hud:false) exit 대신 첫 클릭에 바로 enter(force) → 슬림바. ② bootPanelSync 는 native:true·hud:true 면 panel 과
     무관하게 슬림바에 다시 붙음(enter(true,true)) · 직전 슬림바였다는 resume 표식(sessionStorage)도 읽음.
     ③ 업데이트 재시작 재동기화(syncLauncherHud)는 force:true · hud-poll 응답의 hud 로 LAUNCH.hud 를 늘 최신으로.
     ④ [⚙] 설정 닫고 돌아오기(closeCfg)는 enter(true,true) — 영구 잠금(__hudUserLeft)에 막히지 않게.
     ⑤ index.html applyNow: 네이티브 슬림바 중이면 슬림바를 내리지 않고 바로 새로 엶(새 페이지가 다시 붙음).
     ⑥ css/app.css: 슬림바 검색 입력칸(.hb-find-in) 커서 pointer → text.
   · 런처 v138(mini.ps1): Get-HudBarCursor — 오른쪽 끝 손잡이 ↔(SizeWE) · 단추·아이콘 검지 손가락(Hand) · 검색창 IBeam ·
     빈 배경 기본(Default) 커서를 MouseMove·MouseUp 마다 적용.
   · 기존 v2.2.77·v2.2.79·v2.2.81·v2.2.82·v2.2.83 동작(주차→유심 전환·05 QR 안내·합산 등)은 그대로입니다. */
/* 2026-12-21 — v2.2.83(v2283) · 런처 v137: 슬림바 주차→유심 전환 버그 · 슬림바 메뉴에 05 QR 안내 추가.
   · 12-21 동료 제보 2건: "주차누르다가 유심누르면 주차사이트만 떠잇네?" · "슬림바에서 유용한정보 추가해뒀는데 qr코드 항목도 안보여".
   · 원인 — ① 런처 v136 이 아래 패널 Edge 창을 새로 띄우는 동안(Start-EdgeApp · DoEvents) 들어온 슬림바 단추 클릭을
     그냥 버렸습니다(주차 직후 유심을 누르면 유심 클릭이 사라져 주차 패널만 뜸).
     ② 웹 hud.js postHudPanel 이 패널 열기 POST 를 동시에 여러 개 보내, 한 폴 응답에 주차·유심 액션이 함께 오면
     늦게 도착한 주차 POST 가 런처의 panelKind 를 덮어썼고, 같은 폴의 옛 panelKind 로 syncFromLauncher 가 주차 패널을 다시 열었습니다.
     ③ 슬림바 커스텀 메뉴 BTNS(및 index.html hbBtns)에 05 QR 안내 항목이 아예 없어 [⚙ 설정] → [뺀 단추] 목록에 QR 이 보이지 않았습니다.
   · 고침 — 런처 v137(mini.ps1): 창을 여는 동안 누른 단추를 hudPendingPanelKind 로 기억해 Show-HudPanel 이 그 패널로 엽니다(검색 Enter 포함).
     웹 hud.js: postHudPanel 큐(보낸 순서대로 하나씩 · 중간값은 마지막 것만) · syncFromLauncher 가 방금 보낸 패널과 다른 옛 panelKind 폴 응답을 무시 ·
     BTNS/DOM_ID/GO 에 qr 추가 · index.html #hbQr · NATIVE_TAB_MAP.qr 그대로(아래 패널 탭 화면 05 QR 안내).
   · 기존 v2.2.77·v2.2.79·v2.2.81·v2.2.82 동작(원클릭 적용·검색창만 비움·차종/경과시간/입차사진·계산기 키패드 고정)은 그대로입니다. */
/* 2026-12-21 — v2.2.82(v2282): 미니창 계산기 키패드 출렁임 수정(동료 제보).
   · 제보: "미니창 계산기로 수 계산할때 숫자 길이가 길어지면 입력 또는 값이 나올때 하단에 숫자및기호영역의 글씨가 출렁출렁함".
   · 원인 — ① 결과 글자가 칸을 넘으면 calc.js fitValue() 가 글자 크기를 54px→51→46→43px 로 줄이는데,
     .val 높이가 font-size × line-height 였고 미니창 .display 는 min-height:0 이라 표시창 높이가 59→33px 로 줄면서
     남은 높이를 받는 키패드(.pad flex:1)가 통째로 위로 밀려 올라갔습니다.
     ② .val 에 걸린 transition:font-size .12s 가 fitValue() 뒤에도 살아 있어, 키를 누를 때마다 글자 크기가 0.12초 동안
     애니메이션되며 그 매 프레임 키패드가 따라 움직였습니다.
   · css/app.css — 미니창(max-height:640px): .display height:60px 고정 · .val height/line-height:58px 고정.
     큰 창(min-height:641px): .display height:99px 고정 · .val height/line-height:63px 고정 · .expr height/line-height:23px 고정.
     .val transition 은 color .12s 만 남기고 font-size 전환 제거.
   · 슬림바 인라인 계산기(hud.js .hd-calc)는 별도 컴포넌트로 글자 축소·줄바꿈이 없어 긴 숫자에서도 0px 변화(그대로).
   · 런처는 v136 그대로입니다 */
/* 2026-12-21 — v2.2.81(v2281): 슬림바 🅿 주차 패널 카드에도 차종·입차 경과 시간·입차 사진을 미니창(06 주차할인)처럼 표시.
   · 승규 님 12-21: "주차등록하면 슬림바에서 눌러서할때 차종이랑 들어온지 몇분됫는지 나오게해줘 미니창상태에서등록할때처럼".
   · js/parking.js — __parkQuick.state().vehicles 에 carType(차종, 응답에 있을 때만) · elapsed('1시간 10분 경과') ·
     img(입차 사진) 추가 · inText/dur 는 입차 시각이 있을 때만 계산(없으면 '' — 전에는 'NaN분'/1970년이 나옴).
     입차유형 배지: GENERAL → 입차중 · SEASON/PERIOD → 정기권(MHP 콘솔 표기 일반/정기권 차량과 같은 값 매핑).
     06 탭 카드도 입차 시각이 없으면 줄을 생략하고, 차종 필드가 있으면 '차종' 줄을 보여 줍니다.
   · js/hud.js — 슬림바 주차 카드: 오른쪽 위 '1시간 10분 경과'(10.4px 강조 글씨 · 30초마다 갱신),
     둘째 줄에 입차 사진 썸네일 + '입차 2026.12.21 (월) 09:23' + '차종 …'(데이터에 있을 때만 — 없으면 조용히 생략).
     조회 직후·적용 완료 후 카드 모두에 같은 내용을 그립니다. v2.2.77·v2.2.79 동작(원클릭 적용 · 검색창만 비움 · 카드·적용 완료 유지)은 그대로.
     패널 연 직후 자동 갱신(pkWait)·조회 완료 다시 그리기는 repaintPark 로 바꿔 검색창에 치던 글자·초점·커서가 끊기지 않게 했습니다.
   · css/app.css — .hd-pk-time(글씨 확대·강조) · .hd-pk-meta · .hd-pk-img · .hd-pk-minfo 추가.
   · 런처는 v136 그대로입니다 */
/* 2026-12-21 — v2.2.80(v2280): 슬림바 수동 폭 유지 — 오른쪽 끝 손잡이로 줄인 폭이 940px 로 덮어쓰이던 문제 수정(런처 v136).
   · 승규 님 12-21 실기 로그: 손잡이로 788px 로 줄여 winpos-hud.txt 에 저장 → [▬ 슬림바] 로 돌아오면 940 CSS px 로 다시 커짐.
     ① 런처 v136 — Set-HudNativeMode 가 winpos-hud.txt 저장 폭($saved.Bw)을 우선. 웹의 width(기본 940)는
        widthExplicit:true · userWidth:1 로 설정창에서 직접 바꿨다고 명시했거나 저장 폭이 없을 때만 적용.
        /win/hud-sync 도 widthExplicit · userWidth 가 참일 때만 Apply-HudBarWidthFromWeb 호출.
        Save-HudBarPos 가 손잡이·설정창으로 정한 폭을 manualBw=1 로 기억하고, /win/state · /win/hud-poll · /win/mode
        응답에 지금 실제 폭 barBw(논리 CSS px)를 싣습니다.
     ② js/hud.js — 런처 응답의 barBw(520~1400)가 오면 CFG.width · CFG.userW 를 그 값으로 조용히 맞춥니다.
        postHudSync() 는 설정창 슬라이더·프리셋·[기본값으로] 로 직접 바꿀 때만 width · widthExplicit:true 를 보내고,
        부팅·재연결·[▬ 슬림바] 진입에서는 보내지 않습니다. askLauncher('hud') 는 nativeOn 일 때 width 를 싣지 않습니다.
   · 그 밖의 화면·단가·계산·출력·주차 패널은 v2.2.79 그대로입니다 */
/* 2026-12-21 — v2.2.79(v2279): 슬림바 🅿 주차 패널 — 비우는 것은 검색창만 · 아래 차량·등록(적용) 내역 유지.
   · 승규 님 12-21: "밑에 그래도 차번호 나오고 등록된거 유지되는게 나을듯.
     내가말한건 저 검색창에 전에 등록한 차번호가 계속 떠잇음".
   · js/hud.js — [할인 적용] 성공 직후 검색창(PK.plate 4자리 입력칸)만 빈값으로 비우고, 아래쪽 입차 차량
     카드·할인권 칩·'✓ 적용 완료' 표시·할인권 적용 내역·성공 안내는 그대로 남깁니다.
     주차 패널을 다시 열어도 검색창만 비우고 차량 카드·적용 상태는 유지합니다(새 차량번호를 조회하면 새 결과로 교체).
     적용 성공 후에는 비워진 검색창에 초점을 돌려 바로 다음 차량번호를 칠 수 있습니다.
     실패·오류 때는 검색창·차량 카드를 모두 보존해 바로 다시 시도할 수 있습니다.
   · js/parking.js — __parkQuick.reset()(차량 목록·내역까지 비움)을 clearPlate()(#pkPlate 입력칸만 비움)로 교체,
     state() 에 차량별 적용 내역(history)·마지막 적용(lastApply)을 더하고, 적용 내역을 받으면 parkquick:state 로 알립니다.
     S.vehicles·S.history·S.lastApply·S.msg 는 유지됩니다(06 탭 #pkPlate 입력칸만 빔).
   · css/app.css — 적용 완료 배지·적용 내역 줄(.hd-pk-done·.hd-pk-hist·.hd-pk-hrow·.hd-pk-st) 추가.
   · 그 밖의 화면·단가·계산·출력·홈 탭 문구·런처(v135)는 v2.2.78 그대로입니다 */
/* 2026-12-21 — v2.2.78(v2278): 맨 위 홈 탭 캡슐 문구를 크리스마스 B안으로 바꿨습니다.
   · 문구: 홈(이번주는 공휴일이 있습니다!! 메리크리스마스🎄 오늘하루도 화이팅 하세요!)
     — '공휴일'은 빨간 굵은 글씨(#D92D20 · font-weight:900) 그대로,
       '메리크리스마스'는 초록 굵은 글씨(#15803D · font-weight:900)로 강조합니다(🎄 는 바로 뒤에).
   · .tab[data-tab="home"] 은 flex 배치라 전체 문구를 인라인 <span> 하나로 감싸
     '공휴일'·'메리크리스마스' 앞뒤가 벌어지지(0px) 않게 딱 붙여 보여 줍니다.
   · 탭 이름(aria-label) · 탭 설정(tab-order.js DEFS 라벨 — 글자만, HTML 없이) · 홈 화면 aria-label 도 같은 문구.
   · 그 밖의 화면·단가·계산·출력·슬림바 주차·런처(v134)는 v2.2.77 그대로입니다 */
/* 2026-12-21 — v2.2.77(v2277): 슬림바 🅿 주차 패널 — 한 번 누르면 바로 적용 · 등록 완료/새로 열 때 이전 입력 비움.
   · 승규 님 12-21: "주차등록바로할려고하면 머 정말적용 이런게 나오는데 그냥 한번누르면 적용하게 해주고
     전에입력되었던 건은 등록완료하면 안나오게해줘" · "전께 이미 입력되어잇어서 등록하고 재등록해야함".
   · js/hud.js — [할인 적용]의 '정말 적용' 두 번째 누르기(PK.arm · 4초 타이머)를 없앴습니다.
     한 번 누르면 바로 적용되고, 적용 중에는 단추를 잠가 두 번 차감되지 않게 합니다.
   · 등록(적용)이 성공하면 차량번호(4자리)·입차 차량·할인 선택·매수를 비우고(js/parking.js 의 __parkQuick.reset),
     슬림바 주차 패널을 새로 열 때도 이전 입력이 미리 채워지지 않게 초기화합니다.
     실패·오류 때는 입력을 그대로 두어 다시 치지 않고 바로 재시도할 수 있습니다.
   · 단가표·계산·출력·런처(v134)·다른 탭은 v2.2.76 그대로입니다 */
/* 2026-12-21 — v2.2.76(v2276): 맨 위 홈 탭 캡슐 문구를 월요일 A안으로 바꿨습니다.
   · 문구: 홈(이번주는 공휴일이 있습니다!! 긍정마인드탑재😍 오늘하루도 화이팅 하세요!)
     — '공휴일' 단어만 빨간 굵은 글씨(#D92D20 · font-weight:900)로 강조합니다.
   · .tab[data-tab="home"] 은 flex 배치라 <span>이 직접 자식이 되면 앞뒤가 벌어집니다 —
     전체 문구를 인라인 <span> 하나로 감싸 띄어쓰기 없이 딱 붙인 채로 보여 줍니다.
   · 탭 이름(aria-label) · 탭 설정(tab-order.js DEFS 라벨 — 글자만, HTML 없이) · 홈 화면 aria-label 도 같은 문구.
   · 그 밖의 화면·단가·계산·출력·단가표와 런처(v134)는 v2.2.75 그대로입니다 */
/* 2026-12-19 — v2.2.75(v2275): 슬림바 아래 예상수리비 패널(#hudDrop)에서 부품 2개 이상 선택·합산.
   · 부품 행을 누를 때마다 선택/해제 — 1개는 늘 남기고, 액정 반납 ↔ 미반납 · 서브 반납 ↔ 미반납은 하나만(교체),
     전면 액정 ↔ 옥타 단품은 대체 수리라 함께 고를 수 없습니다(02 예상수리비와 같은 규칙).
   · 2개 이상 고르면 합산 박스: 고른 부품명 + 단순 합계 + 동시 교체 할인(통합 공임 적용) + 최종 합산 금액.
     금액은 02 예상수리비와 같은 계산(__repairComboDetail · cuts · KIT 제외)으로 1원도 틀리지 않게 맞춥니다.
   · 삼케플 계산·[📋 안내 복사]도 최종 합산 금액 기준으로 바뀌고, 합산 박스가 뜨면 패널 높이를 84px 늘립니다.
   · 단가표·02 탭·런처(v134)·다른 기능은 v2.2.74 그대로입니다 */
/* 2026-12-19 — v2.2.74(v2274): 02 예상수리비 갤럭시 A16 LTE(SM-A165N) 전면 액정 반납가 82,000원 → 82,500원.
   · 반납가만 바뀝니다(+500) — 미반납가 135,000원 · 배터리 60,000원 · 후면커버 22,000원 · 메인보드 값은 그대로.
   · data/repair-prices.json 의 SM-A165N `d[0]` 한 값만 고쳤고, 다른 126종 단가는 그대로입니다.
   · 그 밖의 화면·기능(홈·계산기·MBO·단가표·슬림바·v2273 적용 배너)은 v2.2.73 그대로입니다 */
/* 2026-12-19 — v2.2.73(v2273): 새 버전이 활성화(controllerchange)돼도 화면을 스스로 새로 열지 않고
   상단 얇은 안내 바(#upBar)만 띄웁니다.
   · v2236 의 자동 새로고침(location.replace · 8초 whenIdle 강제 새로 열기)을 완전히 걷어냈습니다 —
     미니창 계산기 사용 중 입력값이 날아가던 버그(제보 SR7135) 수정.
   · 맨 위 얇은 바: "새 버전이 준비됐어요" + [지금 적용](직접 누를 때만 슬림바 원복 후 t= 로 새로 열기)
     + [나중에 ✕](이 세션에서는 다시 안 띄움) · 첫 설치에서는 배너 없음 · 10분 r.update() 확인은 그대로.
   · 02 단가표·계산·출력·런처(v134)는 v2.2.72 그대로입니다 */
/* 2026-12-19 — v2.2.72(v2272): 02 예상수리비 갤럭시 S24(SM-S921N) 전면 액정 반납가 200,000원 → 202,000원.
   · 반납가만 바뀝니다(+2,000) — 미반납가 263,000원 · 배터리 78,000원 · 후면커버 56,500원 · 메인보드 값은 그대로.
   · data/repair-prices.json 의 SM-S921N `d[0]` 한 값만 고쳤고, 다른 126종 단가는 그대로입니다.
   · 그 밖의 화면·기능(홈·계산기·MBO·단가표·슬림바)은 v2.2.71 그대로입니다 */
/* 2026-12-18 — v2.2.48(v2248): 내려받기 페이지 단일화 · 그 페이지는 늘 서버에서.
   ① download.html — 단일 파란 버튼이 클린 똑똑수첩.bat?v=114 를 가리킵니다(호환용 버튼 내림).
   ② ./download.html 요청(주소에 ?v= 가 붙어도)은 네트워크 우선으로 처리합니다 — 페이지를 고치면
      다음에 열 때 바로 새 화면이 뜨고, 받아 둔 사본은 인터넷이 끊겼을 때만 씁니다(pageFirst).
      예전엔 화면 이동(navigate)이 ./ · ./index.html 자리에 저장돼, 내려받기 페이지를 열면
      앱 오프라인 사본이 그 페이지로 덮이기도 했습니다 — 이제 ./download.html 자리에만 저장합니다.
   ③ 런처는 v114(.bat · mini.ps1) — 화면 코드·단가표·계산·출력은 v2247 그대로입니다. */
/* 2026-12-18 — v2.2.47(v2247): 부팅 슬림바 타이밍 · [⚙] 설정창 안전 가드.
   ① 「처음부터 슬림바로 시작」 부팅 대기 — 런처(47391)가 응답할 때까지 600ms 간격으로 최대 10초
      기다렸다가 enter() · 구버전(<v110)은 화면을 줄이지 않고 안내+업데이트 · 10초 무응답(폰·브라우저)만
      브라우저 전용 슬림바로 폴백합니다(js/hud.js bootStartSlimbar).
   ② 수동 [▬ 슬림바] 클릭 때 실패 캐시(!ok)면 한 번 더 확인(정상 캐시 10분 유지).
   ③ [⚙] — 창 복원(leaveBar) 뒤에 설정을 열고, innerHeight<360·옛 런처면 hud-on 강제 해제 후
      모달을 무조건 엽니다(openCfgSafe · forceHudOff).
   ④ 런처 파일(.bat·mini.ps1)은 v113 그대로 — 이번 판은 웹만 올렸습니다. */
/* 2026-12-18 — v2.2.46(v2246): 운영 배포 전면 점검 판.
   ① 메모 저장본의 id 검증 보강 — 손으로 고치거나 깨진 저장본으로 목록을 그릴 때
      data-id 속성이 깨져 다른 태그가 들어갈 수 있던 구멍을 막았습니다(js/memo.js idOk).
   ② 공개 소스 주석에 남아 있던 동료 이름 표기를 정리했습니다(동작 변화 없음).
   ③ 화면·기능·금액·런처 파일은 v2245 그대로입니다. */
/* 2026-12-17 — v2.2.45(v2245): ① 슬림바 ⏳ 초미니 타이머(검색창 오른쪽 · 32px 한 줄 안)
   · index.html 의 #hbTm · css/app.css 의 .hb-tm* · js/hud.js 의 tmBegin/tmPause/tmResume/tmClear.
   · 상태는 이 기기(sangrokHudTimer.v1)에 남겨 바를 접었다 켜거나 새로 열어도 이어서 돕니다.
   ② 04 유용한 정보를 처음 여는 기기에서 하위 메뉴 칸만 보이고 내용이 비어 있던 문제
   · 저장된 서브 탭이 없으면 js/info.js 가 맨 앞 칸(응대 멘트)을 열어 둡니다(예전엔 .on 패널이 하나도 없었음).
   · 단가표·금액·런처 파일은 v2244 그대로 — 이번 판은 웹만 올렸습니다. */
/* 2026-12-17 — v2.2.36(v2236): 새 판이 활성화되면 화면이 스스로 한 번 새로 열립니다.
   · 이 파일의 CACHE 이름이 바뀌면 브라우저가 새 서비스워커를 설치하고(install → skipWaiting),
     활성화(activate → clients.claim) 직후 페이지의 controllerchange 가 떠서
     index.html 이 location.replace 로 새 화면을 한 번 엽니다(입력 중이면 손을 뗀 뒤).
   · 덕분에 Edge 위젯 창에서 Ctrl+F5 가 안 먹어도 옛 화면(v2234 등)이 남지 않습니다. */
/* 2026-12-17 — v2.2.29(v2229): 미니창(360px) 현장 퀵 뷰 기종명 찌그러짐 수정.
   · .qva-l1 을 flex-wrap:wrap 으로 바꿔 기종명+모델코드가 먼저 한 줄을 쓰고,
     용량 칩이 공간이 부족하면 다음 줄로 내려가게 했습니다(넓을 때는 오른쪽 끝에 그대로).
   · .qva-l1 b 의 overflow-wrap:anywhere 를 break-word 로 바꿔 글자가 1~2자씩 잘리지 않게 했습니다.
   · 화면·기능·금액은 v2.2.28 그대로입니다 */
const CACHE = 'sangrok-calc-v26600';
/* v133 — 화면 코드를 역할별 모듈로 나눴습니다. 아래 CORE 가 하나라도 빠지면
   오프라인에서 그 화면만 비어 보입니다. index.html 의 <link>/<script> 순서와 같습니다. */
const CORE = [
  './css/app.css',
  './css/v2.css',
  './css/rf.css',
  './fonts/PretendardVariable.woff2',
  './js/invite-head.js',
  './js/bridge.js',
  './js/data.js',
  './js/icons.js',
  './js/mvno-data.js',
  './js/about.js',
  './js/vendor-qrcode.js',
  './js/ui-mock.js',
  './js/tab-order.js',
  './js/mbo-sub.js',
  './js/core.js',
  './js/split.js',
  './js/hud.js',
  './js/mbo.js',
  './js/info.js',
  './js/ment.js',
  './js/csment.js',
  './js/calc.js',
  './js/snps.js',
  './js/schedule.js',
  './js/info-data.js',
  './js/qr.js',
  './js/wifi.js',
  './js/util.js',
  './js/more.js',
  './js/theme.js',
  './js/secure-data.js',
  './js/protected.js',
  './js/invite-gate.js',
  './js/visit-ping.js',
  './js/receipt.js',
  './js/wonbul.js',
  './js/repair.js',
  './js/quickview.js',
  './js/usimcode.js',
  './js/rf.js',
  './js/wcharge.js',
  './js/adguide.js',
  './js/initdocs.js',
  './js/usb.js',
  './js/kq.js',
  './js/plain-copy.js',
  './js/parking.js',
  './js/edu.js',
  './js/memo.js',
  './js/home.js',
  './js/search.js',
  './js/pcfolder.js',
  './js/keys.js',
  './js/fold.js',
  './js/guide.js',
  './js/newwin.js',
  './js/mvno-bg.js',
  './js/sync.js'
];
/* 화면(index.html)과 따로 두는 정적 데이터 — v80
   v169 — waterproof.json · ment.json 은 초대코드를 통과한 기기만 받는 보호 자료로 옮겼습니다(공개 목록에서 뺌). */
const DATA = [
  './data/repair-prices.json',
  './data/price-meta.json',
  './data/price-changes.json',
  './data/model-specs.json'
];
/* v222 — 05 유용한 정보 > 🔋 워치 충전의 충전기 썸네일(200×200 정규화 15장).
   사진이 없는 SMAPP·D2W 는 '이미지 없음' 칸으로 그립니다. */
const WCHARGE_IMG = [
  './img/wcharge/ol715.png',
  './img/wcharge/ol300.png',
  './img/wcharge/or900.png',
  './img/wcharge/or825.png',
  './img/wcharge/magnet.png',
  './img/wcharge/p5400.png',
  './img/wcharge/p6300.png',
  './img/wcharge/p4300.png',
  './img/wcharge/p3105.png',
  './img/wcharge/p5200.png',
  './img/wcharge/p3100.png',
  './img/wcharge/n6100.png',
  './img/wcharge/u2510.png',
  './img/wcharge/u3300.png',
  './img/wcharge/u1200.png'
];
/* v2.4.0 (v24000) — 프리캐시 경량화.
   예전에는 ASSETS 100여 개(단일 파일 배포본 2.9MB · 썸네일 15장 · 아이콘 · 데이터 사본까지)를
   모두 기다린 뒤에야 skipWaiting() 을 불러, 배포 직후 새 화면이 늦게 떴습니다.
   이제 install 은 필수 코어(ESSENTIAL)만 받고 바로 활성화하고,
   나머지(LAZY)는 활성화를 막지 않은 채 뒤에서 조용히 채웁니다(실패해도 다음 방문에 인터넷에서 받음). */
const ESSENTIAL = [
  './',
  './index.html',
  './manifest.json',
  ...CORE
];
const LAZY = [
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.ico',
  './icons/favicon-32.png',
  './icons/favicon-64.png',
  './icons/favicon.svg',
  './download.html',
  './guide/secunlock.html',
  './상록센터_만능계산기.html',
  ...WCHARGE_IMG,
  ...DATA
];
/* 전체 목록 — 문서·검사(오프라인 사본 목록)용 */
const ASSETS = [
  ...ESSENTIAL,
  ...LAZY
];

/* 설치할 때는 HTTP 캐시(10분)를 쓰지 않고 서버에서 새 파일을 받아 담습니다.
   → 새 버전을 올린 직후 설치해도 캐시본이 아니라 최신 파일이 오프라인 사본이 됩니다. */
function precacheOne(cache, url) {
  return fetch(new Request(url, { cache: 'reload' }))
    .then(res => (res && res.ok) ? cache.put(url, res) : null)
    .catch(() => null);
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(ESSENTIAL.map(url => precacheOne(cache, url))))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
  /* 비필수 대용량 파일 — 활성화를 기다리게 하지 않고 뒤에서 채웁니다. */
  caches.open(CACHE)
    .then(cache => Promise.all(LAZY.map(url => precacheOne(cache, url))))
    .catch(() => null);
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 화면의 '새로고침' 버튼이 보낸 대기 요청 — 새 버전으로 바로 넘깁니다 */
self.addEventListener('message', event => {
  const data = event.data;
  if (data && (data.type === 'SKIP_WAITING' || data === 'SKIP_WAITING')) {
    self.skipWaiting();
  }
});

/* 데이터(JSON)는 네트워크 우선 — 새 단가가 바로 반영되고, 끊기면 저장된 사본을 씁니다 */
function dataFirst(req) {
  return fetch(req, { cache: 'no-store' })
    .then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    })
    .catch(() => caches.match(req, { ignoreSearch: true }).then(hit =>
      hit || new Response('{"error":"offline"}', {
        status: 503,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      })
    ));
}

/* v2248 — 내려받기 페이지는 네트워크 우선 + 오프라인 사본 폴백 */
function pageFirst(req) {
  return fetch(req, { cache: 'no-store' })
    .then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('./download.html', copy)).catch(() => {});
      }
      return res;
    })
    .catch(() => caches.match('./download.html', { ignoreSearch: true }).then(hit =>
      hit || new Response(
        '<!doctype html><meta charset="utf-8"><title>똑똑수첩 · 내려받기</title>' +
        '<p style="font-family:sans-serif;padding:24px;line-height:1.6">' +
        '인터넷에 연결한 뒤 이 페이지를 다시 열어 주세요.<br>' +
        '내려받기 주소: https://vlzpdlwkd1-cpu.github.io/-/calc/download.html</p>',
        { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      )
    ));
}

/* v133 — 화면 모듈(CSS·JS)은 네트워크 우선.
   · 새 버전을 올리면 index.html(네트워크 우선)이 새 모듈을 부르고, 그 요청이 캐시에 갇히지 않게 합니다.
   · 끊겨 있으면 마지막으로 받아 둔 사본을 씁니다(오프라인에서도 앱이 열립니다). */
function codeFirst(req) {
  return fetch(req, { cache: 'no-store' })
    .then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    })
    .catch(() => caches.match(req, { ignoreSearch: true }).then(hit =>
      hit || new Response('', {
        status: 503,
        headers: { 'Content-Type': /\.css$/.test(new URL(req.url).pathname)
          ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8' }
      })
    ));
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* v74 — data/*.json : 네트워크 우선 + 오프라인 캐시 폴백 */
  if (/\/data\/[^/]+\.json$/.test(url.pathname)) {
    event.respondWith(dataFirst(req));
    return;
  }

  /* v133 — 화면 모듈(css/js) : 네트워크 우선(배포 직후 바로 반영) + 오프라인 캐시 폴백 */
  if (/\/js\/[^/]+\.js$/.test(url.pathname) || /\/css\/[^/]+\.css$/.test(url.pathname)) {
    event.respondWith(codeFirst(req));
    return;
  }

  /* v2248 — 내려받기 페이지(./download.html, ?v= 가 붙어도) : 네트워크 우선
     · 옛 페이지(호환용 버튼)가 사본으로 남아 있어도 늘 서버의 새 페이지를 보여 줍니다.
     · 이 분기가 아래 navigate 분기보다 먼저 와야 ./ · ./index.html 자리를 덮지 않습니다. */
  if (/\/download\.html$/.test(url.pathname)) {
    event.respondWith(pageFirst(req));
    return;
  }

  // 화면(문서) 요청은 네트워크 우선 — 새 버전이 바로 반영되도록
  // GitHub Pages 의 10분 HTTP 캐시(max-age=600)를 우회하려고 no-store 로 받습니다
  if (req.mode === 'navigate'){
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => {
            c.put('./index.html', copy.clone()).catch(() => {});
            c.put('./', copy).catch(() => {});
          }).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      const network = fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
