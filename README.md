<h1>Stella | Ludorchester</h1>

<p><a href="https://ludorchester.github.io/">ゲーム開発ガイドを開く</a></p>

<h2>記事を書く前に</h2>
<p>記事の生成・改稿には <a href="AGENTS.md">Stella の記事生成ルール</a> を使います。別のツールで下書きを作る場合も、ルールと公開可能な資料を一緒に渡してください。<br>
執筆例は <a href="articles/Start-Here.html">「このサイトの使い方」の執筆者向けガイド</a> にあります。Editor では「執筆サポート」から開けます。</p>

<h2>原稿と公開データ</h2>
<p>記事の原稿は <code>articles/</code> の HTML です。<br>
記事名と分類は <code>articles.json</code> で管理します。<br>
登録順に識別子、目次のタイトル、分類を指定します。<br>
分類は planning、design、engineering、tools、art、sound、scenario、common、projects です。</p>

<p>記事のリンクは <code>#CSharp-First</code>、章へのリンクは <code>#Learning-Roadmap/design</code> の形で書きます。<br>
図は <code>docs/diagrams/</code> に置き、本文から <code>diagrams/ファイル名.png</code> で参照します。<br>
分野・目的別の一覧と学習順は <code>catalog.json</code> で管理します。</p>

<p>Python 3.10 以上で <code>python build.py</code> を実行すると、内部リンクと画像を検査し、<code>docs/library.js</code> を生成します。<br>
生成物の直接編集は避けてください。<br>
<code>docs/index.html</code> で動作を確認し、原稿と生成物を一緒にコミットします。<br>
GitHub Pages は main ブランチの docs を公開します。</p>

<h2>記事が増えたときの分類と見つけ方</h2>
<p>原稿と識別子は一つにします。正式な分類は <code>articles.json</code> に登録し、別の分野からも読みたい記事は <code>catalog.json</code> の <code>shelves</code> から参照します。<br>
たとえば Unity の効果音の記事はサウンド所属のまま、ゲームエンジニアの子にある Unity からも開けます。Git の原稿は Editor では共通に保存し、読者側では <code>primary</code> によって Git にまとめます。</p>

<ul>
<li><code>sections</code> の順番は Editor と掲載受付で共有する分類番号です。既存の番号を変えず、読み手向けの新しい入口は <code>shelves</code> の末尾に追加します。公開済みの <code>#s9</code>（Git）、<code>#s10</code>（Unity）、<code>#s11</code>（Unreal Engine）も維持します。ホームの順序だけを変える場合は <code>order</code> を使います。</li>
<li><code>parent</code> がある入口は親分野の中にカードで表示します。対象記事は <code>prefix</code> と <code>members</code> の和集合です。<code>Git-</code>、<code>Unity-</code>、<code>Unreal-</code> で始まる識別子は自動で集めます。Editor が発行した識別子は <code>members</code> に追加できます。</li>
<li><code>path</code> は初めての人が一つの成果物を作る順番です。分野ごとの学習順が決まるまでは <code>path</code> を空配列にし、<code>goal</code> と <code>articles/Learning-Roadmap.html</code> に準備中と記載します。個別の記事はそのまま記事一覧に掲載できます。公開時はその分野の章リンクを新しい見出しに移し、<code>articles/Start-Here.html</code> の案内も確認します。</li>
<li><code>topics</code> は目的別にまとめる記事です。<code>inheritTopics</code> を使うと親のまとまりを引き継ぎます。どの目的にも登録されていない記事も一覧に残ります。</li>
<li><code>lookup</code> には操作名、読み、検索語、説明のある章を登録します。分野ガイドと検索結果は同じ索引を使います。名前の変更で古いリンクが切れないよう、公開した章のアンカーは維持します。</li>
</ul>

<h3>Astrarium に表示する記事のつながり</h3>
<p>まず、読者がリンクを開かずに結果を確かめられるか試します。たとえば追従カメラの記事には、玉を動かす前後のカメラ座標まで書きます。別の設定や実験が必要になる場合は、どんなときに使うかを添えて該当する章へリンクします。</p>
<ul>
<li>実線は本文で参照している記事同士を結びます。片方にリンクがあれば、どちらの星からもたどれます。同じ記事の複数の章にリンクしても実線は一本です。</li>
<li>パンくず、末尾の「次に試す」、総合案内の <code>Start-Here</code>、<code>Learning-Roadmap</code>、<code>Unity-CSharp</code> からの案内は実線に含めません。総合案内を増やすときは <code>docs/tree.js</code> の <code>treeLinks</code> を確認します。</li>
<li>点線は分野とその分野の記事を結びます。学習順や同じ分類に入っていることだけで記事同士を結ぶことはありません。最初の星図に出ていない記事も「記事一覧」から選べます。</li>
</ul>

