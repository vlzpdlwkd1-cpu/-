/* S급직장인 · 동작 검사 (Node)
   실행: node tests/test_app.js
   - 규칙 분류(제외 키워드 · 형식 · 보관함) 결과
   - 미리보기 집계
   - PowerShell 스크립트 생성 결과의 형식(규칙 주입 · 금지 문자 · BOM/CRLF) */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
let pass = 0;
const fails = [];

function ok(cond, label, extra) {
  if (cond) {
    pass++;
  } else {
    fails.push(label + (extra ? '  →  ' + extra : ''));
  }
}

function eq(a, b, label) {
  ok(JSON.stringify(a) === JSON.stringify(b), label, JSON.stringify(a) + ' !== ' + JSON.stringify(b));
}

// ---- 브라우저 흉내 ----
const store = {};
const sandbox = {
  console,
  localStorage: {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  }
};
sandbox.window = sandbox;
vm.createContext(sandbox);
['js/rules.js', 'js/psgen.js', 'js/sim.js'].forEach((f) => {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox, { filename: f });
});
const SC = sandbox.SC;

ok(!!SC, 'SC 전역이 만들어진다');

// ---- 1. 기본 규칙 ----
const base = SC.loadRules();
eq(base.exclude, ['똑똑수첩', 'eZone', 'S급직장인'], '기본 제외 키워드 3개');
eq(base.cats.link.on, false, '바로가기는 기본 OFF');
eq(base.staleDays, 30, '보관함 기본 30일');
eq(base.autoConfirm, true, '확인 없이 바로 정리가 기본 ON');
eq(base.cats.doc.folder, '01_문서', '문서 기본 폴더명');

// ---- 2. 분류 ----
const c = (name, age) => SC.classify(name, base, age);
eq(c('보고서.docx').folder, '01_문서', 'docx → 01_문서');
eq(c('견적서.HWP').folder, '01_문서', '대문자 확장자도 문서');
eq(c('예산.xlsx').folder, '02_엑셀·표', 'xlsx → 02_엑셀·표');
eq(c('발표.pptx').folder, '03_발표·PDF', 'pptx → 03_발표·PDF');
eq(c('캡처.PNG').folder, '04_이미지·영상', 'png → 04_이미지·영상');
eq(c('설치.exe').folder, '05_압축·설치', 'exe → 05_압축·설치', '회사 PC에서도 이동 대상');
eq(c('똑똑수첩_메모.docx').key, null, '제외 키워드가 들어가면 그대로');
eq(c('똑똑수첩_메모.docx').reason, 'exclude', '제외 사유');
eq(c('~$예산.xlsx').key, null, '엑셀 임시파일(~$)은 그대로');
eq(c('a.lnk').reason, 'off', '바로가기는 꺼져 있으면 그대로');
eq(c('모르는형식.xyz').reason, 'unknown', '모르는 확장자는 그대로');
eq(c('보고서').reason, 'noext', '확장자 없는 파일은 그대로');
eq(c('오래된.docx', 45).key, 'old', '45일 지난 문서 → 보관함');
eq(c('오래된.docx', 45).folder, '99_미사용_보관함', '보관함 폴더명');
eq(c('최근.docx', 3).key, 'doc', '3일 된 문서는 보관함 아님');
eq(c('경계.docx', 30).key, 'old', '정확히 30일이면 보관함(N일 이상)');

const offRules = SC.normalize(JSON.parse(JSON.stringify(base)));
offRules.oldOn = false;
eq(SC.classify('오래된.docx', offRules, 400).key, 'doc', '보관함을 끄면 나이와 상관없이 제자리 분류');

const noLink = SC.normalize(Object.assign({}, base, { cats: Object.assign({}, base.cats, { link: { on: true, folder: '06_바로가기' } }) }));
eq(SC.classify('삼성전자서비스.url', noLink, undefined).folder, '06_바로가기', '바로가기를 켜면 url 이동');

