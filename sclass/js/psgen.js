/* S급직장인 · 회사 PC 실행 스크립트 생성기
   - 바탕화면 정리 스크립트와 되돌리기 스크립트를 만든다.
   - 만든 스크립트는 앱에서 정한 규칙(폴더명 · 제외 키워드 · 보관함 일수)을 그대로 담는다.
   - 원칙: 삭제 없음(이동만) · 미리보기 후 Y 확인 · 이동 로그로 100% 복원 */
(function () {
  'use strict';

  var SC = (window.SC = window.SC || {});

  function q(s) {
    return "'" + String(s == null ? '' : s).replace(/'/g, "''") + "'";
  }

  function catTitle(rules, key) {
    if (key === 'old') return '미사용 보관함';
    return rules.cats[key] ? rules.cats[key].label : key;
  }

  function summary(rules) {
    var on = [];
    SC.ORDER.forEach(function (k) {
      if (rules.cats[k].on) on.push(catTitle(rules, k) + ' → ' + rules.cats[k].folder);
    });
    var s = on.length ? on.join(' · ') : '분류 없음(바로가기만)';
    if (rules.oldOn) s += ' · ' + rules.staleDays + '일 지난 파일 → ' + rules.oldFolder;
    if (rules.exclude.length) s += ' · 제외: ' + rules.exclude.join(', ');
    s += rules.autoConfirm ? ' · 확인 생략' : ' · Y 확인';
    return s;
  }

  function rulesBlock(rules) {
    var L = [];
    L.push('$excludeKeywords = @(' + rules.exclude.map(q).join(', ') + ')');
    L.push('$staleOn   = $' + (rules.oldOn ? 'true' : 'false'));
    L.push('$staleDays = ' + Number(rules.staleDays));
    L.push('$autoConfirm = $' + (rules.autoConfirm ? 'true' : 'false'));
    L.push('');
    L.push('$catOn = @{');
    SC.ORDER.forEach(function (k) {
      L.push("  " + q(k) + ' = $' + (rules.cats[k].on ? 'true' : 'false'));
    });
    L.push("  'old' = $" + (rules.oldOn ? 'true' : 'false'));
    L.push('}');
    L.push('');
    L.push('$folderName = @{');
    SC.ORDER.forEach(function (k) {
      L.push('  ' + q(k) + ' = ' + q(SC.safeFolder(rules.cats[k].folder, SC.DEFAULT.cats[k].folder)));
    });
    L.push("  'old' = " + q(SC.safeFolder(rules.oldFolder, SC.DEFAULT.oldFolder)));
    L.push('}');
    L.push('');
    L.push('$extMap = @{');
    SC.ORDER.forEach(function (k) {
      rules.cats[k].exts.forEach(function (e) {
        L.push('  ' + q(e) + ' = ' + q(k));
      });
    });
    L.push('}');
    return L.join('\n');
  }

  /* 두 스크립트가 함께 쓰는 함수: 바탕화면 찾기, 겹치지 않는 이름 만들기 */
  var FUNCS = String.raw`function Get-DesktopPath {
  # 사용자 바탕화면만 찾는다. 공용 바탕화면(C:\Users\Public\Desktop)은 쓰지 않는다.
  # OneDrive 로 옮겨진 바탕 화면 / Desktop 도 같은 폴더로 본다.
  $cands = New-Object System.Collections.ArrayList
  $known = [Environment]::GetFolderPath('Desktop')
  if ($known) { [void]$cands.Add($known) }
  if ($env:OneDrive) {
    [void]$cands.Add((Join-Path $env:OneDrive '바탕 화면'))
    [void]$cands.Add((Join-Path $env:OneDrive 'Desktop'))
  }
  if ($env:USERPROFILE) {
    [void]$cands.Add((Join-Path $env:USERPROFILE '바탕 화면'))
    [void]$cands.Add((Join-Path $env:USERPROFILE 'Desktop'))
  }
  $publicDesk = 'C:\Users\Public\Desktop'
  $seen = @{}
  foreach ($c in $cands) {
    try { $full = [System.IO.Path]::GetFullPath($c) } catch { continue }
    $key = $full.TrimEnd([char]92).ToLowerInvariant()
    if ($seen.ContainsKey($key)) { continue }
    $seen[$key] = $true
    if ($key -eq $publicDesk.ToLowerInvariant()) { continue }
    if (-not (Test-Path -LiteralPath $full -PathType Container)) { continue }
    return $full
  }
  return $null
}

function Get-FreePath {
  # 같은 이름이 있으면 '이름 (1).확장자' 로 비켜 간다. 덮어쓰지 않는다.
  param([string]$Dir, [string]$Name)
  $cand = Join-Path $Dir $Name
  if (-not (Test-Path -LiteralPath $cand)) { return $cand }
  $base = [System.IO.Path]::GetFileNameWithoutExtension($Name)
  $ext = [System.IO.Path]::GetExtension($Name)
  $i = 1
  while ($i -lt 1000) {
    $cand = Join-Path $Dir ($base + ' (' + $i + ')' + $ext)
    if (-not (Test-Path -LiteralPath $cand)) { return $cand }
    $i = $i + 1
  }
  return $null
}

function Read-OneKey {
  # Y 는 한글 입력 상태에서 'ㅛ' 로 들어오기도 한다.
  param([string]$Guide)
  $ans = Read-Host $Guide
  if ($ans -match '^(y|Y|ㅛ)$') { return $true }
  return $false
}

function Add-FlatRecord {
  # ConvertFrom-Json 이 돌려준 값이 단일 객체든 배열이든 중첩 배열이든
  # 레코드를 하나씩만 목록에 넣는다.
  param($Item, [System.Collections.ArrayList]$List)
  if ($null -eq $Item) { return }
  if ($Item -is [System.Array]) {
    foreach ($i in $Item) { Add-FlatRecord -Item $i -List $List }
    return
  }
  [void]$List.Add($Item)
}

function Read-LogRecords {
  # 이동로그 JSON 을 항상 1차원 레코드 목록으로 읽는다.
  # Windows PowerShell 5.1 의 ConvertFrom-Json 은 JSON 배열을 배열 하나(한 덩어리)로
  # 내보내므로 그 결과를 @( ) 로 한 번 더 감싸면 목록이 한 겹 더 겹친다.
  # 그 상태로 foreach 를 돌면 레코드 자리에 배열이 와서 경로가 수백 자로 붙어 버린다.
  param([string]$Path)
  $list = New-Object System.Collections.ArrayList
  $raw = Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json
  Add-FlatRecord -Item $raw -List $list
  return ,$list
}

function Test-LogPath {
  # 로그에 적힌 경로를 그대로 써도 되는지 본다. (배열로 붙은 값 · 빈 값 · 너무 긴 값을 거른다)
  param($Value)
  if ($null -eq $Value) { return $false }
  $s = [string]$Value
  if (-not $s) { return $false }
  if ($s.Length -gt 250) { return $false }
  if ($s.IndexOfAny([char[]]@(0, 10, 13)) -ge 0) { return $false }
  try { return [System.IO.Path]::IsPathRooted($s) } catch { return $false }
}`;

  function buildOrganize(rules) {
    return String.raw`# ================================================================
#  S급직장인 · 회사 PC 바탕화면 정리
#  제작 · 상록센터 백승규
#
#  · 파일을 지우지 않습니다. 바탕화면 안 '_정리함' 폴더로 옮기기만 합니다.
#  · 무엇이 어디로 갈지 먼저 보여 주고, ${rules.autoConfirm ? 'Y 확인 없이 바로 옮깁니다(앱에서 [확인 없이 바로 정리]를 끄면 Y 를 물어봅니다).' : 'Y 를 입력해야 실제로 옮깁니다.'}
#  · 옮긴 내역은 _정리함\_S급직장인_이동로그.json 에 남습니다.
#  · [되돌리기] 스크립트를 실행하면 원래 자리로 돌아갑니다.
#
#  규칙 요약: ${summary(rules)}
# ================================================================

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }

# ---------- 정리 규칙 (S급직장인 앱에서 정한 값) ----------
${rulesBlock(rules)}
# --------------------------------------------------------

${FUNCS}

function Get-FileCategory {
  # 규칙에 따라 어느 폴더로 갈지 정한다. 해당 없으면 $null.
  param([System.IO.FileInfo]$File)
  $name = $File.Name
  if ($name.StartsWith('~$')) { return $null }
  foreach ($kw in $excludeKeywords) {
    if (-not $kw) { continue }
    if ($name.IndexOf($kw, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { return $null }
  }
  $ext = [System.IO.Path]::GetExtension($name).TrimStart([char]46).ToLowerInvariant()
  if (-not $ext) { return $null }
  if (-not $extMap.ContainsKey($ext)) { return $null }
  $cat = $extMap[$ext]
  if (-not $catOn[$cat]) { return $null }
  if ($staleOn -and $catOn['old']) {
    $age = ((Get-Date) - $File.LastWriteTime).TotalDays
    if ($age -ge $staleDays) { return 'old' }
  }
  return $cat
}

# ---------- 바탕화면 확인 ----------
$desk = Get-DesktopPath
Write-Host ''
Write-Host '  S급직장인 · 바탕화면 정리' -ForegroundColor Cyan
Write-Host '  --------------------------------------------------'
if (-not $desk) {
  Write-Host '  바탕화면 폴더를 찾지 못했습니다.' -ForegroundColor Red
  Write-Host '  이 창을 닫고 다시 실행해 주세요.'
  return
}
Write-Host ('  바탕화면  ' + $desk)

$boxPath = Join-Path $desk '_정리함'
$logPath = Join-Path $boxPath '_S급직장인_이동로그.json'

# ---------- 미리보기 ----------
$files = @()
try {
  $files = @(Get-ChildItem -LiteralPath $desk -File -ErrorAction Stop)
} catch {
  Write-Host ('  바탕화면을 읽지 못했습니다: ' + $_.Exception.Message) -ForegroundColor Red
  return
}
$plan = New-Object System.Collections.ArrayList
$keep = New-Object System.Collections.ArrayList

foreach ($f in $files) {
  $cat = Get-FileCategory -File $f
  if (-not $cat) { [void]$keep.Add($f.Name); continue }
  $target = $folderName[$cat]
  if (-not $target) { [void]$keep.Add($f.Name); continue }
  [void]$plan.Add([pscustomobject]@{ Name = $f.Name; Cat = $cat; Target = $target })
}

Write-Host ''
Write-Host ('  바탕화면 파일 ' + $files.Count + '개 · 옮길 파일 ' + $plan.Count + '개 · 삭제 0개') -ForegroundColor White

if ($plan.Count -eq 0) {
  Write-Host ''
  Write-Host '  옮길 파일이 없습니다. 바탕화면이 이미 정리되어 있습니다.' -ForegroundColor Green
  return
}

$groups = $plan | Group-Object Target
foreach ($g in $groups) {
  Write-Host ''
  Write-Host ('  [' + $g.Name + ']  ' + $g.Count + '개') -ForegroundColor Yellow
  foreach ($it in $g.Group) {
    Write-Host ('      ' + $it.Name) -ForegroundColor Gray
  }
}

if ($keep.Count -gt 0) {
  Write-Host ''
  Write-Host ('  [그대로 두는 파일]  ' + $keep.Count + '개  (제외 키워드 · 형식을 지정하지 않은 파일)') -ForegroundColor DarkGray
  $shown = 0
  foreach ($k in $keep) {
    if ($shown -lt 12) { Write-Host ('      ' + $k) -ForegroundColor DarkGray }
    $shown = $shown + 1
  }
  if ($keep.Count -gt 12) {
    Write-Host ('      ... 외 ' + ($keep.Count - 12) + '개') -ForegroundColor DarkGray
  }
}

# ---------- 확인 ----------
Write-Host ''
if ($autoConfirm) {
  Write-Host '  확인 생략 · 바로 옮깁니다. (마음에 안 들면 되돌리기 한 번으로 원위치)' -ForegroundColor Yellow
} else {
  if (-not (Read-OneKey '  이대로 정리할까요?  (Y 입력 = 이동 / Enter = 취소)')) {
    Write-Host '  취소했습니다. 아무 파일도 바뀌지 않았습니다.' -ForegroundColor Yellow
    return
  }
}

# ---------- 이동 ----------
if (-not (Test-Path -LiteralPath $boxPath)) {
  New-Item -ItemType Directory -Path $boxPath -Force | Out-Null
}

$moved = New-Object System.Collections.ArrayList
$failed = New-Object System.Collections.ArrayList

foreach ($p in $plan) {
  if (-not (Test-Path -LiteralPath (Join-Path $desk $p.Name))) { continue }
  $destDir = Join-Path $boxPath $p.Target
  if (-not (Test-Path -LiteralPath $destDir)) {
    New-Item -ItemType Directory -Path $destDir -Force | Out-Null
  }
  $src = Join-Path $desk $p.Name
  $dst = Get-FreePath -Dir $destDir -Name $p.Name
  if (-not $dst) {
    [void]$failed.Add($p.Name + ' : 이름을 만들 수 없음')
    continue
  }
  try {
    Move-Item -LiteralPath $src -Destination $dst -ErrorAction Stop
    $sizeKB = 0
    try {
      $saved = Get-Item -LiteralPath $dst -ErrorAction Stop
      $sizeKB = [math]::Round(($saved.Length / 1024), 1)
    } catch { }
    [void]$moved.Add([pscustomobject]@{
      time     = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
      original = $src
      moved    = $dst
      folder   = $p.Target
      sizeKB   = $sizeKB
    })
    Write-Host ('   이동   ' + $p.Name + '   ->   _정리함\' + $p.Target) -ForegroundColor Green
  } catch {
    [void]$failed.Add($p.Name + ' : ' + $_.Exception.Message)
    Write-Host ('   실패   ' + $p.Name + '   ' + $_.Exception.Message) -ForegroundColor Red
  }
}

# ---------- 이동 기록 ----------
if ($moved.Count -gt 0) {
  $all = New-Object System.Collections.ArrayList
  if (Test-Path -LiteralPath $logPath) {
    try {
      $prev = Read-LogRecords -Path $logPath
      foreach ($r in $prev) { if ($r) { [void]$all.Add($r) } }
    } catch {
      # 기존 기록을 읽지 못해도 지우지 않는다. 덮어쓰기 전에 옆에 사본을 남긴다.
      $bak = Join-Path $boxPath ('_S급직장인_이동로그.백업-' + (Get-Date).ToString('yyyyMMdd-HHmmss') + '.json')
      try {
        Copy-Item -LiteralPath $logPath -Destination $bak -Force -ErrorAction Stop
        Write-Host ('  기존 기록을 읽지 못해 사본을 남겼습니다: ' + $bak) -ForegroundColor Yellow
      } catch {
        Write-Host '  기존 기록을 읽지 못했습니다. 새 기록만 저장합니다.' -ForegroundColor Yellow
      }
    }
  }
  foreach ($m in $moved) { [void]$all.Add($m) }
  try {
    $json = ConvertTo-Json -InputObject @($all) -Depth 4
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($logPath, $json, $utf8)
  } catch {
    try {
      Set-Content -LiteralPath $logPath -Value $json -Encoding UTF8 -ErrorAction Stop
    } catch {
      Write-Host ('  기록을 저장하지 못했습니다: ' + $_.Exception.Message) -ForegroundColor Yellow
    }
  }
}

# ---------- 결과 ----------
Write-Host ''
Write-Host '  --------------------------------------------------'
Write-Host ('  완료   이동 ' + $moved.Count + '개 · 실패 ' + $failed.Count + '개 · 삭제 0개') -ForegroundColor Cyan
if ($moved.Count -gt 0) {
  Write-Host '  되돌리기: S급직장인 앱의 [되돌리기 복사]를 실행하면 원래 자리로 돌아갑니다.' -ForegroundColor Gray
  Write-Host ('  기록 파일: ' + $logPath) -ForegroundColor DarkGray
}
Write-Host ''
`;
  }

  function buildRestore() {
    return String.raw`# ================================================================
#  S급직장인 · 되돌리기
#  제작 · 상록센터 백승규
#
#  바탕화면\_정리함\_S급직장인_이동로그.json 을 읽어
#  옮겼던 파일을 원래 자리로 되돌립니다. (삭제 없음)
# ================================================================

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }

${FUNCS}

$desk = Get-DesktopPath
Write-Host ''
Write-Host '  S급직장인 · 되돌리기' -ForegroundColor Cyan
Write-Host '  --------------------------------------------------'
if (-not $desk) {
  Write-Host '  바탕화면 폴더를 찾지 못했습니다.' -ForegroundColor Red
  return
}
Write-Host ('  바탕화면  ' + $desk)

$boxPath = Join-Path $desk '_정리함'
$logPath = Join-Path $boxPath '_S급직장인_이동로그.json'

if (-not (Test-Path -LiteralPath $logPath)) {
  Write-Host ''
  Write-Host '  되돌릴 내역이 없습니다. (정리한 적이 없거나 이미 모두 되돌렸습니다)' -ForegroundColor Yellow
  return
}

$records = New-Object System.Collections.ArrayList
try {
  $records = Read-LogRecords -Path $logPath
} catch {
  Write-Host ''
  Write-Host '  기록 파일을 읽지 못했습니다. 파일이 손상되지 않았는지 확인해 주세요.' -ForegroundColor Red
  Write-Host ('  ' + $logPath) -ForegroundColor DarkGray
  return
}

$todo = New-Object System.Collections.ArrayList
$gone = 0
$bad = 0
foreach ($r in $records) {
  if ($null -eq $r) { continue }
  $movedPath = [string]$r.moved
  $origPath = [string]$r.original
  if (-not (Test-LogPath $movedPath) -or -not (Test-LogPath $origPath)) { $bad = $bad + 1; continue }
  if (Test-Path -LiteralPath $movedPath -PathType Leaf) { [void]$todo.Add($r) } else { $gone = $gone + 1 }
}

Write-Host ('  기록 ' + $records.Count + '건 · 되돌릴 파일 ' + $todo.Count + '개')
if ($gone -gt 0) {
  Write-Host ('  이미 자리를 옮긴 파일 ' + $gone + '개는 건너뜁니다.') -ForegroundColor DarkGray
}
if ($bad -gt 0) {
  Write-Host ('  읽을 수 없는 기록 ' + $bad + '건은 건너뜁니다.') -ForegroundColor DarkGray
}

if ($todo.Count -eq 0) {
  Write-Host ''
  Write-Host '  되돌릴 파일을 찾지 못했습니다. 아무 파일도 바뀌지 않았습니다.' -ForegroundColor Yellow
  return
}

foreach ($t in $todo) {
  $origPath = [string]$t.original
  if (-not (Test-LogPath $origPath)) { continue }
  $toDir = Split-Path -Parent $origPath
  Write-Host ('   ' + (Split-Path -Leaf ([string]$t.moved)) + '   ->   ' + $toDir) -ForegroundColor Gray
}

Write-Host ''
if (-not (Read-OneKey '  원래 자리로 되돌릴까요?  (Y 입력 = 되돌리기 / Enter = 취소)')) {
  Write-Host '  취소했습니다. 아무 파일도 바뀌지 않았습니다.' -ForegroundColor Yellow
  return
}

$ok = 0
$fail = 0
foreach ($r in $todo) {
  $movedPath = [string]$r.moved
  $origPath  = [string]$r.original
  if (-not (Test-LogPath $movedPath) -or -not (Test-LogPath $origPath)) {
    $fail = $fail + 1
    Write-Host ('   실패   ' + $movedPath + '   기록된 경로가 올바르지 않습니다.') -ForegroundColor Red
    continue
  }
  $origDir = Split-Path -Parent $origPath
  $origName = Split-Path -Leaf $origPath
  if (-not (Test-Path -LiteralPath $origDir -PathType Container)) {
    try { New-Item -ItemType Directory -Path $origDir -Force | Out-Null } catch { }
  }
  if (-not (Test-Path -LiteralPath $origDir -PathType Container)) {
    $fail = $fail + 1
    Write-Host ('   실패   ' + $origName + '   원래 폴더를 만들 수 없습니다.') -ForegroundColor Red
    continue
  }
  $dst = Get-FreePath -Dir $origDir -Name $origName
  if (-not $dst) {
    $fail = $fail + 1
    Write-Host ('   실패   ' + $origName + '   이름을 만들 수 없습니다.') -ForegroundColor Red
    continue
  }
  try {
    Move-Item -LiteralPath $movedPath -Destination $dst -ErrorAction Stop
    if ($dst -ne $origPath) {
      Write-Host ('   복원   ' + $origName + '   (같은 이름이 있어 ' + (Split-Path -Leaf $dst) + ' 로 저장)') -ForegroundColor Yellow
    } else {
      Write-Host ('   복원   ' + $origName) -ForegroundColor Green
    }
    $ok = $ok + 1
  } catch {
    $fail = $fail + 1
    Write-Host ('   실패   ' + $origName + '   ' + $_.Exception.Message) -ForegroundColor Red
  }
}

# ---------- 남은 기록 정리 · 빈 _정리함 폴더 정리 ----------
$remain = New-Object System.Collections.ArrayList
foreach ($r in $records) {
  if ($null -eq $r) { continue }
  $movedPath = [string]$r.moved
  if (-not $movedPath) { continue }
  if (-not (Test-LogPath $movedPath)) {
    # 확인할 수 없는 기록은 지우지 않고 그대로 남긴다.
    [void]$remain.Add($r)
    continue
  }
  if (Test-Path -LiteralPath $movedPath) { [void]$remain.Add($r) }
}

if ($remain.Count -eq 0) {
  Remove-Item -LiteralPath $logPath -Force -ErrorAction SilentlyContinue
  $subs = @(Get-ChildItem -LiteralPath $boxPath -Directory -Force)
  foreach ($d in $subs) {
    $inside = @(Get-ChildItem -LiteralPath $d.FullName -Force)
    if ($inside.Count -eq 0) { Remove-Item -LiteralPath $d.FullName -Force -ErrorAction SilentlyContinue }
  }
  $left = @(Get-ChildItem -LiteralPath $boxPath -Force)
  if ($left.Count -eq 0) { Remove-Item -LiteralPath $boxPath -Force -ErrorAction SilentlyContinue }
} else {
  try {
    $json = ConvertTo-Json -InputObject @($remain) -Depth 4
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($logPath, $json, $utf8)
  } catch { }
}

Write-Host ''
Write-Host '  --------------------------------------------------'
Write-Host ('  완료   복원 ' + $ok + '개 · 실패 ' + $fail + '개 · 삭제 0개') -ForegroundColor Cyan
Write-Host ''
`;
  }

  /* 파일 본문: PowerShell 5.1 이 한글을 제대로 읽도록 BOM 을 붙이고 줄바꿈은 CRLF 로. */
  function toFileText(text) {
    return '\ufeff' + String(text).replace(/\r?\n/g, '\r\n');
  }

  SC.psSummary = summary;
  SC.buildOrganizeScript = buildOrganize;
  SC.buildRestoreScript = buildRestore;
  SC.psToFileText = toFileText;
})();
