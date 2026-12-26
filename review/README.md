# Stella Editor の掲載受付

## ローカル確認

Node.js 24 でリポジトリ直下から `node review/local.mjs` を起動し、[Stella Editor](http://127.0.0.1:8776/editor/) を開く。
「書きかけの星」のサンプルを開いて「掲載を依頼」→「掲載依頼を試す」を選ぶ。
終了は Ctrl+C。ローカルサーバーは 127.0.0.1 だけで待ち受ける。
原稿と画像はブラウザに残り、サーバー上での処理はメモリ内で完結する。
GitHub の通信部分は模擬実装で、秘密鍵も Discord の Webhook も使わない。
テストは `node --test review/test.mjs` で実行する。

## 本番の掲載受付

- 本番は https://ludorchester.github.io/editor/ 。組織外からも認証できるように専用 GitHub App の公開範囲は Public にする。利用者は GitHub で本人確認するだけで、インストールやリポジトリへの書き込み権限は不要。コールバック URL は本番 Editor に限定する。
- 管理者は Ludorchester 内の ludorchester.github.io だけにインストールする。権限は Contents と Pull requests の読み書き、Metadata の読み取り。コードでもリポジトリを固定し、利用者の権限でリポジトリを変更しない。
- Worker の名前には作成時の test が残る。既存の Secrets を保持するため、名前を変えずにリポジトリ直下で `npx wrangler deploy --config review/wrangler.toml --keep-vars` を使う。本番でローカルの模擬受付を使わない。受付を止めるには Worker のルートを無効化する。
- CLIENT_ID は公開識別子。CLIENT_SECRET と PRIVATE_KEY_PKCS8（PKCS#8 DER の Base64）は Worker Secrets のみで管理する。秘密値や原稿をログに出さない。公開側にはクライアント ID と受付先だけを設定する。
- 公開前に `node --test review/test.mjs` と `python -X utf8 -B build.py` を実行する。無料枠の上限や通信障害で受付に失敗した場合は、下書きを残し、同じ依頼がすでに作成されていないか確認する。
- 既存の PR 通知ワークフローが Discord に通知する。GitHub 上の作成者はアプリで、投稿者は PR 本文のプロフィールから確認できる。

## 送信の仕組み

公開前の確認を通すと、同じタブで GitHub の本人確認に進む。
依頼ごとに state、PKCE、原稿のハッシュと10分の有効期限を使う。
コールバック後、署名用の秘密鍵は Worker 内だけで使い、投稿者のトークンは本人確認にのみ利用する。
GitHub に書くファイルと送信先はサーバー側で固定する。元記事と異なる版に対する編集は拒否する。
依頼本文の上限は画像を含む JSON で 8 MB、新しい画像は10枚まで。HTML のタグや属性、画像のパス・形式・サイズとハッシュを検査する。画像の内容や著作権、個人情報は管理者がマージ前に確認する。
アプリが作成できるのはコード上で新規ブランチと掲載依頼まで。自動マージはしない。

[Workers 無料枠](https://developers.cloudflare.com/workers/platform/limits/) ・ [Workers Secrets](https://developers.cloudflare.com/workers/configuration/secrets/) ・ [GitHub のユーザー認証](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app) ・ [GitHub App の認証](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app)