// ---- 3. 폴더 이름 정리 ----
eq(SC.safeFolder('업무/문서:별첨*', 'x'), '업무문서별첨', 'Windows 금지 문자 제거');
eq(SC.safeFolder('   ', '01_문서'), '01_문서', '빈 이름은 기본값');
eq(SC.safeFolder('..', '01_문서'), '01_문서', '.. 은 기본값');
eq(SC.safeFolder('a'.repeat(80), 'x').length, 60, '폴더 이름 60자 제한');

// ---- 4. 미리보기 ----
const p = SC.plan(SC.SAMPLE.join('\n'), base);
eq(p.total, 15, '샘플 15줄');
eq(p.moveCount, 13, '샘플 이동 13개', String(p.moveCount));
eq(p.keep.length, 2, '샘플 그대로 2개', JSON.stringify(p.keep.map((k) => k.name)));
const folders = p.groups.map((g) => g.folder).sort();
eq(folders, ['01_문서', '02_엑셀·표', '03_발표·PDF', '04_이미지·영상', '05_압축·설치', '99_미사용_보관함'].sort(), '생기는 폴더 6개');
eq(SC.plan('', base).total, 0, '빈 목록은 0개');
eq(SC.plan('한글 파일.docx | 12', base).groups[0].files[0].name, '한글 파일.docx', '이름에 공백이 있어도 읽는다');
eq(SC.plan('a.docx | 45', base).groups[0].files[0].ago, 45, '| 일수 읽기(보관함으로 간 경우)');

// ---- 5. PowerShell 생성 ----
const org = SC.buildOrganizeScript(base);
const und = SC.buildRestoreScript(base);

ok(org.length > 4000, '정리 스크립트 길이', String(org.length));
ok(und.length > 2000, '되돌리기 스크립트 길이', String(und.length));
ok(org.indexOf('`') < 0, '정리 스크립트에 백틱 없음', 'JS 템플릿과 충돌하는 문자');
ok(und.indexOf('`') < 0, '되돌리기 스크립트에 백틱 없음');
ok(org.indexOf('${') < 0, '정리 스크립트에 ${ 없음');
ok(und.indexOf('${') < 0, '되돌리기 스크립트에 ${ 없음');
ok(org.indexOf("$excludeKeywords = @('똑똑수첩', 'eZone', 'S급직장인')") >= 0, '제외 키워드가 스크립트에 들어간다');
ok(org.indexOf("$folderName = @{") >= 0 && org.indexOf("'old' = '99_미사용_보관함'") >= 0, '폴더 이름 주입');
ok(org.indexOf("'docx' = 'doc'") >= 0, '확장자 맵 주입');
ok(org.indexOf('$staleDays = 30') >= 0, '보관함 일수 주입');
ok(org.indexOf('$autoConfirm = $true') >= 0, '기본은 확인 없이 바로 정리(true)');
ok(org.indexOf('if ($autoConfirm)') >= 0, '확인 생략 분기');
ok(org.indexOf("' · 확인 생략'") < 0, '요약 문구는 주석에만 들어간다');
ok(org.indexOf('Get-DesktopPath') >= 0, '바탕화면 탐지 함수');
ok(org.indexOf('Get-FileCategory') >= 0, '분류 함수');
ok(org.indexOf('Get-FreePath') >= 0, '이름 충돌 회피 함수');
ok(org.indexOf('[System.IO.Path]::GetFullPath') >= 0, '경로 정규화');
ok(org.indexOf('Public\\Desktop') >= 0, '공용 바탕화면 제외');
ok(org.indexOf("'바탕 화면'") >= 0 && org.indexOf("'Desktop'") >= 0, 'OneDrive 바탕 화면 이름 둘 다');
ok(org.indexOf('Move-Item -LiteralPath') >= 0, '이동은 Move-Item -LiteralPath');
ok(org.indexOf('Remove-Item') < 0, '정리 스크립트에는 삭제가 없다');
ok(org.indexOf('Read-OneKey') >= 0 && org.indexOf('Read-Host') >= 0, 'Y 확인');
ok(org.indexOf('_S급직장인_이동로그.json') >= 0, '이동 로그 이름');
ok(org.indexOf('UTF8Encoding($false)') >= 0, '로그는 UTF-8(BOM 없음)');
ok(org.indexOf('if (-not (Read-OneKey') >= 0, '취소 판정');
ok(org.split('\n').every((l) => l.indexOf('\r') < 0), '생성 문자열은 LF 기준');
ok(org.indexOf('S급직장인 · 회사 PC 바탕화면 정리') >= 0, '머리말');
ok(org.indexOf('제작 · 상록센터 백승규') >= 0, '제작 표기');
ok(org.toLowerCase().indexOf('gpt') < 0 && org.toLowerCase().indexOf('claude') < 0 && org.indexOf('피클') < 0, 'AI 흔적 없음(스크립트)');

