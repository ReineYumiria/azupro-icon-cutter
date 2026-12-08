# v1.1.0 正式公開承認（2026-12-08）

オーナーが実機検証8項目の正常動作を確認し、favicon A案を正式採用。修正コミットとpush・Pages・注釈付きタグ・Latestの正式Releaseを承認済みです。以下の開発候補段階の保留記録はこの承認により解除されました。

監査はGit blobのCRLFのみをLFへ正規化してSHA-256を比較し、承認済みSVGの内容とdocs/favicon.svgという単独パスの両方を厳密に確認します。空白・色・図形・埋め込み等の変更は許可しません。履歴全体・到達不能blobの走査と未承認画像検出は維持します。.gitattributesの追加や製品機能・デザインの変更は不要です。

追加テスト: python tests/test_audit_history.py。LF・CRLF・現行Git blobを許可し、改変SVG・別パスSVG・未承認画像・埋め込み画像・到達不能画像を拒否する独立Gitリポジトリの結合テストです。公開一覧はリポジトリ22件・Pages 4件。

---

# v1.1.0 公開保留（2026-12-08）

実装・自動検証を完了した開発候補です。favicon A案は仮採用。オーナーのOSクリップボード実機検証、favicon承認、別途正式公開指示が揃うまでpush・正式タグv1.1.0・GitHub Release・Pages本番反映を行いません。ローカルコミットも事前確認後に作成します。

公開一覧はPUBLIC-FILES.json（リポジトリ21件、Pages 4件）。独自SVG faviconだけを追加し、ゲーム画像は同梱しません。履歴監査はSHA-256で完全一致する独自faviconだけを例外に認め、変更された画像や他の画像は引き続き検出します。

公開前にChrome/EdgeのHTTP・file回帰テスト、全Gitオブジェクト監査、公開対象一覧、外部通信を再確認します。ローカルテスト成果物は公開対象外です。

---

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
