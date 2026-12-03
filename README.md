# Azupro Icon Cutter

スクリーンショットからアイコンを切り抜き、111×102pxのPNGに出力する非公式ファンメイドツールです。
**開発版 v1.0.1（ローカル・オーナー実機確認待ち）**。現在の公開版はv1.0.0です。開発元: **Yumiria Family**。ゲーム内画像は同梱しません。

[ツールを開く](https://reineyumiria.github.io/azupro-icon-cutter/) · [GitHub](https://github.com/ReineYumiria/azupro-icon-cutter) · [不具合・改善要望](https://github.com/ReineYumiria/azupro-icon-cutter/issues)

## 使い方

`docs/index.html`をChrome / Edgeで開きます。インストール・ビルド不要です。

1. スクリーンショットを選択またはドラッグ＆ドロップ。
2. 解像度プリセット、開始位置、幅・高さ、ピッチ、行列数を調整。
3. プレビューと「リファレンス比較」を確認し、出力カードを選択。選択済みカードはリスト左上へ集約されます。
4. 正式名称と品質番号を指定してPNG個別保存またはZIP一括保存。

[操作説明](docs/guide.html)、[最終レビュー](REVIEW.md)、[公開手順](RELEASE.md)、[履歴と運用](HISTORY-PUBLICATION.md)を参照してください。

## 選択済みアイコンの優先表示（v1.0.1）

選択済みアイコンを先頭、未選択をその後に即時表示します。各グループ内は元の切り抜き順です。解除したアイコンは未選択グループ内の元の位置へ戻ります。
全選択・全解除では元の切り抜き順に戻り、OKのみ選択にも優先表示が適用されます。
並べ替えは表示だけで、元画像の位置、管理ID、品質判定、入力済み名称・品質番号・ファイル名は保持します。PNG/ZIPの内容や内部の切り抜き順も変えません。
カードは選択に応じて移動します。次の対象はカードの管理IDと名前を確認して選択してください。選択のためにページ先頭へスクロールを戻すことはありません。
v1.0.1はオーナー実機確認までpush・タグ・GitHub Release作成を保留します。

## 標準基準と任意のリファレンス

**リファレンス画像の読み込みは必須ではありません。** 独自の合成画像が保持する標準基準（比較寸法111×101px、線幅3px、下端余白0px）で切り抜きを判定できます。
「リファレンス画像を読み込む」は任意です。Wiki編集者が既存アイコンを比較する場合は、自身で用意した画像を読み込んでください。画像は端末内だけで処理し、Wikiからの自動取得機能はありません。
「標準基準に戻す」で合成基準に戻ります。「許容差」は初期値1px。「OKのみ選択」は完全一致と許容範囲内を選びます。
線幅と下端余白だけの補助判定です。横位置、アイコン内容、品質マーク、所持個数欄の除外は目視でも確認してください。

## 切り抜きと最終出力

出力はPNG個別・ZIP内の全画像とも**111×102px固定**。出力寸法の変更機能はありません。
切り抜きは元画像座標で行い、2048×1152画像での既定範囲は111×101pxです。プリセット・旧設定JSONの値を維持し、プレビューと比較判定はリサイズ前に行います。
**比較用寸法111×101pxと最終出力111×102pxは独立**しています。PNG生成時だけ最近傍補間で固定寸法へ変換し、元範囲が111×102pxなら追加リサイズを省略します。AI描き直し・補完・色補正は行いません。
任意の縦横比は最終寸法へ合わせるため形状比率が変わる場合があります。極端な縮小は細部を失い得るため最終PNGも確認してください。

命名: `Icon_Item_正式名称_Qn.png`（n=0〜5）。品質接頭辞を省略しません。

- `Icon_Item_軟らかい木_Q0.png`
- `Icon_Item_普通の金麦_Q1.png`
- `Icon_Item_普通の金麦の種_Q1.png`

旧版のx/y/w/h/px/py/cols/rows設定JSONを使用可能。設定の自動保存はありません。

## プライバシー・依存

画像・リファレンス・設定はブラウザーのメモリーとCanvasで処理し、外部へ送信しません。PNG/ZIPも端末上で生成します。
アップロード、アクセス解析、広告、Cookie、永続ストレージ、外部ライブラリ、CDN、外部フォントは使用しません。サイト閲覧時のHTML取得とホスティング側アクセスログは別です。
合成基準はコードから描画します。ゲーム画像のファイルや埋め込みデータは含みません。

## 構成・検証

- `docs/`: Pages対象HTML2枚と`.nojekyll`のみ。
- `PUBLIC-FILES.json`: 公開リポジトリ・Pagesの許可リスト。
- `tests/`: 合成画像の回帰検証と全Gitオブジェクト監査。
- `.github/ISSUE_TEMPLATE/`: 不具合・改善要望テンプレート。

Python 3、Node 22以上、インストール済みChrome/Edgeが必要です。テスト用の依存追加は不要です。

```powershell
python tests/run_browser_tests.py
python tests/run_browser_tests.py --edge
python tests/run_browser_tests.py --file
python tests/audit_history.py --all-objects --strict
```

## 権利・ライセンス・報告

非公式ツールでありゲーム運営・権利者とは関係ありません。ゲーム画像・名称の権利は各権利者に帰属します。
ソースコードは[MIT License](LICENSE)です。Copyright (c) 2026 Reine Mitsuki Yumiria。入力画像・出力アイコン・ゲーム画像・名称など第三者著作物は対象外です。[権利上の方針](RIGHTS-REVIEW.md)を参照してください。
[GitHub Issues](https://github.com/ReineYumiria/azupro-icon-cutter/issues)からテンプレートを選択し、OS・ブラウザー・画像解像度・設定JSON・再現手順・期待/実際の結果を報告してください。画像は原則不要です。ゲーム画像・個人情報の投稿に注意してください。

## オーナー実機検証

ChromeでWQHD/FHDの読み込み・切り抜き、比較、任意基準変更、PNG/ZIP保存、固定幅出力を確認済みとの報告を受領。
同一WQHDスクリーンショットからの45アイコンは、合成基準と軟らかい木でともに**完全一致16、許容範囲内29、要調整0、保留0**でした。少なくとも今回の検証画像では標準基準だけで正常に判定できることを確認しています。詳細と適用範囲はREVIEW.mdに記録しました。

## 開発クレジット

Developed by Yumiria Family

- Project Owner: Reine Mitsuki Yumiria
- Design & Review: Lieselotte Testarossa Yumiria (ChatGPT)
- Implementation: OpenAI Codex

Copyright (c) 2026 Reine Mitsuki Yumiria
