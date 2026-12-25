# chizu-yomi3

「地図の読みとり３」　https://sorafjah.github.io/chizu-yomi3/

地図を読みとる練習アプリです。地図も問題も毎回新しく作られます。

- 地図は5種類（バスの町・案内板・歩く道順・電車と地図記号・公園の案内図）、レベルは3段階。1回4問で、同じ地図を使います。
- 「コツ」では、方位・右と左・数え方・きょり・時間・表の読み方を、地図を動かしながら練習できます。
- ペン・方位・ものさしの道具、2段階のヒント、答えたあとの見かたの説明があります。
- 最初の画面の「白黒プリント」から、A4の白黒プリントを作れます。文や数字は印刷の前に直せます。
- 地図・町の名前・問題は、すべて架空のものです。

## ファイル

| ファイル | 内容 |
| --- | --- |
| `index.html` | 入り口 |
| `css/style.css` | 見た目 |
| `js/text.js` `js/geo.js` | ふりがな、図形の計算 |
| `js/layouts.js` `js/town.js` `js/park.js` | 町と公園の地図を作る |
| `js/render.js` `js/overlay.js` | 地図の絵、見かたの重ね絵 |
| `js/quiz.js` | 問題・答え・ヒント・説明 |
| `js/lessons.js` | コツの練習 |
| `js/print.js` | プリント |
| `js/voice.js` | 読み上げと効果音 |
| `js/app.js` | 画面の動き |
| `tools/test.js` | 問題の点検 |

問題や地図を直したら、`node tools/test.js 100` で答え・ふりがな・文を点検します。

## クレジット

読み上げは「ぴよよみあげ」の「おねえさん」の声です。声のデータは https://github.com/sorafjah/tts にあります。

- chibi-tts / chibi-runtime / chibi-yomi：Copyright 2026 Sakasegawa (simulacra-inc)、Apache License 2.0
- 「おねえさん」の声：chibi-ttsの声の追加機能で学習したモデル。Copyright 2026 Sakasegawa、Apache License 2.0
