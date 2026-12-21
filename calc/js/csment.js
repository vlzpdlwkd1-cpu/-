/* ══════════════════ v2.2.17 · 상황별 멘트 1초 조립기 (05 유용한 정보 > 응대 멘트) ══════════════════
   · 상황 태그 20개(① 방문·증상 9 · ② 수리·비용 7 · ③ 필수 안내 4)를 고르면
   · v2.2.88 — ① 방문·증상에 '발열' · '급방전' 태그를 넣었습니다(v2.2.87 고정 멘트 목록의 발열·배터리 카드 4장과 같은 톤·기준).
     발열은 정상 발열(고속충전·영상·게임·업데이트 직후·백그라운드 앱·신호 약한 곳) 구분과 바로 해볼 조치, 점검 필요한 발열(대기 중 지속·배터리 부풀음·충전 단자) 안내까지.
     급방전은 흔한 원인(배터리 노화·화면 밝기/주사율·신호 약한 곳·업데이트 직후 최적화·백그라운드 앱)과 설정 → 디바이스 케어 → 배터리에서 소모 앱 확인·배터리 교체 기준 안내까지.
     확정적 보증·무상 단정 표현은 넣지 않았습니다.
     [1 현재 상태 → 2 필수 사전 안내 → 3 진행 안내] 세 문단으로 🗣️ 말로 안내 · 💬 카톡·문자 · ✅ 완료 후 멘트를 만듭니다.
   · v2.2.17 — ① 방문·증상에 '폴더블 CTC 증상'을 넣었습니다(힌지·폴딩 라인 CTC 판정 기준 점검).
     ㉠ 수리·비용에는 '고객과실 없음(유상)'을 넣었습니다(증상은 재현되는데 과실 흔적은 없고
     보증 기간만 지나 유상으로 가는 경우). 세트 '증상재현·과실없음 유상'도 함께 넣어 1클릭으로 부릅니다.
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
    { no:'1', name:'방문·증상', hint:'점검에서 확인된 것' },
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
      talk:'말씀해 주신 증상을 여러 조건에서 반복 테스트해 보았는데, 현재까지는 동일한 증상이 재현되지 않고 있습니다. 고객님께서 직접 겪으셨다니 저희도 그 마음을 충분히 이해하고, 증상을 확인할 수 있는 조건을 하나씩 바꿔 가며 여러 번 점검해 보았습니다.',
      text:'여러 조건에서 반복 점검을 진행하였으나, 현재까지 말씀하신 증상은 재현되지 않았습니다.',
      done:'여러 조건으로 점검하고 초기화까지 마쳤는데, 지금은 증상이 잡히지 않습니다. 쓰시다가 또 생기면 그때 상황만 알려 주시면 바로 확인해 드리겠습니다.' },
    { g:0, k:'외관 파손·찍힘', sec:1,
      talk:'내부 점검을 꼼꼼히 진행해 보았는데, 아쉽게도 외관 모서리 쪽에 충격에 의한 찍힘 흔적이 확인되고 있습니다. 혹시 사용하시면서 떨어뜨리셨거나 부딪히셨던 일이 있으셨는지 함께 떠올려 주시면, 원인을 좁히는 데 많은 도움이 됩니다.',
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

    { g:1, k:'무상 보증 적용', sec:1,
      talk:'확인해 보니 보증 기간이 남아 있는 제품이라, 이상이 확인될 경우 무상 수리 대상으로 지원받으실 수 있으니 걱정하지 않으셔도 됩니다.',
      text:'보증 기간 내 제품으로 확인되어 무상 수리 대상에 해당됩니다.',
      done:'무상으로 수리 마쳤습니다. 비용은 하나도 안 나왔으니 걱정 안 하셔도 되고, 보증 기간 남아 있는 동안 또 이상 생기면 그대로 오시면 됩니다.' },
    { g:1, k:'유상 수리 안내', sec:1,
      talk:'참고로 보증 기간이 지난 경우나 손상 흔적이 확인되는 경우에는 규정상 무상 처리가 어려워, 부득이하게 유상 수리로 진행해야 하는 점 너른 양해 부탁드립니다. 진행 전에 예상 비용과 항목을 하나씩 설명드리고 시작하겠습니다.',
      text:'무상 보증 적용이 어려운 사유가 확인되어 유상 수리로 진행 안내드리며, 진행 전 예상 비용을 상세히 안내드리겠습니다.',
      done:'안내드린 비용 그대로 진행해서 수리 마쳤습니다. 금액 더 붙은 건 없으니 영수증 한번 확인해 주시고, 같은 부분 또 이상하면 연락 주세요.' },
    { g:1, k:'고객과실 없음(유상)', sec:1,
      talk:'이번 건은 점검해 보니 고객님께서 쓰시면서 생긴 흠집이나 눌림, 물이 들어간 흔적은 전혀 없으셨어요. 다만 제품 보증 기간이 지나서 본사 보증 규정상 아쉽게도 유상 수리로 분류가 되는 상황입니다. 고객님 잘못이 아니신데 비용이 나와서 마음이 쓰이지만, 불필요한 부품 교체 없이 꼭 필요한 부분만 최소 비용으로 정확하게 수리해 드리겠습니다.',
      text:'점검 결과 외관 흠집·눌림·침수 등 고객님 과실로 볼 수 있는 부분은 확인되지 않았습니다. 다만 제품 보증 기간이 만료되어 보증 규정상 유상 수리로 진행되는 점 양해 부탁드립니다. 불필요한 부품 교체 없이 꼭 필요한 부분만 최소 비용으로 정확히 수리될 수 있도록 상세히 안내드리겠습니다.',
      done:'최소 비용으로 꼭 필요한 부분만 수리 마쳤습니다. 고객님 과실로 생긴 문제가 아니었던 만큼, 같은 증상이 다시 나오면 수리 보증 기간 안에서 바로 봐 드리겠습니다.' },
    { g:1, k:'자재 주문·대기', sec:3,
      talk:'확인해 보니 현재 센터에 해당 부품 재고가 소진된 상태입니다. 오늘 바로 본사 쪽으로 자재 발주를 넣어두겠습니다. 보통 1~2영업일 내로 입고되며, 부품이 도착하는 대로 제가 직접 연락드려 빠르게 수리 도와드리겠습니다.',
      text:'해당 부품 재고가 소진되어 금일 본사로 자재 발주를 접수해 두었습니다. 보통 1~2영업일 내 입고되며, 입고되는 대로 연락드려 수리 진행 도와드리겠습니다.',
      done:'기다리시던 부품 들어와서 교체까지 끝냈습니다. 오래 기다리시게 해서 죄송했고, 이제 정상 동작 직접 확인해 보세요.' },
    { g:1, k:'삼케플 적용', sec:3,
      talk:'다행히 삼성케어플러스로 접수 가능한 건으로 확인되었습니다. 자기부담금 부분만 정확하게 확인해서 안내드리고, 고객님 부담이 최소화될 수 있도록 진행해 드리겠습니다.',
      text:'삼성케어플러스 접수 가능 건으로 확인되어, 자기부담금 확인 후 수리를 진행하겠습니다.',
      done:'삼성케어플러스로 접수해서 자기부담금만 내시고 수리 마쳤습니다. 처리 내역은 문자로도 확인하실 수 있습니다.' },
    { g:1, k:'보드·단말 교체', sec:3,
      talk:'메인 보드까지 점검이 필요한 상태라, 이번에는 단말 교체로 진행해 드리겠습니다. 교체가 끝난 뒤에는 기본 기능부터 상태까지 하나하나 확인해서, 고객님께서 직접 확인하실 수 있도록 준비해 두겠습니다.',
      text:'메인 보드 점검이 필요하여 단말 교체로 진행하며, 교체 후 기능 점검까지 완료하여 안내드리겠습니다.',
      done:'단말 교체로 수리 마쳤고 기본 기능부터 하나씩 다 확인했습니다. 백업해 두신 데이터 다시 넣으시고, 쓰시다가 이상 있으면 바로 연락 주세요.' },
    { g:1, k:'재현 테스트 후 연락', sec:3,
      talk:'고객님께서 불편을 겪으신 만큼, 오늘 안으로는 평소 사용 패턴까지 고려해서 재현 테스트를 한 번 더 이어가 보겠습니다. 정확한 경과는 문자로 다시 안내드리겠습니다.',
      text:'추가 재현 테스트를 이어서 진행한 후, 결과를 문자로 안내드리겠습니다.',
      done:'추가 재현 테스트까지 마쳤는데 지금은 정상 동작입니다. 혹시 또 그런 일 생기면 언제든 연락 주세요.' },

    { g:2, k:'데이터 백업·초기화', sec:2,
      talk:'정밀 점검이나 초기화 테스트가 필요할 수 있어서, 소중한 사진과 연락처 같은 데이터는 미리 백업해 두실 수 있도록 도와드리겠습니다. 백업 방법이 어려우시면 그 부분도 함께 확인해 드리겠습니다.',
      text:'수리 과정에서 데이터가 삭제될 수 있어 사진·연락처 등은 사전 백업을 부탁드립니다. 백업 방법이 필요하시면 함께 안내드리겠습니다.',
      done:'초기화까지 마쳤으니 사진·연락처는 백업해 두신 계정에서 다시 불러오시면 됩니다. 로그인 다시 하실 때 어려우면 지금 바로 도와드릴게요.' },
    { g:2, k:'보호필름 재사용 불가', sec:2,
      talk:'그리고 액정 부품이 전면 프레임과 일체형으로 통째 교체되는 구조라, 기존에 붙여 두신 보호필름은 작업 과정에서 떼어내면 다시 붙이기가 어렵습니다. 수리 전에 이 부분 미리 안내드리오니 참고 부탁드립니다.',
      text:'액정이 전면 프레임과 일체형으로 교체되어 기존 보호필름은 재사용이 어렵습니다. 수리 전 미리 안내드립니다.',
      done:'액정 교체 깔끔하게 마쳤습니다. 기존 필름은 재사용이 어려워 새로 붙이셔야 하는데, 필요하시면 말씀만 주세요.' },
    { g:2, k:'방수실링 노후화', sec:2,
      talk:'수리 과정에서 방수 실링이 한 번 열리게 되면 이후에는 방수 성능이 100% 보장되기 어렵습니다. 물이 닿는 환경에서 사용하실 때는 조금 주의해 주시기를 미리 부탁드립니다.',
      text:'수리로 방수 실링이 개방되어 이후 방수 성능은 보장되지 않습니다. 사용하실 때 주의를 부탁드립니다.',
      done:'수리 마쳤고 방수 실링도 새로 조립했습니다. 다만 수리한 기기는 생활 방수 정도로만 생각해 주시고, 물에 오래 담그는 건 피해 주세요.' },
    { g:2, k:'삼성페이·교통카드', sec:2,
      talk:'그리고 삼성페이와 교통카드는 초기화 이후에 다시 등록해 주셔야 합니다. 등록 방법이 어려우시면 기기 받으실 때 함께 도와드리겠습니다.',
      text:'초기화 후 삼성페이·교통카드는 재등록이 필요합니다. 센터에서 수령하실 때 함께 안내드리겠습니다.',
      done:'수리 마치고 초기화까지 끝났으니 삼성페이랑 교통카드는 다시 등록해 주셔야 합니다. 어려우시면 지금 같이 등록해 드릴게요.' },
  ];
  var SEC = {
    talk: ['현재 상태 설명', '필수 사전 안내', '진행 안내'],
    text: ['현재 상태 설명', '필수 사전 안내', '진행 안내'],
    done: ['수리 결과', '인도 시 안내', '마무리 안내']
  };
  var EXTRA_SEC = '추가 안내';

  var SETS = [
    { t:'유상 액정 교체', s:'찍힘 · 유상 · 필름 · 주문', k:['외관 파손·찍힘','유상 수리 안내','보호필름 재사용 불가','자재 주문·대기'] },
    { t:'증상재현·과실없음 유상', s:'재현 · 과실없음 · 유상 · 백업', k:['증상 재현됨','고객과실 없음(유상)','데이터 백업·초기화'] },
    { t:'초기불량·무상', s:'초기 점검 · 무상 · 백업', k:['초기불량 문의','무상 보증 적용','데이터 백업·초기화'] },
    { t:'자재 대기 안내', s:'재현 · 유상 · 주문', k:['증상 재현됨','유상 수리 안내','자재 주문·대기'] },
    { t:'침수 유상 안내', s:'침수 · 유상 · 실링 · 백업', k:['침수·수분감지','유상 수리 안내','방수실링 노후화','데이터 백업·초기화'] }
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

  function drawPreview(){
    rows = buildRows();
    if(bodyEl){
      if(!rows.length){
        bodyEl.innerHTML = '<div class="csw-empty"><em aria-hidden="true">💬</em>' +
          '<b>상황 태그를 하나 이상 골라 주세요</b>' +
          '<span>고객께 말할 문장이 여기에 바로 나옵니다</span></div>';
      }else{
        var html = '', i;
        for(i = 0; i < rows.length; i++){
          html += '<div class="csw-p" data-i="' + i + '">' +
                    '<button class="csw-cp" type="button" data-cp="' + i + '" ' +
                    'title="이 문단만 복사" aria-label="' + (i + 1) + '번 문단만 복사">📋</button>' +
                    '<span class="csw-k"><b>' + (i + 1) + '</b>' + esc(rows[i].label) + '</span>' +
                    '<p class="csw-tx">' + (i === 0 ? '<b>고객님,</b> ' : '') + esc(rows[i].text) + '</p>' +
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
