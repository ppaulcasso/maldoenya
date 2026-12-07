# 말되냐

링크로 넘기는 이어그리기. 앞사람 그림 하나만 보고 뭔지 맞혀서 20초 안에 그리고, 링크로 다음 사람에게 넘긴다. 판이 끝나면 반전 한 곳을 골라 8초 세로 영상(mp4)으로 저장한다.

- 서버 없음: 판 전체를 주소의 `#` 뒤에 압축해 담는다.
- 파일: `index.html`, `style.css`, `app.js`

## 링크 미리보기 이미지

`og.png`(1200×630)는 `og-src/og.html`을 크롬으로 찍은 것이다. 고친 뒤 다시 만들려면:

```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=8000 --screenshot="$PWD/og.png" "file://$PWD/og-src/og.html"
```
