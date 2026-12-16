# 말되냐

단톡방 이어그리기. 앞사람 그림 하나만 보고 뭔지 맞혀서 20초 안에 그린다. 실시간 방(`#r=`), 혼자 그려 묻는 그림 문제(`q/#q=`, 답장 `q/#a=`), 한 명씩 넘기는 링크(`#g=`)가 있다. 판이 끝나면 반전 한 곳을 골라 8초 세로 영상(mp4)으로 저장한다.

- 서버 없음: 판과 그림 문제를 주소의 `#` 뒤에 압축해 담는다. 실시간 방만 공개 MQTT 중계를 빌린다.
- 파일: `index.html`, `q/index.html`(그림 문제 링크용 입구, 미리보기만 다름), `style.css`, `app.js`

## 링크 미리보기 이미지

`og.png`(1200×630)는 `og-src/og.html`을, `q/og.png`는 `og-src/q.html`을 크롬으로 찍은 것이다. 미리보기에 정답이 보이면 안 된다. 고친 뒤 다시 만들려면:

```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=8000 --screenshot="$PWD/og.png" "file://$PWD/og-src/og.html"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=8000 --screenshot="$PWD/q/og.png" "file://$PWD/og-src/q.html"
```

## 자동 시험

설치할 것 없이 Node와 크롬만 있으면 된다. 이 폴더를 작은 서버로 띄우고 헤드리스 크롬으로 `tests/index.html`을 연다.

```
node tests/run.mjs          # 전체 (영상 녹화 포함, 1분 남짓)
node tests/run.mjs --quick  # 영상 녹화 빼고 (10초 안쪽)
node tests/run.mjs --url=https://ppaulcasso.github.io/maldoenya   # 공개 사이트에서
```

브라우저에서 `tests/index.html`을 직접 열어도 된다. 실패가 하나라도 있으면 종료 코드가 1이다.

## 측정

익명 이벤트 이름만 GoatCounter로 보낸다. `app.js` 맨 위 `GOATCOUNTER`가 비어 있으면 아무것도 보내지 않는다. 이벤트, 계산식, 버릴 기준은 [docs/지표.md](docs/지표.md)에 있다. 수요와 비교 제품 조사는 [docs/리서치.md](docs/리서치.md).

## 빌려 쓴 오픈소스 (vendor/)

| 파일 | 무엇 | 라이선스 |
|---|---|---|
| `vendor/perfect-freehand.js` | 손그림 선 윤곽 만들기. [perfect-freehand](https://github.com/steveruizok/perfect-freehand) 1.2.3 | MIT (`vendor/perfect-freehand.LICENSE`) |
| `vendor/mediabunny-mp4.mjs` | 영상을 MP4로 묶기. [Mediabunny](https://github.com/Vanilagy/mediabunny) 1.66.8 중 MP4 쓰기에 필요한 부분만 | MPL-2.0 (`vendor/mediabunny.LICENSE`) |

둘 다 원본을 고치지 않고 esbuild로 묶기만 했다. 다시 만들려면 빈 폴더에서 `npm install perfect-freehand mediabunny esbuild` 후:

```bash
echo "export { getStroke } from 'perfect-freehand';" > pf.js
npx esbuild pf.js --bundle --minify --format=iife --global-name=PF --target=es2019 --outfile=vendor/perfect-freehand.js
echo "export { Output, Mp4OutputFormat, BufferTarget, CanvasSource, canEncodeVideo } from 'mediabunny';" > mb.js
npx esbuild mb.js --bundle --minify --format=esm --target=es2020 --outfile=vendor/mediabunny-mp4.mjs
```

손그림 선은 첫 화면에서 받고(5KB), MP4 묶기는 영상을 만들 때만 받는다(압축 56KB). 못 받으면 예전 직선과 화면 녹화로 돌아간다.

## 올릴 때 조심할 것

GitHub Pages는 첫 화면을 10분 기억한다. 방에서 주고받는 방식(`maldoenya/v2/` 주제, 말의 모양)을 바꿔 올리면 그 10분 동안 옛 버전과 새 버전을 받은 친구가 서로 못 만난다. 그런 변경은 사람들이 놀지 않는 시간에 올린다. v32의 바퀴 옮김 표(`of`)는 방의 모든 폰이 `hi`에 `of: 1`을 실어 보낼 때만 쓴다. 옛 버전 폰이 하나라도 섞이면 예전 순서로 돈다.
