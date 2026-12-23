<h1>Stella | Ludorchester</h1>

<p><a href="https://ludorchester.github.io/">ゲーム開発ガイドを開く</a></p>

<p>記事の原稿は <code>articles/</code> の HTML です。<br>
記事名と分類は <code>articles.json</code> で管理します。<br>
登録順に識別子、目次のタイトル、分類を指定します。<br>
分類は planning、design、engineering、tools、art、sound、scenario、common、projects です。</p>

<p>記事のリンクは <code>#CSharp-First</code>、章へのリンクは <code>#Learning-Roadmap/design</code> の形で書きます。<br>
図は <code>docs/diagrams/</code> に置き、本文から <code>diagrams/ファイル名.png</code> で参照します。<br>
分類を変更したら <code>docs/reader.js</code> の読む順番と <code>docs/sections.js</code> の執筆候補も確認します。</p>

<p>Python 3.10 以上で <code>python build.py</code> を実行すると、内部リンクと画像を検査し、<code>docs/library.js</code> を生成します。<br>
生成物の直接編集は避けてください。<br>
<code>docs/index.html</code> で動作を確認し、原稿と生成物を一緒にコミットします。<br>
GitHub Pages は main ブランチの docs を公開します。</p>

<h2>記事に実演や練習を入れる</h2>
<p>手順を読むだけでは変化を追いにくいときに、説明のすぐそばに置きます。<br>
最初に見る場所と、確かめたい結果を本文にも書きます。<br>
例は <code>articles/Unity-Time.html</code> の <code>figure data-motion="coroutine"</code> です。</p>
<p>短い実演と比較図は <code>docs/scenes.js</code>、再生操作と練習は <code>docs/motion.js</code>、見た目は <code>docs/motion.css</code> にあります。<br>
種類を増やすときは <code>build.py</code> の <code>demo_ids</code> にも追加します。<br>
自動再生せず、停止したままでも要点が分かることを確認します。<br>
PC とスマホ幅で、操作中の文字のはみ出し、再生の終わり、別の記事から戻ったときの状態を点検します。</p>

<h2>更新履歴と Discord のお知らせ</h2>
<p>お知らせを出すときは <code>updates.json</code> の先頭に項目を追加します。<br>
日付は日本時間の公開日、id は今後も変えない一意の英小文字・数字・ハイフンとします。<br>
分類は「お知らせ」「新着記事」「記事更新」「機能追加」「修正」のいずれかです。<br>
リンク先は記事の識別子、Home、updates（更新履歴）などを1〜3件指定します。<br>
最初のリンクが Discord 通知の主な案内先になります。<br>
先頭の項目がホームに出ます。<br>
ここに書いた内容は notify の値にかかわらず一般公開されます。</p>

<p><code>python -B build.py</code> で再生成し、<code>python -B stella_updates.py</code> で先頭の通知内容を送信せずに確認できます。<br>
<code>python -B -m unittest test_stella_updates</code> は外部送信なしで動きます。<br>
原稿と <code>docs/updates.js</code> は同時に更新してください。</p>

<p>送信を開始するときは、投稿先チャンネルの Webhook URL を GitHub Actions のシークレット <code>DISCORD_WEBHOOK_URL</code> に登録し、リポジトリ変数 <code>STELLA_DISCORD_ENABLED</code> を <code>true</code> に設定します。<br>
URL を原稿・コードやログに書かないでください。<br>
main への反映時、直前の版にない ID で notify が true の項目だけを、公開サイトの履歴と照合してから一通にまとめます。<br>
初回導入・既存項目の変更・再実行では送信しません。<br>
送信に失敗した場合は、再度案内を出す前にチャンネルと Actions の記録を確認してください。</p>
