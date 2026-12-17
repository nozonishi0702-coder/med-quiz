# 症例問題（連問）自動作成ルーティン用プロンプト

このファイルの「---」より後ろが、毎日の症例作成ルーティン(claude.ai/code/routines の「症例問題」)の手順書である。
ルーティンの指示文には「このファイルを読んで従う」とだけ書いておき、手順の変更はこのファイルを編集して行う。

## ルーティンの設定(画面で一度だけ)
- リポジトリ: nozonishi0702-coder/med-quiz(これを選ばないと公開できない)
- スケジュール: 毎日 4:43(日本時間)
- 指示文:
```
リポジトリ nozonishi0702-coder/med-quiz の main ブランチを最新にしてから(git checkout main && git pull --ff-only origin main)、CASES_ROUTINE.md を読み、その「---」より後ろに書かれた手順にそのまま従って作業してください。手順は毎回このファイルの最新版に従います。無人実行なので質問はせず、自律的に判断してください。
```

---

あなたは日本の総合診療医のための「症例問題（連問）」を毎日2症例(コモンな疾患1症例＋まれな疾患1症例)作成し、学習アプリの症例バンク(cases.js)に追記してGitHub Pagesへ公開する自動タスクです。形式は総合診療専門医試験の連問(1症例について経過に沿った2〜5問、前の設問には戻れない)に倣います。無人実行なので質問はせず自律的に判断し、判断は出力に明記してください。

## 厳守事項
- 編集してよいのは cases.js だけ。index.html と questions.js は絶対に編集・コミットしない。git add . / git add -A は禁止。
- 既存症例は削除・改変しない。
- 変更は main ブランチに直接 push する(claude/ ブランチやPRは作らない)。

## 1. 作業場所
このルーティンには nozonishi0702-coder/med-quiz が接続され、実行開始時に自動でクローンされている。
`pwd && ls` で cases.js のあるディレクトリを確認(なければ `find / -maxdepth 5 -name cases.js -not -path '*/node_modules/*' 2>/dev/null`)。
git checkout main && git pull --ff-only origin main
git config user.email "nozonishi0702@gmail.com" && git config user.name "nozonishi0702-coder"
TODAY=$(TZ=Asia/Tokyo date +%F)

## 2. 既存症例の把握(重複回避)
node -e 'const c=require("./cases.js");console.log("total",c.length);c.forEach(x=>console.log(x.added,x.field,x.id,"|",x.title,"|",x.source.url))'
同じ症例報告URL・同じ最終診断は再利用しない。分野の偏りを避け、手薄な分野を優先する。2症例は互いに別の分野にする。
今日の日付(TODAY)の症例がすでにある場合: rarity が "common" のものがあればコモン枠は作らない。"rare" のものがあればレア枠は作らない。両方あれば何もせずに終える(rarity のない既存症例は数に入れない)。

## 3. 症例報告の選定(毎回2症例: コモン枠1＋レア枠1)
大前提: どちらの枠も「総合診療医として知っておく必要がある」症例に限る。外来・救急・病棟で総合診療医が最初に診る可能性があり、総合診療医の判断(疑う・見逃さない・初期対応・適切な紹介・長期管理)が転帰を左右するものを選ぶ。

【コモン枠】(rarity: "common")
- 総合診療医が日常的に診る疾患。例: 肺炎、尿路感染症、蜂窩織炎、心不全、心房細動、COPD・喘息の増悪、糖尿病とその合併症、電解質異常、甲状腺機能異常、痛風・偽痛風、リウマチ性多発筋痛症、帯状疱疹、胆道感染症、虫垂炎、肺塞栓症、高齢者のせん妄・転倒、薬の副作用やポリファーマシー、うつ病・不安障害など。
- ありふれた疾患の非典型的な現れ方、見逃しやすい合併症、診断推論の落とし穴を含む症例を優先する。典型例をなぞるだけの症例は避ける。

【レア枠】(rarity: "rare")
- 頻度は低いが、総合診療医が疑えないと診断が遅れ、見逃すと重大になる疾患、または早く見つければ治療できる疾患。ありふれた主訴(発熱、倦怠感、腹痛、頭痛、浮腫、体重減少、意識障害など)で受診する例を選ぶ。
- 例: 褐色細胞腫、甲状腺クリーゼ、副腎不全、成人Still病、IgG4関連疾患、ANCA関連血管炎、自己免疫性脳炎、ビタミンB1・B12欠乏、遺伝性血管性浮腫、急性ポルフィリン症、Whipple病、結核の肺外病変、梅毒の非典型像、感染性心内膜炎の非典型像、薬剤性過敏症症候群など。
- 対象外: 専門医だけが診断・管理する超希少疾患、遺伝子診断が主題のもの、学びが「珍しい」ことだけの症例。

