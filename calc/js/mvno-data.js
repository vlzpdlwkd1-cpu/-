/* 05 유용한 정보 · 10) 알뜰폰(MVNO) 고객센터 — 공용 데이터 (v2.2.11)
   ─────────────────────────────────────────────────────────────────────────────
   · 이 파일 한 곳이 36개 사업자의 원본입니다.
       - 05 유용한 정보 > 통신사 비교 > 10) 알뜰폰(MVNO) 고객센터 카드 (js/info.js)
       - 01 계산기 · 타이머 — 계산기 주변 배경 번호판/레일 · 폰 [📞 36] 시트 (js/mvno-bg.js)
     두 화면이 같은 목록을 쓰므로 사업자를 고치거나 더할 때는 여기만 고치면 됩니다.
   · c: 망(skt·kt·lgu) / n: 사업자명 / em: 영문·옛 이름 / t: 대표 번호
     alt: 같은 사업자의 다른 번호(있을 때만) / k: 검색 낱말(사업자·영문·옛 이름·망)
   · 2026-12-10 동료 공유 표 기준 — SKT 9 · KT 14 · LG U+ 13 = 36개
   · 안내 전에 한 번 더 확인하세요(요금·정책은 바뀔 수 있습니다). */
window.MVNO = [
  /* ── SKT 9 ── */
  { c:'skt', n:'아이즈모바일', em:'eyesmobile', t:'1800-6100', k:'아이즈모바일 eyesmobile 아이즈 SKT' },
  { c:'skt', n:'프리티', em:'freet.', t:'1661-2207', k:'프리티 freet 프리티모바일 SKT' },
  { c:'skt', n:'리브모바일', em:'Liiv M', t:'1522-9999', k:'리브모바일 liiv m KB리브모바일 SKT' },
  { c:'skt', n:'스마텔', em:'SMT', t:'1566-0212', k:'스마텔 smt 스마텔 SKT' },
  { c:'skt', n:'이야기모바일', em:'ourman', t:'1877-9316', k:'이야기모바일 ourman 이야기 SKT' },
  { c:'skt', n:'티플러스', em:'tplus', t:'1877-9114', k:'티플러스 tplus 티플러스 SKT' },
  { c:'skt', n:'모빙', em:'mobing', t:'1899-3633', k:'모빙 mobing 모빙 SKT' },
  { c:'skt', n:'SK 7mobile', em:'SK 세븐모바일', t:'1599-0999', k:'SK 7mobile 세븐모바일 7mobile SKT' },
  { c:'skt', n:'헬로모바일', em:'Hello mobile', t:'1855-2114', k:'헬로모바일 hello mobile 헬로 SKT' },
  /* ── KT 14 ── */
  { c:'kt', n:'KT M모바일', em:'kt M mobile', t:'1899-5000', k:'KT M모바일 kt m mobile 엠모바일 KT' },
  { c:'kt', n:'EG모바일', em:'EG Mobile', t:'1899-6120', alt:['1588-6220'], k:'EG모바일 eg mobile 이지모바일 KT' },
  { c:'kt', n:'에이모바일', em:'A mobile', t:'1588-1635', k:'에이모바일 a mobile 에이모바일 KT' },
  { c:'kt', n:'아이즈모바일', em:'', t:'1800-6200', k:'아이즈모바일 아이즈 KT' },
  { c:'kt', n:'웰', em:'Well', t:'1688-8466', k:'웰 well 웰모바일 KT' },
  { c:'kt', n:'리브모바일', em:'Liiv M', t:'1522-9999', k:'리브모바일 liiv m KB리브모바일 KT' },
  { c:'kt', n:'SMT', em:'', t:'1566-0212', k:'SMT 에스엠텔레콤 smt KT' },
  { c:'kt', n:'KT스카이라이프', em:'kt skylife', t:'1588-3002', k:'KT스카이라이프 스카이라이프 skylife kt skylife KT' },
  { c:'kt', n:'이야기모바일', em:'ourman', t:'1877-5281', k:'이야기모바일 ourman 이야기 KT' },
  { c:'kt', n:'모빙', em:'Mobing', t:'1666-9970', k:'모빙 mobing 모빙 KT' },
  { c:'kt', n:'스노우맨', em:'snowman', t:'1688-9300', k:'스노우맨 snowman 스노우맨 KT' },
  { c:'kt', n:'프리티', em:'freet.', t:'1577-4551', k:'프리티 freet 프리티모바일 KT' },
  { c:'kt', n:'티플러스', em:'tplus', t:'1811-1141', k:'티플러스 tplus 티플러스 KT' },
  { c:'kt', n:'헬로모바일', em:'Hello mobile', t:'1855-1144', k:'헬로모바일 hello mobile 헬로 KT' },
  /* ── LG U+ 13 ── */
  { c:'lgu', n:'스노우맨', em:'세종텔레콤', t:'1688-0045', k:'스노우맨 세종텔레콤 snowman LG U+ 유플러스' },
  { c:'lgu', n:'U+모바일', em:'미디어로그', t:'1644-5353', k:'U+모바일 미디어로그 유플러스모바일 LG U+ 유플러스' },
  { c:'lgu', n:'헬로모바일', em:'LG헬로비전', t:'1855-1140', k:'헬로모바일 LG헬로비전 헬로비전 LG U+ 유플러스' },
  { c:'lgu', n:'모빙', em:'니즈텔레콤', t:'1688-2906', k:'모빙 니즈텔레콤 mobing LG U+ 유플러스' },
  { c:'lgu', n:'이야기모바일', em:'큰사람커넥트', t:'1600-5281', k:'이야기모바일 큰사람커넥트 LG U+ 유플러스' },
  { c:'lgu', n:'아이즈모바일', em:'아이즈비전', t:'1800-4100', k:'아이즈모바일 아이즈비전 아이즈 LG U+ 유플러스' },
  { c:'lgu', n:'A모바일', em:'에넥스텔레콤', t:'1644-2140', k:'A모바일 에넥스텔레콤 에이모바일 LG U+ 유플러스' },
  { c:'lgu', n:'프리티', em:'프리텔레콤', t:'1588-3615', k:'프리티 프리텔레콤 freet LG U+ 유플러스' },
  { c:'lgu', n:'리브모바일', em:'KB국민은행', t:'1522-9999', k:'리브모바일 KB국민은행 liiv m LG U+ 유플러스' },
  { c:'lgu', n:'Well', em:'웰컴 등', t:'1688-8466', k:'Well 웰 웰컴텔레콤 웰컴 LG U+ 유플러스' },
  { c:'lgu', n:'SMT', em:'SM텔레콤 등', t:'1566-0212', k:'SMT SM텔레콤 smt LG U+ 유플러스' },
  { c:'lgu', n:'티플러스', em:'예스원', t:'1533-7114', k:'티플러스 예스원 tplus LG U+ 유플러스' },
  { c:'lgu', n:'EG Mobile', em:'에이지모바일', t:'1833-6886', k:'EG Mobile 에이지모바일 eg모바일 LG U+ 유플러스' },
];
window.MVNO_LABEL = { skt:'SKT', kt:'KT', lgu:'LG U+' };
window.MVNO_COUNT = { skt:9, kt:14, lgu:13, all:36 };
