# DQM4 配合検索アプリ — 開発ガイド

公開URL: https://naoya-lab.github.io/dqm-3-haigo/dqm4/

## 構成（v50）

- index.html: 画面・スクリプト読込順
- style.css: 共通デザイン
- js/core/: 共通処理・初期化・端末保存・操作
- js/monsters/: 図鑑・個別おすすめ・生息マップ
- js/skills/: スキル検索・進化・入手方法
- js/recommendations/: 編成と評価エンジン
- js/breeding/: 配合計画・能力上限
- guide/postgame-data.js: 裏ボス・証の単一管理元
- guide/postgame-view.js: 攻略情報の表示
- scripts/: データ収集・生成・検証
- sw.js: オフラインキャッシュ

## データ更新先

既存自動収集との互換性のためJSONは従来の位置を維持。

| 内容 | ファイル |
|---|---|
| モンスター原本 | monsters.source.json |
| 生成済み図鑑 | data.json |
| スキル習得表の補完原本 | skill_contents.json |
| スキル進化条件 | skill_evolutions.json |
| 生成済みスキル | skills.json |
| 特性・耐性・特技 | details.json |
| 配合条件 | recipe_conditions.json / plus_conditions.json |
| 攻略サイトの編成例 | recommendations.json |
| 裏ボス・証 | guide/postgame-data.js |

生成データのみの変更は次回更新で失われる可能性がある。原本・補完データも更新し、出典・確認日を残す。未確認値を推測しない。

## 修正・検証

対象機能だけ変更し、DQM3・公開URL・localStorageキーを維持する。リポジトリルートで python3 -m http.server 8000 を実行し /dqm4/ を確認。node dqm4/scripts/test_layout.cjs と機能別テストを実行する。index.html と sw.js のスクリプトパス・バージョンを一致させる。

旧バージョンの経緯は [変更履歴](docs/history.md)。
