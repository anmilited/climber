# COLOSSAL FX / Phase 1.2
Source: `astra/colossal-fx.js`; tests: `node qa/colossal-fx-check.cjs`.
Render-only shared effects engine, no changes to damage, cooldown or input. The existing Hunt event determines all active danger zones. `ColossalFX.draw(event, ageSinceImpactSeconds, brush, posedSource, floor, phase)` consumes zones (capsules and annular sectors), the actual source joint, `event.fired` and timing. Charge draws only around the emitting joint; strike/residue uses the frozen collision zone. No random state, persistent particles, timers, asset network, DOM or new shader/texture. Same inputs produce same brush commands. All endpoints derived from danger footprints except explicitly source-to-footprint ribbons (those bridge source and strike). Inverse safe-circle mode samples only the dangerous outside area, capped to a finite visible radius. Original floor warnings must remain visible. Residue expires after 1.1 s; visual-only history never influences event scheduling. Caller must retain detached fired event snapshots for residue, clear history on reset/form/exit and use actual impact source, not old aim data.
 
| Attribute | Geometry |
|---|---|
| Fire | flowing broad tapered ribbon jets, rising ember clusters |
| Ice | faceted crystalline vertical shards falling at t=0, scattering after |
| Lightning | segmented jagged forks with independent branch heights |
| Poison | horizontal creeping ground-hugging low vapor expanding with time |
| Dark | inward-slanting vortex with deep-purple core, luminous rim |
| Light | large rising columns / source-to-ray broad core and halo |
| Physical | rapidly expanding ground front, sweeping slash and debris |
| Quantum | split/reassembling wireframe octahedra and fragments |
 
The match to hit time is based on Hunt event timestamps; the hit is instantaneous as in original combat, and later fade is **non-damaging visual residue**, not an extended attack hitbox. This intentionally avoids changing the accepted combat mechanic. Visual widths have additive edge glows, not physical collision geometry. Ground polygons remain authoritative. 
CPU test against MOTION03 Hunt and Quantum: 48 authored event occurrences, 5,848 checks (draw command finiteness / deterministic replay / immutability / expiry plus collision-side point samples), max 980 calls/event, hard cap 1,024 calls/event. This bounded immediate output avoids an ever-growing particle list but does not prove native GPU FPS, phone memory/thermal behavior, subjective effects quality or whole-scene budgets. Eight attribute representative patterns in `qa/colossal-fx-geometry.svg`: CPU-projected brush geometry and collision sampling at impact+140ms, no actual WebGL, not gameplay screenshot/footage. Native gameplay visual quality remains pending actual rendered comparison and iPhone review.
