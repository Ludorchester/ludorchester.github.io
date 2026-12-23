const sections=[
 {id:'common',name:'共通',en:'Essentials',color:'#e9c584',description:'環境構築・Git・素材の共有',goal:'制作の準備を整え、素材を渡す'},
 {id:'design',name:'ゲームデザイン',en:'Game Design',color:'#94deca',description:'遊びのルール・難易度・ステージ',goal:'遊び方が伝わるか、紙の上で試す',
  ideas:['遊びの中心になる行動を決める','最初のステージで操作を教える','難しすぎる場所を見つけて調整する']},
 {id:'engineering',name:'ゲームエンジニア',en:'Game Engineering',color:'#92bcf8',description:'操作・当たり判定・画面遷移・セーブ',goal:'操作からクリア画面まで、コイン集めゲームを完成させる',
  ideas:['ポーズ中に設定を変更してゲームに戻る','キーボードとゲームパッドの両方で遊べるようにする']},
 {id:'art',name:'アート／UI',en:'Art & UI',color:'#e5aaca',description:'キャラクター・背景・画面の見せ方',goal:'拾える物と得点を見分けやすくする',
  ideas:['絵の色と大きさをそろえる見本を作る','キャラクターや背景の画像を Unity に渡す','小さな画面でも読める文字とボタンを決める']},
 {id:'sound',name:'サウンド',en:'Sound',color:'#c7aeff',description:'BGM・効果音・音量のバランス',goal:'音楽の中でも聞こえる合図を作る',
  ideas:['場面ごとに必要な音と鳴らす条件を一覧にする','つなぎ目が目立たない BGM を作る','音楽と効果音の音量を別々に調整する']},
 {id:'projects',name:'プロジェクト事例',en:'Case Studies',color:'#e8af85',description:'Roll-a-Ball の制作記録と検証',goal:'企画から実装、動作確認までの流れを追う'},
 {id:'planning',name:'企画・進行管理',en:'Planning',color:'#efcb8c',description:'企画書・作る範囲・分担と締め切り',goal:'次の試遊会で遊べる範囲と、誰が何を作るかを決める',
  ideas:['企画を一枚にまとめる','締め切りに合わせて作る範囲を絞る','作業を小さく分けて担当者と完了条件を決める']},
 {id:'tools',name:'ツール開発',en:'Tools Engineering',color:'#8cd4eb',description:'制作ツール・自動チェック・配布',goal:'チームが繰り返す作業を一つ選び、手間とミスを減らす',
  ideas:['Unity の編集画面に作業用のボタンを追加する','素材の名前や設定の間違いをまとめて見つける','テスト用にコインの枚数を変更する道具を作る']},
 {id:'scenario',name:'シナリオ',en:'Scenario',color:'#d3b8e6',description:'題材選び・場面づくり・セリフの推敲',goal:'書いた一場面をチームで読み、ゲームでの見せ方を決める'}
]
const groups=sections.map(x=>x.name),ids=sections.map(x=>x.id),en=sections.map(x=>x.en)
const descriptions=sections.map(x=>x.description),goals=sections.map(x=>x.goal),colors=sections.map(x=>x.color)
const roles=[6,1,8,2,7,3,4],shared=[0,5]
const sectionIndex=slug=>/^s\d+$/.test(slug)&&sections[slug.slice(1)]?Number(slug.slice(1)):-1
