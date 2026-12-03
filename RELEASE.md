# 正式公開手順（最終承認待ち）

現在はv1.0.0-rc.2のゲーム画像なし最終候補です。MITは採用案のみ。正式タグ・push・GitHub Pages公開は行いません。

## 使用する公開用履歴

`release/azupro-icon-cutter-no-images`の独立した履歴だけを使用します。画像入り旧候補`release/azupro-icon-cutter`と非公開開発履歴は公開しません。
公開ファイルはPUBLIC-FILES.jsonのrepository_files（19件）、Pages対象はpages_files（index.html、guide.html、.nojekyllの3件）と照合します。ゲーム画像・過去スクリーンショット・旧HTML・ZIP・bundle・テスト成果物を含めません。

## 最終承認前の確認

```powershell
python tests/run_browser_tests.py
python tests/run_browser_tests.py --edge
python tests/run_browser_tests.py --file
python tests/audit_history.py --all-objects --strict
```

標準基準だけでの判定、任意リファレンスの読込、リセット、旧設定、PNG/ZIP実寸111×102px、通信なしを確認します。基準寸法111×101pxと出力寸法は別です。
REVIEW.mdの実機結果（同一WQHD画像の45アイコンで完全一致16・許容範囲内29・要調整0・保留0）と試験範囲を確認してください。
MIT本文案の採用、著作権者名・対象年、コードの出自をオーナー承認し、正式LICENSEを設置します。第三者著作物の対象外表示を維持します。

## 最終承認後のみ

- rc表記を1.0.0へ更新し、回帰テストと許可リスト・全オブジェクト監査を再確認。変更コミットも承認後に実施。
- GitHubにazupro-icon-cutterを作成、Issuesを有効化。認証・remote追加・pushは承認後。
- ビルド不要。GitHub PagesのDeploy from a branchでmainの/docsを指定。独自Actionsは不要。[公式手順](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- 本番サブパスで標準判定、任意リファレンス、リセット、WQHD/FHD、PNG/ZIP実寸、ヘルプ、通信を確認。Wiki自動取得機能は設けません。
- 正式タグv1.0.0・Releaseを承認後に作成し、確定したサイト/Issues URLを記載。
- 公開リポジトリを別の空フォルダーへcloneし、同じstrict監査を実行。

Firefox/Safariは未検証です。極端な縮小の細部は最終PNGで目視確認してください。出力アイコンの投稿は権利者の規約・Wikiのルールに従って行います。
