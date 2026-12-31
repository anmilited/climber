# QUANTUM DIVINITY / Phase 1 引き継ぎ
対象はCLIMBER ASTRAの46～50Fのみ。開発基点 af5c1daa8eb3339a0f69d73598d3405da7793a45、既存50F試遊 5c98bad36ae8e8d0f41fcd44a96e406c7573d159、正式版main 2d1e3d9c478f162a22e4c3ebc87829c772f280d6。変更先は development/quantum-divinity-phase1 のみ。元ブランチ・旧試遊・Pages・本番・ポータル・既存セーブは変更しない。

## 固定版と再現
ゲーム・造形・試験・CPU比較図：[固定版 c1ca96c459f4f0b65f1a9dbf4cd0f2997ba12cc5](https://github.com/anmilited/climber/tree/c1ca96c459f4f0b65f1a9dbf4cd0f2997ba12cc5)。GitHubから実データを再取得、index.html SHA256 c0959681ff6a74d4f715c4616ce64591149dcac980f3e8de8204262c03f0f666、造形2a8926451979e2837389b86553a0b966c0ba039db2dd4ced5dde65bbf7fec954。開発・試験ファイル20件Git blob一致、CPU比較図 a32bb45dac248d4b0d24462ca4094665d0fc0a5d。
[試遊手順・仕様・再現](docs/quantum-divinity/TRIAL.md) / [独立検証](docs/quantum-divinity/INDEPENDENT_QA.md) / [試験生データ](docs/quantum-divinity/independent-qa-evidence.json)。
実ゲームの4職×5階20/20自動クリア。8形態×4マーカーに遮蔽を考慮した射線窓各1.60～6.10秒の観測、35回の実チャージ・射撃入力で全8形態がCORE BOUND。必要部位を壊した到達可能な状態による試験で、全プレイヤー操作の保証ではない。SHIELD36チェック・能力／部位／形態77・セーブ18。実ゲームのCPU描画バッファを1,520フレーム検査。最も重い48F CPU描画平均35.725ms、16,184三角形。iPhone実測FPSではない。
53ファイルをローカルHTTPで正常に取得し、試遊元データとバイト一致。認証保護Vercel Previewは配備記録を参照。正式公開・1～45階展開・全階HPや最終バランス調整は未承認。QAはスマホ相当設定・CPUヒットテスト／描画データまで。iPhoneのGPU性能・スピーカー・長時間の発熱・実タップ感・ボスの主観的造形品質はCEO実機試遊で確認する。

## 配備直前の表示確認
保護付きPreviewを実際に開いて旧タイトルが残っていたため、タブタイトルと初期ラベル2箇所のみ「QUANTUM DIVINITY / 46–50F」に合わせた。全13スクリプト要素の内容・順序・属性が固定試験版とバイト一致し、外部JS・その他のゲームデータも変更なし。最終index SHA256 95eddc402860fee1f8591be6013ada4314c7349e0b099e598d4a84fe13a75237。全20戦闘とQA報告の対象コードはそのまま。クラウド実ブラウザーにはWebGLがなく、認証後のページ表示以上の実GPU操作は未検証。