ok(und.indexOf('_S급직장인_이동로그.json') >= 0, '되돌리기: 로그 경로');
ok(und.indexOf('Move-Item -LiteralPath $movedPath -Destination $dst') >= 0, '되돌리기: 원래 자리로 이동');
ok(und.indexOf('Remove-Item -LiteralPath $logPath') >= 0, '되돌리기: 다 되돌린 뒤 로그 정리');
ok(und.indexOf('Get-ChildItem -LiteralPath $d.FullName -Force') >= 0, '되돌리기: 빈 폴더만 정리');
ok(und.indexOf('Remove-Item -LiteralPath $d.FullName -Force') >= 0, '되돌리기: 빈 하위 폴더 제거');
ok(und.indexOf('Test-Path -LiteralPath $movedPath') >= 0, '되돌리기: 사라진 파일은 건너뜀');

// ---- 5-1. 이동 로그 읽기 (PS 5.1 배열 중첩 버그 재발 방지) ----
const nested = /@\(\s*Get-Content[^)]*ConvertFrom-Json/;
ok(!nested.test(org), '정리: @(Get-Content … | ConvertFrom-Json) 패턴 없음');
ok(!nested.test(und), '되돌리기: @(Get-Content … | ConvertFrom-Json) 패턴 없음');
ok((org.match(/\| ConvertFrom-Json/g) || []).length === 1, '정리: ConvertFrom-Json 호출은 헬퍼 한 곳', String((org.match(/\| ConvertFrom-Json/g) || []).length));
ok((und.match(/\| ConvertFrom-Json/g) || []).length === 1, '되돌리기: ConvertFrom-Json 호출은 헬퍼 한 곳', String((und.match(/\| ConvertFrom-Json/g) || []).length));
ok(org.indexOf('function Read-LogRecords') >= 0 && und.indexOf('function Read-LogRecords') >= 0, '두 스크립트가 같은 로그 읽기 함수를 쓴다');
ok(org.indexOf('function Add-FlatRecord') >= 0 && und.indexOf('function Add-FlatRecord') >= 0, '두 스크립트가 같은 평탄화 함수를 쓴다');
ok(org.indexOf('Add-FlatRecord -Item $raw -List $list') >= 0, '정리: 읽은 값을 편다');
ok(und.indexOf('Add-FlatRecord -Item $raw -List $list') >= 0, '되돌리기: 읽은 값을 편다');
ok(und.indexOf('$Item -is [System.Array]') >= 0, '배열 판별 후 한 겹씩');
ok(und.indexOf('return ,$list') >= 0, '목록을 한 덩어리로 돌려준다(파이프라인 펼침 방지)');
ok(org.indexOf('$prev = Read-LogRecords -Path $logPath') >= 0, '정리: 기존 기록 누적 읽기');
ok(und.indexOf('$records = Read-LogRecords -Path $logPath') >= 0, '되돌리기: 레코드 목록 받기');
ok(und.indexOf('$movedPath = [string]$r.moved') >= 0, '되돌리기: moved 를 문자열로 고정');
ok(und.indexOf('$origPath  = [string]$r.original') >= 0, '되돌리기: original 을 문자열로 고정');
ok(und.indexOf('Test-LogPath $movedPath') >= 0, '되돌리기: 경로 유효성 검사');
ok(und.indexOf('Path]::IsPathRooted') >= 0, '절대 경로만 통과');
ok(und.indexOf('$s.Length -gt 250') >= 0, '너무 긴 경로는 거른다(260자 한계)');
ok(org.indexOf('Copy-Item -LiteralPath $logPath') >= 0, '읽지 못한 기존 로그는 사본으로 남긴다');

