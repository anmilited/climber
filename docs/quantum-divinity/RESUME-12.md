# COLOSSAL 1.2 / resume and trial handover

**研究試遊版・46–50F限定。正式版ではない。** 5体をスマホで比較できる状態まで実装。全50階への展開・新フェーズは未承認。みりこの実機での画質・操作感評価を次の判断点とする。

- [認証保護付きVercel Preview](https://climber-astra-101-l0li96j4w-anmilited-2762.vercel.app/climber/) / [同一配備内のMOTION 03](https://climber-astra-101-l0li96j4w-anmilited-2762.vercel.app/climber/comparison-motion03.html)。入口のCOLOSSAL 1.2から職業と46–50Fを選択。新旧を切り替えてもセーブを混在させない。
- 最終ランタイム `e1689ef5527931a32b0e15378f3a610c7cc8012b`。保護付きPreview `dpl_8CKusG54VyVQDGaPF6BiXPSo54SG`、`READY / target:null`。本番昇格・ドメイン付替えなし。認証ブラウザーでタイトル・版名を確認したが、そのクラウドChromeはWebGL非対応でENTERできず、配備上の実戦は未確認。
- 元配備は `development/quantum-divinity-motion-03` / `99af6aa282956fc6759a9e912c263f8cc8f23a91` / `dpl_4QkPyVXq8YDsjtE8DmyVUreDE6q2`。旧50階基盤 `af5c1daa8eb3339a0f69d73598d3405da7793a45`、MOTION 02 `1c2104d3dff96e6cbb07a79868f2f18f6007142e` は参照用であり、古いソースへの巻き戻しはない。変更先 `development/quantum-divinity-phase12-colossal` のみ。既存試遊版・main・Pages・ポータル・本番セーブ・保護設定は変更なし。
- [独立QA報告](INDEPENDENT-COLOSSAL-QA.md) / [独立QAログと再現手順](INDEPENDENT-COLOSSAL-EVIDENCE.json) / [共通機構・各ボス表](COLOSSAL-ENGINE.md) / [8属性の設計とテスト](COLOSSAL-FX.md) / [実戦映像・比較画像と再現](COLOSSAL-FILM.md) / [新旧の接触不具合と再試験](collision-regression-12.json) / [GitHubからの固定SHA全差分再読](fixed-reread-12.json)。
- 最終コードの全変更27ファイルをGitHubから固定SHAで取り直し、個々の内容から計算したGitオブジェクトIDが全件一致。旧版と同一IDの92ファイル、削除0。比較HTMLはパス・保存・戻りリンク以外の差分なし。MP4/資料は別の証跡コミット（ゲーム本体に含まれず、再配備不要）。
- 優先再試遊：①46Fの足元から後退し、神像が見上げから全景へ移るか ②47Fの氷が予告時に上空→着弾場の柱と破片になるか ③48Fを横から見る・地表が隠れた状態の「危険域」表示 ④49Fの踏み込み、近接ガード ⑤50Fの翼とブレスを遠近両方から。遊び方を変えてもSNIPEは攻撃方向固定中の側背面、SHIELDは防御開始から三打の従来仕様。
- 攻撃予告と発動を分離。最後 .62 秒の細かな水色の点は動く発生部位から固定された発動位置への非攻撃チャージ。ダメージは赤床の確定形状・解決時刻のみ。実際の氷晶・光柱・炎・爪・毒・量子等はダメージ発生時から描かれ、1.1秒までの残光は無害。半透明ビーム・点スプライトには当たり判定外への発光の縁がある。
- 現段階で確認できたものは記録された入力・形態・局面での成立まで。30秒の戦闘ジオメトリ映像を目視し、5体の輪郭、近距離の見切れ、47Fの氷、50Fの太い光と翼の変化を確認。48Fのとぐろはまだ角張った表現、近景の一部は床が胴体に隠れる。強い残光の端末可読性・全カメラ角度での自然さは未判定。全自動攻略≠遊び心地。iPhone Safari実機のFPS・熱・長時間メモリ・本試遊版での人間による全攻略は未確認。
- 担当はDots内、新規コンテキストで `GPT-6.2 Astra / Ultra` の起動指定が受理、別担当でQA。バックエンドのモデルID・推論強度・Dots単独の消費量は独立照合不能。表示上の共有枠は開始5時間5%/週間72%/クレジット0、配備後も5%/72%/0。変化が見えないことは消費ゼロの証明ではない。ChatGPT・Codex・Workへの委託なし。

試遊で調整したい場合はこの固定ランタイムを起点とし、旧版の上書きではなく新たな独立コミットを用いる。基本戦闘数値の総改訂・全階層への展開は行わない。
