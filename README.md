# 効く広告、はめ込むだけ。

心理学・行動経済学に基づいたテンプレートに、見出し・写真・価格・お客さんの声をはめ込むだけで、効くポスター／ネット広告が作れるアプリ。

**強み：使いやすさ × 行動経済学・心理学に基づいていること。** Canvaは自由に作れるけど「効くかどうか」は教えてくれない。このアプリは、はめ込むだけで心理学的に効く形になり、チェックで理由まで分かる。

## できること

- テンプレート3種：イベント告知／商品販売／メンバー募集
- 見出し15文字チェック、写真アップロード、価格・通常価格、声、締切、CTA
- サイズ切替：縦ポスター／Instagram正方形／ストーリーズ
- 心理学チェック8項目・100点満点＋具体的な直し方
- PNG保存（縦1080×1440／正方形1080×1080／ストーリーズ1080×1920）
- 「見つける」テンプレートギャラリー（参考：Canva）：架空のテンプレート9件（イベント/商品/メンバー各3件、業種タグ付き）。目的の絞り込み＋キーワード検索（業種・店名・見出し）で探せて、タップで文言とデザイン（フォント・色・背景）ごと「作る」に読み込まれる。履歴もカード表示
- Canva風の編集体験：ポスターの文字を直接タップして編集（入力欄と自動同期）、フォント切替（明朝／ゴシック／丸ゴシック）、目立つ色（アクセント）の切替、背景色切替。目立つ色はボタンと細線だけに限定し、心理学の型（配置・1色だけ目立たせる）は崩れない。デザインは端末に保存され、履歴・PNG保存にも反映される
- Pinterest連携（試作品版）：「作る」画面の写真欄の下にパネルあり。キーワードでPinterest検索ページを開ける／画像URL（i.pinimg.com等）を貼ると写真として取り込める。ピンのページURLやCORSで読めない画像は正直にエラーを出し、保存してアップロードする手順を案内する。権利注意（他人の作品・商用利用は許可があるものだけ・参考用途推奨）を画面に明記
- 登録・ログイン、作成履歴、アプリ内AI（見出し案・サブコピー案・改善提案）
- PWA対応：公開URLをスマホで開いて「ホーム画面に追加」すると、アプリとして開ける
- スマホ（下部タブ）とパソコン（サイドナビ）両対応のアプリUI

## 誠実さのルール（絶対に守る）

- お客さんの声・価格・締切は、本当のことだけ。架空の声、嘘の定価、作った締切は禁止
- 色はオフホワイト／墨黒＋オレンジ最小限。写真でポップさを出す
- 写真・素材の権利は利用者責任（利用規約に明記）

## ファイル構成

| ファイル | 役割 |
|---|---|
| `index.html` | アプリ本体（HTML/CSS/JS 1ファイル） |
| `manifest.json` / `sw.js` / `icons/` | PWA（ホーム画面追加・オフライン骨格） |
| `api/ai.js` | 本物のAI接続（Vercel Serverless Function → Gemini API） |
| `terms.html` / `privacy.html` | 利用規約・プライバシーポリシー（下書き） |
| `package.json` | Vercelが `api/ai.js` をESMとして読むための設定 |

## ローカルで開く

`index.html` をブラウザで開くだけ。アカウント・履歴はこの端末の中（localStorage）に保存され、AIは端末の中の型（ルールベース）で案を作る。

## 一般公開の手順（GitHub → Vercel）

### 1. GitHubに上げる
1. GitHubで新しいリポジトリを作る（例：`kiku-koukoku-app`、公開/非公開どちらでも可）
2. このフォルダの中身をアップロードする（Web画面の「uploading an existing file」でも、gitコマンドでも可）
   - `.gitignore` により旧版バックアップ（`index-v*.html`）と `.env` は上がらない

### 2. Vercelで公開する
1. VercelにGitHubアカウントでログインし、「Add New → Project」
2. 上のリポジトリを選んで Import（Framework Preset は「Other」、設定変更なしでDeploy）
3. `https://○○○.vercel.app` のURLが発行される。これが一般公開URL
4. 以後はGitHubにpushするたびに自動で再公開される

