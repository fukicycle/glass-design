# DESIGN.md — fukicycle ガラスのルール

このファイルは、このパッケージでアプリやサイトを作る人（Claude Code を含む）が守るルールです。

どのアプリやサイトでも使える、本物のガラスのような見た目のデザインシステム。ガラスの厚み・屈折・影・集まる光を計算して絵にし、ボタンや板に敷く。

## 考え方

1. **ガラスは同じ部屋の、同じ光の下にある。** 光はいつも左上の窓から来る。影と、ガラスを抜けて集まった光は右下に落ちる。
2. **地に光を置く。** ガラスは、曲げて見せる景色があって初めてガラスに見える。昼は窓からの光、夜は同じ窓からの静かな月明かり。夜の地に灯りの玉などの飾りは置かない。無地の上には置かない。
3. **色を塗らず、透かす。** 面は透明なガラスにして奥を見せる。濃さは色ではなく、ガラスのふくらみと厚みで出す。
4. **量は水で見せる。** 割合・残り・達成度は、ガラスに入った水の高さや長さで表す。
5. **文字はガラスの絵より手前。** 数字と文は、面の平らな所に置く。縁の光に重ねない。
6. **動きは操作への返事だけ。** 光の計算は絵を作るときの一度だけ。動かすのは `transform`。

## 色

名前は `tokens/tokens.json`。CSS 変数には `--gl-` を付ける（`ink` → `--gl-ink`）。

もとの色は `glass`（水色）の1色。水・色ガラス・月明かりの色は、この1色が光を吸う量から計算する。

- 水色がもとなのは、ガラスの縁に出る虹と集まる光が青白いから。地・ガラス・水が一続きに見える。
- 地は `ground-1` から `ground-2` へのグラデーション。その上に `gl-scene` の景色を敷く。
- 文字は `ink`、補足は `ink-muted`。水の上では `ink` だけを使う。
- 選んでいるものとリンクは `accent`。色ガラス（`gem`）は主ボタンだけで、一画面に一つ。文字は `on-gem`。
- 状態は `ok`・`warn`・`error`。色だけで伝えず、文言とアイコンも添える。

### 製品の色に替える

製品の CSS で `--gl-*` を上書きし、`startGlass()` で絵を焼き直す。焼く色は `--gl-glass`・`--gl-ground-1`・`--gl-ground-2`（`#rrggbb`）から読む。`water`・`water-deep`・`gem`・`accent`・`icon-*` も同じ色相にそろえ、文字は 4.5:1、アイコンの縁は 3:1 以上あるかを確かめる。`skins/` に入っている絵は水色で焼いてあり、CSS だけでは色は変わらない。

## 文字

- 文字のクラスは `gl-text-` を付ける（`title` → `gl-text-title`）。
- 大きな数字と画面名は `number-xl`・`number-l`・`title-l`（Zen Old Mincho）。それ以外は `title`・`body`・`note`・`tab`（Zen Kaku Gothic New）。
- 並ぶ数字は `font-variant-numeric: tabular-nums`。
- 文言は短く。ボタンは「保存する」「送る」のように、起きることをそのまま書く。

## 余白と形

- 余白は 4px ごとの `space-*`。画面の左右は `space-4`、板の内側は `space-5`、板と板の間は `space-6`。
- 角丸は役割で決める：入力欄 `radius-field`、ボタン `radius-button`、板 `radius-plate`、器 `radius-vessel`、丸いもの `radius-pill`。
- 押せる範囲は 44px 以上。

## アイコン

- 24×24 の格子。手で作ったガラス細工のように描く。まんなかがふくらみ、縁は丸く落ち、角はほんの少し丸い。輪郭はわずかにぼかす。
- 光は計算で描く：形をふくらませて面の向きを出し、左上に窓の光を映し、縁は厚みの分だけ濃く、右下の内側には抜けた光を集める。手で線やグラデーションを足さない。
- 焼いた結果は、縁（`--gi-edge`）・ガラスの色（`--gi-pool`）・光（`--gi-lit`）の3枚の濃淡。色はあとから替えられる。
- 太い均一な縁取り、落ち影、丸々とした形は使わない（ポップに見える）。まっすぐ切っただけの板にもしない（ガラスに見えない）。
- 奥のガラスは、手前のガラス越しに曲がって見える。重なりを見せるのは、重なること自体に意味がある形だけ（コピー・会話・みんな・通知）。
- 意味を決める印（すんだの印・i・!・時計の針・地球の経緯線）は、ガラスに彫った線にする。縁と同じ色。
- 32px より小さいときは、細い所を太く、縁を濃く焼いた小さい表示用の絵を使う（`icon`・`Icon` が自動で選ぶ。SVG は `icons/` と `icons/small/`）。
- 色は置き場所で替わる：ふだんは無色、選んでいる・効いているときは水色、色ガラスのボタンの上は白、状態の文言の横はその状態の色。
- 表示は 20px 以上。小さい所は 24px、見出しや空の画面では 48px 以上にすると重なりが見える。
- 足すときも同じ作り：透明なガラスを一つか二つ、要るときだけ彫った線。ぱっと見て分かる、よく知られた形にする。似たアイコンで代用しない。

