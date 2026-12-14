# 똑똑수첩 · PiP 테스트 사본 (calc-pip-test)

미니창 1안(**Edge 자체 '항상 위' Document Picture-in-Picture 창**)을 실제 PC 에서 눌러 보기 위한
**테스트 전용 사본**입니다. 동료들이 쓰는 본 앱(`/calc/`)과는 완전히 따로 동작합니다.

- 주소: https://vlzpdlwkd1-cpu.github.io/-/calc-pip-test/
- 원본: `calc/` (2026-12-14 **v2.2.24** 기준 복사)
- 바뀐 파일은 두 개뿐입니다 — `index.html`, `js/util.js`(mini 블록)
- 서비스워커를 등록하지 않습니다 → 새로고침하면 늘 최신 화면이 뜹니다(캐시가 끼지 않음)
- 초대코드는 본 앱과 **같은 출처**라, 본 앱을 쓰던 PC·브라우저에서는 다시 묻지 않습니다.

## 1안 동작

1. 머리의 **[미니창]** 을 누르면 `documentPictureInPicture.requestWindow({ width: 360, height: 560 })` 로
   항상 위 창이 열립니다.
2. 그 창 안에는 같은 출처 iframe(`index.html?pip=1`)이 꽉 차게 들어갑니다 →
   탭 전환 · 모달 · 단가표 · localStorage(초대코드·설정) 가 본 앱과 똑같이 동작합니다.
3. PiP 안에서는 머리 버튼이 **[원래 창으로]**(툴팁 `원래 창으로 돌아가기 (미니창 닫기)`)로 바뀌고,
   누르면 창이 닫힙니다.
4. 부모 창에는 `📌 항상 위 미니창 실행 중 · 창을 닫으면 돌아옵니다 [미니창 닫기]` 배너가 뜹니다.
5. `documentPictureInPicture` 가 없는 브라우저(폰·옛 Edge/Chrome)에서는 안내 토스트만 뜹니다.

## 검증

```
# LD_LIBRARY_PATH=/workspace/.local/browserlibs/usr/lib/x86_64-linux-gnu
python3 tools/verify_pip.py            # 로컬 calc-pip-test/
python3 tools/verify_pip.py --live      # 라이브 .../calc-pip-test/
```

2026-12-14 라이브 검사 결과 — **21항목 전부 통과 · 콘솔 오류 0건**
(`downloads/pip-test-live-evidence/result.json`, 대표 스크린샷 `downloads/pip-test-live.png`).
검사기는 저장소에 올리지 않습니다(`.gitignore`: `*.py` · `tools/`).

> 본 앱(`calc/`)을 고칠 때는 이 폴더를 함께 맞춰 주세요. 반대로 이 폴더의 실험은 `calc/` 로 옮기기 전까지
> 라이브 앱에 영향을 주지 않습니다.
