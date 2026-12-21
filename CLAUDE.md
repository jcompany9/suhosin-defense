# 수호신 디펜스 (12지신 방치형 디펜스)

모바일 웹 디펜스 게임. 결과물은 `dist/index.html` 한 장 (그림·소리 모두 안에 들어감).

## 작업 규칙
- 계획 먼저 → 확인 → 구현 → 자동 테스트·빌드 확인 → 커밋 → 바로 푸시 (폰 앱이 Vercel 주소를 불러오므로, 올려야 폰에서 테스트 가능)
- 문제가 생기면 "되돌려" → 바로 앞 커밋으로 되돌려 푸시
- 코드 주석은 한국어, 쉬운 말로
- 그림은 절대 줄이거나 늘리지 않는다 (원래 크기 그대로). 크기는 화면 쪽에서 맞춘다

## 만들기 / 확인
- `npm install` 후 `npm run build` → `dist/index.html`
- `npm run sim` : 1장 진행 속도 자동 시뮬 (node)
- `tools/t.py 시나리오.json` : playwright로 화면 찍기 (390×760). `tools/tv.py 시나리오.json 폭 높이`
  - 테스트에선 `__g.auto=0` 이라 그리기를 직접 불러야 한다 (`__g.tick`, `__g.draw`)

## 파일
- `rule.js` 규칙 (적, 지신, 스킬, 웨이브, 저장). `plan.js` 길·자리·타일 맵 (`CHAPTERS`, `tileMap`, `setTW`)
- `map.js` 맵 그림 그리기. `main_body.js` 화면 그리기·카메라·미니맵. `ui.js` 터치·버튼·소리
- `head.js` / `head.html` 시작 부분과 화면 틀. `data.js` + `sp_atlas.png` 캐릭터 그림 묶음 (atlas)
- `build.sh` 순서: head.js, map.js, sfx_part.js, main_body.js, ui.js 를 이어 붙인 뒤 esbuild

## 맵
- 타일 하나는 설계상 300×360칸. 실제 너비 TW는 화면 비율 따라 300~370칸 (`setTW`, `Q.retile`)
- 길이가 늘어난 만큼 적이 빨리 걸어 도착 시간은 같다 (`R.SPD`)
- 1장 가로, 2장 세로 등반, 3장 꺾인 길. 상하좌우 칸 넘기기, 격자 미니맵

## 그림 (art/)
- 지신 번호 → 그림 번호: ZW=[4,5,0,1,2,6,7,8,9,10,11,12] (쥐 0→4, 호랑이 2→0, 원숭이 8→9)
- 모든 프레임: `art/frames/<이름>/<번호>.png` + `art/frames.json` (기준점 dx,dy)
- `python3 art/pack.py` → sp_atlas.png + data.js 다시 만들기. 새 그림은 frames에 넣고 json에 한 줄 추가
- 새로 뽑은 원본: 호랑이 pt3·pt5·pt6·pt8, 원숭이 pmk, 쥐 pr8, 나머지 pl

**자세한 기획·결정·역사·남은 일은 `HANDOFF.md` 를 꼭 읽을 것.**

## 다음 할 일
- 안드로이드 APK: Capacitor로 감싸기 (`dist/index.html`을 webDir로)
- 뱀 함정술사 스킬 (되돌림 진, 덫, 독 장판), 지신별 필살기 2~3개 중 1개 장착
- 남은 지신 그림, 적 그림 다시 뽑기, 씨름꾼·감투·외다리·빗자루 특수 능력
