
/* ══════════════ 초대코드 잠금 · 서버 판정 ══════════════
   · 이 파일에는 코드도 해시 목록도 없습니다. 서버가 "1회용 + 기기 1대 고정"으로 판정합니다.
   · 서버: Google Apps Script 웹 앱 「상록센터 만능계산기 초대코드 서버」
   · 저장: localStorage.sangrokInviteCode(코드) · sangrokDeviceId(이 기기 ID)
   · 코드 발급·회수: 관리자 키로 서버의 issue·revoke·list 를 호출 (관리 안내: notes/invite-admin-guide.md) */
window.INVITE_API = 'https://script.google.com/macros/s/AKfycbwlEkvEMwY0K5gWj87fLT0t6MkHsnMqkP_lPkaAijLkOo_DQ-8GnpH7kkiSyUZcc_dPyw/exec';
window.INVITE_CODE_KEY = 'sangrokInviteCode';
window.INVITE_DEVICE_KEY = 'sangrokDeviceId';
(function(){
  /* 이미 통과한 기기면 앱을 먼저 띄우고, 서버 확인은 뒤에서(아래 스크립트) 합니다 */
  try{
    if(localStorage.getItem(window.INVITE_CODE_KEY)){
      document.documentElement.className = (document.documentElement.className + ' iv-ok').trim();
    }
  }catch(e){}
})();