## ガラスの種類

| 絵 | 使う所 | はみ出し（`--out`）＋縁 = `--cut` |
|---|---|---|
| `--g-tile` | 四角いボタン | 24 + 22 = 46 |
| `--g-pill` | 札 | 20 + 20 = 40 |
| `--g-drop` | 丸いボタン・つまみ | 20 + 22 = 42 |
| `--g-gem` / `--g-gemtile` | 浮いた主ボタン / 主ボタン | 28 + 28 = 56 / 24 + 22 = 46 |
| `--g-plate` | 板・シート・ダイアログ | 28 + 34 = 62 |
| `--g-bar` / `--g-bead` | タブバー・トースト / 選んでいるタブ | 28 + 32 = 60 / 16 + 28 = 44 |
| `--g-cell` / `--g-tube` | 升 / 管 | 10 + 18 = 28 / 10 + 8 = 18 |
| `--g-check` / `--g-radio`（`-gem` は入れたとき） | チェック / 丸い選択 | 伸ばさず、そのまま置く（28 ＋ はみ出し 10） |
| `--g-pearl` | 幅が 76px に満たない、選んでいるタブ | 伸ばさず、そのまま置く（56 ＋ はみ出し 16） |

`-on` の付いた絵は、押した形・選んだ形。絵は3倍の細かさなので、切り分け（`--slice`）は `--cut` の3倍。

## 必ず守ること（iPhone の Safari）

- 絵を敷く縁の色を `transparent` にしない。`rgba(0, 0, 0, 0.01)` にする。Safari は、ぼかしの上に重なる「縁の絵だけの部品」を描かない。
- スクロールする所は `overflow-x: hidden` にする。影と光が部品の外へはみ出すので、横にもスクロールできてしまう。
- 毎コマ光を計算しない。iPhone でカクつく。
- ページで一度だけ `document.addEventListener("touchstart", () => {}, { passive: true })` を呼ぶ。これがないと、Safari は押した形（`:active`）を出さない。
- つまみ（`::-webkit-slider-thumb`）は `background` と `box-shadow` を必ず消す。Safari がはじめから白い面と影を付けている。
- 影まで入った絵を置く箱は、影が収まる大きさにする。ガラスと同じ大きさの箱に置くと、影が四角く切れる。
- 動かす部品は、大きさと位置を整数の px にし、`will-change: transform` で層を分けておく。動きの前後で端数が丸められ、わずかにずれて見えるため。
- `backdrop-filter` は、中身の上に重なる層（タブバー・シート・ダイアログ・トースト・浮いた主ボタン）だけ。一度に4枚まで。
- ガラスの祖先の `opacity`・`filter`・`mask` を動かさない。

## 動き

- 押すと 0.08 秒で沈み、離すと、しずくのように少し行き過ぎて戻る（`--gl-spring`）。軽くたたいただけでも見えるよう、戻りをゆっくりにする。
- スイッチは溝に水が流れ込み、チェックは色ガラスがふくらんで入ってから印が浮かぶ。
- 動くのは、使う人の操作に答えるときだけ。`prefers-reduced-motion` では止める。

## 部品

| クラス | 使う所 |
|---|---|
| `gl-scene` | 地。`body` か、いちばん外側に付ける |
| `gl-glass` | ガラスを敷く部品すべてに付ける |
| `gl-press` | 押せるガラス。押すと沈む。オンのものは `aria-pressed="true"` |
| `gl-fab` / `gl-main` | 浮いた主ボタン（右下）/ 主ボタン（面のいちばん下）。一画面に一つ |
| `gl-button` / `gl-round` / `gl-chip` | 四角いボタン / アイコンだけの丸いボタン / 札 |
| `gl-danger` | 取り消せない操作のボタンに足す |
| `gl-plate`、`gl-list` ＋ `gl-row` | 板、板にのせる一覧。板の中に板を入れない |
| `gl-input` / `gl-switch` / `gl-check` / `gl-slider` | 入力欄 / スイッチ（その場で効く設定だけ）/ チェックと丸い選択 / つまみ |
| `gl-vessel` ＋ `vessel()` | 水の入る器。一画面に一つ |
| `gl-tube` / `gl-ring` / `gl-cell` | 管 / 輪 / 升。割合は `--value`（0〜1） |
| `gl-over` ＋ `gl-blur` ＋ `gl-in` | 重なる層。`gl-tabbar`・`gl-sheet`・`gl-dialog`・`gl-toast` と一緒に使う。`body` の直下に描く |
| `gl-tab` | `gl-tabbar` の中の一つ。幅が 76px に満たないときは `gl-tab--round` も付ける。選んでいるものに、ガラスの粒が重なる。画面の切り替えは `aria-current`（今の画面なら `page`、その中の画面なら `true`）、その場の切り替え（昼・夜など）は `aria-pressed="true"` |
| `gl-ok` / `gl-warn` / `gl-error` | 状態の色。中のアイコンも同じ色のガラスになる |

## アイコンの一覧

