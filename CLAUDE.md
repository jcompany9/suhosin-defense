# 수호신 디펜스 (12지신 자리 싸움 디펜스)

모바일 웹 디펜스 게임. 결과물은 `dist/index.html` 한 장 (그림·소리 모두 안에 들어감).

## 먼저 읽을 것
- `docs/기획서.md` 앞으로 만들 게임 (정한 것 / 안 정한 것 / 하지 않기로 한 것). **"아직 안 정한 것"은 확인받기 전에 만들지 않는다**
- `docs/지금게임.md` 지금 게임에 들어 있는 규칙과 숫자
- `docs/소스규칙.md` 코드·그림·시험·올리기 규칙
- 규칙이 바뀌면 세 문서도 같이 고친다. 문서끼리 다르면 `docs/`가 맞다

## 작업 규칙
- 계획 먼저 → 확인 → 구현 → 빌드 확인 → 커밋 → 바로 푸시 (폰 앱이 Vercel 주소를 불러오므로, 올려야 폰에서 테스트 가능)
- 토큰 아끼기: 작은 수정은 빌드만 하고 바로 올린다 (끝까지 돌리는 시험·화면 찍기는 생략). 여러 번 고친 뒤 Claude가 알맞은 때 "전체 시험 한번 돌려볼까?" 하고 먼저 제안한다
- 그림 크기 예외: 사용자가 허락하면 정확히 정수배(2배 등)로만 키운다 (흐리기 끔)
- 문제가 생기면 "되돌려" → 바로 앞 커밋으로 되돌려 푸시
- 코드 주석은 한국어, 쉬운 말로
- 그림은 줄이거나 늘리지 않는다 (원래 크기 그대로). 크기는 화면 쪽에서 맞춘다

## 만들기 / 확인
- `npm install` 후 `npm run build` → `dist/index.html`
- `npm run sim` : 1장 진행 속도 자동 시뮬 (node)
- `tools/t.py 시나리오.json` : playwright로 화면 찍기 (390×760). `tools/tv.py 시나리오.json 폭 높이`
  - 테스트에선 `__g.auto=0` 이라 그리기를 직접 불러야 한다 (`__g.tick`, `__g.draw`)

## 파일
- `rule.js` 규칙 (적, 지신, 스킬, 웨이브, 저장). `plan.js` 길·자리·타일 맵 (`CHAPTERS`, `tileMap`, `setTW`)
- `map.js` 맵 그림 그리기. `main_body.js` 화면 그리기·카메라·미니맵. `ui.js` 터치·버튼·소리
- `head.js` / `head.html` 시작 부분과 화면 틀. `data.js` + `sp_atlas.png` 캐릭터 그림 묶음 (atlas)
- `build.sh` 순서: head.js, map.js, sfx_part.js, main_body.js, ui.js, yard.js, wide.js 를 이어 붙인 뒤 esbuild

## 맵
- 타일 하나는 설계상 300×360칸. 실제 너비 TW는 화면 비율 따라 300~370칸 (`setTW`, `Q.retile`)
- 길이가 늘어난 만큼 적이 빨리 걸어 도착 시간은 같다 (`R.SPD`)
- 1장 가로, 2장 세로 등반, 3장 꺾인 길. 상하좌우 칸 넘기기, 격자 미니맵

- 위는 세로 게임 이야기다. **가로판 맵은 `maps_wide.json`** 에 적고 `python3 tools/tilemap.py`로 그림을 뽑는다 (`docs/소스규칙.md` 10번). 자리·지형은 `tools/seats_wide.py`가 고른다

## 그림 (art/)
- 지신 번호 → 그림 번호: ZW=[4,5,0,1,2,6,7,8,9,10,11,12] (쥐 0→4, 호랑이 2→0, 원숭이 8→9)
- 모든 프레임: `art/frames/<이름>/<번호>.png` + `art/frames.json` (기준점 dx,dy)
- `python3 art/pack.py` → sp_atlas.png + data.js 다시 만들기. 새 그림은 frames에 넣고 json에 한 줄 추가
- 새로 뽑은 원본: 호랑이 pt3·pt5·pt6·pt8, 원숭이 pmk, 쥐 pr8, 나머지 pl

`HANDOFF.md`는 지난 작업 기록이다. 옛 규칙이 섞여 있으니 왜 그렇게 했는지 찾아볼 때만 본다.