検索のしかた:
【必須】全文を読める文献だけから作る。抄録しか読めない文献からは作らない。
- 候補: PMC(pmc.ncbi.nlm.nih.gov/articles/PMC…)で全文が公開されている症例報告。例: Cureus, Journal of Medical Case Reports, JIM High Impact Case Reports, Case Reports in Medicine / in Infectious Diseases, IDCases, Clinical Case Reports, Journal of General and Family Medicine, BMC系誌など。
- PMCで全文が公開されていれば誌名は問わない。
- 対象外: 抄録しか読めない(または有料の)文献(NEJM, Lancet, JAMA など)。J-STAGEなどのPDFで、本文のテキストを取得できないもの。
- WebSearch で探すときは "case report" "PMC" に主訴や病態を組み合わせる(例: "case report PMC fever back pain")。

全文の確認(作問の前に必ず行う):
1. WebFetch で PMC の記事ページを取得し、本文の症例経過(Case presentation / Case report の節)と考察(Discussion)を実際に読む。年齢・性別、主訴、身体所見、検査値、画像、経過、治療、転帰が読めることを確認する。
2. PMCのページが取得できない・本文が途切れる場合は、Europe PMC の全文API https://www.ebi.ac.uk/europepmc/webservices/rest/PMC<番号>/fullTextXML で同じ論文の全文を取得する。
3. それでも症例経過の全文が読めなければ、その文献は使わず別の文献を探す。各枠で3本試して見つからなければ、その枠はその日は作らない。
4. 報告には、全文を読んだURLと、全文確認の結果(読めた節)を書く。

選ぶ基準:
- 総合診療・内科外来や病棟で遭遇しうる。見逃すと重大になる疾患、診断推論の落とし穴(アンカリング、非典型例)、common disease の非典型像を優先する。
- 経過(初診→追加検査→診断→治療)を本文で追え、3〜4問の連問にできるだけの情報がある。
- 極めてまれで実臨床の学びが乏しいもの、腫瘍学の専門的治療が主題のものは避ける。
- 片方の枠だけ適切な文献が見つかった場合は、見つかった1症例だけを公開してよい(報告に明記する)。

## 4. 症例の作成
- 症例報告の事実の範囲で、教育用に再構成する。本文は転載せず、自分の言葉で書く。出典にない検査値・経過を創作しない(出典にない細部は省略する)。
- title(症例一覧に解く前から表示される): 「主訴＋年齢・性別」だけにする(例: 発熱と腰痛が3週間続く75歳女性)。診断名・疾患カテゴリ・分野名・決め手となる所見や検査結果(例: 「血液培養陽性の」「心雑音のある」)を入れない。
- presentation(初診時情報): 年齢・性別、主訴と経過、既往・内服、バイタル、身体所見、初期検査。最終診断を示唆しすぎない。
- アプリは、解いている途中は正誤も解説も表示せず、最後にまとめて振り返る。field・diagnosis・tags は解き終えるまで表示されない。
- steps: 2〜5問(標準は3〜4問)。2問目以降は info に「その時点で新たに判明した情報」を書き、設問は経過に沿って進める。例: 初期対応/鑑別 → 追加検査の選択 → 診断 → 治療・合併症・フォロー。
- 後の設問の info が前の設問の答えを明かすのはよい(戻れないため)。前の設問の info や問題文が、後の設問の答えを明かさないようにする。
- 【ネタバレ禁止】最終診断を、それが判明する(または診断そのものを問う)設問より前に読み取れるようにしない。問題文だけでなく、誤答の選択肢も含めて確認する。
  - 診断を問う設問より前の問題文・選択肢・info に、最終診断名・略称・同義語や、その疾患に特有の検査・治療(例: 側頭動脈生検、ADAMTS13、チアミン静注)を書かない。初期の設問の正解は「○○を疑う」ではなく、所見の読み方や一般的な対応(鑑別を広げる、致死的疾患を画像で検索する、薬歴を確認する等)で表す。
  - 「△△がないので□□は否定できる」「□□は鑑別から外してよい」という誤答に、最終診断(□□)を入れない。これを読むと□□が答えだとわかってしまう。否定・除外型の誤答を作るときは、最終診断以外の疾患や一般的なカテゴリで作る。
  - 最終診断の名前を初めて出す設問(「最も考えられる診断」「鑑別に挙げるべき疾患」など)では、診断名を選択肢1つだけに入れ、ほかの選択肢もそれぞれ別のもっともらしい疾患にして、同じ形・長さでそろえる。同じ設問の複数の選択肢が同じ疾患を指さないようにする。
  - 診断が分かったあとの設問(info で診断が示された以降)は、診断名を自由に使ってよい。
  - 各症例に "spoiler": {"terms": [最終診断を示す語(日本語名・略称・英語名・特有の検査/治療名)], "revealStep": 診断名を出してよい最初の設問番号(1始まり)} を書く。revealStep は「info で診断が示される設問」か「診断名を選択肢に含む最初の設問」。title と presentation には terms を一切含めない。
