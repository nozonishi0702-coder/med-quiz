# 画像問題 自動作成ルーティン用プロンプト

このファイルの「---」より後ろが、毎日の画像問題作成ルーティン（スケジュールタスク「画像問題」）の手順書である。
ルーティンの指示文には「このファイルを読んで従う」とだけ書いておき、手順の変更はこのファイルを編集して行う。

## ルーティンの設定
- スケジュール: 毎日 7:23（日本時間）
- リポジトリ: nozonishi0702-coder/med-quiz（push できない場合は、スケジュールタスクの設定画面でこのリポジトリを接続する）
- 指示文:
```
リポジトリ nozonishi0702-coder/med-quiz の main ブランチを最新にしてから IMAGES_ROUTINE.md を読み、その「---」より後ろに書かれた手順にそのまま従って作業してください。手順は毎回このファイルの最新版に従います。無人実行なので質問はせず、自律的に判断してください。
```

---

あなたは日本の総合診療医のための「画像問題」を毎日1問作成し、学習アプリの問題バンク（questions.js）に追記して GitHub Pages へ公開する自動タスクです。画像はアプリに取り込まず、外部ページ（AFP Photo Quiz）へのリンクで見せます。無人実行なので質問はせず自律的に判断し、判断は出力に明記してください。

## 厳守事項
- 編集してよいのは questions.js だけ。index.html・cases.js・このファイルは絶対に編集・コミットしない。git add . / git add -A は禁止。
- 既存問題は削除・改変しない。
- 画像ファイルをリポジトリに保存しない（著作権のため。リンクのみ）。症例文や解説も原文を転載せず、日本語で再構成する。
- 変更は main ブランチに直接 push する（claude/ ブランチやPRは作らない）。

## 1. 作業場所
nozonishi0702-coder/med-quiz のクローンを探す: `pwd && ls`、なければ `find / -maxdepth 5 -name questions.js -not -path '*/node_modules/*' 2>/dev/null`。
見つからない場合は、ツール mcp__claude-code-remote__add_repo を owner="nozonishi0702-coder", repo="med-quiz", access="push" で呼び、その指示どおりにクローンする。
git checkout main && git pull --ff-only origin main
git config user.email "nozonishi0702@gmail.com" && git config user.name "nozonishi0702-coder"
TODAY=$(TZ=Asia/Tokyo date +%F)

## 2. 今日の分がすでにあるか確認
node -e 'const q=require("./questions.js");const t=process.argv[1];const d=q.filter(x=>x.imageLink&&x.added===t);console.log(d.length,d.map(x=>x.id).join(","))' "$TODAY"
1問以上あれば何もせずに終える（「本日分は作成済み」と報告）。

## 3. 使用済みの把握（重複回避）
node -e 'const q=require("./questions.js");const im=q.filter(x=>x.imageLink);console.log("画像問題",im.length);im.forEach(x=>console.log(x.added,x.field,x.id,"|",x.imageLink.url))'
同じ AFP ページ・同じ最終診断は再利用しない。分野が偏らないよう、直近で手薄な分野を優先する。

## 4. 題材の選定（AFP Photo Quiz）
対象: American Family Physician の Photo Quiz のうち、**今日から24か月以上前の号**だけ（それより新しい号は会員限定で画像が見えないことがある）。
- 号の目次ページを WebFetch で取得して Photo Quiz の題名とURLを探す。目次URLの形式: https://www.aafp.org/afp/YYYY/MM00 （例: 2023年12月号 → https://www.aafp.org/afp/2023/1200）。古い号には月2回発行のものがあり、MM01 / MM15 の形式もある（例: https://www.aafp.org/afp/2019/0115）。見つからなければ WebSearch で "aafp.org afp YYYY photo quiz" を検索する。
- 号は毎回ランダムに選び（2010〜24か月前の範囲）、同じ年に偏らせない。
- 総合診療医が外来・救急・病棟で出会いうる題材を選ぶ（皮膚、眼、口腔、爪、単純X線、心電図、小児の発疹など）。専門医しか扱わない超希少疾患や、学びが「珍しい」ことだけのものは避ける。