| 名前 | id | 書き出しの名前 | 使う所 |
|---|---|---|---|
| ホーム | `home` | `homeIcon` | はじめの画面に戻る |
| 検索 | `search` | `searchIcon` | 目当てのものを探す |
| 戻る | `back` | `backIcon` | ひとつ前に戻る |
| 進む | `forward` | `forwardIcon` | この項目の中を見る |
| たたむ | `up` | `upIcon` | 開いた続きをたたむ |
| 開く | `down` | `downIcon` | 隠れている続きを読む |
| 閉じる | `close` | `closeIcon` | 今の作業をやめる |
| メニュー | `menu` | `menuIcon` | ほかの画面を探す |
| その他 | `more` | `moreIcon` | たまに使う操作を開く |
| 設定 | `settings` | `settingsIcon` | 自分に合わせて変える |
| 追加 | `add` | `addIcon` | 新しく足す |
| 減らす | `remove` | `removeIcon` | ひとつ減らす |
| 編集 | `edit` | `editIcon` | 中身を直す |
| 削除 | `delete` | `deleteIcon` | いらないものを消す |
| 共有 | `share` | `shareIcon` | だれかに送る |
| 保存 | `download` | `downloadIcon` | 手元に残す |
| アップロード | `upload` | `uploadIcon` | ファイルを上げる |
| コピー | `copy` | `copyIcon` | 同じものをもう一つ |
| 絞り込み | `filter` | `filterIcon` | 条件に合うものだけ見る |
| 並び替え | `sort` | `sortIcon` | 順番を変える |
| 更新 | `refresh` | `refreshIcon` | 新しくする |
| 元に戻す | `undo` | `undoIcon` | 取り消す |
| リンク | `link` | `linkIcon` | つなぐ・たどる |
| 外で開く | `external` | `externalIcon` | 別の場所で開く |
| 送る | `send` | `sendIcon` | 書いたものを送る |
| 完了 | `check` | `checkIcon` | できたことを確かめる |
| すんだ | `done` | `doneIcon` | 終わったことを示す |
| 情報 | `info` | `infoIcon` | 意味を知る |
| ヘルプ | `help` | `helpIcon` | 困ったときに見る |
| 注意 | `warning` | `warningIcon` | 進んでよいか確かめる |
| エラー | `error` | `errorIcon` | だめな所を知る |
| 通知 | `bell` | `bellIcon` | お知らせを見る |
| 鍵 | `lock` | `lockIcon` | 自分だけに見せる |
| 鍵を開ける | `unlock` | `unlockIcon` | みんなに見せる |
| 見せる | `eye` | `eyeIcon` | 隠したものを見る |
| 隠す | `eye-off` | `eyeOffIcon` | 見えないようにする |
| 自分 | `user` | `userIcon` | 自分の情報を見る |
| みんな | `users` | `usersIcon` | 仲間を見る |
| 会話 | `chat` | `chatIcon` | 話す・返事を見る |
| 手紙 | `mail` | `mailIcon` | 届いたものを読む |
| いいね | `heart` | `heartIcon` | よかったと伝える |
| お気に入り | `star` | `starIcon` | 大事なものに印を付ける |
| しおり | `bookmark` | `bookmarkIcon` | あとで見返す |
| 札 | `tag` | `tagIcon` | 種類で分ける |
| フォルダ | `folder` | `folderIcon` | まとめてしまう |
| 書類 | `file` | `fileIcon` | 文書を開く |
| カメラ | `camera` | `cameraIcon` | その場で撮る |
| 写真 | `image` | `imageIcon` | 撮ってあるものを選ぶ |
| マイク | `mic` | `micIcon` | 声で入れる |
| 再生 | `play` | `playIcon` | 始める |
| 一時停止 | `pause` | `pauseIcon` | 少し止める |
| 暦 | `calendar` | `calendarIcon` | 日にちで探す |
| 時刻 | `clock` | `clockIcon` | いつかを見る |
| 砂時計 | `timer` | `timerIcon` | あとどれくらいか知る |
| グラフ | `chart` | `chartIcon` | 変化を見る |
| 一覧 | `list` | `listIcon` | 並べて見る |
| 並び | `grid` | `gridIcon` | 絵で並べて見る |
| 地点 | `pin` | `pinIcon` | 場所を残す |
| 世界 | `globe` | `globeIcon` | 言葉や地域を選ぶ |
| 旗 | `flag` | `flagIcon` | 目標を立てる |
| 財布 | `wallet` | `walletIcon` | お金を見る |
| 買い物 | `bag` | `bagIcon` | 買うものを見る |
| 贈り物 | `gift` | `giftIcon` | 贈る・受け取る |
| 本 | `book` | `bookIcon` | 読む |
| すぐに | `bolt` | `boltIcon` | 急いでやる |
| 雲 | `cloud` | `cloudIcon` | どこからでも見る |
| 昼 | `sun` | `sunIcon` | 明るくする |
| 夜 | `moon` | `moonIcon` | 暗くする |
| 昼夜の切り替え | `contrast` | `contrastIcon` | 昼と夜を切り替える・端末に合わせる |
