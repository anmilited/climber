# Phase 1.2 battle geometry / visual evidence

Runtime: e1689ef5527931a32b0e15378f3a610c7cc8012b. [30-second silent video](../../qa/colossal-battle-geometry.mp4) • [18-frame contact sheet](../../qa/colossal-battle-contact.jpg). 216×468 portrait, 10 recorded frames/s, six 5s cuts: 46, 47, 48, 49, 50 first form and 50 third form. The last cut starts from an explicit form fixture; it is not evidence of clearing the earlier forms. Rates are the capture cadence, not a benchmark.

Battle update, AI, motion, attack clocks and damage volumes run in the game runtime, not a reconstruction in an image model. Virtual input retreats initially and, on 46, briefly returns. The same live render() that runs in-game emits O/T/A/spectacleMesh/L/P and camera uniforms. The capture replays those vertices, depth/blend states and the game's vertex/fragment shaders through software EGL/GLES; weapon UI, HTML overlays, bloom/post/background are not a native browser screen recording. The strip is a sample, not a complete test of every viewpoint. No audio recorded.

見るポイント：46Fは杖を持った直立姿勢から腰ごと向きを変える。47Fは足が接地しない浮遊体で、溜めた氷の柱が床から立つ。48Fは首と胴が独立して向き、49Fは横向きの踏み込みと背の棘が動く。50Fは翼と首が縦画面からはみ出し、固定された危険域に光・氷の現象が立つ。暗い床の全体が巨大な胴体で隠れる近景はあり、回避用に危険域へ入った場合の文字カウントも表示する。この映像は端末UIの可読性や残光のまぶしさを証明しない。

Reproduce from the branch on a developer machine with Node, Python/Pillow, ffmpeg and Mesa EGL/GLES:
```sh
CAPTURE_COLOSSAL=1 node qa/colossal-runtime.cjs . qa/colossal-film-hook.js | EGL_PLATFORM=surfaceless MESA_SHADER_CACHE_DISABLE=true python3 qa/colossal-film-render.py > colossal-battle.mp4
```
The output of the repository replay command is MP4 bytes (the developer transfer wrapper transported those bytes and its separately assembled contact JPG in base64). Checksum by Git blob SHA-1: film 803f0f4e59410e92fbd8282d8f079a933efab47e, contact sheet dd84911e693ba85be143bce81ef7738b3ca5a621.