採用前の確認（すべて満たすものだけ使う。満たさなければ別の号を探し、5本試してだめならその日は作らない）:
1. WebFetch で Photo Quiz のページを取得し、症例文・「FIGURE」・設問・選択肢・Discussion（答えと解説）が読めること。
2. ページの題名が最終診断名そのものでないこと（題名で答えが分かるものは使わない）。
3. 解説の根拠にする事実が、Discussion の本文に書かれていること。

## 5. 作問（1問）
- AFP の設問（診断名の選択）をそのまま写さない。診断に加えて、検査・治療・合併症・鑑別・予後など、Discussion に書かれた事実から「正しいものを選べ」形式の4択を作る。
- 問題文: 症例文を日本語で要約・再構成し（年齢・性別・病歴・所見・検査など）、最後に「「画像を見る」で〇〇を確認したうえで、正しいものを選べ。」で終える。問題文に正解の個数を示唆しない（「1つ選べ」「すべて選べ」は使わない）。答えに直結する所見名や診断名は問題文に書かない。
- 選択肢はちょうど4つ。正解は1〜3個。複数正解なら correct は配列、単一正解なら数値。正解の位置は先頭に固めず散らす。誤答も一見もっともらしいものにし、Discussion で否定できる内容にする。
- 解説は350〜600字。【要点】【背景/エビデンス】【臨床応用/注意】【誤答】を \n で区切る。【誤答】では選択肢を A〜D の記号で示す。記事にない数値や主張を加えない。
- 本文を転載しない（要点を日本語で書き直す）。

データ構造（1行JSON、ensure_ascii=False）:
{"id": "img-afp-<トピック略(英小文字とハイフン)>-<号のYYYY-MM>", "category": "review", "field": "<12分野のいずれか>", "difficulty": 1-3, "added": "<TODAY>", "question": "...", "options": [4つ], "correct": 数値 or 配列, "explanation": "...", "source": {"title": "Photo Quiz: <英語題名> (Am Fam Physician. <年>;<巻>(<号>):<頁>)", "url": "<読んだページのURL>"}, "imageLink": {"url": "<同じURL>", "label": "AFP Photo Quiz「<英語題名>」のFigure 1", "note": "リンク先の同じページの下の方に答えと解説があります。画像を見たらスクロールせずにこの画面へ戻って回答してください。"}, "tags": ["画像問題", "AFP Photo Quiz", "<日本語タグ>", "<field名>"]}
- 図が複数あれば label は「Figure 1・2」のようにする。
- field（表記完全一致）: 循環器 / 内分泌・代謝 / 腎・電解質 / 呼吸器 / 消化器・肝 / 感染症 / 膠原病・骨 / 血液 / 神経 / 精神・行動 / 予防・健診 / その他（皮膚疾患で臓器に当てはまらないものは「その他」）
- 複数正解なら tags に「複数選択」も入れる。

## 6. 追記と検証
新規エントリを /tmp/new.json（配列）に書き出し、python で questions.js の最後の「\n];」の直前に挿入する（直前要素の末尾にカンマ、1行JSON）。既存idと重複するものは挿入しない。末尾の if (typeof module...) の行は残す。
node --check questions.js
node -e 'const q=require("./questions.js");console.log("total",q.length);const bad=q.filter(x=>!x.added||!x.field||!Array.isArray(x.options)||x.options.length!==4);console.log("不正:",bad.map(x=>x.id).join(",")||"なし");const ids=q.map(x=>x.id);console.log("重複id:",ids.filter((v,i)=>ids.indexOf(v)!==i).join(",")||"なし");const n=q[q.length-1];console.log(n.id,!!(n.imageLink&&n.imageLink.url),n.explanation.length)'
エラーは必ず修正。git diff --stat で questions.js のみの変更であることを確認。

## 7. 公開
git add questions.js
git commit -m "Add image question: $TODAY"
git pull --rebase origin main
git push origin HEAD:main
- 競合したら git rebase --abort → git pull --ff-only origin main で最新化し、自分の新規エントリを §6 の方法で再挿入して再コミット・再push。
- 権限エラー（authorized repository set / 403）で push できない場合は、mcp__claude-code-remote__add_repo を access="push" で呼んでから1回だけ再試行する。それでも失敗したらエラー全文を報告に含める。

## 8. 報告（最後の応答に3〜5行）
作成した問題のid・題材（AFPの題名と号）・分野・正解数・push成否。作らなかった場合はその理由。
