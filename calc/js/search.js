
/* ══════════════════ v127 · 전역 통합검색 (Ctrl+K) ══════════════════
   · 어느 탭에서든 [🔍 검색] 버튼이나 Ctrl+K(Mac 은 Cmd+K)로 이 카드를 엽니다.
   · 찾는 곳
       예상수리비 : 모델명·모델코드·부품(배터리·액정·후면·메인보드·서브·옥타·데코) → 02 탭에서 그 모델·부품
       업무교육자료 : 휴대폰 기초 묶음 · 진단툴 · 로그분석 · 디버그 · 충전·급방전 → 그 자료로
       유용한 정보 : 방수·달성률·IMEI·기술자격·할인·통신사·알뜰폰·유심·PC·개발자 옵션·수리모드·워치
       내 메모     : 제목·본문 → 그 메모를 바로 열기
       탭 이동     : 홈·계산기·타이머·발송 스케줄·SNPS·개인 MBO·주차 …
   · 검색은 이 기기 안에서만 돕니다 — 검색어를 서버로 보내지 않습니다.
     사내 규정은 이미 받아 둔 기기에서만 검색됩니다.
   · 최근 본 항목은 이 기기에만(localStorage sangteol.searchRecent.v1) 남습니다. */
(function(){
  'use strict';
  var modal = document.getElementById('gsModal');
  if(!modal) return;
  var input = document.getElementById('gsQ');
  var clearEl = document.getElementById('gsClear');
  var hitEl = document.getElementById('gsHit');
  var bodyEl = document.getElementById('gsBody');
  var introEl = document.getElementById('gsIntro');
  var resEl = document.getElementById('gsRes');
  var chipsEl = document.getElementById('gsChips');
  var recentEl = document.getElementById('gsRecent');
  var btn = document.getElementById('gsBtn');
  if(!input || !resEl || !introEl) return;
  /* v2292 — 답 카드(말로 읽기 · 즉시 답 · 추천 검색어) */
  var sayEl = document.getElementById('gsSay');
  var sayChipsEl = document.getElementById('gsSayChips');
  var ansEl = document.getElementById('gsAns');
  var ansChipsEl = document.getElementById('gsAnsChips');
  var ansChipListEl = document.getElementById('gsAnsChipList');

  var RECENT_KEY = 'sangteol.searchRecent.v1';
  var CHIPS = ['배터리', '액정', '동시교체', '충전·급방전', '해피콜', '주차', '수리모드'];
  var DEFAULTS = [
    { kind:'repair', key:'SM-S928N', parts:null, label:'갤럭시 S24 울트라 · 액정/배터리 단가',
      stext:'02 예상수리비 — 모델을 열고 부품을 체크하면 합계', act:'바로 열기' },
    { kind:'edu', sub:'charge', q:'충전', label:'충전·급방전 기준과 도해',
      stext:'09 업무교육자료 — 충전 진단 · 수명 · 발열', act:'바로 열기' },
    { kind:'info', sub:'secunlock', label:'보안솔루션해제 (수리모드) 안내',
      stext:'05 유용한 정보 — 수리 전 준비 순서', act:'바로 열기' }
  ];
  var CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

  var rows = [];        /* 지금 화면의 결과 */
  var recentRows = [];  /* 최근 본 항목 */
  var sel = -1;
  var eduCache = null;
  var curAns = null;    /* v2292 — 지금 입력에서 읽어 낸 즉시 답 카드 */
  var curQ = '';
  var PMETA = null;     /* v2292 — 단가 기준일(data/price-meta.json) */
  var PMETA_TRIED = false;

  /* ── 글자 다듬기 ── */
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
    });
  }
  function clean(s){ return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function norm(s){ return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }
  function won(n){ return (typeof n === 'number' ? n : 0).toLocaleString('ko-KR'); }
  function qsa(sel2, root){
    return Array.prototype.slice.call((root || document).querySelectorAll(sel2));
  }
  function cho(str){
    var out = '', s = String(str || '');
    for(var i = 0; i < s.length; i++){
      var c = s.charCodeAt(i);
      if(c >= 0xAC00 && c <= 0xD7A3) out += CHO[Math.floor((c - 0xAC00) / 588)];
      else out += s.charAt(i).toLowerCase();
    }
    return out;
  }
  function rawTokens(q){
    return String(q || '').toLowerCase().split(/[\s·,\/+\-~]+/).filter(function(t){ return !!t; });
  }
  function escReg(s){ return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function hl(text, toks){
    var out = esc(text);
    for(var i = 0; i < toks.length; i++){
      var t = toks[i];
      if(!t || t.length < 2 || /^[ㄱ-ㅎ]+$/.test(t)) continue;
      try{ out = out.replace(new RegExp('(' + escReg(t) + ')', 'ig'), '<mark>$1</mark>'); }catch(e){}
    }
    return out;
  }
  function snippet(text, q){
    var s = clean(text);
    if(!q) return s.slice(0, 58);
    var idx = s.toLowerCase().indexOf(String(q).toLowerCase());
    if(idx < 0){
      var toks = rawTokens(q);
      for(var i = 0; i < toks.length; i++){
        if(toks[i].length < 2) continue;
        idx = s.toLowerCase().indexOf(toks[i]);
        if(idx >= 0) break;
      }
    }
    if(idx < 0) return s.slice(0, 58) + (s.length > 58 ? '…' : '');
    var st = Math.max(0, idx - 10);
    var end = Math.min(s.length, st + 58);
    return (st > 0 ? '…' : '') + s.slice(st, end) + (end < s.length ? '…' : '');
  }
  function tabNo(id){
    var b = document.querySelector('.tab[data-tab="' + id + '"] .tnum');
    return b ? String(b.textContent || '').trim() : '';
  }
  function tabName(id){
    var b = document.querySelector('.tab[data-tab="' + id + '"]');
    if(!b) return '';
    var t = b.cloneNode(true), n = t.querySelector('.tnum');
    if(n && n.parentNode) n.parentNode.removeChild(n);
    return clean(t.textContent);
  }
  function clickTab(id){
    if(window.goTab){ try{ if(window.goTab(id)) return true; }catch(e){} }
    var b = document.querySelector('.tab[data-tab="' + id + '"]');
    if(b){ b.click(); return true; }
    return false;
  }

  /* ── 맞는지 보기: 부분일치 · 토큰 AND · 초성(ㅂㅌㄹ) ── */
  function matchScore(label, hay, q){
    var nq = norm(q);
    if(!nq) return -1;
    var nl = norm(label), nh = norm(hay);
    if(nl === nq) return 0;
    if(nl.indexOf(nq) === 0) return 1;
    if(nl.indexOf(nq) >= 0) return 2;
    var toks = rawTokens(q), i;
    for(i = 0; i < toks.length; i++){
      if(nh.indexOf(norm(toks[i])) < 0) break;
    }
    if(toks.length && i === toks.length) return 3;
    if(/^[ㄱ-ㅎ]+$/.test(String(q).replace(/\s+/g, ''))){
      if(cho(hay).indexOf(String(q).replace(/\s+/g, '')) >= 0) return 4;
    }
    return -1;
  }

  /* ── 02 예상수리비 ── */
  var PARTS = [
    { key:'bat',  re:/(배터리|밧데리|밧대리)/,        label:'배터리' },
    { key:'main', re:/(액정|전면|디스플레이)/,          label:'전면(메인) 액정' },
    { key:'back', re:/(후면|뒷판|백커버)/,              label:'후면커버' },
    { key:'mb',   re:/(메인보드|보드|fpcb)/,            label:'메인보드' },
    { key:'sub',  re:/(서브|커버액정)/,                  label:'서브(커버) 액정' },
    { key:'octa', re:/(옥타|단품수리)/,                  label:'옥타 단품수리' },
    { key:'deco', re:/(데코|deco)/,                     label:'DECO' }
  ];
  function partOf(q){
    var s = String(q || '').toLowerCase().replace(/\s+/g, '');
    for(var i = 0; i < PARTS.length; i++){ if(PARTS[i].re.test(s)) return PARTS[i]; }
    return null;
  }
  function modelQuery(q, part){
    if(!part) return q;
    var keep = String(q || '').split(/\s+/).filter(function(t){
      return t && !part.re.test(t.toLowerCase().replace(/\s+/g, ''));
    });
    return keep.join(' ').trim();
  }
  function partPrice(m, part){
    if(!part) return '';
    if(part.key === 'bat') return m.bat ? ('배터리 ' + won(m.bat) + '원') : '';
    if(part.key === 'back') return m.back ? ('후면커버 ' + won(m.back) + '원') : '';
    if(part.key === 'main'){
      if(!m.d || !(m.d[0] || m.d[1])) return '';
      var a = m.d[0] || m.d[1], b = m.d[1] || m.d[0];
      return '액정 ' + won(a) + '원' + (a !== b ? ' (미반납 ' + won(b) + '원)' : '');
    }
    if(part.key === 'mb'){
      if(!m.mb) return '';
      var k = (m.caps && m.caps[0]) || Object.keys(m.mb)[0];
      return '메인보드 ' + k + ' ' + won(m.mb[k]) + '원';
    }
    if(part.key === 'sub'){
      var p = (m.sub && (m.sub[0] || m.sub[1])) ? (m.sub[0] || m.sub[1]) : m.subSingle;
      return p ? ('서브 액정 ' + won(p) + '원') : '';
    }
    if(part.key === 'octa') return m.octa ? ('옥타 단품수리 ' + won(m.octa) + '원') : '';
    if(part.key === 'deco') return m.deco ? ('DECO ' + won(m.deco) + '원') : '';
    return '';
  }
  function lastRepairModel(){
    try{ return String((JSON.parse(localStorage.getItem('sangrokRepairSel') || 'null') || {}).m || ''); }
    catch(e){ return ''; }
  }
  function repairItem(m, part, note){
    var p = partPrice(m, part);
    return {
      kind:'repair', key:m.model, parts: part ? [part.key] : null,
      label: m.name + (part ? ' · ' + part.label : ''),
      stext: m.model + ' · ' + (p || note || '예상수리비 단가'),
      /* v2213 — 모델 줄 아래에 이 기종의 핵심 스펙 한 줄(표에 없는 기종은 빈 값) */
      spec: (window.__modelSpecLine ? window.__modelSpecLine(m.model) : ''),
      act:'바로 열기'
    };
  }
  function buildRepair(q, part, out){
    if(!window.__repairIndex) return;
    var list = window.__repairIndex();
    if(!list || !list.length) return;
    var i, hits = [], mq = modelQuery(q, part);

    /* '동시교체' — 부품 2개 이상을 고를 때 공임이 한 번만 들어가는 기준(사내 기준, v79).
       단가표에는 모델별 부품값만 있어서, 마지막에 보던 모델로 02 탭을 열어 줍니다. */
    if(/동시\s*교체|공임/.test(q)){
      var last0 = lastRepairModel();
      var lm0 = last0 ? list.filter(function(x){ return x.model === last0; })[0] : null;
      if(lm0){
        out.push({ kind:'repair', key:lm0.model, parts:null, label:lm0.name + ' · 동시 교체 공임 통합',
                   stext:lm0.model + ' · 부품 2개 이상 선택하면 공임이 한 번만 들어가요', act:'바로 열기' });
      } else {
        out.push({ kind:'tab', key:'repair', label:'예상수리비 · 동시 교체 공임 통합',
                   stext:'부품 2개 이상 선택 시 공임 통합 — 02 탭에서 바로', act:'이동' });
      }
    }

    for(i = 0; i < list.length; i++){
      var m = list[i];
      var hay = m.name + ' ' + m.model + ' ' + (m.series || '');
      var s = mq ? matchScore(m.name, hay, mq) : -1;
      if(s < 0) continue;
      hits.push({ s:s, i:i, m:m });
    }
    hits.sort(function(a, b){ return a.s - b.s || a.i - b.i; });
    for(i = 0; i < hits.length && out.length < 5; i++) out.push(repairItem(hits[i].m, part, ''));
    /* 부품 이름만 넣었을 때 — 마지막에 보던 모델로 바로 */
    if(!hits.length && part){
      /* v205 — DECO 는 값이 있는 기종만 보여 줍니다(단가가 없는 기종을 열면 빈 칸이 됩니다) */
      if(part.key === 'deco'){
        var dl = [], j;
        for(j = 0; j < list.length && dl.length < 5; j++){ if(partPrice(list[j], part)) dl.push(list[j]); }
        for(j = 0; j < dl.length; j++) out.push(repairItem(dl[j], part, ''));
        if(dl.length) return;
      }
      var last = lastRepairModel();
      var lm = last ? list.filter(function(x){ return x.model === last; })[0] : null;
      lm = lm || list[0];
      if(lm) out.push(repairItem(lm, part, ''));
    }
  }

  /* ── 09 업무교육자료 ── */
  function buildEduIndex(){
    if(eduCache) return eduCache;
    var page = document.getElementById('page-edu');
    var list = [];
    if(page){
      qsa('#eduBasic .edu-sec', page).forEach(function(sec, i){
        var h = sec.querySelector('.edu-h');
        var title = clean(h ? h.textContent : '') || '휴대폰 기초';
        var text = clean(sec.textContent);
        list.push({ sub:'basic', key:'b' + i, label:title, note:'휴대폰 기초',
                    hay: title + ' ' + (sec.getAttribute('data-k') || '') + ' ' + text.slice(0, 4000), text:text });
      });
      [['#eduReset .rs-card', 'reset', '.rs-code', '.rs-desc', '진단툴'],
       ['#eduLog .lg-card', 'log', null, '.lg-title', '상황별 로그분석'],
       ['#eduDebug .db-card', 'debug', null, '.db-title', '디버그(송수신)'],
       ['#eduCharge .chg-card', 'charge', null, '.chg-title', '충전·급방전']].forEach(function(def){
        qsa(def[0], page).forEach(function(c, i){
          var code = def[2] ? clean((c.querySelector(def[2]) || {}).textContent) : '';
          var title = clean((c.querySelector(def[3]) || {}).textContent) || code;
          var label = code ? (code + ' · ' + title) : title;
          var text = clean(c.textContent);
          list.push({ sub:def[1], key:def[1] + i, label:label, note:def[4],
                      hay: code + ' ' + title + ' ' + (c.getAttribute('data-k') || '') + ' ' + text.slice(0, 900),
                      text:text });
        });
      });
    }
    eduCache = list;
    return list;
  }
  var EDU_SUBS = [
    ['basic',  '휴대폰 기초',        '휴대폰 기초 기본 통신 기술 안드로이드'],
    ['reset',  '진단툴 (리셋 코드)', '진단툴 리셋 코드'],
    ['log',    '상황별 로그분석',    '상황별 로그분석 로그 추출'],
    ['debug',  '디버그(송수신)',     '디버그 송수신 전계표'],
    ['charge', '충전·급방전',        '충전 급방전 배터리']
  ];
  function buildEdu(q, out){
    var list = buildEduIndex(), hits = [], i;
    /* 하위 메뉴 이름이 맞으면 그 메뉴부터 — '충전·급방전'을 찾으면 그 자료 묶음이 먼저 보입니다 */
    for(i = 0; i < EDU_SUBS.length; i++){
      var sb = EDU_SUBS[i];
      if(matchScore(sb[1], sb[1] + ' ' + sb[2], q) >= 0){
        out.push({ kind:'edu', sub:sb[0], key:'', q:'', label:sb[1],
                   stext:'업무교육자료 · 이 묶음의 카드 모아 보기', act:'자료 보기' });
      }
    }
    for(i = 0; i < list.length; i++){
      var s = matchScore(list[i].label, list[i].hay, q);
      if(s < 0) continue;
      /* 글 안에서만 걸린 카드보다, 그 하위 메뉴(예: 충전·급방전)에 속한 카드를 앞에 */
      if(s >= 3 && norm(list[i].note).indexOf(norm(q)) >= 0) s = 2.5;
      hits.push({ s:s, i:i, it:list[i] });
    }
    hits.sort(function(a, b){ return a.s - b.s || a.i - b.i; });
    for(i = 0; i < hits.length && i < 4; i++){
      var it = hits[i].it;
      out.push({ kind:'edu', sub:it.sub, key:it.key, q:'', label:it.label,
                 stext: it.note + ' · ' + snippet(it.text, q), act:'자료 보기' });
    }
  }

  /* ── 05 유용한 정보 ── */
  var INFO_SECS = [
    { sub:'water',     label:'방수 포인트',              keys:'방수 실링 지그 기밀 IP' },
    { sub:'grade',     label:'달성률 기준',              keys:'달성률 등급 ST 확정 표준' },
    { sub:'imei',      label:'IMEI CLOUD FAIL',         keys:'imei fail 클라우드 widevine mipi em token nfc preconfig ese restricted esim 엔에프씨' },
    { sub:'qual',      label:'기술자격',                 keys:'기술자격 1급 2급 3급 종합' },
    { sub:'ops',       label:'통신사 비교',              keys:'통신사 skt kt lg 유플러스 5g 문자 부재중 증빙 sku 주파수 알뜰폰 mvno 고객센터 아이즈 프리티 리브모바일 스마텔 smt 이야기모바일 티플러스 모빙 세븐모바일 7mobile 헬로모바일 스노우맨 u+모바일 미디어로그 a모바일 에이모바일 웰 예스원 eg모바일 kt m모바일 스카이라이프' },
    { sub:'usim',      label:'유심 인식불가 · 리젝코드', keys:'유심 인식불가 리젝 코드 sim' },
    { sub:'pc',        label:'신규 PC변경 및 포멧',      keys:'pc 변경 포멧 포맷 신규 설치' },
    { sub:'dgopt',     label:'개발자 옵션',              keys:'개발자 옵션 디버그 애니메이션 usb' },
    { sub:'secunlock', label:'보안솔루션해제 (수리모드)', keys:'보안솔루션 해제 수리모드 잠금 frp 녹스' },
    { sub:'watch',     label:'워치 번호공유',            keys:'워치 번호공유 원넘버 웨어러블' },
    { sub:'wcharge',   label:'워치 충전 호환성',           keys:'워치 무선 충전기 호환성 고속 일반 저속 미지원 ep-ol715 ep-or900 ep-p5400 ep-p6300 or825 magnet 배터리팩 eb-u2510 d2w smapp' },
    /* v2268 — 고정 멘트 카드(보호 자료 ment)는 buildMent 가 제목·상황·검색어로 찾고, 자료가 아직 없을 때만 이 줄이 나옵니다 */
    { sub:'ment',      label:'고객 응대 멘트',            keys:'응대 멘트 응대멘트 고객 응대 상황별 멘트 고정 멘트 폴더블 힌지 경첩 UTG PL OCF CTC 스위퍼 지그 울리불리 멍 명점 BIT 빠짐 흑화 S펜 별첨 오판정 단차 다부위 손상 힌지 필름 펼침 각도 발열 급방전 뜨거움 배터리 부풀음 충전 단자 디바이스 케어 배터리 교체' },
    /* v2268 — 유튜브·앱 맞춤 광고 끄기 · 광고 ID 삭제 · 확장자별 권장 뷰어 */
    { sub:'adguide',   label:'광고 끄기 · 광고 ID · 권장 뷰어', keys:'유튜브 광고 맞춤 광고 개인 맞춤 광고 내 광고 센터 광고 센터 광고 id 광고id 광고 아이디 삭제 광고id 삭제 뷰어 권장 뷰어 확장자 pdf xlsx hwp samsung notes google sheets 한컴오피스 viewer 선정적 광고 성인 광고 앱 광고 타깃' },
    /* v2269 — 잠금 초기화 증빙서류 (보호 자료 initdocs · 초대코드 인증 기기만 본문이 내려옵니다) */
    { sub:'initdocs',  label:'초기화 증빙서류',           keys:'초기화 초기화 증빙 초기화 증빙서류 증빙서류 증빙 서류 소유증빙 신분증 신분증 필수 본인 신분증 방문자 신분증 소유자 신분증 대리인 방문 잠금 초기화 잠금해제 잠금 해제 이용계약등록사항증명서 이용계약증명서 가입원부증명서 해지원부 가입사실확인서 skt kt lgu lgu+ lg유플러스 유플러스 해지 단말기 해지 단말 구글 기기찾기 smartthings 스마트싱스 stf 웨어러블 워치 잠금 인감증명서 본인서명사실확인서 위임장 모델명 일련번호 imei 삼성닷컴 삼성멤버스 내제품 소리울리기 소리 울리기 위치 확인 예외 입원 사망 행방불명 해외유학 이민 wifi bt' }
  ];
  /* 화면 글자는 한 번만 모아 둡니다(검색할 때마다 05 전체를 다시 읽지 않게).
     서버에서 사내 규정이 새로 오면 비워서 다음 검색에 다시 모읍니다. */
  var infoText = null;
  function infoTextOf(sub){
    if(!infoText){
      infoText = {};
      for(var i = 0; i < INFO_SECS.length; i++){
        var s2 = INFO_SECS[i];
        var el2 = document.getElementById('isub-' + s2.sub);
        infoText[s2.sub] = el2 ? clean(el2.textContent).slice(0, 2000) : '';
      }
    }
    return infoText[sub] || '';
  }
  if(window.SecureData && window.SecureData.onData){
    try{ window.SecureData.onData(function(){ infoText = null; }); }catch(e){}
  }
  function buildInfo(q, out){
    var i;
    for(i = 0; i < INFO_SECS.length; i++){
      var it = INFO_SECS[i];
      var text = infoTextOf(it.sub);
      var hay = it.label + ' ' + it.keys + ' ' + text;
      var s = matchScore(it.label, hay, q);
      if(s < 0) continue;
      var inLabel = matchScore(it.label, it.label, q) >= 0;
      out.push({ kind:'info', sub:it.sub, key:'i-' + it.sub, label:it.label, q: ((it.sub === 'adguide' || it.sub === 'initdocs') ? q : null),
                 stext: '05 유용한 정보 · ' + (inLabel ? it.label
                        : (text ? snippet(text, q) : it.keys.split(' ')[0] + ' …')),
                 act:'열기' });
      if(out.length > 60) break;
    }
  }

  /* ── v2268 · 04 유용한 정보 > 고객 응대 멘트 (보호 자료로 받은 고정 멘트 카드) ──
     멘트 본문은 초대코드를 통과한 기기에만 내려온 자료(SecureData.ment)라 이 파일에는 없습니다.
     이미 받아 둔 화면(ment.js)의 __mentIndex() 를 통해 제목·상황·검색어·본문으로 찾고,
     고르면 04 > 응대 멘트의 고정 멘트 목록으로 가서 그 카드까지 내려갑니다. */
  function buildMent(q, out){
    if(!window.__mentIndex) return;
    var list;
    try{ list = window.__mentIndex() || []; }catch(e){ return; }
    if(!list.length) return;
    var hits = [], i;
    for(i = 0; i < list.length; i++){
      var it = list[i];
      var hay = it.title + ' ' + it.sit + ' ' + it.kw + ' ' + it.talk + ' ' + it.sms + ' ' + it.tip;
      var s = matchScore(it.title, hay, q);
      if(s < 0) continue;
      hits.push({ s:s, i:i, it:it });
    }
    hits.sort(function(a, b){ return a.s - b.s || a.i - b.i; });
    for(i = 0; i < hits.length && i < 5; i++){
      var m = hits[i].it;
      out.push({ kind:'ment', key:m.id, q:q, label:m.title,
                 stext:'고객 응대 멘트 · ' + (m.sit || '상황별 멘트') + (m.talk ? ' · ' + snippet(m.talk, q) : ''),
                 act:'멘트 보기' });
    }
  }

  /* ── 05 유용한 정보 > 통신사 비교 · 알뜰폰(MVNO) 고객센터 (v225) ──
     사업자 목록은 화면(#opMvnoCard)이 원본입니다 — 여기서는 그 줄을 읽어 이름·번호로 찾습니다.
     결과를 누르면 05 > 통신사 비교로 가서 10번 카드까지 내립니다. */
  var MVNO_OP = { skt:'SKT망', kt:'KT망', lgu:'LG U+망' };
  function buildMvno(q, out){
    var card = document.getElementById('opMvnoCard');
    if(!card) return;
    var list = qsa('#opMvnoCard .mv-it', card), hits = [], i;
    for(i = 0; i < list.length; i++){
      var it = list[i];
      var nameEl = it.querySelector('.mv-n');
      /* em 은 영문 표기(tplus·EG Mobile)라 결과 줄에서는 뺍니다 — '티플러스tplus' → '티플러스' */
      var name = clean(nameEl
        ? ((nameEl.firstChild && nameEl.firstChild.nodeType === 3) ? nameEl.firstChild.textContent : nameEl.textContent)
        : '');
      if(!name) continue;
      var nos = qsa('.mv-num', it).map(function(n){ return n.getAttribute('data-no') || clean(n.textContent); });
      var grp = it.closest ? it.closest('.op-op') : null;
      var opName = grp ? (MVNO_OP[grp.getAttribute('data-op')] || '') : '';
      var hay = name + ' ' + (it.getAttribute('data-k') || '') + ' ' + nos.join(' ') + ' ' + opName;
      var s = matchScore(name, hay, q);
      if(s < 0) continue;
      hits.push({ s:s, i:i, name:name, opName:opName, nos:nos });
    }
    hits.sort(function(a, b){ return a.s - b.s || a.i - b.i; });
    for(i = 0; i < hits.length && i < 4; i++){
      var h = hits[i];
      out.push({ kind:'info', sub:'ops', key:'i-ops', anchor:'opMvnoCard',
                 label: h.name + ' · 알뜰폰 고객센터',
                 stext: (h.opName ? h.opName + ' · ' : '') + h.nos.join(' / ') + ' · 탭하면 복사',
                 act:'번호 보기' });
    }
  }

  /* ── 원불 출력 (v226) — 원자재불량 육안검사 확인서 ──
     '원불'·'원자재불량'·'육안검사'·'반품' 같은 말로 찾으면 이 창을 바로 엽니다.
     인증·단가표와 무관한 출력 도구라 초대코드 전에도 결과가 보입니다. */
  function buildWonbul(q, out){
    var hay = '원불 출력 원불출력 원자재불량 육안검사 확인서 반품 자재불량 불량증상 80mm 감열 인쇄';
    var s = matchScore('원불 출력', hay, q);
    if(s < 0) return;
    out.push({ kind:'wonbul', key:'wonbul', label:'원불 출력 · 원자재불량 육안검사 확인서',
               stext:'02 예상수리비 옆 [🧾 원불 출력] — 접수번호·자재코드·불량증상을 적어 80mm 감열지로',
               act:'열기' });
  }

  /* ── 00 메모장 ── */
  function firstLine(s){
    var lines = String(s || '').split('\n'), i;
    for(i = 0; i < lines.length; i++){
      var t = clean(lines[i]);
      if(t) return t;
    }
    return '';
  }
  function stamp(t){
    var d = new Date(+t || Date.now());
    function p2(n){ return (n < 10 ? '0' : '') + n; }
    return p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }
  function readNotes(){
    try{
      var d = JSON.parse(localStorage.getItem('sangteol.memo.v1') || 'null');
      return (d && d.notes) ? d.notes : [];
    }catch(e){ return []; }
  }
  function buildMemo(q, out){
    var notes = readNotes().filter(function(n){
      return String(n.title || '').trim() || String(n.body || '').trim() || (n.imgs && n.imgs.length);
    });
    var hits = [], i;
    for(i = 0; i < notes.length; i++){
      var n = notes[i];
      var title = clean(n.title) || firstLine(n.body) || ((n.imgs && n.imgs.length) ? '이미지 ' + n.imgs.length + '장' : '제목 없는 메모');
      var body = String(n.body || '');
      var s = matchScore(title, title + ' ' + body.slice(0, 4000), q);
      if(s < 0) continue;
      hits.push({ s:s, i:i, n:n, title:title, body:body });
    }
    hits.sort(function(a, b){ return a.s - b.s || (+(b.n.updated || 0)) - (+(a.n.updated || 0)); });
    for(i = 0; i < hits.length && i < 4; i++){
      out.push({ kind:'memo', key:hits[i].n.id, label:hits[i].title,
                 stext:'메모 · ' + stamp(hits[i].n.updated) + (hits[i].body ? ' · ' + snippet(hits[i].body, q) : ''),
                 act:'메모 열기' });
    }
  }

  /* ── 탭·메뉴 이동 ── */
  var TAB_KEYS = {
    home:'홈 오늘 대시보드 일정', memo:'메모 메모장 기록', calc:'계산기 타이머',
    repair:'예상수리비 수리비 단가 견적',
    sch:'발송 스케줄 해피콜 완결일 재서비스', info:'유용한 정보 자료',
    qr:'qr 코드 안내', park:'주차 할인 주차할인', mbo:'mbo 개인 목표 실적',
    edu:'업무교육자료 교육 자료',
    /* v2.2.30 — 04 유용한 정보의 서브 탭이 메인 탭 09 로 승격 */
    usimcode:'유심 각인 유심각인 유심트레이 각인 모델확인 기종확인 모델코드 4글자 변환 fgca f731 플립5 sijh s908',
    /* v2.6.0 — 10 송수신 · 송수화 판별기 */
    rf:'송수신 송수화 판별기 약전계 RSRP RSRQ SINR BLER RSCP ECIO PCI Band 주파수 VoNR 5G 공동망 증상 가이드 통화 끊김 묵음 Echo'
  };
  /* v2.2.20 — 03 SNPS 목표 탭이 08 개인 MBO 안의 하위 탭으로 들어갔습니다.
     'SNPS'·'점수'·'기술교류회' 같은 말로 찾으면 [개인 MBO › SNPS 목표] 칸을 바로 열립니다. */
  var SUB_KEYS = [
    { key:'mbo-snps', tab:'mbo', sub:'snps', name:'개인 MBO › SNPS 목표',
      words:'snps snps점수 snps목표 종합점수 종합 svc 기술교류회 엔지니어 서비스 재구매 10점 8점 6점 응답건수 목표점수 가중치' }
  ];
  function buildTabs(q, out){
    var ids = Object.keys(TAB_KEYS), i;
    for(i = 0; i < ids.length; i++){
      var id = ids[i], name = tabName(id);
      if(!name) continue;
      var s = matchScore(name, name + ' ' + TAB_KEYS[id], q);
      if(s < 0) continue;
      out.push({ kind:'tab', key:id, label:name + ' 탭으로 이동',
                 stext:(tabNo(id) || '—') + ' 탭 · 화면 바로 열기', act:'이동' });
    }
    /* v2.2.20 — 하위 탭(개인 MBO › SNPS 목표) */
    for(i = 0; i < SUB_KEYS.length; i++){
      var d = SUB_KEYS[i];
      var sc = matchScore(d.name, d.name + ' ' + d.words, q);
      if(sc < 0) continue;
      out.push({ kind:'subtab', key:d.key, tab:d.tab, sub:d.sub, label:d.name,
                 stext:(tabNo(d.tab) || '07') + ' 개인 MBO · SNPS 목표 화면 바로 열기', act:'이동' });
    }
  }

  /* ── 검색 ── */
  function search(q){
    var out = [], qq = clean(q);
    if(!qq) return out;
    var part = partOf(qq);
    buildRepair(qq, part, out);
    buildEdu(qq, out);
    buildInfo(qq, out);
    /* v2268 — 고정 멘트 카드가 찾아지면 일반 '고객 응대 멘트' 줄은 빼고 카드만 보여 줍니다 */
    var mt = [];
    buildMent(qq, mt);
    if(mt.length){
      for(var mi = out.length - 1; mi >= 0; mi--){
        if(out[mi].kind === 'info' && out[mi].sub === 'ment' && !out[mi].anchor) out.splice(mi, 1);
      }
      for(var mk = 0; mk < mt.length; mk++) out.push(mt[mk]);
    }
    buildWonbul(qq, out);
    /* v225 — 알뜰폰 사업자를 찾았으면 '통신사 비교' 한 줄은 빼고(중복), 사업자 줄만 봅니다. */
    var mv = [];
    buildMvno(qq, mv);
    if(mv.length){
      for(var j = out.length - 1; j >= 0; j--){
        if(out[j].kind === 'info' && out[j].sub === 'ops' && !out[j].anchor) out.splice(j, 1);
      }
      for(var k = 0; k < mv.length; k++) out.push(mv[k]);
    }
    buildMemo(qq, out);
    buildTabs(qq, out);
    return out.slice(0, 18);
  }

  function badgeOf(it){
    if(it.kind === 'repair') return { cls:'k-repair', text:(tabNo('repair') || '02') + ' 예상수리비' };
    if(it.kind === 'edu') return { cls:'k-edu', text:(tabNo('edu') || '08') + ' 교육자료' };
    if(it.kind === 'info') return { cls:'k-info', text:(tabNo('info') || '04') + ' 유용정보' };
    if(it.kind === 'ment') return { cls:'k-info', text:(tabNo('info') || '04') + ' 응대 멘트' };
    if(it.kind === 'memo') return { cls:'k-memo', text:(tabNo('memo') || '00') + ' 메모장' };
    if(it.kind === 'wonbul') return { cls:'k-repair', text:'원불 출력' };
    if(it.kind === 'subtab') return { cls:'k-tab', text:(tabNo(it.tab || 'mbo') || '07') + ' 개인 MBO' };
    return { cls:'k-tab', text:'탭 이동' };
  }

  /* ── 최근 본 항목 ── */
  function readRecent(){
    try{
      var a = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      if(Object.prototype.toString.call(a) !== '[object Array]') return [];
      /* v2.2.27 용어집 · v2.2.28 할인·승인 기준 제거: 예전 검색 기록에 남은 그 항목은 버리고 저장본도 정리합니다 */
      var b = a.filter(function(x){ return !(x && x.kind === 'info' && (x.sub === 'glossary' || x.sub === 'auth')); });
      if(b.length !== a.length){ try{ localStorage.setItem(RECENT_KEY, JSON.stringify(b)); }catch(e){} }
      return b;
    }catch(e){ return []; }
  }
  function remember(it){
    var b = badgeOf(it);
    var rec = readRecent().filter(function(x){
      /* 같은 곳을 다시 열었으면 한 줄로 — 검색어만 달라진 중복은 남기지 않습니다 */
      return !(x.kind === it.kind && x.key === it.key && (x.sub || '') === (it.sub || ''));
    });
    rec.unshift({ kind:it.kind, key:it.key || '', q:it.q || '', sub:it.sub || '',
                  anchor:it.anchor || '',
                  parts: it.parts || null, label:it.label || '', stext:it.stext || '',
                  spec: it.spec || '',
                  act: it.act || '', bcls:b.cls, btext:b.text, at:Date.now() });
    try{ localStorage.setItem(RECENT_KEY, JSON.stringify(rec.slice(0, 6))); }catch(e){}
  }

  /* ── 그리기 ── */
  function rowHtml(it, i, toks, prefix){
    var b = it.bcls ? { cls:it.bcls, text:it.btext } : badgeOf(it);
    var spec = it.spec || '';
    return '<button class="gs-row' + (spec ? ' has-spec' : '') + '" type="button" role="option" id="' + (prefix || 'gsRow') + i + '" data-i="' + i + '" aria-selected="false">' +
      '<span class="gs-b ' + b.cls + '">' + esc(b.text) + '</span>' +
      '<span class="gs-t">' + hl(it.label, toks) + '</span>' +
      '<span class="gs-s">' + esc(it.stext || '') + '</span>' +
      (spec ? '<span class="gs-spec">' + spec + '</span>' : '') +
      '<span class="gs-go">' + esc(it.act || '바로 열기') + '</span>' +
    '</button>';
  }
  function renderIntro(){
    var rec = readRecent(), items = [], i;
    for(i = 0; i < rec.length && items.length < 3; i++){
      items.push({ kind:rec[i].kind, key:rec[i].key, q:rec[i].q, sub:rec[i].sub, parts:rec[i].parts,
                   anchor:rec[i].anchor || '',
                   label:rec[i].label, stext:rec[i].stext, act:rec[i].act, spec:rec[i].spec,
                   bcls:rec[i].bcls, btext:rec[i].btext });
    }
    for(i = 0; i < DEFAULTS.length && items.length < 3; i++){
      var d = DEFAULTS[i];
      var dup = items.some(function(x){ return x.kind === d.kind && x.key === (d.key || '') && (x.sub || '') === (d.sub || ''); });
      if(!dup) items.push(d);
    }
    recentRows = items;
    var html = '';
    for(i = 0; i < items.length; i++) html += rowHtml(items[i], i, [], 'gsRec');
    recentEl.innerHTML = html;
    introEl.hidden = false;
    resEl.hidden = true;
    hitEl.textContent = 'Ctrl+K';
  }
  function renderResults(q){
    rows = search(q);
    /* v2292 — 즉시 답 카드가 있으면 서로 어긋나는 목록 줄은 거둡니다
       · 예상수리비 카드: 다른 모델(단가표 맨 앞 기종으로 대체된 줄 등)은 카드와 어긋나므로 뺍니다
       · 날짜 카드: 날짜 숫자로 단가표·탭이 우연히 걸리는 소음은 뺍니다
       · 주차 카드·멘트 카드 등은 기존 검색 목록을 그대로 아래에 둡니다 */
    if(curAns){
      if(curAns.kind === 'repair'){
        rows = rows.filter(function(r){ return !(r.kind === 'repair' && r.key !== curAns.model); });
      } else if(curAns.kind === 'date'){
        rows = [];
      }
    }
    sel = rows.length ? 0 : -1;
    var toks = rawTokens(q), html = '', i;
    /* v2292 — 즉시 답 카드가 있고 기존 목록에 맞는 항목이 없으면 '0건' 상자 대신 카드만 보여 줍니다 */
    if(curAns && !rows.length){
      resEl.innerHTML = '';
      resEl.hidden = true;
      introEl.hidden = true;
      hitEl.textContent = 'Ctrl+K';
      return;
    }
    for(i = 0; i < rows.length; i++) html += rowHtml(rows[i], i, toks);
    if(!rows.length){
      html = '<div class="gs-empty"><b>‘' + esc(clean(q)) + '’에 맞는 항목이 없습니다</b>' +
             '<span>배터리 · 액정 · 충전 · 해피콜 · 수리모드처럼 짧게 넣어 보세요</span></div>';
    }
    resEl.innerHTML = html;
    introEl.hidden = true;
    resEl.hidden = false;
    hitEl.textContent = rows.length ? rows.length + '건 찾음' : '0건';
    syncSel();
  }
  function syncSel(){
    var list = resEl.querySelectorAll('.gs-row'), i;
    for(i = 0; i < list.length; i++){
      var on = (i === sel);
      list[i].classList.toggle('sel', on);
      list[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if(sel >= 0){
      var el = resEl.querySelector('[data-i="' + sel + '"]');
      if(el){
        try{ el.scrollIntoView({ block:'nearest' }); }catch(e){}
        try{ input.setAttribute('aria-activedescendant', 'gsRow' + sel); }catch(e){}
      }
    } else {
      try{ input.removeAttribute('aria-activedescendant'); }catch(e){}
    }
  }
  function move(d){
    if(!rows.length) return;
    sel = (sel + d + rows.length) % rows.length;
    syncSel();
  }
  function syncView(){
    var q = input.value;
    clearEl.classList.toggle('on', !!q);
    if(!clean(q)){ rows = []; sel = -1; curQ = ''; renderAnswer(null); renderIntro(); return; }
    curQ = q;
    /* v2292 — 먼저 말로 읽어 답 카드를 그린 뒤, 기존 검색 목록을 그 아래에 그립니다 */
    renderAnswer(answerFor(q));
    renderResults(q);
  }

  /* ── 열기 · 이동 ── */
  function jump(it){
    if(!it) return;
    if(it.kind === 'repair'){
      clickTab('repair');
      if(window.__repairJump && it.key){ try{ window.__repairJump(it.key, it.parts || null); }catch(e){} }
      return;
    }
    if(it.kind === 'edu'){
      clickTab('edu');
      if(window.__eduJump){ try{ window.__eduJump(it.sub || 'basic', it.q || '', it.key || ''); }catch(e){} }
      return;
    }
    if(it.kind === 'info'){
      clickTab('info');
      if(window.__infoJump){ try{ window.__infoJump(it.sub || 'water', null, it.anchor || ''); }catch(e){} }
      /* v2268 — 광고·뷰어 칸은 화면을 연 뒤 검색어로 걸러 보여 줍니다 */
      if(it.sub === 'adguide' && it.q && window.__adguideFilter){ try{ window.__adguideFilter(it.q); }catch(e){} }
      /* v2269 — 초기화 증빙서류도 화면을 연 뒤 검색어로 카드를 걸러 보여 줍니다 */
      if(it.sub === 'initdocs' && it.q && window.__initdocsFilter){ try{ window.__initdocsFilter(it.q); }catch(e){} }
      return;
    }
    /* v2268 — 고객 응대 멘트 카드: 04 > 응대 멘트 > 🗂️ 고정 멘트 목록으로 가서 그 카드로 */
    if(it.kind === 'ment'){
      clickTab('info');
      if(window.__infoJump){ try{ window.__infoJump('ment'); }catch(e){} }
      setTimeout(function(){
        try{ if(typeof window.__csSetMode === 'function') window.__csSetMode('list'); }catch(e){}
        if(window.__mentJump){ try{ window.__mentJump(it.q || '', it.key || ''); }catch(e){} }
      }, 30);
      return;
    }
    if(it.kind === 'memo'){
      clickTab('memo');
      setTimeout(function(){
        if(window.__memoJump){ try{ window.__memoJump(it.key, false); }catch(e){} }
      }, 20);
      return;
    }
    if(it.kind === 'wonbul'){
      if(window.__wonbul){ try{ window.__wonbul.open(); }catch(e){} }
      return;
    }
    if(it.kind === 'tab' && it.key) clickTab(it.key);
    /* v2.2.20 — 개인 MBO 안의 하위 탭(SNPS 목표)으로 */
    if(it.kind === 'subtab'){
      var d = null;
      for(var si = 0; si < SUB_KEYS.length; si++){
        if(SUB_KEYS[si].key === it.key) d = SUB_KEYS[si];
      }
      var tab = it.tab || (d && d.tab) || 'mbo';
      clickTab(tab);
      var sub = it.sub || (d && d.sub) || '';
      if(sub && window.__mboSubPick){ try{ window.__mboSubPick(sub); }catch(e){} }
    }
  }
  function openItem(it){
    if(!it) return;
    remember(it);
    close();
    jump(it);
  }

  /* ══════════════ v2292 · ✨ 말하듯 치면 바로 답 — 통합 커맨드 창 ══════════════
     · 입력할 때마다 이 기기 안에서만(브라우저 로컬 · AI·서버 호출 0) 바로 읽어,
       기존 결과 목록 바로 위에 「말로 읽기」 해석 칩 + 즉시 답 카드를 그립니다.
       ① 예상수리비  : window.__repairQuote + window.__cpCalc (repair.js 계산 그대로)
       ② 충전 V·A·W : window.__kqJudgeV (kq.js judgeV 규칙 그대로)
       ③ 응대 멘트  : window.__mentIndex (초대코드 통과 기기에만 내려온 메모리 자료만 — 원문 하드코딩 없음)
       ④ 개통 14일  : window.__homeWarranty.calc (home.js 착하기간 로직 · 공휴일 데이터 그대로)
       ⑤ 주차 4자리 : 06 주차할인 탭으로 번호 전달
     · 일반 검색어면 카드를 숨기고 기존 검색 목록·추천 검색어·최근 본 항목을 그대로 씁니다. */
  var ANS_RECS = ['주차', '유심', '발열', '단가'];
  var WD_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var ansToastTimer = 0;

  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function isoOf(d){ return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function dateOfIso(iso){
    var p = String(iso || '').split('-').map(Number);
    return (p.length === 3) ? new Date(p[0], p[1] - 1, p[2]) : null;
  }
  function dotW(iso){
    var p = String(iso || '').split('-').map(Number);
    if(p.length !== 3 || !p[0] || !p[1] || !p[2]) return String(iso || '');
    var d = new Date(p[0], p[1] - 1, p[2]);
    return p[0] + '.' + pad2(p[1]) + '.' + pad2(p[2]) + '(' + WD_KO[d.getDay()] + ')';
  }
  function ansToast(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(ansToastTimer);
    ansToastTimer = setTimeout(function(){ t.classList.remove('show'); }, 1700);
  }
  function copyAns(text, btn){
    if(!text) return;
    function done(){
      ansToast('복사됨');
      if(!btn) return;
      if(!btn.getAttribute('data-lb')) btn.setAttribute('data-lb', btn.innerHTML);
      btn.classList.add('on');
      btn.textContent = '✓ 복사됨';
      clearTimeout(btn.__t);
      btn.__t = setTimeout(function(){
        btn.classList.remove('on');
        btn.innerHTML = btn.getAttribute('data-lb');
      }, 1200);
    }
    function fallback(){
      try{
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:-999px;left:0;opacity:0';
        document.body.appendChild(ta); ta.select();
        try{ document.execCommand('copy'); }catch(e){}
        document.body.removeChild(ta);
      }catch(e){}
      done();
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  /* ── ① 예상수리비 즉시 카드 ── */
  var ANS_PART_DEFS = [
    { key:'sub',  re:/(서브\s*액정|커버\s*액정|서브)/, label:'서브(커버) 액정', tag:'서브' },
    { key:'octa', re:/(옥타\s*단품|옥타)/, label:'옥타 단품수리', tag:'옥타' },
    { key:'deco', re:/(데코|deco)/, label:'DECO', tag:'데코' },
    { key:'main', re:/(액정|전면|디스플레이|패널)/, label:'전면(메인) 액정', tag:'액정' },
    { key:'bat',  re:/(배터리|밧데리|밧대리)/, label:'배터리', tag:'배터리' },
    { key:'back', re:/(후면\s*커버|뒷판|백커버|백글라스|후면)/, label:'후면커버', tag:'후면' },
    { key:'mb',   re:/(메인보드|보드|fpcb)/, label:'메인보드', tag:'보드' }
  ];
  function ansPartOf(q){
    var s = String(q || '').toLowerCase();
    for(var i = 0; i < ANS_PART_DEFS.length; i++){ if(ANS_PART_DEFS[i].re.test(s)) return ANS_PART_DEFS[i]; }
    return null;
  }
  function ansModelWords(q, part){
    var s = String(q || '').toLowerCase();
    s = s.replace(/삼케플|자부담|자기부담|임직원|할인|예상수리비|수리비|견적|단가|금액|얼마/g, ' ');
    if(part) s = s.replace(part.re, ' ');
    var arr = s.split(/[\s·,\/]+/).filter(function(t){ return !!t; });
    return arr.map(function(t){
      var disp = t;
      var n = t.replace(/울트라/g, 'ultra').replace(/플러스/g, 'plus').replace(/갤럭시/g, '');
      if(/^s\d{2}u$/.test(n)) n = n.slice(0, -1) + 'ultra';
      return { disp:disp, n:n.replace(/\s+/g, '') };
    }).filter(function(w){ return !!w.n; });
  }
  function ansFindModel(q, part){
    if(!window.__repairIndex) return null;
    var list;
    try{ list = window.__repairIndex() || []; }catch(e){ return null; }
    var words = ansModelWords(q, part);
    if(!words.length) return null;
    var toks = words.map(function(w){ return w.n; });
    var joined = toks.join('');
    var best = null;
    for(var i = 0; i < list.length; i++){
      var m = list[i];
      var hay = norm(String(m.name || '').replace(/울트라/g, 'ultra').replace(/플러스/g, 'plus') + ' ' + m.model + ' ' + (m.series || ''));
      var ok = true;
      for(var j = 0; j < toks.length; j++){ if(hay.indexOf(norm(toks[j])) < 0){ ok = false; break; } }
      if(!ok) continue;
      var shortN = norm(String(m.name || '').replace(/^갤럭시\s*/, '').replace(/울트라/g, 'ultra').replace(/플러스/g, 'plus'));
      var score;
      if(norm(m.model) === joined || shortN === joined || shortN === ('z' + joined)) score = 0;
      else score = 10 + Math.max(0, shortN.length - joined.length);
      if(!best || score < best.score || (score === best.score && i < best.i)) best = { m:m, score:score, i:i };
    }
    return best ? best.m : null;
  }
  function ansBasis(){
    if(!PMETA || !PMETA.basis) return null;
    var raw = String(PMETA.basis);
    var mm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    return { raw:raw, short: mm ? ((+mm[2]) + '.' + mm[3]) : raw };
  }
  function ansCareRows(base){
    var rates = [15, 20, 25, 30, 35], out = [];
    for(var i = 0; i < rates.length; i++){
      var c = null;
      try{ c = window.__cpCalc ? window.__cpCalc(base, rates[i], false) : null; }catch(e){ c = null; }
      if(!c){
        var fOwn = Math.max(30000, Math.floor(base * rates[i] / 10000) * 100);
        c = base >= 30000 ? { applied:true, left:fOwn, net:base - fOwn, note:'' }
                          : { applied:false, left:0, net:base, note:'3만 원 미만은 삼케플 적용 불가' };
      }
      out.push({ rate:rates[i], own:c.left, net:c.net, applied:c.applied, note:c.note });
    }
    return out;
  }
  function buildRepairAns(q){
    var part = ansPartOf(q);
    if(!part || !window.__repairQuote) return null;
    var m = ansFindModel(q, part);
    if(!m) return null;
    var qd;
    try{ qd = window.__repairQuote(m.model, part.key); }catch(e){ qd = null; }
    if(!qd || !(qd.base > 0)) return null;
    var care = /(삼케플|자부담|자기부담)/.test(q);
    var careRows = care ? ansCareRows(qd.base) : [];
    var words = ansModelWords(q, part);
    var rawModel = words.map(function(w){ return w.disp; }).join(' ');
    var partLabel = (part.key === 'mb' && qd.cap) ? ('메인보드 ' + qd.cap) : part.label;
    var chips = [];
    if(rawModel) chips.push(rawModel + ' → ' + String(m.name || ''));
    chips.push(part.tag + ' → ' + partLabel);
    if(care) chips.push('삼케플 → 자기부담 15~35%');

    var basis = ansBasis();
    var metaHtml = basis
      ? '<span class="gsc-meta" data-basis="' + esc(basis.raw) + '" title="단가 기준일 ' + esc(basis.raw) + '">단가 ' + esc(basis.short) + ' 기준</span>'
      : '<span class="gsc-meta">단가 기준일 확인 중</span>';
    var subLabel = partLabel + (qd.alt ? ' · 반납가' : '');
    var altHtml = qd.alt ? '<div class="gsc-alt"><i>미반납가</i><b>' + won(qd.alt) + '원</b></div>' : '';
    var careHtml = '';
    if(care){
      var cells = '';
      for(var r = 0; r < careRows.length; r++){
        var cr = careRows[r];
        cells += '<div class="gsc-care-c' + (cr.applied ? '' : ' off') + '"><i>' + cr.rate + '%</i><b>' +
                 (cr.applied ? (won(cr.own) + '원') : '적용 불가') + '</b></div>';
      }
      var baseTxt = (qd.alt ? '반납가 ' : '') + won(qd.base) + '원 기준';
      careHtml = '<div class="gsc-care"><div class="gsc-care-h">삼케플 자기부담금 <span>' + esc(baseTxt) +
                 ' · 최소 3만원</span></div><div class="gsc-care-g">' + cells + '</div></div>';
    }
    var html = '<div class="gsc gsc-repair" data-gs-kind="repair" data-model="' + esc(m.model) + '" data-part="' + esc(part.key) + '">' +
      '<div class="gsc-top"><span class="gsc-badge">' + (tabNo('repair') || '02') + ' 예상수리비</span>' +
        '<b class="gsc-title">' + esc(m.model + ' · ' + m.name) + '</b>' + metaHtml + '</div>' +
      '<div class="gsc-sub"><span class="gsc-tag">' + esc(part.tag) + '</span> ' + esc(subLabel) + '</div>' +
      '<div class="gsc-price"><div class="gsc-amts"><b>' + won(qd.base) + '</b><span>원</span></div>' + altHtml + '</div>' +
      careHtml +
      '<div class="gsc-btns"><button class="gsc-btn primary" type="button" data-gs-act="copy">📋 멘트 복사 <span class="gsc-kbd">Enter ↵</span></button>' +
        '<button class="gsc-btn" type="button" data-gs-act="open">탭 열기 →</button></div>' +
      '</div>';
    function copyText(){
      var out = ['[똑똑수첩 예상수리비] ' + m.name + ' (' + m.model + ')'];
      out.push('· ' + partLabel + ' ' + (qd.alt
        ? ('반납가 ' + won(qd.base) + '원 (미반납가 ' + won(qd.alt) + '원)')
        : (won(qd.base) + '원')));
      if(care){
        var ps = [];
        for(var z = 0; z < careRows.length; z++){
          var c2 = careRows[z];
          ps.push(c2.rate + '% ' + (c2.applied ? (won(c2.own) + '원') : '적용 불가'));
        }
        out.push('· 삼케플 자기부담금(' + (qd.alt ? '반납가 ' : '') + won(qd.base) + '원 기준 · 최소 3만원): ' + ps.join(' · '));
      }
      out.push('※ ' + (basis ? ('단가 기준일 ' + basis.raw + ' · ') : '') + '삼성전자서비스 AI CS Bot 공개 단가 · 실제 수리 시 변동 가능');
      return out.join('\n');
    }
    return {
      kind:'repair', q:q, chips:chips, html:function(){ return html; }, copy:copyText,
      open:function(){
        clickTab('repair');
        if(window.__repairJump){ try{ window.__repairJump(m.model, [part.key]); }catch(e){} }
      }
    };
  }

  /* ── ② 충전 V·A·W 즉시 판정 카드 (kq.js judgeV 규칙 그대로) ── */
  function ansExplicitCab(s){
    if(/(5\s*a)[\s·]*(e-?marker|이마커)|e-?marker|이마커/.test(s)) return 'c5';
    if(/케이블\s*(?:은|이|:)?\s*5\s*a|5\s*a\s*케이블/.test(s)) return 'c5';
    if(/케이블\s*(?:은|이|:)?\s*3\s*a|3\s*a\s*케이블/.test(s)) return 'c3';
    if(/케이블\s*(?:은|이|:)?\s*모름|모름/.test(s)) return 'unk';
    return '';
  }
  function ansCabFromAmp(n){ return (n >= 5) ? 'c5' : 'c3'; }
  function ansVaForWatt(w){
    var table = { '10':[5, 2], '15':[9, 1.67], '20':[9, 2.22], '25':[9, 2.77], '30':[9, 3.33],
                  '33':[11, 3], '45':[15, 3], '60':[20, 3], '65':[20, 3.25], '100':[20, 5] };
    var k = String(w);
    if(table[k]) return { v:table[k][0], a:table[k][1] };
    if(w >= 45){
      var a2 = Math.round((w / 20) * 100) / 100;
      if(a2 <= 5) return { v:20, a:a2 };
      return { v:Math.round((w / 5) * 10) / 10, a:5 };
    }
    if(w >= 25) return { v:9, a:Math.round((w / 9) * 100) / 100 };
    return { v:5, a:Math.round((w / 5) * 100) / 100 };
  }
  function buildChargeAns(q){
    if(!window.__kqJudgeV) return null;
    var s = String(q || '').toLowerCase();
    var wm = /(\d+(?:\.\d+)?)\s*(?:w|와트)(?![a-z])/.exec(s);
    var vm = /(\d+(?:\.\d+)?)\s*(?:v|볼트)(?![a-z])/.exec(s);
    var ams = [], amRaw = [], are = /(\d+(?:\.\d+)?)\s*(?:a|암페어)(?![a-z])/g, x;
    while((x = are.exec(s))){ ams.push(parseFloat(x[1])); amRaw.push(x[1] + 'a'); }
    if(!wm && !vm) return null;
    var v = 0, a = 0, cable = '', cableRaw = '', usedAmpAsCable = false;
    var expCab = ansExplicitCab(s);
    if(vm){
      v = parseFloat(vm[1]);
      if(ams.length){
        a = ams[0];
        if(ams.length > 1){ cable = ansCabFromAmp(ams[1]); cableRaw = amRaw[1]; usedAmpAsCable = true; }
      }
      if(!(a > 0)) return null;
    } else {
      var w = parseFloat(wm[1]);
      if(!(w > 0)) return null;
      var va = ansVaForWatt(w);
      v = va.v; a = va.a;
      if(ams.length){ cable = ansCabFromAmp(ams[0]); cableRaw = amRaw[0]; usedAmpAsCable = true; }
    }
    if(expCab){
      cable = expCab;
      cableRaw = expCab === 'c5' ? '5A' : (expCab === 'unk' ? '모름' : '3A');
      usedAmpAsCable = true;
    }
    if(!cable) cable = 'c3';
    var pps = null;
    if(/pps\s*(?:없|없음)|no\s*pps|피피에스\s*없/.test(s)) pps = false;
    else if(/pps|피피에스/.test(s)) pps = true;
    else if(/(^|\s)pd(\s|$)|피디/.test(s)) pps = false;
    if(pps === null) pps = (v * a) >= 24.9;
    var dev = 's24u';
    if(/s24\s*울트라|s24울트라|s24u|s24\s*ultra/.test(s)) dev = 's24u';
    else if(/s24/.test(s)) dev = 's24';
    else if(/(폴드|플립|z\s*fold|z\s*flip|fold|flip)/.test(s)) dev = 'zfold';
    var r;
    try{ r = window.__kqJudgeV({ v:v, a:a, pps:pps, cab:cable, dev:dev }); }catch(e){ r = null; }
    if(!r || r.blank) return null;

    var hp = r.headPost || '';
    var headTxt = r.headPre + ' · ' + r.headW + 'W' + (hp.indexOf('까지만') === 0 ? '까지만' : (hp ? ' ' + hp : ''));
    var sumTxt = '어댑터 ' + r.adapterW + 'W' + (r.pps ? '(PPS)' : '') + ' · 케이블 ' + r.cab.short + ' · 기기 ' + r.devW + 'W';
    var bTitles = {
      adapter:'어댑터 ' + r.adapterW + 'W' + (r.pps ? ' · PPS' : ''),
      cable:'케이블 ' + (r.cab.key === 'unk' ? '모름→3A' : r.cab.short),
      dev:'기기 ' + r.dev.short
    };
    var bVals = { adapter:r.adapterW + 'W', cable:r.cableW + 'W까지', dev:r.devW + 'W' };
    var order = ['adapter', 'cable', 'dev'], flow = '';
    for(var i = 0; i < order.length; i++){
      var k = order[i], on = (k === r.bneck), cls = on ? (r.warn ? ' hit' : ' on') : '';
      flow += (i ? '<span class="vr-ar" aria-hidden="true">→</span>' : '') +
        '<div class="vr-box' + cls + '" data-vr-box="' + k + '"><i>' + esc(bTitles[k]) + '</i><b>' + esc(bVals[k]) + '</b></div>';
    }
    var tipHead = '';
    if(r.tip){
      if(r.warn && r.bneck === 'cable') tipHead = '케이블 ' + r.cab.short + ' 병목 → 5A 교체 필요';
      else if(r.warn && !r.pps) tipHead = 'PPS 없음 → PPS 어댑터 필요';
      else if(r.tier === 'low') tipHead = '어댑터 한계 → 25W 이상 PPS 어댑터 필요';
      else tipHead = '해결 방법';
    }
    var chips = [];
    var adRaw = wm ? (wm[1] + 'w') : (vm[1] + 'v ' + amRaw[0]);
    chips.push(adRaw + ' → 어댑터 ' + r.adapterW + 'W' + (r.pps ? ' · PPS' : (r.adapterW >= 25 ? ' · PPS 없음' : '')));
    if(usedAmpAsCable && cableRaw){
      var cap = r.cab.key === 'c3' ? ' · 25W 한계' : (r.cab.key === 'c5' ? ' · 100W까지' : '');
      chips.push(cableRaw + ' → 케이블 ' + r.cab.short + cap);
    }
    var clsCard = r.warn ? 'warn' : (r.tier === 'low' ? 'slow' : 'ok');
    var pillCls = 'gsc-pill' + (r.warn ? ' warn' : (r.tier === 'low' ? ' low' : ''));
    var html = '<div class="gsc gsc-charge ' + clsCard + '" data-gs-kind="charge">' +
      '<div class="gsc-top"><span class="gsc-badge">' + (tabNo('info') || '05') + ' 충전 판별</span>' +
        '<b class="gsc-kicker">🔌 V·A 출력 판정</b>' +
        '<span class="gsc-meta">' + esc(sumTxt) + '</span></div>' +
      '<div class="gsc-ch-head"><span class="gsc-ic" aria-hidden="true">' + r.ic + '</span><b>' + esc(headTxt) + '</b>' +
        '<span class="' + pillCls + '">' + esc(r.badge) + '</span></div>' +
      '<div class="vr-flow">' + flow + '</div>' +
      '<div class="vr-why"><b>이유</b><div>' + esc(r.reason) + '</div></div>' +
      (r.tip ? '<div class="gsc-tipbox"><b>' + esc(tipHead) + '</b><span>' + esc(r.tip) + '</span></div>' : '') +
      '<div class="gsc-btns"><button class="gsc-btn primary" type="button" data-gs-act="open">⚡ 판별기 열기 → <span class="gsc-kbd">Enter ↵</span></button>' +
        '<button class="gsc-btn" type="button" data-gs-act="copy">📋 멘트 복사</button></div>' +
      '</div>';
    return {
      kind:'charge', q:q, chips:chips, html:function(){ return html; },
      copy:function(){ return r.ment || ''; },
      open:function(){
        if(window.__kqOpenVA){ try{ window.__kqOpenVA({ v:v, a:a, pps:pps, cab:cable, dev:dev }); }catch(e){} }
      }
    };
  }

  /* ── ④ 개통 14일 · 날짜 계산 즉시 카드 (home.js 착하기간 로직 그대로) ── */
  function buildDateAns(q){
    var s = String(q || '').trim();
    if(!s) return null;
    var y = null, mo = null, da = null, rawDate = '';
    var mm = /(\d{4})\s*[.\-\/]\s*(\d{1,2})\s*[.\-\/]\s*(\d{1,2})/.exec(s);
    if(mm){ y = +mm[1]; mo = +mm[2]; da = +mm[3]; rawDate = mm[0]; s = s.replace(mm[0], ' '); }
    else if((mm = /(?:^|\s)(\d{4})(\d{2})(\d{2})(?=\s|$|[^\d])/.exec(s))){
      y = +mm[1]; mo = +mm[2]; da = +mm[3]; rawDate = mm[1] + mm[2] + mm[3]; s = s.replace(mm[0], ' ');
    } else if((mm = /(\d{1,2})\s*월\s*(\d{1,2})\s*일/.exec(s))){
      mo = +mm[1]; da = +mm[2]; rawDate = mm[0].replace(/\s+/g, ''); s = s.replace(mm[0], ' ');
    } else if((mm = /(?:^|\s)(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?=\s|$|[^\d])/.exec(s))){
      mo = +mm[1]; da = +mm[2]; rawDate = mm[1] + '/' + mm[2]; s = s.replace(mm[0], ' ');
    }
    if(mo == null || da == null) return null;
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if(y == null){
      y = today.getFullYear();
      var dt0 = new Date(y, mo - 1, da);
      if(dt0.getFullYear() !== y || dt0.getMonth() !== mo - 1 || dt0.getDate() !== da) return null;
      if(dt0.getTime() < today.getTime() - 30 * 86400000) y = y + 1;
    }
    var dt = new Date(y, mo - 1, da);
    if(dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== da) return null;
    var days = 14, hasDays = false;
    var dm = /(?:^|\s)[+＋]?\s*(\d{1,3})\s*(?:일|일간|일짜리)?(?=\s|$)/.exec(s);
    if(dm){ days = +dm[1]; hasDays = true; s = s.replace(dm[0], ' '); }
    if(days !== 14) return null;
    var rest = s.replace(/(착하기간|착하|개통일|개통|불량판정서|불량|기간|계산|언제까지|까지|며칠|날짜|더하기|후에|후)/g, ' ')
                .replace(/\s+/g, ' ').trim();
    if(rest) return null;
    if(!window.__homeWarranty || !window.__homeWarranty.calc) return null;
    var iso = isoOf(dt);
    var r;
    try{ r = window.__homeWarranty.calc(iso); }catch(e){ r = null; }
    if(!r || !r.exp) return null;
    var expIso = r.exp, rawIso = r.raw || r.exp, pickIso = r.pick || iso;
    var hm = (window.SANGTEOL_HOL && window.SANGTEOL_HOL.map) ? window.SANGTEOL_HOL.map : null;
    var hol = hm ? hm.get(rawIso) : '';
    var expW = dotW(expIso), pickW = dotW(pickIso), rawW = dotW(rawIso);
    /* 이월 사유 — 막날부터 막힌 날(일요일·공휴일)을 하루씩 보며 마지막으로 막은 날을 적습니다 */
    var reason = '';
    if(r.rolled){
      var dd = dateOfIso(rawIso), guard = 0;
      while(dd && guard++ < 60){
        var kk = isoOf(dd);
        if(kk === expIso) break;
        var nm = hm ? hm.get(kk) : '';
        if(nm) reason = nm;
        else if(dd.getDay() === 0 && !reason) reason = '일요일';
        dd.setDate(dd.getDate() + 1);
      }
    }
    var note = r.rolled
      ? ('원래 ' + rawW + ' 마감 → ' + expW + ' ' + (reason ? reason + ' 이월' : (hol ? hol + ' 이월' : '휴일 이월')))
      : '막날이 일·공휴일이 아니어서 그대로 마감';
    if(r.unknown) note += ' · 2028년 공휴일 미반영';
    if(r.over) note += ' · ' + Math.abs(r.left) + '일 지남';
    var pillCls = 'gsc-pill' + (r.over ? ' over' : (r.future ? ' wait' : ((r.left <= 3) ? ' soon' : '')));
    var chips = [rawDate + ' → ' + pickW];
    chips.push(hasDays ? ('+' + days + '일 → 착하기간 막날') : '개통 +14일 → 착하기간 막날');
    var todayIso = r.today || isoOf(today);
    var html = '<div class="gsc gsc-date" data-gs-kind="date" data-iso="' + esc(iso) + '">' +
      '<div class="gsc-top"><span class="gsc-badge">📅 날짜 계산</span><b class="gsc-title">착하기간 · 개통 +14일</b>' +
        '<span class="gsc-meta">오늘 ' + esc(dotW(todayIso)) + ' 기준</span></div>' +
      '<div class="gsc-date-row">' +
        '<div><div class="gsc-date-k">개통일</div><div class="gsc-date-in">' + esc(pickW) + '</div></div>' +
        '<span class="gsc-date-ar" aria-hidden="true">→</span>' +
        '<div><div class="gsc-date-k">착하기간 막날</div><div class="gsc-date-out">' + esc(expW) + '</div></div>' +
        '<span class="' + pillCls + '">' + esc(r.pill || '') + '</span>' +
      '</div>' +
      '<div class="gsc-date-note' + (r.rolled ? ' roll' : '') + '">' + esc(note) + '</div>' +
      '<div class="gsc-btns"><button class="gsc-btn primary" type="button" data-gs-act="copy">📋 멘트 복사 <span class="gsc-kbd">Enter ↵</span></button>' +
        '<button class="gsc-btn" type="button" data-gs-act="open">날짜 계산 열기 →</button></div>' +
      '</div>';
    function copyText(){
      var t = '[착하기간] ' + expW + (r.over ? '까지였음' : '까지') + ' (개통일 ' + pickW + ' 기준 · 개통 +14일';
      if(r.rolled) t += ' · 휴일 이월(원래 ' + rawW + ' 마감)';
      if(r.unknown) t += ' · 2028년 공휴일 미반영';
      t += ')';
      return t;
    }
    return {
      kind:'date', q:q, chips:chips, html:function(){ return html; }, copy:copyText,
      open:function(){
        clickTab('home');
        setTimeout(function(){
          var el = document.getElementById('actDateInput');
          if(!el) return;
          el.value = iso;
          try{ el.dispatchEvent(new Event('input', { bubbles:true })); }catch(e){}
          try{ el.dispatchEvent(new Event('change', { bubbles:true })); }catch(e){}
          try{ el.scrollIntoView({ block:'center' }); }catch(e){}
          try{ el.focus({ preventScroll:true }); }catch(e){}
        }, 80);
      }
    };
  }

  /* ── ⑤ 차량번호 4자리 → 주차할인 즉시 카드 (v2293 · 그 자리에서 인라인 조회·등록) ──
     승규 님 12-22: "그냥 저기 화면에서 바로 차량이미지 나오고 입차시간 언제이고
     1시간등록 2시간등록 일케 뜨게못해? 엔터눌러서 또 들어가지게말고"
     · 기존 06 주차할인 · 슬림바 주차 패널과 같은 창구(window.__parkQuick)를 그대로 씁니다.
       __parkQuick.state()  — 설정·로그인·차량(사진/입차 시각/경과 시간/차량번호)·할인 상품
       __parkQuick.search() — 06 탭·슬림바와 같은 4자리 입차 조회(같은 로컬 브릿지 경로)
       __parkQuick.apply()  — 06 탭·슬림바와 같은 할인 등록(원클릭 · 1매)
     · 할인 상품 이름·단위는 주차 콘솔이 주는 값을 그대로 읽어
       60분(1시간) → [1시간 등록] · 120분(2시간) → [2시간 등록] 으로 맞춥니다.
       그 밖의 상품은 실제 이름 그대로 [상품이름 등록] 버튼으로 나옵니다.
     · 비밀번호·토큰은 읽지도 쓰지도 않습니다(state() 의 로그인 여부만 확인). */
  var parkCache = null;   /* 같은 검색 세션에서 같은 번호를 다시 그릴 때 조회·등록 상태를 유지 */

  function pkStateNow(){
    try{
      var api = window.__parkQuick;
      return (api && typeof api.state === 'function') ? (api.state() || null) : null;
    }catch(e){ return null; }
  }
  function pkItemsOf(discounts){
    var d = discounts || [], one = null, two = null, others = [], i;
    for(i = 0; i < d.length; i++){
      var it = d[i];
      if(!it || it.id == null) continue;
      var nm = String(it.name || '');
      var un = String(it.unit || '');
      var is1 = /(^|\D)1\s*시간/.test(nm) || un === '60분';
      var is2 = /(^|\D)2\s*시간/.test(nm) || un === '120분';
      if(is1 && !one) one = it;
      else if(is2 && !two) two = it;
      else others.push(it);
    }
    var out = [];
    if(one) out.push({ item:one, label:'1시간 등록' });
    if(two) out.push({ item:two, label:'2시간 등록' });
    if(!out.length){
      for(i = 0; i < d.length && out.length < 3; i++){
        if(!d[i] || d[i].id == null) continue;
        out.push({ item:d[i], label:(String(d[i].name || '할인') + ' 등록') });
      }
      return out;
    }
    for(i = 0; i < others.length && out.length < 4; i++){
      out.push({ item:others[i], label:(String(others[i].name || '할인') + ' 등록') });
    }
    return out;
  }
  function pkHm(ms){
    ms = Number(ms) || 0;
    if(!(ms > 0)) return '';
    var d = new Date(ms);
    if(isNaN(d.getTime())) return '';
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function parkCardHtml(a){
    var P = a.P, s = pkStateNow() || {};
    var plate = a.plate;
    /* v2298 — 슬림바 통합검색 패널에서 그린 카드(noKbd)에는 Enter ↵ 배지를 붙이지 않습니다(Enter 등록 없음) */
    var KBD = a.noKbd ? '' : ' <span class="gsc-kbd">Enter ↵</span>';
    /* v22117 — 탭 번호(사용자 탭 순서에 따라 00·06 으로 바뀜)를 카드에 쓰지 않습니다 */
    var head = '<div class="gsc-top"><span class="gsc-badge green">🚗 주차할인</span>' +
      '<b class="gsc-title">차량번호 ' + esc(plate) + ' · 입차 조회</b></div>';
    function guide(cls, title, msg, btn){
      return '<div class="gsc-park-guide' + (cls ? ' ' + cls : '') + '"><b>' + esc(title) + '</b>' +
        (msg ? '<p>' + esc(msg) + '</p>' : '') + '</div>' +
        '<div class="gsc-btns"><button class="gsc-btn primary" type="button" data-gs-act="open">' +
        esc(btn) + KBD + '</button></div>';
    }
    var body = '';
    if(P.phase === 'noconfig'){
      body = guide('', '주차 콘솔 설정을 서버에서 받아오는 중이에요',
        '초대코드 인증이 끝나면 바로 사진·시간이 뜹니다.', '주차할인 탭 열기 →');
    } else if(P.phase === 'nologin'){
      body = guide('', '주차 로그인 후 바로 사진·시간이 뜹니다',
        '주차할인 탭에서 한 번만 로그인해 두면, 그다음부터는 여기서 바로 조회하고 1시간·2시간 등록까지 합니다.',
        '주차 로그인/탭 열기 →');
    } else if(P.phase === 'unavailable' || P.phase === 'error'){
      body = guide('err', P.phase === 'unavailable' ? '주차 조회를 쓸 수 없습니다' : '입차 조회를 하지 못했습니다',
        P.err || '주차할인 탭에서 확인해 주세요.', '주차할인 탭 열기 →');
    } else if(P.phase === 'booting' || P.phase === 'loading' || !P.done){
      body = '<div class="gsc-park-loading"><div class="gsc-park-num">' + esc(plate) + '</div><p>입차 차량을 찾는 중…</p></div>';
    } else {
      var vs = s.vehicles || [];
      if(!vs.length){
        var emsg = P.err || (s.kind === 'err' ? String(s.msg || '') : '');
        var noCar = !emsg || /입차 중인 차량이 없습니다/.test(emsg);
        if(noCar) emsg = '';
        body = '<div class="gsc-park-guide' + (emsg ? ' err' : '') + '"><b>' +
          (emsg ? '입차 조회를 하지 못했습니다' : '입차 중인 차량이 없습니다') + '</b>' +
          '<p>' + esc(emsg || '4자리 번호를 다시 확인해 주세요.') + '</p></div>' +
          '<div class="gsc-btns"><button class="gsc-btn" type="button" data-gs-park="retry">다시 조회</button>' +
          '<button class="gsc-btn primary" type="button" data-gs-act="open">' +
          '주차할인 탭 열기 →' + KBD + '</button></div>';
      } else {
        var items = pkItemsOf(s.discounts);
        var cards = '';
        for(var i = 0; i < vs.length && i < 3; i++){
          var v = vs[i], vid = String(v.id || '');
          var img = String(v.img || '');
          /* v22117 — 한 줄 상태: 입차 N분 경과 · 2시간 등록됨 / 미등록 (06 탭·슬림바와 같은 문구) */
          var elTx = String(v.elapsed || (v.dur ? ('입차 ' + v.dur + ' 경과') : ''));
          var regTx = String(v.reg || (v.regDone ? '등록됨' : '미등록'));
          var inTx = pkHm(v.inTime) || String(v.inText || '');
          var fullPlate = String(v.plate || plate);
          var btns = '';
          if(!items.length){
            btns = '<span class="gsc-park-nodisc">할인 상품을 불러오지 못했습니다 — ' +
              '주차할인 탭에서 다시 불러와 주세요.</span>';
          } else {
            for(var k = 0; k < items.length; k++){
              var it = items[k];
              var prim = (k === 0 && !P.applied && !P.busy);
              btns += '<button class="gsc-btn' + (prim ? ' primary' : '') + '" type="button" data-gs-park="apply"' +
                ' data-vid="' + esc(vid) + '" data-item="' + esc(String(it.item.id)) + '" data-label="' + esc(it.label) + '"' +
                (P.busy ? ' disabled' : '') + '>' + esc(it.label) +
                (prim ? KBD : '') + '</button>';
            }
          }
          cards += '<div class="gsc-park-v" data-vid="' + esc(vid) + '">' +
            '<div class="gsc-park-vh"><span class="gsc-park-plate">' + esc(fullPlate) + '</span>' +
              (v.type ? '<span class="gsc-park-tag">' + esc(v.type) + '</span>' : '') + '</div>' +
            '<div class="gsc-park-st">' +
              (elTx ? '<span class="gsc-park-el">' + esc(elTx) + '</span> <span class="gsc-park-sep" aria-hidden="true">·</span> ' : '') +
              '<span class="gsc-park-reg' + (v.regDone ? ' on' : '') + '">' + esc(regTx) + '</span></div>' +
            ((img || inTx || v.carType) ?
              '<div class="gsc-park-meta">' +
                (img ? '<img class="gsc-park-img" src="' + esc(img) + '" alt="입차 사진" loading="lazy" onerror="this.style.display=\'none\'">' : '') +
                '<div class="gsc-park-minfo">' +
                  (inTx ? '<span class="gsc-park-in">입차 <b' + (v.inText ? ' title="' + esc(v.inText) + '"' : '') + '>' + esc(inTx) + '</b></span>' : '') +
                  (v.carType ? '<span class="gsc-park-ct">차종 <b>' + esc(v.carType) + '</b></span>' : '') +
                '</div>' +
              '</div>' : '') +
            (P.busy ? '<div class="gsc-park-busy">등록 중…</div>' : '') +
            (P.applied ? '<div class="gsc-park-ok">✓ 등록 완료' + (P.appliedMsg ? ' · ' + esc(P.appliedMsg) : '') + '</div>' : '') +
            (P.note ? '<div class="gsc-park-note">' + esc(P.note) + '</div>' : '') +
            (P.err ? '<div class="gsc-park-err">' + esc(P.err) + '</div>' : '') +
            '<div class="gsc-btns gsc-park-btns">' + btns + '</div>' +
            '</div>';
        }
        body = cards +
          '<div class="gsc-park-foot"><button class="gsc-park-link" type="button" data-gs-act="open">로그인 →</button>' +
          (items.length && !P.applied ? '<span class="gsc-park-hint">누르면 바로 등록 · 할인권 1매 차감</span>' : '') + '</div>';
      }
    }
    return '<div class="gsc gsc-park" data-gs-kind="park" data-plate="' + esc(plate) + '" data-phase="' + esc(P.phase) + '">' +
      head + body + '</div>';
  }

  /* v2298 — 4자리 차량번호 매칭 (Ctrl+K · 슬림바 통합검색 공통) */
  function parkPlateOf(raw){
    var plate = '';
    var m = /(?:차량|차번|차번호|주차|번호)\s*[:：]?\s*(\d{4})(?![0-9])/.exec(raw);
    if(m) plate = m[1];
    if(!plate && /^\d{4}$/.test(raw)) plate = raw;
    if(!plate){
      var m2 = /^(\d{4})\s*(?:차량|차번|차번호|주차|번|호)$/.exec(raw);
      if(m2) plate = m2[1];
    }
    return plate;
  }

  /* v2298 — 주차 인라인 카드 상태기계(makeParkCard) — Ctrl+K 통합 커맨드 창과
     슬림바 통합검색 패널(hud.js)이 같은 코드를 그대로 빌려 씁니다(중복 0).
     host = { paint(ans), isCur(ans), toast(msg), openTab(plate), noKbd }
       · paint(ans)  : 이 카드를 그릴 자리에 ans.html() 을 그립니다
       · isCur(ans)  : 그 카드가 아직 그 자리에 살아 있는지 (타이머·늦게 온 응답이 다른 화면을 덮지 않게)
       · toast(msg)  : 등록·오류 안내 한 줄
       · openTab(pl) : 06 주차할인 탭 열기(번호 전달)
       · noKbd       : Enter ↵ 배지를 붙이지 않음 (슬림바 패널 — Enter 등록 없음) */
  function makeParkCard(q, plate, host){
    var chips = [plate + ' → 🚗 차량번호 4자리'];
    var P = { phase:'init', busy:false, err:'', note:'', done:false, applied:null, appliedMsg:'',
              started:false, searching:false, timer:0, tick:0, count:0 };
    var ans = null;

    function alive(){ return !!(ans && host && host.isCur && host.isCur(ans)); }
    function paint(){
      if(!alive()) return;
      try{ host.paint(ans); }catch(e){}
    }
    function stopTimers(){
      if(P.timer){ clearTimeout(P.timer); P.timer = 0; }
      if(P.tick){ clearTimeout(P.tick); P.tick = 0; }
    }
    function tickAgain(){
      if(P.tick){ clearTimeout(P.tick); P.tick = 0; }
      P.tick = setTimeout(function(){
        P.tick = 0;
        if(!alive() || P.phase !== 'searched') return;
        paint();
        tickAgain();
      }, 30000);
    }
    function doSearch(){
      var api = window.__parkQuick;
      if(!api || typeof api.search !== 'function'){
        P.phase = 'error'; P.err = '주차 조회를 쓸 수 없습니다 — 주차할인 탭에서 확인해 주세요.'; paint(); return;
      }
      if(P.searching) return;
      P.searching = true; P.done = false; P.phase = 'loading'; P.err = ''; paint();
      var pr;
      try{ pr = api.search(plate); }catch(e){ pr = Promise.reject(e); }
      Promise.resolve(pr).then(function(n){
        P.searching = false;
        if(n === false){
          var sb = pkStateNow();
          if(sb && sb.busy){
            setTimeout(function(){ if(alive()) doSearch(); }, 500);
            return;
          }
        }
        P.done = true; P.phase = 'searched';
        var s = pkStateNow() || {};
        P.count = (typeof n === 'number') ? n : ((s.vehicles || []).length);
        if(!P.count && s.kind === 'err' && s.msg) P.err = String(s.msg);
        paint();
        tickAgain();
      }, function(e){
        P.searching = false; P.done = true; P.phase = 'searched'; P.count = 0;
        P.err = (e && (e.parkMsg || e.message)) || '입차 조회를 하지 못했습니다.';
        paint();
      });
    }
    function poll(n){
      P.timer = setTimeout(function(){
        P.timer = 0;
        if(!alive()) return;
        var s = pkStateNow();
        if(!s){ P.phase = 'unavailable'; paint(); return; }
        if(!s.config){
          P.phase = 'noconfig'; paint();
          if(n < 10) poll(n + 1);
          return;
        }
        if(s.login && (s.store || (s.discounts && s.discounts.length))){ doSearch(); return; }
        if(s.booted && !s.login){
          P.phase = 'nologin'; paint();
          if(n < 3) poll(n + 1);
          return;
        }
        if(s.kind === 'err' && s.msg){
          P.phase = 'error'; P.err = String(s.msg); paint();
          if(n < 4) poll(n + 1);
          return;
        }
        P.phase = (!s.booted && n === 0) ? 'booting' : 'loading';
        paint();
        if(n < 14) poll(n + 1);
        else {
          if(s.login){ P.phase = 'error'; P.err = s.msg || '주차 조회를 준비하지 못했습니다 — 주차할인 탭에서 확인해 주세요.'; }
          else P.phase = 'nologin';
          paint();
        }
      }, 450);
    }
    function begin(){
      if(P.started) return;
      P.started = true;
      var api = window.__parkQuick;
      var s = pkStateNow();
      if(!api || !s || typeof api.state !== 'function'){
        P.phase = 'unavailable'; P.err = '주차 조회를 쓸 수 없습니다 — 주차할인 탭에서 확인해 주세요.'; paint(); return;
      }
      if(!s.config){
        P.phase = 'noconfig'; paint();
        try{ if(typeof api.open === 'function') api.open(); }catch(e){}
        poll(0);
        return;
      }
      if(!s.booted || (!s.login && s.saved) || (s.login && !s.store && !(s.discounts && s.discounts.length))){
        /* 아직 부팅 전이거나 저장된 토큰으로 자동 로그인 중 — __parkQuick.open() 이 그 길을 그대로 탑니다 */
        P.phase = (!s.booted) ? 'booting' : 'loading';
        paint();
        try{ if(typeof api.open === 'function') api.open(); }catch(e){}
        poll(0);
        return;
      }
      if(!s.login){
        P.phase = 'nologin'; paint();
        return;
      }
      doSearch();
    }
    function applyItem(vid, itemId, label){
      if(P.busy) return;
      var api = window.__parkQuick;
      if(!api || typeof api.apply !== 'function'){
        P.err = '주차 할인 등록을 쓸 수 없습니다 — 주차할인 탭에서 확인해 주세요.'; paint(); return;
      }
      P.busy = true; P.err = ''; P.note = ''; P.applied = null; P.appliedMsg = ''; paint();
      var pr;
      try{ pr = api.apply(vid, itemId, 1, ''); }catch(e){ pr = Promise.reject(e); }
      Promise.resolve(pr).then(function(x){
        P.busy = false;
        P.applied = x || { ok:true };
        var msg = (x && x.msg) ? String(x.msg) : '';
        if(!msg && x && x.name){
          msg = x.name + (x.unit ? '(' + x.unit + ')' : '') + ' ' + (x.count || 1) + '매를 적용했습니다.';
        }
        P.appliedMsg = msg || ((label || '할인') + ' 등록 완료');
        if(host && host.toast){ try{ host.toast(msg || ((label || '할인') + ' 등록 완료')); }catch(e){} }
        paint();
        try{
          var op = api.open();
          if(op && op.then) op.then(function(){ if(alive()) paint(); }, function(){});
        }catch(e){}
      }, function(e){
        P.busy = false;
        var emsg = (e && (e.parkMsg || e.message)) || '할인을 등록하지 못했습니다.';
        if(e && e.parkBridge){
          /* 진짜 위젯(런처) 연결 단절만 안내 상자로 */
          P.err = emsg; P.note = '';
        } else {
          /* v22117 — '입차당 할인 한도 적용 불가' 등 API 응답 오류는 노란 상자 대신 짧은 한 줄·토스트로 실제 사유만 */
          P.err = ''; P.note = emsg;
          if(host && host.toast){ try{ host.toast(emsg); }catch(x){} }
        }
        paint();
      });
    }
    function retry(){
      P.done = false; P.searching = false; P.err = ''; P.note = ''; P.applied = null; P.appliedMsg = '';
      var s = pkStateNow() || {};
      if(s.config && s.login){
        if(P.timer){ clearTimeout(P.timer); P.timer = 0; }
        doSearch();
      } else {
        P.started = false;
        begin();
      }
    }

    ans = {
      kind: 'park', q: q, plate: plate, chips: chips, P: P,
      noKbd: !!(host && host.noKbd),
      html: function(){ return parkCardHtml(ans); },
      copy: function(){ return plate; },
      open: function(){
        if(host && typeof host.openTab === 'function'){ try{ host.openTab(plate); }catch(e){} }
      },
      start: begin,
      stop: function(){ stopTimers(); },
      refresh: function(){ paint(); },
      applyItem: applyItem,
      retry: retry
    };
    return ans;
  }

  function buildParkAns(q){
    var raw = clean(q);
    var plate = parkPlateOf(raw);
    if(!plate) return null;
    if(parkCache && parkCache.plate === plate && parkCache.ans) return parkCache.ans;
    var ans = makeParkCard(q, plate, {
      paint: function(a){ if(ansEl){ try{ ansEl.innerHTML = a.html(); }catch(e){} } },
      isCur: function(a){ return curAns === a && !!ansEl; },
      toast: function(msg){ ansToast(msg); },
      openTab: function(pl){
        clickTab('park');
        setTimeout(function(){
          var el = document.getElementById('pkPlate');
          if(el) el.value = pl;
          try{
            var st = pkStateNow();
            if(st && st.config && st.login && window.__parkQuick && window.__parkQuick.search){
              window.__parkQuick.search(pl);
            }
          }catch(e){}
        }, 80);
      }
    });
    parkCache = { plate: plate, ans: ans };
    return ans;
  }

  /* ── ③ 응대 멘트 즉시 카드 (보호 자료는 초대코드 통과 기기의 런타임 메모리만) ── */
  function mentHtml(a){
    var it = a.item;
    var tabs = '';
    if(it.talk) tabs += '<button class="gsc-tab' + (a.mode === 'talk' ? ' on' : '') + '" type="button" data-gs-ment="talk" role="tab" aria-selected="' + (a.mode === 'talk') + '">말로 안내</button>';
    if(it.sms) tabs += '<button class="gsc-tab' + (a.mode === 'sms' ? ' on' : '') + '" type="button" data-gs-ment="sms" role="tab" aria-selected="' + (a.mode === 'sms') + '">카톡·문자</button>';
    var body = a.mode === 'sms' ? (it.sms || '') : (it.talk || '');
    return '<div class="gsc gsc-ment" data-gs-kind="ment" data-id="' + esc(it.id) + '">' +
      '<div class="gsc-top"><span class="gsc-badge pink">응대 멘트</span><b class="gsc-title">' + esc(it.title) + '</b>' +
        (it.sit ? '<span class="gsc-meta">' + esc(it.sit) + '</span>' : '') + '</div>' +
      '<div class="gsc-tabs" role="tablist" aria-label="멘트 버전">' + tabs + '</div>' +
      '<div class="gsc-ment-body"><p>' + esc(body) + '</p></div>' +
      (it.tip ? '<p class="gsc-ment-tip">⚠️ ' + esc(it.tip) + '</p>' : '') +
      '<div class="gsc-btns"><button class="gsc-btn primary" type="button" data-gs-act="copy">📋 복사 <span class="gsc-kbd">Enter ↵</span></button>' +
        '<button class="gsc-btn" type="button" data-gs-act="open">응대 멘트 열기 →</button></div>' +
      '</div>';
  }
  function buildMentAns(q){
    if(!window.__mentIndex) return null;
    var list;
    try{ list = window.__mentIndex() || []; }catch(e){ return null; }
    if(!list.length) return null;
    var raw = clean(q);
    var qual = /(멘트|응대|안내|설명|화법|말로|문자|카톡)/.test(raw);
    var core = raw.replace(/(응대|고객|멘트|안내문|안내|설명|화법|말로|문자|카톡|해줘|해 줘|좀)/g, ' ')
                  .replace(/\s+/g, ' ').trim();
    if(!core && !qual) return null;
    if(!qual && /^(수리|수리비|단가|주차|유심|해피콜|일정|계산기|메모|홈|교육|자료|배터리|밧데리|액정|전면|후면|뒷판|백커버|메인보드|보드|서브|서브액정|커버액정|옥타|데코|deco)$/.test(core)) return null;
    var probe = core || raw;
    var hits = [];
    for(var i = 0; i < list.length; i++){
      var it = list[i];
      var hay = it.title + ' ' + (it.sit || '') + ' ' + (it.kw || '');
      var sc = matchScore(it.title, hay, probe);
      if(sc < 0) continue;
      if(!qual && sc > 2) continue;
      hits.push({ s:sc, i:i, it:it });
    }
    if(!hits.length) return null;
    hits.sort(function(a, b){ return a.s - b.s || a.i - b.i; });
    var item = hits[0].it;
    var mode = item.talk ? 'talk' : (item.sms ? 'sms' : '');
    if(!mode) return null;
    var ans = { kind:'ment', q:raw, item:item, mode:mode, core:probe, chips:[], html:null, copy:null, open:null };
    ans.html = function(){ return mentHtml(ans); };
    ans.copy = function(){ return ans.mode === 'sms' ? (ans.item.sms || '') : (ans.item.talk || ans.item.sms || ''); };
    ans.open = function(){
      clickTab('info');
      if(window.__infoJump){ try{ window.__infoJump('ment'); }catch(e){} }
      setTimeout(function(){
        try{ if(typeof window.__csSetMode === 'function') window.__csSetMode('list'); }catch(e){}
        if(window.__mentJump){ try{ window.__mentJump(ans.core || raw, ans.item.id); }catch(e){} }
      }, 30);
    };
    var shortT = String(item.title || '').replace(/\s*\([^)]*\)\s*$/, '');
    if(probe) ans.chips.push(probe + ' → ' + shortT);
    ans.chips.push((qual && /멘트/.test(raw) ? '멘트' : (qual ? '안내' : '응대 멘트')) +
                   ' → 응대 멘트 · ' + (item.talk ? '말로 안내' : '카톡·문자'));
    return ans;
  }

  function answerFor(q){
    var qq = clean(q);
    if(!qq) return null;
    var a = buildRepairAns(qq);
    if(a) return a;
    a = buildChargeAns(qq);
    if(a) return a;
    a = buildDateAns(qq);
    if(a) return a;
    a = buildParkAns(qq);
    if(a) return a;
    a = buildMentAns(qq);
    if(a) return a;
    return null;
  }

  function renderAnswer(a){
    if(!ansEl) return;
    if(curAns && curAns !== a && curAns.stop){ try{ curAns.stop(); }catch(e){} }
    if(!a){
      curAns = null;
      if(sayEl) sayEl.hidden = true;
      ansEl.hidden = true; ansEl.innerHTML = '';
      if(ansChipsEl) ansChipsEl.hidden = true;
      return;
    }
    curAns = a;
    if(sayEl && sayChipsEl){
      var ch = '';
      for(var i = 0; i < (a.chips || []).length; i++) ch += '<span class="gs-say-chip">' + esc(a.chips[i]) + '</span>';
      sayChipsEl.innerHTML = ch;
      sayEl.hidden = !(a.chips && a.chips.length);
    }
    ansEl.innerHTML = a.html();
    ansEl.hidden = false;
    if(ansChipsEl && ansChipListEl){
      var rc = '';
      for(var j = 0; j < ANS_RECS.length; j++){
        rc += '<button class="gs-chip" type="button" data-gs-rec="' + esc(ANS_RECS[j]) + '">' + esc(ANS_RECS[j]) + '</button>';
      }
      ansChipListEl.innerHTML = rc;
      ansChipsEl.hidden = false;
    }
    /* v2293 — 주차 카드처럼 그린 뒤 조회를 시작하는 카드는 start() 가 이어 받습니다 */
    if(typeof a.start === 'function'){ try{ a.start(); }catch(e){} }
  }

  /* v2293 — Enter 바로 실행: 지금 답 카드의 1차 버튼(.primary)을 그대로 누릅니다(복사 또는 열기·등록) */
  function runAnsPrimary(){
    if(!curAns || !ansEl || ansEl.hidden) return false;
    var b = ansEl.querySelector('.gsc-btn.primary:not([disabled])');
    if(!b) return false;
    try{ b.click(); return true; }catch(e){ return false; }
  }

  function loadAnsMeta(){
    if(PMETA_TRIED) return;
    PMETA_TRIED = true;
    if(!(window.SB && SB.get)) return;
    try{
      SB.get('price-meta').then(function(d){
        PMETA = d || null;
        if(curAns && curAns.kind === 'repair' && curQ){
          var a2 = answerFor(curQ);
          if(a2 && a2.kind === 'repair'){
            renderAnswer(a2);
            renderResults(curQ);
          }
        }
      }).catch(function(){});
    }catch(e){}
  }

  if(ansEl){
    ansEl.addEventListener('click', function(e){
      var t = e.target;
      if(!t || !t.closest) return;
      var mb = t.closest('[data-gs-ment]');
      if(mb && curAns && curAns.kind === 'ment'){
        curAns.mode = mb.getAttribute('data-gs-ment') || 'talk';
        ansEl.innerHTML = curAns.html();
        return;
      }
      var pk = t.closest('[data-gs-park]');
      if(pk && curAns && curAns.kind === 'park'){
        var pact = pk.getAttribute('data-gs-park');
        if(pact === 'apply' && curAns.applyItem){
          curAns.applyItem(pk.getAttribute('data-vid') || '', pk.getAttribute('data-item') || '',
                           pk.getAttribute('data-label') || '');
        } else if(pact === 'retry' && curAns.retry){
          curAns.retry();
        }
        return;
      }
      var b = t.closest('[data-gs-act]');
      if(!b || !curAns) return;
      var act = b.getAttribute('data-gs-act');
      if(act === 'copy'){ copyAns(curAns.copy(), b); return; }
      if(act === 'open'){
        var fn = curAns.open;
        close();
        if(typeof fn === 'function'){ try{ fn(); }catch(err){} }
      }
    });
    /* v2293 — 카드 안 단추 사이 화살표 이동(탭 이동과 함께) */
    ansEl.addEventListener('keydown', function(e){
      var k = e.key;
      if(k !== 'ArrowDown' && k !== 'ArrowUp' && k !== 'ArrowLeft' && k !== 'ArrowRight') return;
      var bs = qsa('.gsc-btn:not([disabled]), .gsc-tab', ansEl);
      if(!bs.length) return;
      var i = bs.indexOf(document.activeElement);
      if(i < 0) return;
      e.preventDefault(); e.stopPropagation();
      var d = (k === 'ArrowDown' || k === 'ArrowRight') ? 1 : -1;
      var nx = bs[(i + d + bs.length) % bs.length];
      try{ nx.focus({ preventScroll: true }); }catch(err){ try{ nx.focus(); }catch(e2){} }
    });
  }
  /* v2293 — 주차 상태가 바뀌면(등록 내역 도착 등) 열린 주차 카드를 다시 그립니다 */
  window.addEventListener('parkquick:state', function(){
    if(curAns && curAns.kind === 'park' && curAns.refresh){ try{ curAns.refresh(); }catch(e){} }
  });
  if(ansChipListEl){
    ansChipListEl.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('[data-gs-rec]') : null;
      if(!b) return;
      input.value = b.getAttribute('data-gs-rec') || '';
      syncView();
      try{ input.focus(); }catch(err){}
    });
  }
  loadAnsMeta();

  /* ── 열기 · 닫기 ── */
  function open(){
    modal.hidden = false;
    parkCache = null;
    input.value = '';
    clearEl.classList.remove('on');
    rows = []; sel = -1;
    curQ = '';
    renderAnswer(null);
    renderIntro();
    /* v139 — 내 PC 폴더 검색 탭을 마지막에 쓰고 있었으면 그 화면 그대로 엽니다 */
    if(window.__pcOpen){ try{ window.__pcOpen(); }catch(e){} }
    if(!window.__pcMode || !window.__pcMode()){
      try{ input.focus({ preventScroll: true }); }catch(e){ try{ input.focus(); }catch(e2){} }
    }
    if(bodyEl) bodyEl.scrollTop = 0;
  }
  function close(){
    if(window.__pcClose){ try{ window.__pcClose(); }catch(e){} }
    modal.hidden = true;
    parkCache = null;
    if(curAns && curAns.stop){ try{ curAns.stop(); }catch(e){} }
    try{ input.blur(); }catch(e){}
  }
  function toggle(){ if(modal.hidden) open(); else close(); }

  /* ── 이벤트 ── */
  if(btn) btn.addEventListener('click', function(e){ e.preventDefault(); toggle(); });
  input.addEventListener('input', syncView);
  input.addEventListener('keydown', function(e){
    var k = e.key;
    if(k === 'ArrowDown'){ e.preventDefault(); move(1); }
    else if(k === 'ArrowUp'){ e.preventDefault(); move(-1); }
    else if(k === 'Enter'){
      e.preventDefault();
      if(curAns){ runAnsPrimary(); }
      else if(sel >= 0 && rows[sel]) openItem(rows[sel]);
    }
    else if(k === 'Escape'){ e.preventDefault(); close(); }
  });
  clearEl.addEventListener('click', function(){
    input.value = '';
    syncView();
    try{ input.focus(); }catch(e){}
  });
  chipsEl.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-q]') : null;
    if(!b) return;
    input.value = b.getAttribute('data-q') || '';
    syncView();
    try{ input.focus(); }catch(e){}
  });
  function pickRow(e){
    var b = e.target && e.target.closest ? e.target.closest('.gs-row') : null;
    if(!b) return;
    var i = parseInt(b.getAttribute('data-i'), 10);
    if(isNaN(i)) return;
    if(!introEl.hidden) openItem(recentRows[i]);
    else openItem(rows[i]);
  }
  resEl.addEventListener('click', pickRow);
  recentEl.addEventListener('click', pickRow);
  resEl.addEventListener('mouseover', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.gs-row') : null;
    if(!b) return;
    var i = parseInt(b.getAttribute('data-i'), 10);
    if(!isNaN(i) && i !== sel){ sel = i; syncSel(); }
  });
  modal.addEventListener('click', function(e){ if(e.target === modal) close(); });

  /* Ctrl+K(Mac Cmd+K)는 어느 입력창에 커서가 있어도 열립니다.
     카드가 열려 있을 때의 Esc·화살표·Enter 는 다른 화면 단축키로 새지 않게 여기서 먼저 받습니다. */
  document.addEventListener('keydown', function(e){
    var k = e.key || '';
    /* v139 — 내 PC 폴더 검색 탭(본문 보기·결과 이동)이 먼저 받습니다 */
    if(!modal.hidden && window.__pcKey && window.__pcKey(e)) return;
    if((e.ctrlKey || e.metaKey) && !e.altKey && (k === 'k' || k === 'K')){
      e.preventDefault();
      e.stopPropagation();
      toggle();
      return;
    }
    if(!modal.hidden && k === 'Escape'){ e.preventDefault(); e.stopPropagation(); close(); return; }
    if(!modal.hidden && (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter')){
      /* v139 — 내 PC 폴더 검색 탭에서는 그 목록이 직접 받습니다 */
      if(window.__pcMode && window.__pcMode()) return;
      /* 입력창 안에서는 input 쪽 keydown 이 처리하므로 여기서는 초점이 밖에 있을 때만 */
      /* v2292 — 답 카드·추천 검색어 단추에 초점이 있을 때는 Enter 를 그 단추가 받습니다 */
      var inAns = !!(ansEl && ansEl.contains(document.activeElement)) ||
                  !!(ansChipsEl && ansChipsEl.contains(document.activeElement));
      if(document.activeElement !== input && !inAns){
        if(k === 'ArrowDown'){ e.preventDefault(); e.stopPropagation(); move(1); }
        else if(k === 'ArrowUp'){ e.preventDefault(); e.stopPropagation(); move(-1); }
        else if(k === 'Enter'){
          if(curAns){ if(runAnsPrimary()){ e.preventDefault(); e.stopPropagation(); } }
          else if(sel >= 0 && rows[sel]){ e.preventDefault(); e.stopPropagation(); openItem(rows[sel]); }
        }
      }
    }
  }, true);

  /* 추천 빠른 검색어 칩 */
  var chipHtml = '';
  for(var ci = 0; ci < CHIPS.length; ci++){
    chipHtml += '<button class="gs-chip" type="button" data-q="' + esc(CHIPS[ci]) + '">' + esc(CHIPS[ci]) + '</button>';
  }
  chipsEl.innerHTML = chipHtml;

  /* v2234 — 슬림바(700×32 한 줄 바)의 인라인 검색이 부르는 문.
     · 창을 그냥 열고, 검색어가 있으면 그말로 바로 찾은 결과를 보여 줍니다.
     · 화면을 벗어나는 값은 보내지 않습니다(지금까지의 검색과 같습니다). */
  window.__gsOpen = function(q){
    open();
    var s = String(q == null ? '' : q);
    if(!s) return;
    input.value = s;
    syncView();
    try{ input.focus({ preventScroll: true }); }catch(e){ try{ input.focus(); }catch(e2){} }
  };

  /* ── v2241 — 슬림바 인라인 통합검색(바 아래 #hudDrop)이 부르는 문 ──
     · __gsFind(q) : 지금 탭을 거치지 않고 결과만 돌려줍니다(이 기기 안에서만 도는 같은 검색).
     · __gsGo(it)  : 큰 창에서 그 항목을 바로 열기 — 기억(최근 본 항목)도 같이 남깁니다. */
  window.__gsFind = function(q){ return search(q); };
  window.__gsBadge = function(it){ return badgeOf(it || {}); };
  /* ── v2298 — 슬림바 통합검색 패널(#hudDrop)도 같은 주차 카드를 쓰는 문 ──
     · __gsParkPlate(q) : 4자리 차량번호(2206 · 7769 · 차량 2206)면 그 4자리, 아니면 ''.
     · __gsParkCard(q, host) : Ctrl+K 의 buildParkAns 와 같은 카드(같은 makeParkCard · 같은 __parkQuick)를
       host 쪽에 그리는 카드 객체로 돌려줍니다.
       host = { paint(ans), isCur(ans), toast(msg), openTab(plate), noKbd } */
  window.__gsParkPlate = function(q){ return parkPlateOf(clean(q)); };
  window.__gsParkCard = function(q, host){
    if(!host) return null;
    var qq = clean(q);
    var plate = parkPlateOf(qq);
    if(!plate) return null;
    return makeParkCard(qq, plate, host);
  };
  window.__gsGo = function(it){
    if(!it) return false;
    try{ remember(it); }catch(e){}
    try{ close(); }catch(e){}
    jump(it);
    return true;
  };

  /* v133 — 09 업무교육자료는 인증 기기만 서버에서 받습니다.
     본문이 붙은 뒤 색인을 다시 만들도록 초기화 고리를 내놓습니다(붙기 전 색인은 비어 있습니다). */
  window.__gsEduReset = function(){ eduCache = null; };
})();