### 3. 本物のAIを有効にする（環境変数）
1. Google AI Studio（https://aistudio.google.com/apikey）でGemini APIキーを発行する
2. Vercelのプロジェクト → Settings → Environment Variables に追加：
   - `GEMINI_API_KEY` = 発行したキー（**コードやGitHubには絶対に書かない**）
   - （任意）`GEMINI_MODEL` = 使うモデル名。未設定なら `gemini-2.5-flash`
3. Vercelで再デプロイ（Deployments → 最新の「…」→ Redeploy）
4. 公開URLでAIタブを開き、「AI（Gemini）が案を作りました」と出れば本物AIが動いている
   - つながらないときは自動で端末内の型にフォールバックするので、アプリが壊れることはない

### 4. スマホでアプリとして使う
公開URLをスマホで開く → 共有メニュー →「ホーム画面に追加」。アイコンからアプリとして起動できる。

## アカウント・履歴を本物にする（次の段階）

今は localStorage（端末の中だけ）。本物化は Supabase（無料枠あり）が候補。

1. Supabaseでプロジェクトを作り、Authentication（メール＋パスワード）を有効化
2. テーブル `history` を作る：`id / user_id / type / size / data(jsonb) / photo(text) / created_at`。RLSで「自分の行だけ読み書き可」にする
3. `index.html` の `store`（DataStoreの受け口とコメントしてある部分）の中身を、SupabaseのAPI呼び出しに差し替える。呼び出し側（登録・履歴の画面コード）は変えなくてよい設計にしてある
   - `kiku_users` → Supabase Auth の signUp / signInWithPassword
   - `kiku_session` → Supabase のセッション
   - `kiku_history` → `history` テーブルの select / insert / delete
4. SupabaseのURLとanon keyは公開してよい鍵（RLSで守る）。service_role key は絶対にフロントに置かない
5. 切り替えたら `privacy.html` の「現在の保存方法」を更新する

## Pinterest API連携を本物にする（次の段階）

今は試作品版（検索ページへのリンク＋画像URLの取り込み）。本番で「アプリの中でPinterestのピンを検索して取り込む」には、Pinterest公式APIのアプリ審査が必要。

1. Pinterestアカウントで [Pinterest Developers](https://developers.pinterest.com/) に登録し、アプリを作成する（アプリ名・説明・プライバシーポリシーURL＝公開後の `privacy.html` を用意）
2. 最初は Trial access（自分のアカウントでのテスト用）。審査を通すと Standard access になり、一般ユーザーが使えるようになる
3. OAuth 2.0 でユーザーが自分のPinterestアカウントを連携する形にする（スコープ例：`pins:read`、`boards:read`。書き込みが要る場合のみ `pins:write`）
   - 認可URL → コールバックで認可コード受領 → サーバー側（Vercel Serverless Function）でアクセストークンに交換。**App secret は絶対にフロントに置かず、Vercelの環境変数に入れる**
4. APIで取得できるのは、連携したユーザー自身のピン・ボードが中心（他人のピンの自由検索はAPIでは基本できない）。「自分の保存したピンから写真を選ぶ」体験として設計する
5. 取り込んだ画像の権利は元の権利者のもの。商用利用の可否は利用者が確認する旨を、利用規約と画面の注意書きに残す（試作品版の注意書きをそのまま活かす）
6. スクレイピング（ページを自動で読み取る方法）はPinterestの規約違反になるので使わない。公式API＋審査の正規ルートのみ

## 次にユーザーがやること

- [ ] GitHubアカウント作成（なければ）→ リポジトリ作成 → このフォルダをアップロード
- [ ] Vercelアカウント作成（GitHub連携）→ Import → 公開URLを確認
- [ ] Google AI StudioでGemini APIキー発行 → Vercelの環境変数 `GEMINI_API_KEY` に設定 → 再デプロイ
- [ ] 公開URLをスマホで開いて「ホーム画面に追加」、AIが本物になっているか確認
- [ ] OGP画像（`og:image`）を公開URLの絶対URLに書き換える（今は相対パス `icons/icon-512.png`。SNSシェア時の画像表示用）
- [ ] アプリ名・ドメインを決める（独自ドメインは年1,000〜2,000円程度、Vercelに接続可能）
- [ ] 利用規約・プライバシーポリシーの下書きを確認し、問い合わせ先を入れる
- [ ] （次の段階）Supabaseでアカウント・履歴を本物化
