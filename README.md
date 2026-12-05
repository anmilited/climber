# CLIMBER // Phase 1.0 — SNIPE CONTROL & QUANTUM AIM

Standalone WebGL prototype. No CDN, external images, Firebase, or network requests. Open `index.html` in a WebGL-enabled browser, or publish via GitHub Pages (main / root).

- Mobile: start anywhere in the lower-left half to move; drag to orbit/change distance, quick flick to dodge. Start anywhere in the lower-right half to charge from the center; drag relatively to aim, release to shoot. Pointer roles stay fixed until release; both hands can operate independently. The upper half does not start controls. HEAL and other HUD buttons retain normal clicks.
- PC: WASD / arrows move, left mouse hold & drag aims at the pointer, release at the existing charge threshold shoots, Space dodges, right drag moves, wheel adjusts distance.
- QUANTUM AIM: soft alpha-gradient light ribbon, fine flowing particles, brief visual residue and release particles. The live hit ray has no smoothing or auto-lock. Input/visual tuning is in CONTROL / QPS.
- Game-surface selection, context menus and dragging are suppressed; cancellation, lost capture, blur, page hide, hidden visibility and resize clear input without firing.
- Combat rules and values remain Phase 0: four surface-bound weak points, .85s charge / .97 release threshold, 6s bind, 3/12 damage, existing wall attacks, dodge and heal. No multiplayer, persistent progress, floor progression or other styles.
- JS syntax and simulated DOM/pointer/combat regression checks performed; real GPU rendering, native iOS/Android gestures and physical-device performance remain unverified.
