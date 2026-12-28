/* ══════════════════ v2.2.17 · 상황별 멘트 1초 조립기 (05 유용한 정보 > 응대 멘트) ══════════════════
   · 상황 태그 40개(① 방문·증상 18 · ② 수리·비용 16 · ③ 필수 안내 6)를 고르면
     [1 현재 상태 → 2 필수 사전 안내 → 3 진행 안내] 세 문단으로 🗣️ 말로 안내 · 💬 카톡·문자 · ✅ 완료 후 멘트를 만듭니다.
   · v2.2.88 — 고정 멘트 목록(v2.2.87 · 43장)의 핵심 내용을 조립기에도 대폭 반영했습니다(21 → 40 태그 · 상황 세트 7).
     · ① 방문·증상(18): 초기불량·증상 재현/미재현·외관 파손·침수·사설수리·폴더블 CTC + '발열'·'급방전'·'제품 고장'·
       '충전 불량'·'터치·화면'·'폴더블 힌지·필름'·'폴더블 화면 크랙'·'폴더블 멍·명점'·'카메라·소리·통화'·'단순 설정·앱'·'대기·지연'
     · ② 수리·비용(16): 무상·유상·고객과실 없음(유상) + '단기 고장(유상)'·'액정 파손(유상)'·'비용 부담 안내'·'재보증·재수리'·
       '폴더블 외관 약흔적(무상)'·'폴더블 힌지 찍힘(유상)'·'폴더블 펼침 각도·단차(유상)' + '재고·부품 발주'·'삼케플 적용'·
       '메인보드 교체(수리)'·'재현 테스트 후 연락'·'동시교체 공임 절감'·'폴더블 정밀 검사'
     · ③ 필수 안내(6): '데이터 백업·초기화'·'수리 후 계정 복원'·'폴더블 CTC·분해 전 안내'·'보호필름 재사용 불가'·'방수실링 노후화'·'삼성페이·교통카드'
   · v2.2.88 — 예전 메인보드 교체 태그를 '메인보드 교체(수리)'로 정리했습니다(메인보드까지 문제 확인 시 진행 · 데이터 백업 필수 안내 포함).
     '데이터 백업·초기화'는 엔지니어가 대신 백업해 준다는 표현을 빼고, 개인정보 보호 때문에 고객님께서 미리 직접 백업해 주셔야 한다는 안내 톤으로 바꿨습니다.
     어색한 표현은 자연스러운 현장 구어로 다듬고, 확정적 보증·무상 단정 표현은 넣지 않았습니다.
   · v2.2.17 — 같은 태그로 수리 전 두 벌(말로·카톡)에 더해 수리·점검을 마치고 기기를 드릴 때 건네는
     '완료 후 멘트'(done)를 세 번째로 넣었습니다. 문단 이름도 [수리 결과 → 인도 시 안내 → 마무리 안내]로 바뀝니다.
   · 문구는 태그마다 한 벌씩 이 파일에 고정했습니다 — 어미를 섞으면 현장 화법이 흔들립니다.
     말로는 쿠션어·공감을 살린 구어체, 문자는 같은 내용을 짧고 정중한 문어체, 완료 후는 안심·재발 안내 중심입니다.
   · 옆 창 미리보기: 🗣️ 말로 안내 ↔ 💬 카톡·문자 ↔ ✅ 완료 후 멘트 · 📌 위에 고정(다른 탭을 봐도 남음) · 🖥️ 큰 글씨 ·
     문단별 📋 한 줄 복사 · 📋 멘트 복사 · 🔄 지우기.
   · 마지막에 고른 조합·한 줄·화면만 이 기기(localStorage 'sangteol.csAsm.v1')에 남깁니다. 서버로 보내지 않습니다.
   · 기존 고정 멘트 목록(js/ment.js · 서버 자료)은 그대로 두고, 위쪽 [💬 조립기] ↔ [🗂️ 고정 멘트] 로 오갑니다. */
