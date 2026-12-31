# CLIMBER ASTRA / MOTION 02
[保護付き試遊](https://climber-astra-101-s9r9jw4uo-anmilited-2762.vercel.app/climber/) ・ [操作方法](TRIAL.md) ・ [試遊コード](https://github.com/anmilited/climber/tree/fcc869ab2534ee307459ac5078eea9007bb1a536)

## 造形レビュー
![46–50階の5体](motion-02.png)

左から46～50階。ゲーム用メッシュの角度比較用CPU描画。照明とカメラは比較用で実機映像とは異なる。クラス選択後 START → 任意の扉。49階の踏み込み、47階の腕の開き、48階の攻撃元の見分けやすさを重点確認。46階の杖と仮面、50階の翼展開時にも弱点と予兆を確認する。

## ALICE 引き継ぎ
元版 46f37b249671e1536b6ad887b66c24e8ba29eecc。竜の単体試作を参考に戦闘用の軽量形状を再構成。astra/quantum-rig.js が各関節の形状と姿勢、index.html が移動時の歩調と輪郭光を担当。HP・職性能・ガード・セーブ形式は据え置き。正式版への統合は未実施。

既存の検証ハーネスを用いたCPU試験。4職×5階20戦勝利、必要部位を破壊した状態から8形態で各4弱点に射撃成功。guard、abilities、saveも実行。輪郭光追加後に描画バッファを再検査し19ケース通過。iPhoneの描画速度、接地感、タッチ、長時間発熱は未確認。
