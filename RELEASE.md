# v1.0.1 正式リリース・公開手順

2026-12-04。MIT License、著作権表記、開発クレジット、GitHub/Pages公開はオーナー承認済みです。

- GitHub: https://github.com/ReineYumiria/azupro-icon-cutter
- Website: https://reineyumiria.github.io/azupro-icon-cutter/
- Issues: https://github.com/ReineYumiria/azupro-icon-cutter/issues
- 正式タグ: v1.0.1（注釈付き、正式版コミットを参照）

## 公開する履歴とファイル

承認済み初期コミット132701eを持つ本リポジトリ/mainだけを公開します。旧開発リポジトリ・画像入り旧候補の履歴、ブランチ、タグをpushしません。
PUBLIC-FILES.jsonのrepository_filesはLICENSEを含む20件。Pages対象はdocs/index.html・docs/guide.html・docs/.nojekyllの3件です。ゲーム画像、スクリーンショット、旧HTML、ZIP、bundle、テスト成果物は対象外です。

## 公開直前検証

```powershell
python tests/run_browser_tests.py
python tests/run_browser_tests.py --edge
python tests/run_browser_tests.py --file
python tests/audit_history.py --all-objects --strict
```

各200項目のブラウザー回帰、PNG/ZIP実寸111×102px、任意リファレンス・標準リセット、旧設定、画像送信なしを確認。全ファイルの機密情報・ローカル固有パスも監査し、正式版コミットを作ります。

## GitHub・Pages公開

認証アカウントと名前衝突を確認してazupro-icon-cutterをPublicで作成し、Issuesを有効化。公開リポジトリだけをoriginに設定し、mainを明示してpushします。
PagesはDeploy from a branch、mainの/docs。ビルド不要、独自Actions・依存追加なし。

## 本番確認・Release

HTTPSとv1.0.1の表示、UI・操作説明/プライバシーリンク、合成画像の読込・プレビュー、リファレンス比較、PNG/ZIP保存、全PNG111×102px、外部画像送信なし、重大なコンソールエラーなしを確認。
本番URLの自動検証は`python tests/run_browser_tests.py --url https://reineyumiria.github.io/azupro-icon-cutter/`で行えます。合成画像のみを使います。
成功後に正式版コミットへ注釈付きタグv1.0.1を作り、タグだけを明示push。GitHub Release「Azupro Icon Cutter v1.0.1」をdraft/prereleaseとも無効で作成します。
READMEとGitHub Website欄は上記の正式URLを使用。mainとorigin/main、タグ参照先、作業ツリー、全履歴を最終照合します。

## 既知の制約

Firefox/Safariは未検証。極端な縮小では細部が失われる可能性があり、品質マーク・横位置・個数欄は目視も必要です。標準比較寸法111×101pxと最終出力111×102pxは独立しています。第三者画像の利用・投稿は権利者の規約とWikiのルールに従ってください。
