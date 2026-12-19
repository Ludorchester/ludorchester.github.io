<h1>Stella | Ludorchester</h1>

<p><a href="https://ludorchester.github.io/">ゲーム開発ガイドを開く</a></p>

<p>記事の原稿は <code>articles/</code> の HTML です。<br>
記事名と分類は <code>articles.json</code> で管理します。<br>
登録順に識別子、目次のタイトル、分類を指定します。<br>
分類は planning、design、engineering、tools、art、sound、common、projects です。</p>

<p>記事のリンクは <code>#CSharp-First</code>、章へのリンクは <code>#Learning-Roadmap/design</code> の形で書きます。<br>
図は <code>docs/diagrams/</code> に置き、本文から <code>diagrams/ファイル名.png</code> で参照します。<br>
分類を変更したら <code>docs/reader.js</code> の読む順番と <code>docs/sections.js</code> の執筆候補も確認します。</p>

<p>Python 3.10 以上で <code>python build.py</code> を実行すると、内部リンクと画像を検査し、<code>docs/library.js</code> を生成します。<br>
生成物の直接編集は避けてください。<br>
<code>docs/index.html</code> で動作を確認し、原稿と生成物を一緒にコミットします。<br>
GitHub Pages は main ブランチの docs を公開します。</p>
