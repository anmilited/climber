# QUANTUM DIVINITY Phase 1 — Preview納品
2026-12-31 JST。CEO依頼は先行5階の試遊向けで、製品の造形合格・正式統合ではない。

- [新試遊](https://climber-astra-101-jznsnf09o-anmilited-2762.vercel.app/climber/)（Vercel認証保護・SSO all維持、READY target=null、`dpl_FV8d4AmHGC6KyGSarurE5urML3dR`）固定配備SHA `af73af4dc9c30356d994ae9a60632c9d923bcc30`。53配信ファイル、ビルド `node tools/package_quantum.mjs` → public/climber。QA証跡を配布しない。
- 比較：新試遊内の「旧造形と比較」は旧モデルを新規SHIELD操作・別保存で比較。旧実動50F試遊そのものは [元の保護Preview](https://climber-astra-101-38rcifvit-anmilited-2762.vercel.app/climber/?qa=1) の固定 5c98bad36ae8e8d0f41fcd44a96e406c7573d159 のまま。
- 先行46〜50Fのみ、全4職、全5階初期開放。5体・8形態の実ポリゴンモデル、別の固有能力/部位破壊・攻撃モーション。造形は [実頂点のCPU投影図](../../qa/quantum-contact-sheet.png) 参照（ネタバレ、実GPU映像でない）。レンダリング用の形状と物理・レイ照準を統合。48Fが最重。
- [試遊ガイド](TRIAL.md)、[独立QA](INDEPENDENT_QA.md)、[再開](../../RESUME-QUANTUM.md)。最終凍結 c1ca96c459f4f0b65f1a9dbf4cd0f2997ba12cc5 と af73af4 の全13 script内容および外部JSは同一、変更は文書・タイトル表示。実V8エンジンで全4職20/20攻略、実射32/32マーカー、全8 CORE BOUND、独立レイ窓1.6–6.1秒（部位解除後定点）、不一致0。SHIELD36・固有/部位/形態77・保存18。1,520有限描画フレーム、270秒連続戦闘（HP補充あり）。独立DOM/WebGL/音声のスタブと決定的時計を使用。人間の攻略は別。
- SHIELD反射コード保全、今回通常操作で無効。新規ガード着弾前180ms以内→3回リズムタップ、5/7/10暫定値、無敵は有限、通常ガード/既存HOWLING GEYSER・回避必須攻撃維持。SNIPE火力旧3/12。全階HP/火力スケール、正式版バランスは変更しない。
- 姿勢生成48F中央値26.87→1.375ms、p95 63.416→5.467ms（CPU V8）、54姿勢1,246,968成分同一。描画バッファ約299万成分の差2.22e−16以内。独立計測の48F CPU draw平均35.725ms、端末FPSでない。実機発熱/長時間性能/画面視認性と体感難易度・美的な完成品質を未合格のままCEO試遊へ。
- 実配備URLを認証済みクラウドChromeで開き、タイトルとPILOT 46–50F表示確認。環境のWebGL context不可のため ENTER無効・3D戦闘/操作は未実機検証。CPU geometry投影図と実コード独立検証は別。必要ならiPhone実機で試遊。
- root固定再取得24/24の全変更実bytes Git SHA1・size一致。元73 blobsうち70維持、変更3ファイル/追加21/削除0。既存mainおよび他12枝、旧部署/本番Vercel・GitHub Pages・ポータル・セーブ変更なし。
- 指定6.2 Astra / Ultraで新規開発担当起動受理、既定別担当で造形/独立試験。バックエンド実モデル・推論設定は独立確認不可。共有枠初回観測63%/87%/追加0、最終63%/87%/0、表示上増減なし、正確消費・Dot枠は未測定。別ChatGPT/Codex/Workタスク委託なし。
- 次：CEO iPhone試遊で5体の造形/存在感、SNIPE側背機会、SHIELD3拍と失敗時の手触り、特に48F処理を評価。全50階展開、51F以降、正式公開、数値全面改訂は別承認。