<p><code>python -B build.py</code> は <code>docs/sections.js</code> も生成します。<code>python -B -m unittest test_catalog test_stella_updates</code> で分類、章へのリンク、図の順番、通知を検査します。公開用の画像やリンクを消す前に、原稿以外に通知や執筆画面から参照されていないかも確認します。</p>

<h2>Wiki の画像とアニメーションの仕上げ</h2>
<p>記事の解説画像を作るときの Codex スキルは <code>$stella-wiki-images</code> です。配布するゲーム仕様書のページ自体に入れる絵は <code>$stella-spec-images</code> で別に制作します。選び方は <a href="AGENTS.md">記事生成ルール</a> にあります。</p>
<p>作例は <a href="https://ludorchester.github.io/#Unity-Errors/cs1002">Console の行と列</a> と <a href="https://ludorchester.github.io/#Unity-Physics">床の当たり判定</a> です。前者はコードをコピーできる HTML、後者は同じ時点で左右を見比べられる実演です。</p>
<p>既存の解説図の描画元は <code>diagrams.cjs</code> です。再出力する場合は日本語フォントのある環境で Node.js と <code>playwright-core</code> を用意し、リポジトリの直下から <code>node diagrams.cjs</code> を実行します。既定のブラウザーは Edge です。画像の高さを変えたら原稿の寸法も合わせます。通常の記事ビルドでは再出力は不要です。</p>

<h3>実寸で見直す</h3>
<ul>
<li>PC と幅 390px・320px の記事で、拡大せずに主役と必要な値を指せるか確かめます。図内の主要ラベルは表示時 14px 程度から試し、狭い画面では説明を図の下に移すか配置を変えます。端末での読みやすさを優先してください。</li>
<li>実画面は必要な領域を切り出し、操作対象が周囲の何を目印に見つかるかを残します。ラベルでボタンを隠さず、個人名や非公開のパスが写っていないか原寸でも確認します。</li>
<li>動きは同じ開始状態から比べます。床の例なら、接触前は両方の玉が同じ高さで、接触後は片方だけが止まります。再生中の一瞬を見逃しても、停止して何が起きたか分かるようにします。</li>
<li>一時停止、途中への移動、最初からの再生、動きを減らす設定、文字拡大、横向きも確認します。本文の説明、数値、図の状態、読み上げが食い違ったら、同じ状態を参照するように直します。</li>
</ul>

<h2>記事に実演や練習を入れる</h2>
<p>手順を読むだけでは変化を追いにくいときに、説明のすぐそばに置きます。<br>
最初に見る場所と、確かめたい結果を本文にも書きます。<br>
例は <code>articles/Unity-Time.html</code> の <code>figure data-motion="coroutine"</code> です。</p>
<p>短い実演と比較図は <code>docs/scenes.js</code>、再生操作と練習は <code>docs/motion.js</code>、見た目は <code>docs/motion.css</code> にあります。<br>
Git の図と動きは <code>docs/git-flow.js</code>、操作名・再生時間・読み上げは <code>docs/git-motion.js</code>、共通の見た目は <code>docs/git-motion.css</code> で管理します。<br>
Git の各操作は説明、使用例、図の順で一つの <code>details</code> にまとめます。説明のリンク先は <code>summary</code> の名前（例 <code>pull</code>）、図への直通リンクは <code>figcaption</code> の名前（例 <code>git-pull</code>）です。<br>
Git の図は既存の Editor で扱える名前付き図版として登録し、閲覧時に対応する実演を取り付けます。新しい図は <code>build.py</code> の <code>demo_ids</code> を更新します。原稿で新しい <code>data-motion</code> 属性値を使う場合は掲載受付の許可リストにも追加します。<br>
図の中には説明文や手順一覧を置きません。対象の操作で使う枝、ファイル、値だけを残します。履歴をつなぐ線、リモートとの受け渡し、枝名の移動を描き分けます。<br>
本文を隠し、何がどこへ移り、どこは変わらなかったかが読み取れるかを確かめます。Pull と Fetch には同じ開始状態を使います。<br>
自動再生せず、停止したままでも要点が分かることを確認します。<br>
閉じた図は初めて開いたときに初期化します。複数の図を開いても再生するのは一つだけにします。<br>
<a href="https://developer.apple.com/design/human-interface-guidelines/layout">Apple のレイアウト指針</a>を参考に、目的と操作の順、余白、文字拡大時の折り返しを確認します。狭い画面、横長の画面、PC で操作の欠落や重なりがないか、再生の終わりと記事から戻ったときの状態も点検します。</p>

<h2>更新履歴と Discord のお知らせ</h2>
<p>お知らせを出すときは <code>updates.json</code> の先頭に項目を追加します。<br>
日付は日本時間の公開日、id は今後も変えない一意の英小文字・数字・ハイフンとします。<br>
分類は「お知らせ」「新着記事」「記事更新」「機能追加」「修正」のいずれかです。<br>
リンク先は記事の識別子、Home、astrarium（星図）、updates（更新履歴）などを1〜3件指定します。<br>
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
