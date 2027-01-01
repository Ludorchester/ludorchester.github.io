const updates=[
  {
    "id": "wiki-writing-and-feedback",
    "date": "2027-01-01",
    "kind": "新着記事",
    "title": "記事を書きたい、ここを直してほしい。ホームに2つのガイドを追加しました",
    "summary": "記事に説明を足してほしいときは、気になる一文を選んで画面上部の吹き出しを押すと、その箇所を引用して依頼できます。初めて記事を書く方には、Stella Editor で下書きから掲載依頼まで進める手順を画面写真付きで紹介します。あわせて既存の30記事と分野別の分類を見直しました。",
    "links": [
      {
        "label": "記事の書き方を見る",
        "target": "Wiki-Writing"
      },
      {
        "label": "修正・加筆の頼み方を見る",
        "target": "Wiki-Feedback"
      },
      {
        "label": "学習ロードマップ",
        "target": "Learning-Roadmap"
      }
    ],
    "notify": true
  },
  {
    "id": "astrarium-launch",
    "date": "2027-01-01",
    "kind": "機能追加",
    "title": "星図「Astrarium」公開！ 10分野・56記事を星でたどろう",
    "summary": "「ゲームエンジニア」の星を選んでみてください。「Unity のエラーの読み方」を押すと、新しい星が2つ現れます。右上の小さな金色の星が関連記事を広げる目印です。スマホでは横向きがおすすめです。今回は記事同士のつながりを見直し、38記事を改稿しました。追従カメラの例では、玉を動かす前後の座標をその場で比べられます。",
    "links": [
      {
        "label": "Astrarium を開く",
        "target": "astrarium"
      },
      {
        "label": "星と線の見方",
        "target": "Start-Here"
      },
      {
        "label": "追従カメラの座標を確かめる",
        "target": "Unity-Camera"
      }
    ],
    "notify": true
  },
  {
    "id": "wiki-diagrams-and-playback",
    "date": "2026-12-31",
    "kind": "記事更新",
    "title": "解説図を一新し、Unity と Git の実演を場面ごとに見られるようにしました",
    "summary": "床に触れた玉は止まる？　Is Trigger のオンとオフを、落下前・接触・通過後の同じ時点で比べられます。Git は矢印で変更の前後を行き来できます。解説図26種類を描き直し、Stella Editor の編集中にも実演を操作できるようにしました。",
    "links": [
      {
        "label": "床を通り抜ける条件を見る",
        "target": "Unity-Physics"
      },
      {
        "label": "Console の行と列を読む",
        "target": "Unity-Errors"
      },
      {
        "label": "Git の操作を比べる",
        "target": "GitHub-SourceTree"
      }
    ],
    "notify": true
  },
  {
    "id": "git-branch-animation-refresh",
    "date": "2026-12-31",
    "kind": "記事更新",
    "title": "星の色と空の変化で追う、Git の分岐と合流",
    "summary": "白い星を金色に変えた自分と、昼の空を夜に変えた仲間。二人の変更を Merge したら、どんな空になるでしょう？　Git の3記事で、27点のアニメーションを作り直しました。Pull と Fetch の違いや、変更を一つだけ取り込む Cherry-pick の動きも見比べられます。",
    "links": [
      {
        "label": "Git の分岐と合流を見る",
        "target": "GitHub-SourceTree"
      },
      {
        "label": "一行の修正で PR を練習する",
        "target": "Team-First-PR"
      },
      {
        "label": "変更を残して復旧する",
        "target": "Git-Recovery"
      }
    ],
    "notify": true
  },
  {
    "id": "git-operations-and-engine-guides",
    "date": "2026-12-30",
    "kind": "機能追加",
    "title": "Git の14操作を動く図で。ゲームエンジニアの学習ガイドも更新しました",
    "summary": "Fetch と Pull で、手元のファイルが変わるのはどちらでしょう？　新しい「Git」では、操作ごとの図を一手ずつ進めて比べられます。「プル」「ステージ」などの言葉で検索すると、説明を直接開けます。ゲームエンジニアの学習ロードマップには、変更を記録して共有する練習を加えました。Unity と Unreal Engine の記事もエンジン別に探せます。",
    "links": [
      {
        "label": "Git の操作を図で見る",
        "target": "s9"
      },
      {
        "label": "ゲームエンジニアのガイド",
        "target": "s2"
      },
      {
        "label": "担当別の学習ロードマップ",
        "target": "Learning-Roadmap"
      }
    ],
    "notify": true
  },
  {
    "id": "stella-star-passage",
    "date": "2026-12-27",
    "kind": "機能追加",
    "title": "🌠 読む時間から、星を灯す時間へ。Stella に「星灯」と「星雲」が登場",
    "summary": "Wiki の「記事を書く」を押してみてください。夜空の真ん中に金色の星が灯り、ゆっくりと Stella Editor が現れます。Wiki でページを移るときは、画面の両端に淡い星雲が広がります。原稿ではカテゴリーに合わせて光の色が変わり、大見出しを増やすと小さな星が一つずつ灯ります。静かに読み書きしたいときは「動きを止める」をどうぞ。",
    "links": [
      {
        "label": "Stella を開いて「記事を書く」を試す",
        "target": "Home"
      },
      {
        "label": "星の光を表現する仕組みを読む",
        "target": "Project-Stella-Technology"
      }
    ],
    "notify": true
  },
  {
    "id": "stella-editor-performance",
    "date": "2026-12-27",
    "kind": "修正",
    "title": "🌠 Stella と Stella Editor の動作を軽くしました",
    "summary": "星の見た目や漂い方はそのままに、星空を描くときの負荷を減らしました。Stella Editor では、背景の星雲を描いている間も操作しやすいようにしました。長い記事でも、一文字打つたびに目次を作り直さずに済むようになりました。下書きはこれまでどおり自動保存されます。",
    "links": [
      {
        "label": "Stella Editor で続きを書く",
        "target": "editor"
      },
      {
        "label": "Stella を開く",
        "target": "Home"
      }
    ],
    "notify": true
  },
  {
    "id": "stella-tech-and-access",
    "date": "2026-12-27",
    "kind": "新着記事",
    "title": "Stella の機能を支える技術と、記事の公開範囲を知る",
    "summary": "「/h」で作った見出しがプレビューの目次に並ぶまでを、実際のコードと一緒にたどります。星空の描画や Discord 通知の仕組み、掲載依頼を送ると誰に何が見えるかも紹介します。",
    "links": [
      {
        "label": "Stella の技術解説",
        "target": "Project-Stella-Technology"
      },
      {
        "label": "GitHub の権限と公開範囲",
        "target": "Project-Stella-Access"
      }
    ],
    "notify": false
  },
  {
    "id": "stella-editor-submit",
    "date": "2026-12-27",
    "kind": "機能追加",
    "title": "🌠 書き上げた星を、Stella Editor からそのまま届けよう！",
    "summary": "「やっと動いた！」そのときのひと工夫が、次の誰かの道しるべになります。Ludorchester メンバーのみなさん、GitHub でログインしてみてください。✦ タイトルが未定でも、Wiki と同じ見た目でプレビュー。✦ 書き上げたら「掲載を依頼」で公開の掲載依頼（PR）を自動作成。✦ ZIP の受け渡しも、GitHub での手作業も不要です。原稿・画像・GitHub ユーザー名は依頼時に公開され、担当者の確認後に Wiki に掲載されます。",
    "links": [
      {
        "label": "🌟　Stella Editor で最初の一行を書く",
        "target": "editor"
      }
    ],
    "notify": true
  },
  {
    "id": "stella-editor-launch",
    "date": "2026-12-26",
    "kind": "機能追加",
    "title": "🌟 Stella Editor、誕生！　言葉を綴り、星を灯す。",
    "summary": "今日から、誰でも Stella で記事を書けます。制作中に見つけた小さなコツも、何時間も悩んだエラーの解決法も、次の誰かの道しるべに。まずは8種類のテンプレートからひとつ選んでみてください。本文で「/」を入力すると、見出しや画像、表を追加できます。下書きはブラウザに自動保存。仕上がったら「掲載を依頼」から ZIP を保存し、GitHub で公開 PR を作成できます。さあ、あなたの一行で星を灯そう！",
    "links": [
      {
        "label": "✦　Stella Editor で書き始める",
        "target": "editor"
      }
    ],
    "notify": true
  },
  {
    "id": "planning-guides",
    "date": "2026-12-26",
    "kind": "新着記事",
    "title": "「ゲーム企画書の書き方」と「ゲーム仕様書の書き方」を公開しました",
    "summary": "「企画・進行管理」に2記事を追加しました。遊びの面白さを伝える方法と、機能の動きや完成条件の書き方を紹介します。PDFで記入例を確認し、PowerPointやGoogle スライドで使えるひな形をダウンロードできます。",
    "links": [
      {
        "label": "ゲーム企画書の書き方",
        "target": "Game-Plan"
      },
      {
        "label": "ゲーム仕様書の書き方",
        "target": "Game-Spec"
      }
    ],
    "notify": true
  },
  {
    "id": "article-suggestions",
    "date": "2026-12-25",
    "kind": "機能追加",
    "title": "記事の一文を選んで修正を提案できるようになりました",
    "summary": "本文を選んで「選択箇所を報告」を押すと、選んだ文章と見出しが報告に入ります。公開前のプルリクエストでは、リンク切れや画像の不足、記事の登録漏れを自動で確認します。",
    "links": [
      {
        "label": "記事で試す",
        "target": "Scenario-First-Scene"
      }
    ],
    "notify": true
  },
  {
    "id": "scenario-finish-a-story",
    "date": "2026-12-25",
    "kind": "新着記事",
    "title": "「飽き性のためのシナリオ講座」を追加しました",
    "summary": "アイデアが膨らむときの取捨選択や、短編から長編まで最後まで書き切る工夫を紹介します。",
    "links": [
      {
        "label": "シナリオの記事を読む",
        "target": "Scenario-Finish-a-Story"
      }
    ],
    "notify": true
  },
  {
    "id": "scenario-writing-voice",
    "date": "2026-12-23",
    "kind": "記事更新",
    "title": "「ゲームシナリオの書き方」を原文の語り口で読めるようにしました",
    "summary": "「本文が書けない！」というとき、最初の一行をどう出すか。霧の渡し場を例に、ト書きとセリフで下書きするやり方を紹介します。",
    "links": [
      {
        "label": "シナリオの記事を読む",
        "target": "Scenario-First-Scene"
      }
    ],
    "notify": true
  },
  {
    "id": "scenario-writing-guide",
    "date": "2026-12-23",
    "kind": "新着記事",
    "title": "ゲームシナリオの書き方を公開しました",
    "summary": "題材選びから推敲まで、一つの場面を使って試せます。",
    "links": [
      {
        "label": "シナリオの記事を読む",
        "target": "Scenario-First-Scene"
      }
    ],
    "notify": true
  },
  {
    "id": "scenario-first-scene",
    "date": "2026-12-23",
    "kind": "機能追加",
    "title": "ホームに「シナリオ」を追加しました",
    "summary": "「セクションから探す」でシナリオを選べます。学習ロードマップにも、一場面を読み合わせる課題を追加しました。",
    "links": [
      {
        "label": "学習ロードマップを見る",
        "target": "Learning-Roadmap"
      }
    ],
    "notify": false
  },
  {
    "id": "feedback-page-label",
    "date": "2026-12-23",
    "kind": "修正",
    "title": "報告本文に「該当ページ」を表示しました",
    "summary": "要望・バグ報告の本文に「該当ページ　ホーム」のように表示します。Discord でも報告のタイトルと対象のページを区別できます。",
    "links": [
      {
        "label": "Stella を開く",
        "target": "Home"
      }
    ],
    "notify": true
  },
  {
    "id": "feedback-mention-layout",
    "date": "2026-12-23",
    "kind": "修正",
    "title": "要望・バグ報告の Discord 通知を読みやすくしました",
    "summary": "担当ロールのメンションの次の行に報告タイトルを表示します。通知内の Issue リンクから、報告の全文と対応状況を確認できます。",
    "links": [
      {
        "label": "Stella を開く",
        "target": "Home"
      }
    ],
    "notify": true
  },
  {
    "id": "feedback-issues",
    "date": "2026-12-23",
    "kind": "機能追加",
    "title": "記事から要望・バグを報告できるようになりました",
    "summary": "右下の「要望・バグ報告」で場所と内容を指定できます。GitHub で公開 Issue を作成すると、担当者に通知が届きます。",
    "links": [
      {
        "label": "ホームを開く",
        "target": "Home"
      }
    ],
    "notify": false
  },
  {
    "id": "motion-lessons",
    "date": "2026-12-21",
    "kind": "機能追加",
    "title": "Git と Unity の動きを、記事の中で確かめられるようになりました",
    "summary": "10 記事に、短いアニメーション 9 本と練習 3 件を追加しました。ブランチの合流やコルーチンの待ち時間を再生できます。C# の回答例では、コインを数える処理を一手ずつ追えます。",
    "links": [
      {
        "label": "Git の記録とブランチの合流",
        "target": "GitHub-SourceTree"
      },
      {
        "label": "コルーチンの待ち時間",
        "target": "Unity-Time"
      },
      {
        "label": "コインを数える処理",
        "target": "Unity-CSharp-Exercises"
      }
    ],
    "notify": true
  },
  {
    "id": "guide-titles-and-setup",
    "date": "2026-12-21",
    "kind": "修正",
    "title": "記事を開いたあとも、選んだカードの見出しを確認できます",
    "summary": "記事の上部に、選んだカードや一覧の見出しを表示しました。「ゲームを起動する」の図を画面幅に合わせて読みやすくし、学習ロードマップに戻ったときに黄色い枠が残る問題も直しました。",
    "links": [
      {
        "label": "チームのゲームを起動する",
        "target": "Team-Setup"
      },
      {
        "label": "担当別の学習ロードマップ",
        "target": "Learning-Roadmap"
      }
    ],
    "notify": true
  },
  {
    "id": "reading-and-search",
    "date": "2026-12-19",
    "kind": "機能追加",
    "title": "記事を探しやすく、読みかけの場所に戻りやすくしました",
    "summary": "関連記事から「続きに戻る」で元の行へ戻れます。検索欄の位置を固定し、ホームに戻ったときにバナーの黒い背景が一瞬見える問題も修正しました。",
    "links": [
      {
        "label": "担当別の学習ロードマップ",
        "target": "Learning-Roadmap"
      },
      {
        "label": "記事を検索する",
        "target": "all"
      }
    ],
    "notify": true
  },
  {
    "id": "update-history",
    "date": "2026-12-19",
    "kind": "機能追加",
    "title": "更新履歴を追加しました",
    "summary": "ホームで最新のお知らせを確認できます。過去の更新も日付順に読めます。",
    "links": [
      {
        "label": "更新履歴を開く",
        "target": "updates"
      }
    ],
    "notify": true
  },
  {
    "id": "stella-launch",
    "date": "2026-12-19",
    "kind": "お知らせ",
    "title": "Stella を公開しました",
    "summary": "ゲーム開発の6つの担当から、最初に読む記事を選べます。",
    "links": [
      {
        "label": "担当別の学習ロードマップ",
        "target": "Learning-Roadmap"
      },
      {
        "label": "Stella の使い方",
        "target": "Start-Here"
      }
    ],
    "notify": false
  }
];