// 폴더 이름을 바꾸고 · 형식을 끄고 · 일수를 바꾼 규칙
const custom = SC.normalize({
  cats: {
    doc: { on: true, folder: '업무/문서:별첨' },
    sheet: { on: true, folder: '02_엑셀·표' },
    slide: { on: true, folder: '03_발표·PDF' },
    media: { on: false, folder: '04_이미지·영상' },
    pack: { on: true, folder: '05_압축·설치' },
    link: { on: true, folder: '06_바로가기' }
  },
  oldOn: true,
  oldFolder: '99_보관',
  staleDays: 60,
  exclude: ['급여', 'eZone']
});
const org2 = SC.buildOrganizeScript(custom);
ok(org2.indexOf("'doc' = '업무문서별첨'") >= 0, '바꾼 폴더명이 스크립트에 반영(금지 문자 제거)');
ok(org2.indexOf("'media' = $false") >= 0, '끈 형식은 스크립트에서 false');
ok(org2.indexOf("'link' = $true") >= 0, '켠 형식은 true');
ok(org2.indexOf("$excludeKeywords = @('급여', 'eZone')") >= 0, '바꾼 제외 키워드');
ok(org2.indexOf('$staleDays = 60') >= 0, '바꾼 보관함 일수');
ok(org2.indexOf("'url' = 'link'") >= 0, '바로가기 확장자 맵');
ok(org2.indexOf("'doc' = $true") >= 0, 'doc 켜짐');

// 작은따옴표가 든 폴더 이름은 PowerShell 에서 두 번 써서 이스케이프
const quote = SC.normalize({ cats: { doc: { on: true, folder: "팀's 자료" } } });
ok(SC.buildOrganizeScript(quote).indexOf("'팀''s 자료'") >= 0, '작은따옴표 이스케이프');

// 확인(Y)을 다시 켠 규칙
const wait = SC.normalize(Object.assign({}, base, { autoConfirm: false }));
ok(SC.buildOrganizeScript(wait).indexOf('$autoConfirm = $false') >= 0, '토글을 끄면 Y 확인(false)');
ok(SC.buildOrganizeScript(wait).indexOf('(Y 입력 = 이동 / Enter = 취소)') >= 0, 'Y 확인 안내 문구');
ok(SC.buildOrganizeScript(Object.assign({}, base, { autoConfirm: true })).indexOf('(Y 입력 = 이동 / Enter = 취소)') >= 0,
   '확인을 생략해도 대기 코드 자체는 남는다(토글 끄면 바로 사용)');
ok(SC.normalize({ autoConfirm: 'yes' }).autoConfirm === true, '문자열이 와도 불리언으로 정리');

// ---- 6. 파일 저장 형식 ----
const fileText = SC.psToFileText(org);
ok(fileText.charCodeAt(0) === 0xfeff, 'UTF-8 BOM 문자로 시작');
ok(fileText.indexOf('\r\n') > 0, 'CRLF 줄바꿈');
ok(!/[^\r]\n/.test(fileText.slice(1)), 'CRLF 아닌 LF 없음');

// ---- 7. 결과 파일 ----
const outDir = path.join(root, 'tests', 'out');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'organize.ps1'), org, 'utf8');
fs.writeFileSync(path.join(outDir, 'restore.ps1'), und, 'utf8');
fs.writeFileSync(path.join(outDir, 'organize-custom.ps1'), org2, 'utf8');
fs.writeFileSync(path.join(outDir, 'organize.bom.ps1'), fileText, 'utf8');
fs.writeFileSync(path.join(outDir, 'rules.json'), JSON.stringify({ base, custom }, null, 2), 'utf8');