(function(){
  'use strict';

  var root = document.getElementById('isub-ment');
  var wrap = document.getElementById('csAsm');
  if(!root || !wrap) return;

  var groupsEl = document.getElementById('csaGroups');
  var setsEl = document.getElementById('csaSets');
  var extraEl = document.getElementById('csaExtra');
  var segEl = document.getElementById('csaSeg');
  var splitEl = document.getElementById('csaSplit');
  var winEl = document.getElementById('csaWin');
  var bodyEl = document.getElementById('csaWinBody');
  var cntEl = document.getElementById('csaCnt');
  var wcntEl = document.getElementById('csaWCnt');
  var pinBtn = document.getElementById('csaPin');
  var foldBtn = document.getElementById('csaFold');
  var copyAllBtn = document.getElementById('csaCopyAll');
  var bigBtn = document.getElementById('csaBig');
  var clearBtn = document.getElementById('csaClear');
  var KEY = 'sangteol.csAsm.v1';

  /* ── 상황 태그 — sec: 문단 번호(1 현재 상태 · 2 필수 사전 안내 · 3 진행 안내) ── */
  var GROUPS = [
    { no:'1', name:'방문·증상', hint:'방문 상황·점검에서 확인된 것' },
    { no:'2', name:'수리·비용', hint:'어떻게 진행하는지' },
    { no:'3', name:'필수 안내', hint:'미리 알려드릴 것' }
  ];
  var TAGS = [
    { g:0, k:'초기불량 문의', sec:1,
      talk:'개봉하신 지 얼마 되지 않으셔서 초기 불량 여부부터 꼼꼼하게 점검해 드렸습니다. 새 제품이라 마음이 쓰이셨을 텐데, 기본 기능부터 하나하나 직접 확인해 가며 정성껏 살펴봤습니다.',
      text:'개봉 초기 불량 여부를 확인하기 위해 기본 기능부터 하나하나 점검을 진행해 드렸습니다.',
      done:'초기 불량 점검부터 교체까지 다 마쳤습니다. 새 제품으로 받으셨으니 기본 기능 한 번씩 확인해 보시고, 쓰시다가 조금이라도 이상하면 바로 연락 주세요.' },
    { g:0, k:'증상 재현됨', sec:1,
      talk:'말씀해 주신 증상이 점검 과정에서 그대로 재현되었습니다. 고객님께서 겪으셨던 그 상황을 저희도 직접 확인한 만큼, 원인을 정확히 짚어서 확실하게 처리해 드리겠습니다.',
      text:'점검 중 말씀하신 증상이 그대로 재현되어, 원인 확인까지 함께 진행하였습니다.',
      done:'말씀하신 증상은 원인 부품 교체하고 정상 동작까지 다시 확인했습니다. 같은 증상 또 나타나면 수리 이력 남아 있으니 편하게 가져오셔도 됩니다.' },
    { g:0, k:'증상 미재현', sec:1,
      talk:'말씀해 주신 증상을 여러 조건에서 반복 테스트해 보았는데, 현재까지는 동일한 증상이 재현되지 않고 있습니다. 고객님께서 직접 겪으셨다니 저희도 그 마음을 충분히 이해하고, 증상을 확인할 수 있는 조건을 하나씩 바꿔 가며 여러 번 점검해 보았습니다. 증상이 생길 때 삼성 멤버스의 오류 보내기로 알려 주시면 이력으로 확인해 드리겠습니다.',
      text:'여러 조건에서 반복 점검을 진행하였으나, 현재까지 말씀하신 증상은 재현되지 않았습니다. 증상이 생길 때 삼성 멤버스 오류 보내기로 남겨 주시면 확인 후 안내드리겠습니다.',
      done:'여러 조건으로 점검하고 초기화까지 마쳤는데, 지금은 증상이 잡히지 않습니다. 쓰시다가 또 생기면 그때 상황만 알려 주시면 바로 확인해 드리겠습니다.' },
    { g:0, k:'외관 파손·찍힘', sec:1,
      talk:'내부 점검을 꼼꼼히 진행해 보았는데, 아쉽게도 외관 모서리 쪽에 충격에 의한 찍힘 흔적이 확인되고 있습니다. 혹시 사용하시면서 떨어뜨리셨거나 부딪히신 적이 있으신지 말씀해 주시면, 원인을 좁히는 데 많은 도움이 됩니다.',
      text:'점검 결과 외관 모서리 부분에서 충격에 의한 찍힘 흔적이 확인되었습니다.',
      done:'파손된 부분 교체 마쳤고, 교체한 자리 상태까지 확인했습니다. 충격에 약한 부분이라 케이스 하나 씌워 쓰시면 훨씬 오래 쓰실 수 있습니다.' },
    { g:0, k:'침수·수분감지', sec:1,
      talk:'내부를 열어 확인해 보니 수분 감지 라벨에 변색이 확인되었습니다. 액체가 스며든 흔적이 있는 경우에는 겉으로 보이지 않는 부분까지 부식이 진행될 수 있어서, 평소 사용에 문제가 없으셨어도 조금 더 세심하게 점검해 드리고 있습니다.',
      text:'내부 점검 결과 수분 감지 라벨 변색이 확인되어, 액체 접촉 이력이 있는 것으로 확인되었습니다.',
      done:'부식된 부분 세척하고 부품 교체까지 마쳤습니다. 다만 한 번 물이 들어간 기기는 재발할 수 있어서, 물기 있는 곳에서는 특히 조심해 주세요.' },
    { g:0, k:'사설수리 이력', sec:1,
      talk:'점검 과정에서 다른 업체에서 수리하신 이력이 확인되었습니다. 이전 작업 흔적이 있는 경우에는 그 부분까지 살펴봐야 정확한 원인을 찾을 수 있어서, 이번 점검에서 해당 부분도 꼼꼼히 확인해 드렸습니다.',
      text:'점검 중 타 업체 수리 이력이 확인되어, 해당 부분까지 함께 점검을 진행하였습니다.',
      done:'이전 작업 흔적 정리하고 필요한 부분 교체 마쳤습니다. 다른 곳에서 손댄 자리가 또 문제 되면 말씀 주세요, 거기부터 확인해 드리겠습니다.' },
    { g:0, k:'폴더블 CTC 증상', sec:1,
      talk:'폴더블 제품은 접히는 부분, 힌지와 폴딩 라인부터 정밀하게 점검해 보았습니다. 접힘부를 CTC 판정 기준으로 하나씩 확인해 보니, 외부 충격이나 이물 눌림으로 생긴 미세한 손상 흔적이 확인되고 있습니다. 접히는 구조라 겉으로는 크게 보이지 않아도 안쪽 패널까지 영향을 줄 수 있어서, 그 기준부터 하나하나 짚어서 설명드리고 진행하겠습니다.',
      text:'폴더블 접힘부(힌지·폴딩 라인)를 정밀 점검한 결과, CTC 판정 기준상 외부 충격 또는 이물 눌림으로 인한 미세 손상 흔적이 확인되었습니다.',
      done:'폴더블 접힘부와 힌지 동작, 페침·접힘 때 화면 출력까지 모두 정상인 것 확인하고 수리 마쳤습니다. 앞으로 힌지 주변에 이물이 들어가거나 눌리지 않도록만 조심해서 써 주세요.' },
    { g:0, k:'발열', sec:1,
      talk:'기기가 뜨거워지셔서 걱정되셨겠습니다. 고속충전을 하거나 영상·게임을 오래 볼 때, 업데이트 직후, 백그라운드 앱이 많을 때, 신호가 약한 곳에서는 열이 정상적으로 오를 수 있습니다. 충전기를 잠시 빼고 케이스를 벗긴 채 두시고, 절전 모드와 불필요한 앱 정리, 정품 충전기 사용을 해 보세요. 아무것도 안 했는데도 계속 뜨겁거나 배터리가 부풀거나 충전 단자가 뜨거우면 사용을 멈추고 전원을 끈 채 점검받으세요.',
      text:'고속충전·영상·게임·업데이트 직후·신호가 약한 곳에서는 열이 정상적으로 오를 수 있습니다. 충전기를 잠시 빼고 케이스를 벗긴 채 두시고, 절전 모드와 불필요한 앱 정리, 정품 충전기를 써 보세요. 대기 중에도 계속 뜨겁거나 배터리가 부풀거나 충전 단자가 뜨거우면 충전을 멈추고 전원을 끈 채 점검받으시길 권해 드립니다.',
      done:'발열 점검과 내부 확인 마쳤습니다. 고속충전이나 영상 시청처럼 전기를 많이 쓰실 때는 케이스를 벗기고 서늘한 곳에 잠시 두시면 열이 대부분 내려갑니다. 계속 뜨겁거나 배터리가 부푼 느낌이 들면 연락 주세요.' },
    { g:0, k:'급방전', sec:1,
      talk:'전에는 하루 버텼는데 요즘 배터리가 훅 줄어 걱정되셨겠습니다. 배터리 노화, 화면 밝기나 주사율, 신호가 약한 곳에서 통신을 잡는 일, 업데이트 직후 최적화, 백그라운드 앱이 전기를 많이 씁니다. 화면 밝기를 낮추고 불필요한 앱을 정리해 보시고, 설정 → 디바이스 케어 → 배터리에서 전기를 많이 쓰는 앱을 확인해 백그라운드 사용을 제한해 보세요. 배터리 상태가 ‘나쁨’이거나 충전 후 금방 꺼지면 점검 후 교체를 검토해 드리겠습니다.',
      text:'배터리 노화, 화면 밝기·주사율, 신호가 약한 곳, 업데이트 직후 최적화, 백그라운드 앱이 주요 원인일 수 있습니다. 설정 → 디바이스 케어 → 배터리에서 소모 앱을 확인해 백그라운드 사용을 제한해 보시고, 배터리 상태가 ‘나쁨’이거나 충전 후 금방 꺼지면 교체를 검토해 드리겠습니다.',
      done:'급방전 원인 확인하고 배터리 상태까지 점검 마쳤습니다. 평소에는 화면 밝기를 낮추고 안 쓰는 앱의 백그라운드 사용을 제한해 주시면 도움이 됩니다. 충전 후 금방 꺼지거나 다시 빨리 닳으면 편하게 가져와 주세요.' },
    { g:0, k:'제품 고장', sec:1,
      talk:'제품에 고장이 생기셔서 많이 놀라셨겠습니다. 말씀해 주신 증상부터 시작해서 제품 전체를 꼼꼼하게 점검해 보고, 어느 부분이 왜 문제가 됐는지 원인부터 정확하게 찾아보겠습니다. 점검 결과에 따라 수리로 해결이 되는지, 어떤 부품을 교체해야 하는지 필요한 비용과 기간까지 하나씩 설명드리고 진행하겠습니다.',
      text:'제품 고장으로 접수되어 말씀하신 증상부터 점검을 진행하였으며, 원인 확인 후 수리 방법과 예상 비용·기간을 안내드리겠습니다.',
      done:'제품 점검과 수리까지 마치고 정상 동작을 확인했습니다. 같은 증상이 다시 나타나면 수리 이력이 남아 있으니 편하게 가져와 주세요.' },
    { g:0, k:'충전 불량', sec:1,
      talk:'충전이 잘 안 되거나 느려서 불편하셨겠습니다. 말씀하신 증상부터 확인해서 충전기와 케이블, 충전 단자 상태를 하나씩 바꿔 가며 어디에서 문제가 생기는지 점검해 보겠습니다. 충전 단자 이물이나 케이블 문제처럼 간단히 해결되는 경우도 있으니, 원인을 정확히 확인한 뒤 수리 필요 여부와 비용까지 안내드리겠습니다.',
      text:'충전 불량으로 접수되어 충전기·케이블·충전 단자 상태를 순서대로 점검하고 있습니다. 원인 확인 후 수리 필요 여부와 예상 비용을 안내드리겠습니다.',
      done:'충전 점검과 수리까지 마치고 정상 충전되는 것 확인했습니다. 집에서 쓰시는 충전기와 케이블로도 한 번 확인해 보시고, 다시 충전이 안 되면 바로 연락 주세요.' },
    { g:0, k:'터치·화면', sec:1,
      talk:'터치가 안 되거나 화면에 이상이 생겨서 쓰시기에 많이 불편하셨겠습니다. 화면과 터치 상태를 꼼꼼히 점검해서, 터치 불량인지 화면 표시 문제인지 원인부터 정확히 확인해 보겠습니다. 점검 결과에 따라 수리 방법과 예상 비용, 기간까지 하나씩 안내드리고 진행하겠습니다.',
      text:'터치·화면 이상으로 접수되어 화면과 터치 상태를 정밀 점검하였으며, 원인 확인 후 수리 방법과 예상 비용을 안내드리겠습니다.',
      done:'화면과 터치 점검·수리까지 마치고 정상 동작 확인했습니다. 쓰시다가 같은 증상이 다시 나타나면 수리 이력이 남아 있으니 편하게 가져와 주세요.' },
    { g:0, k:'폴더블 힌지·필름', sec:1,
      talk:'접히는 부분이 걸리거나 끝까지 펴지지 않아서 불편하셨겠습니다. 먼저 경첩 쪽에 시중 필름을 붙여 쓰고 계신지 확인해 보고, 붙어 있다면 동의받은 뒤 떼어내고 다시 펴지는지 확인하겠습니다. 경첩 안쪽 먼지막이 빠져서 걸리는 경우에는 수리 기준에 따라 안내드리고, 상태를 직접 보여 드리면서 설명해 드리겠습니다.',
      text:'펼침 불량·걸림 증상으로 접수되어 경첩부 필름 부착 여부와 내부 먼지막 이탈 여부를 확인합니다. 확인 결과에 따라 수리 대상과 비용을 안내드리겠습니다.',
      done:'힌지와 접힘 동작 점검·수리까지 마치고 180도까지 부드럽게 펴지는 것 확인했습니다. 접히는 자리에 이물이나 손톱이 닿지 않게 써 주세요.' },
    { g:0, k:'폴더블 화면 크랙', sec:1,
      talk:'접히는 부분 화면에 금이 가셔서 놀라셨겠습니다. 점검해 보니 외관이나 화면에 찍힘·눌림 흔적 없이 접히는 부분의 화면에만 금이 간 것으로 확인되었습니다. 이런 경우에는 수리 기준상 무상 수리 대상으로 안내드릴 수 있고, 아주 얇은 유리라 수리 후에는 보호필름을 꼭 붙여 쓰시길 권해 드립니다.',
      text:'접힘부 화면 크랙으로 접수되어 외관·화면 손상 흔적을 확인한 결과, 흔적 없이 접힘부 화면에만 크랙이 확인되었습니다. 수리 기준상 무상 수리 대상으로 안내드리며, 수리 후 보호필름 부착을 부탁드립니다.',
      done:'접힘부 화면 교체까지 마치고 펼침·접힘 때 화면 출력까지 정상 확인했습니다. 이 부분은 아주 얇은 유리라 보호필름을 꼭 붙이시고, 접히는 자리에 힘이 닿지 않게 써 주세요.' },
    { g:0, k:'폴더블 멍·명점', sec:1,
      talk:'화면에 멍이나 밝은 점, 점 빠짐이 생겨서 쓰시기에 불편하셨겠습니다. 증상이 생긴 바로 그 자리 안쪽을 확인해 보니 눌림이나 긁힌 흔적이 보이고 있습니다. 이 경우에는 화면에 직접 힘이 가해진 부분으로 보고 유상 수리로 안내드리고 있으니, 어느 부위에 흔적이 있는지 함께 보여 드리면서 설명해 드리겠습니다.',
      text:'화면의 멍·밝은 점·점 빠짐 증상 부위를 확인한 결과, 해당 위치에 눌림·긁힘 흔적이 확인되어 유상 수리로 안내드립니다.',
      done:'화면 교체까지 마치고 표시 상태를 직접 확인했습니다. 그 부분에 힘이 가해지지 않도록 모서리를 감싸는 케이스를 씌워 쓰시면 도움이 됩니다.' },
    { g:0, k:'카메라·소리·통화', sec:1,
      talk:'카메라나 소리, 통화에 불편이 있으셔서 많이 답답하셨겠습니다. 카메라 렌즈와 모듈, 스피커와 마이크를 하나씩 점검해서 어느 부분이 원인인지 확인해 보겠습니다. 설정이나 소프트웨어 문제일 수도 있으니 기본 점검부터 차근차근 확인하고, 수리가 필요하면 방법과 비용까지 안내드리겠습니다.',
      text:'카메라·소리·통화 증상으로 접수되어 카메라 모듈, 스피커·마이크 상태를 점검하였습니다. 원인 확인 후 수리 방법과 예상 비용을 안내드리겠습니다.',
      done:'카메라와 소리·통화 점검·수리까지 마치고 정상 동작 확인했습니다. 통화나 촬영해 보시고 이상이 있으면 바로 연락 주세요.' },
    { g:0, k:'단순 설정·앱', sec:1,
      talk:'고장이 아니라 설정이나 앱 문제일 수도 있어서, 먼저 소프트웨어부터 차근차근 확인해 보겠습니다. 앱 오류나 설정이 꼬인 경우에는 초기화 없이 간단히 해결되는 경우도 있으니, 어떤 증상인지 말씀해 주시면 하나씩 맞춰서 안내드리겠습니다.',
      text:'설정·앱 오류 가능성부터 확인하겠습니다. 소프트웨어 점검으로 해결되면 바로 안내드리고, 수리가 필요하면 추가로 안내드리겠습니다.',
      done:'설정과 앱 상태를 확인해서 정상 동작하는 것까지 봤습니다. 같은 증상이 또 생기면 어떤 앱에서 그런지 알려 주시면 바로 확인해 드리겠습니다.' },
    { g:0, k:'대기·지연', sec:1,
      talk:'오래 기다리시게 해서 죄송합니다. 지금 방문이 겹쳐 수리 순서가 조금 밀려 있는 상태입니다. 시작까지 걸리는 시간과 순서를 바로 말씀드리고, 시작할 때와 마칠 때도 놓치지 않고 알려드리겠습니다.',
      text:'대기 시간이 길어져 불편을 드려 죄송합니다. 현재 수리 순서와 예상 대기 시간을 안내드리며, 수리 시작과 완료 시점에 바로 연락드리겠습니다.',
      done:'기다리시게 해서 정말 죄송했습니다. 수리와 점검 모두 마쳤으니 천천히 확인해 보시고, 궁금하신 점 있으면 편하게 말씀해 주세요.' },

    { g:1, k:'무상 보증 적용', sec:1,
      talk:'확인해 보니 보증 기간이 남아 있는 제품이라, 이상이 확인될 경우 무상 수리 대상으로 지원받으실 수 있으니 걱정하지 않으셔도 됩니다.',
      text:'보증 기간 내 제품으로 확인되어 무상 수리 대상에 해당됩니다.',
      done:'무상으로 수리 마쳤습니다. 비용은 하나도 안 나왔으니 걱정 안 하셔도 되고, 보증 기간 남아 있는 동안 또 이상 생기면 그대로 오시면 됩니다.' },
    { g:1, k:'유상 수리 안내', sec:1,
      talk:'참고로 보증 기간이 지난 경우나 손상 흔적이 확인되는 경우에는 규정상 무상 처리가 어려워, 부득이하게 유상 수리로 진행해야 하는 점 너른 양해 부탁드립니다. 교체한 부품에는 1년 재보증이 적용되고, 진행 전에 예상 비용과 항목을 하나씩 설명드리고 시작하겠습니다.',
      text:'무상 보증 적용이 어려운 사유가 확인되어 유상 수리로 진행 안내드리며, 교체 부품에는 1년 재보증이 적용됩니다. 진행 전 예상 비용을 상세히 안내드리겠습니다.',
      done:'안내드린 비용 그대로 진행해서 수리 마쳤습니다. 금액 더 붙은 건 없으니 영수증 한번 확인해 주시고, 같은 부분 또 이상하면 연락 주세요.' },
    { g:1, k:'고객과실 없음(유상)', sec:1,
      talk:'이번 건은 점검해 보니 고객님께서 쓰시면서 생긴 흠집이나 눌림, 물이 들어간 흔적은 전혀 없으셨어요. 다만 제품 보증 기간이 지나서 본사 보증 규정상 아쉽게도 유상 수리로 분류가 되는 상황입니다. 고객님 잘못이 아니신데 비용이 나와서 마음이 쓰이지만, 불필요한 부품 교체 없이 꼭 필요한 부분만 최소 비용으로 정확하게 수리해 드리겠습니다.',
      text:'점검 결과 외관 흠집·눌림·침수 등 고객님 과실로 볼 수 있는 부분은 확인되지 않았습니다. 다만 제품 보증 기간이 만료되어 보증 규정상 유상 수리로 진행되는 점 양해 부탁드립니다. 불필요한 부품 교체 없이 꼭 필요한 부분만 최소 비용으로 정확히 수리될 수 있도록 상세히 안내드리겠습니다.',
      done:'최소 비용으로 꼭 필요한 부분만 수리 마쳤습니다. 고객님 과실로 생긴 문제가 아니었던 만큼, 같은 증상이 다시 나오면 수리 보증 기간 안에서 바로 봐 드리겠습니다.' },
    { g:1, k:'단기 고장(유상)', sec:1,
      talk:'구입하신 지 얼마 되지 않았는데 증상이 생겨 많이 불편하셨겠습니다. 확인해 보니 품질보증기간이 지나서 아쉽게도 유상으로 안내드리게 되었습니다. 구매일과 구매처를 알려 주시면 무상 적용이 가능한 부분이 있는지 다시 확인해 드리고, 판매처의 반품·교환 기준에 해당하는지도 함께 확인해 드리겠습니다.',
      text:'구입 후 얼마 되지 않은 제품이지만 품질보증기간이 지나 유상 수리로 안내드립니다. 구매일·구매처를 알려 주시면 무상 적용 가능 여부와 판매처 반품·교환 기준 해당 여부를 함께 확인해 드리겠습니다.',
      done:'안내드린 대로 수리 마치고 정상 동작 확인했습니다. 교체한 부품에는 1년 재보증이 적용되니 같은 증상이 다시 생기면 바로 연락 주세요.' },
    { g:1, k:'액정 파손(유상)', sec:1,
      talk:'쓰시다가 액정이 깨지면 정말 속상하신 마음 충분히 공감합니다. 휴대폰은 들고 다니며 쓰는 제품이라 외부 충격에 파손이 생길 수 있는데, 현재 제품 상태 기준으로 액정 파손이 확인되어 유상 수리로 안내드리고 있습니다. 액정 전체를 바꾸지 않고 단품으로 수리할 수 있는 방법이 있는지 비용을 줄여 드리고, 교체한 부품에는 1년 재보증이 적용됩니다.',
      text:'현재 제품 상태 기준으로 액정 파손이 확인되어 유상 수리로 안내드립니다. 액정 전체 교체 대신 단품 수리로 비용을 줄일 수 있는지 확인해 드리며, 교체 부품에는 1년 재보증이 적용됩니다.',
      done:'액정 교체 깔끔하게 마치고 터치·화면 표시까지 확인했습니다. 모서리까지 감싸는 케이스를 씌워 쓰시면 충격에 조금 더 안전합니다.' },
    { g:1, k:'비용 부담 안내', sec:1,
      talk:'수리받으시려고 알아보셨는데 비용이 부담되시는 마음 충분히 이해합니다. 안내드린 금액은 부품값과 공임이 함께 포함된 금액이라 임의로 조정해 드리기는 어렵습니다. 대신 꼭 필요한 부품만 교체하는 방법, 동시교체로 공임을 한 번만 내는 방법, 삼성케어플러스나 카드 청구할인까지 함께 비교해서 가장 적게 나오는 쪽으로 다시 정리해 드리겠습니다.',
      text:'안내드린 금액은 부품값과 공임이 포함된 금액입니다. 필요한 부분만 진행하거나 동시교체로 공임을 줄이는 방법, 삼성케어플러스 적용 등 가능한 방법을 함께 비교해 다시 안내드리겠습니다.',
      done:'안내드린 범위와 비용 그대로 진행해 수리 마쳤습니다. 최소 비용으로 정리해 드렸으니 영수증 금액 한 번 확인해 주세요.' },
    { g:1, k:'재보증·재수리', sec:1,
      talk:'같은 증상으로 다시 찾아 주시게 해서 불편을 드려 죄송합니다. 품질보증기간 안에 같은 증상이 다시 생긴 경우에는 재수리로 진행해 드리고, 유상으로 교체한 부품은 1년 재보증이 적용되어 그 기간 안에 같은 부품 때문에 생긴 증상도 다시 봐 드립니다. 이번에는 지난 수리 이력까지 확인해서 원인을 다시 점검하고, 수리 후에도 증상이 이어지면 바로 연락 주시면 우선으로 확인해 드리겠습니다.',
      text:'재수리 안내드립니다. 품질보증기간 내 동일 증상과 유상 교체 부품의 1년 재보증 기간 내 동일 부품 증상은 재수리로 진행합니다. 지난 수리 이력을 확인해 원인을 점검하고 결과를 안내드리겠습니다.',
      done:'재점검과 재수리까지 마치고 같은 증상이 나타나지 않는 것 확인했습니다. 쓰시다가 또 같은 증상이 생기면 수리 이력을 말씀해 주시면 바로 확인해 드리겠습니다.' },
    { g:1, k:'폴더블 외관 약흔적(무상)', sec:1,
      talk:'외관에 아주 작은 흔적이 보이긴 하지만, 점검 결과 그 정도의 흔적이 화면 증상으로 이어졌다고 보기에는 무리라고 판단되었습니다. 충격의 정도와 증상의 연관성이 낮아 수리 기준상 무상으로 처리해 드릴 수 있는 건으로 안내드립니다. 외관 흔적 부위는 확대한 사진으로 함께 보여 드리면서 설명해 드리겠습니다.',
      text:'외관 흔적이 아주 미세한 수준으로 확인되어 화면 증상과의 연관성이 낮다고 판단되었습니다. 수리 기준상 무상 수리 대상으로 안내드리며, 진행 전 수리 내용을 다시 안내해 드립니다.',
      done:'수리 마치고 화면 상태까지 확인했습니다. 외관 흔적은 사용하시면서 생길 수 있는 부분이니, 케이스를 씌워 쓰시길 권해 드립니다.' },
    { g:1, k:'폴더블 힌지 찍힘(유상)', sec:1,
      talk:'접히는 부분 화면에 멍이 생기고 펜 입력도 일부 안 되셔서 걱정 많으셨겠습니다. 점검해 보니 경첩 부분에 충격으로 생긴 찍힘이 뚜렷하게 확인됩니다. 경첩이 살짝 휘면서 안쪽 보호판이 화면 안쪽 면을 누르게 되고, 그 영향으로 멍과 펜 입력 불량이 생길 수 있어 이번 건은 외부 충격에 의한 손상으로 보아 유상 수리로 안내드립니다. 예상 비용과 수리 범위를 하나씩 설명해 드리겠습니다.',
      text:'경첩 부분 충격 흔적이 확인되어, 그 충격으로 화면 멍과 펜 입력 불량이 생긴 것으로 판단됩니다. 외부 충격에 의한 손상으로 유상 수리 대상이며 예상 비용을 안내드리겠습니다.',
      done:'화면과 힌지 수리까지 마치고 펜 입력과 접힘 동작 확인했습니다. 경첩 부분은 충격에 약하니 떨어뜨리지 않도록 조심해서 써 주세요.' },
    { g:1, k:'폴더블 펼침 각도·단차(유상)', sec:1,
      talk:'펴지는 각도가 이상하거나 단차가 보여서 불편하셨겠습니다. 확인해 보니 경첩 쪽 금속 부분이 살짝 꺼져 있거나, 같은 기기에서 두 군데 이상 충격 흔적이 확인됩니다. 이런 경우에는 낙하처럼 큰 충격으로 생긴 손상으로 판단하게 되어, 아쉽지만 유상 수리로 안내드립니다. 어느 부위에 흔적이 있는지 직접 보여 드리면서 설명해 드리겠습니다.',
      text:'경첩부 금속 변형 또는 두 곳 이상의 손상 흔적이 확인되어 유상 수리로 안내드립니다. 진행 전 예상 비용과 수리 범위를 안내드리겠습니다.',
      done:'힌지부 교체·수리까지 마치고 펴짐 각도와 단차가 정상인 것 확인했습니다. 앞으로 접힘부에 충격이 가지 않게 써 주세요.' },
    { g:1, k:'재고·부품 발주', sec:3,
      talk:'확인해 보니 해당 부품이 지금 센터에 재고가 없어 오늘 바로 수리는 어렵습니다. 오늘 본사로 자재 발주를 넣어 둘게요. 부품은 보통 1~2영업일 안에 들어오고, 입고되는 대로 연락드려 수리 일정을 잡아 드리겠습니다. 가까운 다른 센터에 재고가 있으면 그곳으로 안내드리거나, 택배로 보내 수리받으시는 방법도 있으니 편하신 쪽으로 말씀해 주세요.',
      text:'해당 부품 재고가 소진되어 금일 본사로 자재 발주를 접수해 두었습니다. 보통 1~2영업일 내 입고되며, 입고 후 연락드려 수리 일정을 안내드리겠습니다. 타 센터 방문 또는 택배 접수도 가능합니다.',
      done:'기다리시던 부품 들어와서 교체까지 끝냈습니다. 오래 기다리시게 해서 죄송했고, 이제 정상 동작 직접 확인해 보세요.' },
    { g:1, k:'삼케플 적용', sec:3,
      talk:'다행히 삼성케어플러스로 접수 가능한 건으로 확인되었습니다. 자기부담금 부분만 정확하게 확인해서 안내드리고, 고객님 부담이 최소화될 수 있도록 진행해 드리겠습니다.',
      text:'삼성케어플러스 접수 가능 건으로 확인되어, 자기부담금 확인 후 수리를 진행하겠습니다.',
      done:'삼성케어플러스로 접수해서 자기부담금만 내시고 수리 마쳤습니다. 처리 내역은 문자로도 확인하실 수 있습니다.' },
    { g:1, k:'메인보드 교체(수리)', sec:3,
      talk:'점검해 보니 메인보드까지 문제가 확인되어, 이번 건은 메인보드 교체(수리)로 진행해 드리겠습니다. 수리 과정에서 데이터가 초기화될 수 있으니 사진과 연락처 같은 중요한 데이터는 미리 직접 백업해 주셔야 합니다. 작업이 끝난 뒤에는 기본 기능부터 상태까지 하나하나 확인해서, 고객님께서 직접 확인하실 수 있도록 준비해 두겠습니다.',
      text:'메인보드까지 문제가 확인되어 메인보드 교체(수리)로 진행합니다. 수리 과정에서 데이터가 초기화될 수 있으니 중요한 데이터는 사전에 고객님께서 직접 백업해 주셔야 합니다. 작업 후 기능 점검까지 완료하여 안내드리겠습니다.',
      done:'메인보드 교체(수리) 마치고 기본 기능부터 하나씩 다 확인했습니다. 미리 백업해 두신 데이터를 다시 넣어 보시고, 쓰시다가 이상 있으면 바로 연락 주세요.' },
    { g:1, k:'재현 테스트 후 연락', sec:3,
      talk:'고객님께서 불편을 겪으신 만큼, 오늘 안으로는 평소 사용 패턴까지 고려해서 재현 테스트를 한 번 더 이어가 보겠습니다. 정확한 경과는 문자로 다시 안내드리겠습니다.',
      text:'추가 재현 테스트를 이어서 진행한 후, 결과를 문자로 안내드리겠습니다.',
      done:'추가 재현 테스트까지 마쳤는데 지금은 정상 동작입니다. 혹시 또 그런 일 생기면 언제든 연락 주세요.' },
    { g:1, k:'동시교체 공임 절감', sec:3,
      talk:'지금 한 부품만 교체하시면 나중에 다른 부품을 따로 하실 때 공임이 한 번 더 들어갑니다. 두 부품을 함께 교체하시면 분해·조립 공임이 한 번만 적용되어 전체 비용이 더 적게 나옵니다. 지금 다른 부품 상태도 함께 점검해서, 어느 쪽이 유리한지 비교해 보시고 정하실 수 있게 안내드리겠습니다.',
      text:'두 개 이상의 부품을 함께 교체하시면 공임이 한 번만 적용되어 따로 진행하실 때보다 총 비용이 낮아집니다. 함께 점검 후 가장 적은 비용으로 견적을 정리해 드리겠습니다.',
      done:'함께 교체하신 부품 모두 정상 동작 확인했습니다. 한 번에 작업해서 공임도 절약됐고, 추가 비용은 없으니 영수증 한 번 확인해 주세요.' },
    { g:1, k:'폴더블 정밀 검사', sec:3,
      talk:'접히는 부분 화면에 아주 미세한 들뜸이 있는지 정확하게 확인하기 위해 전용 검사 틀로 검사해 드리겠습니다. 검사 중에 틀이 눌리면 결과가 달라질 수 있어서 기기는 건드리지 마시고 잠시만 기다려 주세요. 검사 결과가 나오면 바로 말씀드리겠습니다.',
      text:'접힘부 화면의 미세한 들뜸을 정확히 판정하기 위해 전용 검사 틀로 정밀 검사를 진행합니다. 검사 중에는 기기를 건드리지 마시고 잠시 대기해 주시면 결과를 안내드리겠습니다.',
      done:'전용 검사 틀로 정밀 검사까지 마쳤고 결과 안내드린 대로 조치했습니다. 화면 상태를 직접 확인해 보시고 이상 있으면 말씀해 주세요.' },

    { g:2, k:'데이터 백업·초기화', sec:2,
      talk:'정밀 점검이나 초기화, 수리 과정에서 데이터가 삭제될 수 있어서, 사진과 연락처 같은 중요한 데이터는 고객님께서 미리 직접 백업해 주셔야 합니다. 개인정보 보호를 위해 센터에서 데이터를 열어 보거나 보관할 수 없어서, 백업은 스마트 스위치나 삼성 클라우드, 구글 계정 등을 이용해 미리 해 주셔야 합니다. 초기화 전에 꼭 한 번 챙겨 주시길 안내드립니다.',
      text:'정밀 점검·초기화·수리 과정에서 데이터가 삭제될 수 있습니다. 개인정보 보호를 위해 센터에서 데이터를 열람·보관할 수 없어, 사진·연락처 등 중요한 데이터는 스마트 스위치·삼성 클라우드·구글 계정 등을 이용해 고객님께서 미리 직접 백업해 주시길 안내드립니다.',
      done:'초기화까지 마쳤으니 사진·연락처는 미리 백업해 두신 계정에서 다시 불러오시면 됩니다. 백업해 두신 자료가 그대로 남아 있는지 한 번 확인해 보시길 바랍니다.' },
    { g:2, k:'수리 후 계정 복원', sec:2,
      talk:'수리가 끝나면 초기화된 상태로 기기를 드리고, 전원을 켜면 처음 설정 화면이 나옵니다. 그때 이전에 쓰시던 구글 계정으로 로그인하시면 백업해 두신 사진과 연락처가 그대로 돌아옵니다. 계정 비밀번호가 기억나지 않으시면 수령 전에 미리 확인해 두시는 게 좋습니다.',
      text:'수리 완료 후 초기화된 상태로 전달드리며, 초기 설정에서 이전에 사용하시던 구글 계정으로 로그인하시면 백업된 사진·연락처를 복원하실 수 있습니다. 계정 비밀번호를 미리 확인해 주세요.',
      done:'초기화된 상태로 드렸으니 이전에 쓰시던 계정으로 로그인해 보세요. 사진·연락처가 그대로 돌아오는지 확인해 보시고, 막히면 말씀해 주세요.' },
    { g:2, k:'폴더블 CTC·분해 전 안내', sec:2,
      talk:'접히는 부분에서 검사상 이상이 잡혔고 화면에도 함께 증상이 보여서, 원인을 정확히 확인하려면 내부를 열어 봐야 하는 상황입니다. 미리 말씀드리면, 열었을 때 사용 중 생긴 흔적으로 내부 손상이 확인되는 경우에는 유상 수리로 안내될 수 있습니다. 분해 전에 이 점을 먼저 말씀드리고, 확인되는 대로 결과와 비용을 다시 안내드리겠습니다.',
      text:'접힘부 검사 이상과 화면 증상이 함께 확인되어 분해 점검이 필요합니다. 분해 후 사용 흔적에 의한 내부 손상이 확인되면 유상 수리로 진행될 수 있는 점 미리 안내드립니다.',
      done:'분해 점검과 수리까지 마치고 화면·접힘 동작을 확인했습니다. 분해 전에 안내드린 대로 추가된 비용은 없으니 직접 확인해 보세요.' },
    { g:2, k:'보호필름 재사용 불가', sec:2,
      talk:'그리고 액정 부품이 전면 프레임과 일체형으로 통째 교체되는 구조라, 기존에 붙여 두신 보호필름은 작업 과정에서 떼어내면 다시 붙이기가 어렵습니다. 수리 전에 이 부분 미리 안내드리오니 참고 부탁드립니다.',
      text:'액정이 전면 프레임과 일체형으로 교체되어 기존 보호필름은 재사용이 어렵습니다. 수리 전 미리 안내드립니다.',
      done:'액정 교체 깔끔하게 마쳤습니다. 기존 필름은 재사용이 어려워 새로 붙이셔야 하는데, 필요하시면 말씀만 주세요.' },
    { g:2, k:'방수실링 노후화', sec:2,
      talk:'수리 과정에서 방수 실링이 한 번 열리게 되면 이후에는 방수 성능이 100% 보장되기 어렵습니다. 물이 닿는 환경에서 사용하실 때는 조금 주의해 주시기를 미리 부탁드립니다.',
      text:'수리로 방수 실링이 개방되어 이후 방수 성능은 보장되지 않습니다. 사용하실 때 주의를 부탁드립니다.',
      done:'수리 마쳤고 방수 실링도 새로 조립했습니다. 다만 수리한 기기는 생활 방수 정도로만 생각해 주시고, 물에 오래 담그는 건 피해 주세요.' },
    { g:2, k:'삼성페이·교통카드', sec:2,
      talk:'그리고 삼성페이와 교통카드는 초기화 이후에 다시 등록해 주셔야 합니다. 등록 방법은 기기 받으실 때 다시 안내드리겠습니다.',
      text:'초기화 후 삼성페이·교통카드는 재등록이 필요합니다. 센터에서 수령하실 때 함께 안내드리겠습니다.',
      done:'수리 마치고 초기화까지 끝났으니 삼성페이랑 교통카드는 다시 등록해 주셔야 합니다. 등록 방법은 지금 다시 안내드리겠습니다.' },
  ];
  var SEC = {
    talk: ['현재 상태 설명', '필수 사전 안내', '진행 안내'],
    text: ['현재 상태 설명', '필수 사전 안내', '진행 안내'],
    done: ['수리 결과', '인도 시 안내', '마무리 안내']
  };
  var EXTRA_SEC = '추가 안내';

  var SETS = [
    { t:'유상 액정 교체', s:'찍힘 · 유상 · 필름 · 부품 발주', k:['외관 파손·찍힘','유상 수리 안내','보호필름 재사용 불가','재고·부품 발주'] },
    { t:'증상재현·과실없음 유상', s:'재현 · 과실없음 · 유상 · 백업', k:['증상 재현됨','고객과실 없음(유상)','데이터 백업·초기화'] },
    { t:'초기불량·무상', s:'초기 점검 · 무상 · 백업', k:['초기불량 문의','무상 보증 적용','데이터 백업·초기화'] },
    { t:'자재 대기 안내', s:'재현 · 유상 · 발주', k:['증상 재현됨','유상 수리 안내','재고·부품 발주'] },
    { t:'침수 유상 안내', s:'침수 · 유상 · 실링 · 백업', k:['침수·수분감지','유상 수리 안내','방수실링 노후화','데이터 백업·초기화'] },
    { t:'메인보드 교체(수리)', s:'재현 · 메인보드 · 백업', k:['증상 재현됨','데이터 백업·초기화','메인보드 교체(수리)'] },
    { t:'폴더블 화면 크랙', s:'크랙 · 무상 · 필름', k:['폴더블 화면 크랙','무상 보증 적용','보호필름 재사용 불가'] }
  ];

  var picked = {};        /* 고른 태그 — {태그이름: true} */
  var voice = 'talk';     /* talk 말로 안내 · text 카톡·문자 · done 완료 후 멘트 */
  var big = false;        /* 큰 글씨 */
  var folded = false;     /* 미리보기 접기 */
  var pinned = false;     /* 위에 고정 */
  var mode = 'asm';       /* asm 조립기 · list 고정 멘트 목록 */
  var savedParent = null, savedNext = null;
  var rows = [];          /* 지금 만든 문단들 — 복사에 그대로 씁니다 */

  /* ── 작은 도구 ─────────────────────────────────────────────────── */
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  function tagOf(k){
    for(var i = 0; i < TAGS.length; i++) if(TAGS[i].k === k) return TAGS[i];
    return null;
  }
  function toast(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t.__csaT);
    t.__csaT = setTimeout(function(){ t.classList.remove('show'); }, 1700);
  }
  function copyText(v, done){
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(v).then(done, function(){ fallback(); });
      return;
    }
    fallback();
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = v;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try{ ok = document.execCommand('copy'); }catch(e){ ok = false; }
      document.body.removeChild(ta);
      if(ok) done();
      else toast('복사가 막혔어요 — 길게 눌러 복사해 주세요');
    }
  }
  function flash(btn, txt, back){
    var old = btn.getAttribute('data-old');
    if(!old){ btn.setAttribute('data-old', btn.textContent); }
    btn.textContent = txt;
    btn.classList.add('ok');
    clearTimeout(btn.__csaF);
    btn.__csaF = setTimeout(function(){
      btn.textContent = back || btn.getAttribute('data-old') || old;
      btn.classList.remove('ok');
    }, 1200);
  }

  /* ── 저장 · 복원 (이 기기에서만) ──────────────────────────────── */
  function save(){
    try{
      var keys = [];
      for(var i = 0; i < TAGS.length; i++) if(picked[TAGS[i].k]) keys.push(TAGS[i].k);
      localStorage.setItem(KEY, JSON.stringify({
        v: 1, tags: keys, voice: voice, extra: extraEl ? extraEl.value : '', mode: mode
      }));
    }catch(e){}
  }
  function load(){
    var d = null;
    try{ d = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){ d = null; }
    if(!d || typeof d !== 'object') return;
    if(Object.prototype.toString.call(d.tags) === '[object Array]'){
      for(var i = 0; i < d.tags.length; i++) if(tagOf(d.tags[i])) picked[d.tags[i]] = true;
    }
    if(d.voice === 'text' || d.voice === 'done') voice = d.voice;
    if(typeof d.extra === 'string' && extraEl) extraEl.value = d.extra.slice(0, 80);
    mode = (d.mode === 'list') ? 'list' : 'asm';
  }

  /* ── 화면 만들기 ──────────────────────────────────────────────── */
  function buildGroups(){
    if(!groupsEl) return;
    var html = '', i, j;
    for(i = 0; i < GROUPS.length; i++){
      var mine = [];
      for(j = 0; j < TAGS.length; j++) if(TAGS[j].g === i) mine.push(TAGS[j]);
      html += '<div class="csa-g"><div class="csa-g-h"><b>' + GROUPS[i].no + '</b>' + esc(GROUPS[i].name) +
              '<i>' + esc(GROUPS[i].hint) + '</i><span class="csa-g-n" data-n="' + i + '"></span></div>' +
              '<div class="csa-chips">';
      for(j = 0; j < mine.length; j++){
        html += '<button class="csa-chip" type="button" data-k="' + esc(mine[j].k) + '" aria-pressed="false">' +
                '<span class="br" aria-hidden="true">[</span>' + esc(mine[j].k) +
                '<span class="br" aria-hidden="true">]</span></button>';
      }
      html += '</div></div>';
    }
    groupsEl.innerHTML = html;
  }

  function paintChips(){
    var i, n = 0, per = [0, 0, 0];
    var chips = groupsEl ? groupsEl.querySelectorAll('.csa-chip') : [];
    for(i = 0; i < chips.length; i++){
      var k = chips[i].getAttribute('data-k');
      var on = !!picked[k];
      chips[i].classList.toggle('on', on);
      chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      if(on){
        n++;
        var t = tagOf(k);
        if(t) per[t.g]++;
      }
    }
    for(i = 0; i < 3; i++){
      var el = groupsEl ? groupsEl.querySelector('[data-n="' + i + '"]') : null;
      if(el) el.textContent = per[i] ? per[i] + '개' : '';
    }
    return n;
  }

  function buildSets(){
    if(!setsEl) return;
    var html = '', i;
    for(i = 0; i < SETS.length; i++){
      html += '<button class="csa-set" type="button" data-set="' + i + '">' +
                '<span class="csa-set-t"><span class="st-t">' + esc(SETS[i].t) + '</span>' +
                '<span class="st-s">' + esc(SETS[i].s) + '</span></span>' +
                '<span class="csa-set-c">' + SETS[i].k.length + '</span></button>';
    }
    setsEl.innerHTML = html;
    var cnt = document.getElementById('csaSetN');
    if(cnt) cnt.textContent = SETS.length;
  }

  function pick(t){ return t[voice] || t.talk; }

  function buildRows(){
    var out = [], sec, i;
    var labels = SEC[voice] || SEC.talk;
    for(sec = 1; sec <= 3; sec++){
      var sents = [];
      for(i = 0; i < TAGS.length; i++){
        if(TAGS[i].sec === sec && picked[TAGS[i].k]) sents.push(pick(TAGS[i]));
      }
      if(!sents.length) continue;
      out.push({ label: labels[sec - 1], sents: sents, extra: false });
    }
    var ex = extraEl ? String(extraEl.value || '').trim() : '';
    if(ex){
      if(!/[.!?…]$/.test(ex)) ex += '.';
      out.push({ label: EXTRA_SEC, sents: [ex], extra: true });
    }
    /* 첫 문단 첫 문장 — '그리고'·'또한' 으로 시작하면 떼고 시작합니다(앞 문장 없이도 읽히게) */
    for(i = 0; i < out.length; i++){
      var tx = out[i].sents.join(' ');
      if(i === 0) tx = tx.replace(/^(그리고|또한)\s+/, '');
      out[i].text = tx;
    }
    return out;
  }

  /* v2.4.0 — 이모지 대신 공통 선형 SVG 아이콘(js/icons.js) */
  function IC(name, cls){
    if(window.__IC) return window.__IC(name, cls);
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }
  /* v2.4.0 — 핵심 강조: 첫 문장의 핵심 구절에만 은은한 2px 밑줄(.em)을 긋습니다.
     · 쉼표가 있는 긴 문장이면 마지막 쉼표 뒤 구절만(예: '사진과 연락처 같은 중요한 데이터는 … 백업해 주셔야 합니다.')
     · 아니면 첫 문장 전체(예: '초기 불량 여부부터 꼼꼼하게 점검해 드렸습니다.')
     문장 나누기는 첫 '. ' 까지 — 나머지 문장은 그대로 둡니다. */
  function emph(text){
    var t = String(text || '');
    var m = t.match(/^(.+?[.!?…])(\s+|$)([\s\S]*)$/);
    var sent = m ? m[1] : t, rest = m ? m[3] : '';
    var lead = '', core = sent;
    var ci = sent.lastIndexOf(',');
    if(ci > 0 && sent.length - ci - 1 >= 12){ lead = sent.slice(0, ci + 1); core = sent.slice(ci + 1); }
    var out = (lead ? esc(lead) : '') + '<span class="em">' + esc(core) + '</span>';
    if(rest) out += ' ' + esc(rest);
    return out;
  }

  function drawPreview(){
    rows = buildRows();
    if(bodyEl){
      if(!rows.length){
        bodyEl.innerHTML = '<div class="csw-empty">' + IC('message', 'empty-ic') +
          '<b>상황 태그를 하나 이상 골라 주세요</b>' +
          '<span>고객께 말할 문장이 여기에 바로 나옵니다</span></div>';
      }else{
        var html = '', i;
        for(i = 0; i < rows.length; i++){
          html += '<div class="csw-p" data-i="' + i + '">' +
                    '<button class="csw-cp" type="button" data-cp="' + i + '" ' +
                    'title="이 문단만 복사" aria-label="' + (i + 1) + '번 문단만 복사">' + IC('copy', 'sm') + '</button>' +
                    '<span class="csw-k"><b>' + (i + 1) + '</b>' + esc(rows[i].label) + '</span>' +
                    '<p class="csw-tx">' + (i === 0 ? '<b>고객님,</b> ' : '') + emph(rows[i].text) + '</p>' +
                  '</div>';
        }
        bodyEl.innerHTML = html;
      }
    }
    if(wcntEl) wcntEl.textContent = rows.length ? rows.length + '문단' : '—';
    return rows.length;
  }

  function paint(){
    var n = paintChips();
    var m = drawPreview();
    if(cntEl) cntEl.textContent = n + '개 선택 · ' + m + '문단';
    if(copyAllBtn) copyAllBtn.classList.toggle('off', !m);
  }

  /* ── 복사 ─────────────────────────────────────────────────────── */
  function fullText(){
    var out = [], i;
    for(i = 0; i < rows.length; i++) out.push((i === 0 ? '고객님, ' : '') + rows[i].text);
    return out.join('\n\n');
  }
  if(copyAllBtn){
    copyAllBtn.addEventListener('click', function(){
      if(!rows.length){ toast('상황 태그를 먼저 골라 주세요'); return; }
      copyText(fullText(), function(){
        flash(copyAllBtn, '✓ 복사됨');
        toast(voice === 'talk' ? '말로 안내 멘트를 복사했어요'
            : voice === 'done' ? '완료 후 멘트를 복사했어요'
            : '카톡·문자 멘트를 복사했어요');
      });
    });
  }
  if(bodyEl){
    bodyEl.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('.csw-cp') : null;
      if(!b) return;
      var i = parseInt(b.getAttribute('data-cp'), 10);
      if(isNaN(i) || !rows[i]) return;
      var tx = (i === 0 ? '고객님, ' : '') + rows[i].text;
      copyText(tx, function(){
        flash(b, '✓');
        toast((i + 1) + '번 문단만 복사했어요');
      });
    });
  }

  /* ── 말로 / 카톡 전환 · 큰 글씨 · 접기 ────────────────────────── */
  var tabs = wrap.querySelectorAll('.csw-tab');
  function paintVoice(){
    for(var i = 0; i < tabs.length; i++){
      var on = tabs[i].getAttribute('data-voice') === voice;
      tabs[i].classList.toggle('on', on);
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }
  for(var ti = 0; ti < tabs.length; ti++){
    tabs[ti].addEventListener('click', function(){
      var v = this.getAttribute('data-voice');
      if(v === voice) return;
      voice = (v === 'text' || v === 'done') ? v : 'talk';
      paintVoice();
      paint();
      save();
    });
  }

  if(bigBtn){
    bigBtn.addEventListener('click', function(){
      big = !big;
      winEl.classList.toggle('big', big);
      bigBtn.classList.toggle('on', big);
      bigBtn.textContent = big ? '🖥️ 보통 글씨' : '🖥️ 큰 글씨';
      bigBtn.setAttribute('aria-pressed', big ? 'true' : 'false');
    });
  }

  if(foldBtn){
    foldBtn.addEventListener('click', function(){
      folded = !folded;
      winEl.classList.toggle('fold', folded);
      foldBtn.textContent = folded ? '+' : '–';
      foldBtn.setAttribute('aria-label', folded ? '미리보기 펴기' : '미리보기 접기');
      foldBtn.title = folded ? '미리보기 펴기' : '미리보기 접기';
    });
  }

  /* ── 창 높이 맞춤 — 넓은 화면에서는 판 높이에 맞춰 창 안에서만 스크롤합니다 ──
     (창이 판보다 길면 [📋 멘트 복사] 줄이 화면 밖으로 밀려서, 판 높이를 재서 맞춥니다) */
  function fitWin(){
    if(!winEl) return;
    if(pinned || window.innerWidth < 760){ winEl.style.maxHeight = ''; return; }
    var host = splitEl || wrap;
    var h = host.clientHeight;
    if(h < 140) return;                       /* 탭이 가려 있어 아직 못 잼 */
    winEl.style.maxHeight = Math.max(160, Math.min(620, h - 4)) + 'px';
  }
  var fitT = null;
  function fitLater(){
    clearTimeout(fitT);
    fitT = setTimeout(fitWin, 60);
  }
  if(window.addEventListener) window.addEventListener('resize', fitLater);
  if(window.ResizeObserver){
    try{ new ResizeObserver(fitLater).observe(wrap); }catch(e){}
  }

  /* ── 📌 위에 고정 — 창만 body 로 옮겨 다른 탭을 봐도 남습니다 ── */
  function setPin(on){
    if(on === pinned) return;
    pinned = on;
    if(on){
      if(!winEl.parentNode) return;
      savedParent = winEl.parentNode;
      savedNext = winEl.nextSibling;
      document.body.appendChild(winEl);
      winEl.classList.add('csw-fix');
      winEl.style.maxHeight = '';
      if(splitEl) splitEl.classList.add('pinned');
      pinBtn.textContent = '📌 고정 해제';
      pinBtn.title = '고정을 풀고 제자리로';
      toast('멘트 창을 위에 고정했어요 — 다른 탭을 봐도 남습니다');
    }else{
      if(savedParent){
        savedParent.insertBefore(winEl, savedNext && savedNext.parentNode === savedParent ? savedNext : null);
      }
      winEl.classList.remove('csw-fix');
      if(splitEl) splitEl.classList.remove('pinned');
      pinBtn.textContent = '📌 위에 고정';
      pinBtn.title = '다른 탭을 봐도 창을 띄워 둡니다';
    }
    fitWin();
    pinBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  if(pinBtn) pinBtn.addEventListener('click', function(){ setPin(!pinned); });

  /* ── 🔄 지우기 ────────────────────────────────────────────────── */
  if(clearBtn){
    clearBtn.addEventListener('click', function(){
      if(!picked || !Object.keys(picked).length){
        if(extraEl && extraEl.value){ extraEl.value = ''; paint(); save(); toast('추가 한 줄을 지웠어요'); }
        else toast('이미 비어 있어요');
        return;
      }
      picked = {};
      if(extraEl) extraEl.value = '';
      paint(); save();
      toast('골랐던 상황을 모두 지웠어요');
    });
  }

  /* ── ➕ 한 줄 추가 ────────────────────────────────────────────── */
  if(extraEl){
    extraEl.addEventListener('input', function(){ paint(); save(); });
    extraEl.addEventListener('keydown', function(e){
      if(e.key === 'Enter'){ e.preventDefault(); extraEl.blur(); }
    });
  }

  /* ── 태그 · 세트 누르기 ───────────────────────────────────────── */
  if(groupsEl){
    groupsEl.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('.csa-chip') : null;
      if(!b) return;
      var k = b.getAttribute('data-k');
      if(!tagOf(k)) return;
      if(picked[k]) delete picked[k];
      else picked[k] = true;
      paint();
      save();
    });
  }
  if(setsEl){
    setsEl.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('.csa-set') : null;
      if(!b) return;
      var s = SETS[parseInt(b.getAttribute('data-set'), 10)];
      if(!s) return;
      picked = {};
      for(var i = 0; i < s.k.length; i++) picked[s.k[i]] = true;
      if(extraEl) extraEl.value = '';
      paint();
      save();
      toast('‘' + s.t + '’ 조합을 불러왔어요');
    });
  }

  /* ── 💬 조립기 ↔ 🗂️ 고정 멘트 목록 ───────────────────────────── */
  function setMode(m){
    mode = (m === 'list') ? 'list' : 'asm';
    root.classList.toggle('asm-open', mode === 'asm');
    if(segEl){
      var bs = segEl.querySelectorAll('.csa-seg-b');
      for(var i = 0; i < bs.length; i++){
        var on = bs[i].getAttribute('data-csamode') === mode;
        bs[i].classList.toggle('on', on);
        bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    if(mode === 'asm') paint();
    save();
  }
  window.__csSetMode = setMode;   /* v2268 — 통합검색에서 고정 멘트 카드로 갈 때 목록 모드로 전환 */
  if(segEl){
    segEl.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('.csa-seg-b') : null;
      if(!b) return;
      setMode(b.getAttribute('data-csamode'));
      var c = document.getElementById('csAsm');
      if(c && mode === 'asm'){ try{ c.scrollTop = 0; }catch(err){} }
    });
  }

  /* ── 시작 ────────────────────────────────────────────────────── */
  buildGroups();
  buildSets();
  load();
  paintVoice();
  winEl.classList.toggle('big', big);
  setMode(mode);
  paint();
  fitWin();
  setTimeout(fitWin, 200);
})();
