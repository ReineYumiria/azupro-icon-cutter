# 画像なし公開用履歴と開発運用

## 保全したもの

非公開開発リポジトリの過去コミットは変更しません。画像入り旧候補`release/azupro-icon-cutter`（初期コミット4c6af2b）も、そのまま非公開保全します。この候補は公開しません。
旧候補と開発履歴にはゲーム画像があるため、削除コミットを追加する方式では公開用としません。履歴の書き換えやオブジェクト削除はしません。
開発側の旧基準PNGは`private/retired-reference/`へ保全し、公開候補の許可リストには含めません。原本HTML5ファイルは変更しません。
全refバックアップを`private-backups/development-before-image-free.bundle`、旧候補を`private-backups/image-bearing-candidate.bundle`へ保存し、両方のverifyが成功しました。bundleは非公開保全物であり配布しません。無視/未追跡ファイルはbundleに含まれません。

## 新しい公開候補

場所は非公開開発フォルダー内の`release/azupro-icon-cutter-no-images`です。PUBLIC-FILES.jsonの審査済み19ファイルだけを新しい空ディレクトリへコピーし、独立した.git/mainと新しい初期コミットを作ります。画像入り候補の.gitをコピーせず、clone・merge・共有オブジェクトDB・alternatesを使用しません。
公開後のリポジトリ名は引き続きazupro-icon-cutterです。ローカルのno-imagesという名前は旧候補との区別のためです。

## 監査

```powershell
python tests/audit_history.py release/azupro-icon-cutter-no-images --all-objects --strict
```

例外フラグは廃止。全ref/reflogのコミットtreeと、到達不能blobを含む全オブジェクトを走査します。画像/コンテナー拡張子、画像バイナリ署名、Base64埋め込み画像、SVG候補を検出し、候補が1件でもあればstrictは失敗します。
合格条件は画像候補ゼロ、unexpected_count=0、終了コード0です。PUBLIC-FILES.jsonと追跡ファイル19件・Pagesファイル3件を照合し、旧HTML・ゲームPNGのblobが新DBに存在しないこと、独立root、remote/tag/alternatesなし、fsck成功も確認します。
合成基準はコードからCanvasへ描画し、実行時にdata URLになります。静的なゲーム画像データの埋め込みとは別で、初期ソースに画像ファイルやBase64画像を収録しません。
パターン検出だけで難読化・未知形式まで絶対的な不在を証明するものではないため、許可リストと差分目視も併用します。

## 今後の運用

新候補を公開版の正本として開発・テスト・レビューします。旧候補と非公開開発履歴はアーカイブ用途で保全し、新候補にmerge/cherry-pickしません。必要な修正は許可リスト内のファイル差分を審査して反映し、再テスト・再監査します。
コミットはオーナーの承認ルールに従います。MIT正式採用、正式タグ、GitHubリポジトリ作成、push、Pages設定は別途最終承認後です。