// ---- 8. v1.1.1 화면 요소 (고급 도구 접기) ----
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css', 'app.css'), 'utf8');
const appjs = fs.readFileSync(path.join(root, 'js', 'app.js'), 'utf8');
const swjs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const man = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));

ok(html.indexOf('id="ver">v1.1.1<') >= 0, '버전 배지 v1.1.1');
ok(swjs.indexOf("const CACHE = 'sclass-v1.1.1';") >= 0, '서비스워커 캐시 이름 v1.1.1');
ok(swjs.indexOf('sclass-v1.1.0') < 0, '예전 캐시 이름이 남아 있지 않다');
ok(html.indexOf('css/app.css?v=1.1.1') >= 0, 'CSS 주소에 v1.1.1');
ok(html.indexOf('js/app.js?v=1.1.1') >= 0, 'JS 주소에 v1.1.1');

// 요약줄: 열기 / 접기 배지
const sumStart = html.indexOf('<summary>');
const sumEnd = html.indexOf('</summary>');
const sumHTML = sumStart >= 0 && sumEnd > sumStart ? html.slice(sumStart, sumEnd) : '';
ok(sumHTML.indexOf('class="adv-toggle"') >= 0, '요약줄에 접기/열기 배지');
ok(sumHTML.indexOf('tg-open">열기<') >= 0, '닫혀 있을 때 문구는 열기');
ok(sumHTML.indexOf('tg-close">접기<') >= 0, '펼쳐 있을 때 문구는 접기');
ok(css.indexOf('.adv[open] .adv-toggle .tg-close { display: inline; }') >= 0, '펼치면 접기 문구가 보인다');
ok(css.indexOf('.adv-toggle .tg-close { display: none; }') >= 0, '기본은 접기 문구 숨김');

// 하단 접기 버튼
const advOpenAt = html.indexOf('<details class="win adv" id="adv">');
const advCloseAt = html.indexOf('</details>');
const advHTML = advOpenAt >= 0 && advCloseAt > advOpenAt ? html.slice(advOpenAt, advCloseAt) : '';
ok(advHTML.indexOf('id="btn-adv-close"') >= 0, '고급 도구 안에 하단 접기 버튼');
ok(advHTML.indexOf('고급 도구 접기') >= 0, '버튼 문구는 고급 도구 접기');
ok(advHTML.indexOf('id="btn-adv-close"') > advHTML.indexOf('class="adv-grid"'), '접기 버튼은 adv-grid 아래');
ok(advHTML.indexOf('class="adv-foot"') > advHTML.indexOf('class="adv-grid"'), '접기 바는 내용 아래');
ok(css.indexOf('.adv-foot {') >= 0 && css.indexOf('.btn.adv-close {') >= 0, '접기 바·버튼 스타일');
ok(appjs.indexOf("$('#btn-adv-close').addEventListener('click'") >= 0, '접기 버튼 클릭 처리');
ok(appjs.indexOf('adv.open = false') >= 0, '접기 버튼은 details 를 닫는다');
ok(appjs.indexOf("window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' })") >= 0, '닫은 뒤 부드럽게 위로');
ok(appjs.indexOf("document.getElementById('main-card')") >= 0, '메인 카드로 되돌아온다');

// 매니페스트는 손대지 않는다(Edge 업데이트 배너 방지)
ok(JSON.stringify(man).indexOf('1.1.1') < 0, 'manifest.json 은 v1.1.1 로 바꾸지 않는다');
ok(man.icons && man.icons.length === 3, '매니페스트 아이콘 3종 그대로');

console.log('통과 ' + pass + '건');
if (fails.length) {
  console.log('실패 ' + fails.length + '건');
  fails.forEach((f) => console.log('  ✗ ' + f));
  process.exit(1);
}
console.log('모두 통과');
