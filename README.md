# 말되냐

링크로 넘기는 이어그리기. 앞사람 그림 하나만 보고 뭔지 맞혀서 20초 안에 그리고, 링크로 다음 사람에게 넘긴다. 판이 끝나면 반전 한 곳을 골라 8초 세로 영상(mp4)으로 저장한다.

- 서버 없음: 판 전체를 주소의 `#` 뒤에 압축해 담는다.
- 파일: `index.html`, `style.css`, `app.js`

## 링크 미리보기 이미지

`og.png`(1200×630)는 `og-src/og.html`을 크롬으로 찍은 것이다. 고친 뒤 다시 만들려면:

```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=8000 --screenshot="$PWD/og.png" "file://$PWD/og-src/og.html"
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
