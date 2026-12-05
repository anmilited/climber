# CLIMBER // Phase 0

Standalone WebGL prototype. No CDN, external images, Firebase, or network requests. Open `index.html` in a WebGL-enabled browser, or publish it via GitHub Pages (main / root).

- PC: WASD / arrows move, left mouse hold & drag aims, release at full charge shoots, Space dodges, right drag moves, wheel adjusts distance.
- Mobile: lower-left drag moves, quick swipe dodges; hold elsewhere to aim, drag to adjust, release after red charge. Two simultaneous pointers supported.
- Four surface-bound weak points; full-charge hits on all four temporarily bind the boss. Strong hits charge the heal ring. Red walls have actual world-space collision; no floor warning or safe-direction hints.
- All damage, timings, ranges and effects are provisional. No multiplayer, persistent progress, floor progression, or other styles.
- Real-time WebGL with custom shader and glow pass. Physical-device GPU performance and rendered appearance remain unverified in the authoring environment.
