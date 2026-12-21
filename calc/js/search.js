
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
    usimcode:'유심 각인 유심각인 유심트레이 각인 모델확인 기종확인 모델코드 4글자 변환 fgca f731 플립5 sijh s908'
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
    sel = rows.length ? 0 : -1;
    var toks = rawTokens(q), html = '', i;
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
    if(!clean(q)){ rows = []; sel = -1; renderIntro(); return; }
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

  /* ── 열기 · 닫기 ── */
  function open(){
    modal.hidden = false;
    input.value = '';
    clearEl.classList.remove('on');
    rows = []; sel = -1;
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
    else if(k === 'Enter'){ e.preventDefault(); if(sel >= 0 && rows[sel]) openItem(rows[sel]); }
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
      if(document.activeElement !== input){
        if(k === 'ArrowDown'){ e.preventDefault(); e.stopPropagation(); move(1); }
        else if(k === 'ArrowUp'){ e.preventDefault(); e.stopPropagation(); move(-1); }
        else if(k === 'Enter' && sel >= 0 && rows[sel]){ e.preventDefault(); e.stopPropagation(); openItem(rows[sel]); }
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