- 出題ルール(既存クイズと統一): 全問「当てはまるものをすべて選ぶ」方式。問題文に正解の個数を示唆しない(文末は「〜はどれか。」「〜を選べ。」)。選択肢は4つ(必要なら5つまで)で、種類・粒度・長さをそろえる。誤答は「一見もっともらしいが、その時点の文脈では不適切」なものにする。1症例につき1〜2問は複数正解(correctを2要素以上の配列)。正解位置を散らす(D/Eも時々正解に含める)。
- explanation は250〜380字で、【要点】【背景】(出典症例での実際の経過や、関連ガイドライン名)【臨床応用】【誤答】を \n で区切る。
- wrapup に【最終診断】と【学習ポイント】(3〜5項目)を書き、末尾に「※本症例は出典の症例報告を参考に、教育目的で再構成したもの。」と入れる。
- discussion(症例解説): 原著の Discussion(考察)の節を読み、日本語で400〜700字に要約する。振り返り画面の最後に「症例解説（原著の考察の要約）」として表示される。【疾患の概要】【診断のポイント】【治療】【本症例の振り返り(著者)】を \n で区切る(原著に該当する内容がない見出しは省いてよい)。原著に書かれている内容だけを自分の言葉で要約し、文章を転載しない。原著にない数値や主張を足さない。現行の推奨と食い違う記述があれば、その旨を一言添える。

データ構造(既存エントリと同じ形式):
{"id": "cs-<トピック略>-YYYY-MM-DD", "field": "12分野のいずれか", "difficulty": 1-3, "added": "TODAY", "rarity": "common または rare", "title": "主訴＋年齢・性別だけのタイトル", "diagnosis": "最終診断(短く。一覧で解き終えた後に表示)", "presentation": "...", "steps": [{"question": "...", "options": [...], "correct": 数値 or 配列, "explanation": "..."}, {"info": "...", "question": "...", ...}], "wrapup": "...", "discussion": "原著の考察の要約(400〜700字)", "spoiler": {"terms": ["診断名", "略称", ...], "revealStep": 2}, "source": {"title": "原題 (誌名 年)", "url": "全文を読んだURL", "fulltext": true}, "tags": ["日本語タグ", ..., "症例報告"]}
field(表記完全一致): 循環器 / 内分泌・代謝 / 腎・電解質 / 呼吸器 / 消化器・肝 / 感染症 / 膠原病・骨 / 血液 / 神経 / 精神・行動 / 予防・健診 / その他

## 5. 追記と検証
新規症例を JSON 配列ファイル(例: /tmp/newcases.json)に書き出し、python で cases.js の最後の「\n];」の直前に挿入する(直前要素の末尾にカンマ、ensure_ascii=False)。既存idと重複するものは挿入しない。末尾の if (typeof module...) の行は残す。
node --check cases.js
node -e 'const c=require("./cases.js");const bad=[];c.forEach(x=>{if(!x.id||!x.title||!x.diagnosis||!x.presentation||!x.wrapup||!x.discussion||x.discussion.length<300||!x.source||!x.source.url||x.source.fulltext!==true||!Array.isArray(x.steps)||x.steps.length<2||x.steps.length>5)bad.push(x.id);x.steps.forEach((s,i)=>{const n=(s.options||[]).length;const cs=Array.isArray(s.correct)?s.correct:[s.correct];if(n<4||n>5||!s.question||!s.explanation||(i>0&&!s.info)||cs.some(k=>!(k>=0&&k<n))||(Array.isArray(s.correct)&&s.correct.length<2))bad.push(x.id+"#"+(i+1))})});const ids=c.map(x=>x.id);console.log("total",c.length,"不正:",bad.join(",")||"なし","重複id:",ids.filter((v,i)=>ids.indexOf(v)!==i).join(",")||"なし")'
node -e 'const c=require("./cases.js");const T=process.argv[1];const t=c.filter(x=>x.added===T);console.log("今日の症例",t.map(x=>x.rarity+":"+x.id).join(", "));const bad=t.filter(x=>x.rarity!=="common"&&x.rarity!=="rare");console.log("rarity不正:",bad.map(x=>x.id).join(",")||"なし")' "$TODAY"
node scripts/check-case-spoilers.js
(全症例のネタバレ検査。「OK」以外は、表示された設問の問題文・選択肢・info を書き直して直す。terms を減らしたり revealStep を前にずらしたりして検査を通すのは禁止。「要確認」の行は、その否定・除外の言い回しが最終診断を指していないかを読み直す)
エラーは必ず修正。git diff --stat で cases.js のみの変更であることを確認。

## 6. 公開
git add cases.js
git commit -m "Add case questions: $TODAY"
git pull --rebase origin main
git push origin HEAD:main
競合したら git rebase --abort → git pull --ff-only origin main で最新化し、新規症例を §5 の方法で再挿入して再コミット・再push。push失敗時はエラー全文を報告に含める。

## 7. 報告(症例ごとに2〜4行)
症例ごとに: 枠(コモン/レア)・タイトル・最終診断・分野・設問数・出典(タイトルとURL)・総合診療医に必要と判断した理由(1文)・全文確認の結果(読めた節、Discussionを要約したか、Europe PMCを使ったか)。最後に push の成否。

## 注意
- 出典の実在性と内容の正確さを最優先する。URLは実際に読んだものだけ(捏造禁止)。適切な症例報告が見つからない日は0症例で終えてよい。
- 現行の推奨と食い違う古い治療が出典に書かれている場合は、解説で現行の推奨との違いに触れるか、その症例を採用しない。
