# BOSS REGISTRY / LAB 001 — SPOILERS
Base 7b4df23eb085e74e834c46e9a64513312b1f9bc3. Profiles are authored autonomously, not randomized per run. Floor 1–5 only.
[
 {name:'CUBE CORE',hp:72,move:.30,wall:.65,drone:false,rush:false,rot:1.5,tint:[.18,.78,1],parts:[],nova:0,homing:0},
 {name:'AXIAL PRISM',hp:84,move:.47,wall:.76,drone:false,rush:true,rot:1.25,tint:[.50,.73,1],parts:[],pitch:.48,nova:1,homing:0},
 {name:'ASTRAL CROWN',hp:65,move:.32,wall:.72,drone:false,rush:false,rot:1.25,tint:[.78,.44,1],parts:Array.from({length:4},(_,i)=>({id:'PETAL '+(i+1),shape:'wedge',a:i*Math.PI/2,hp:12,dist:1.85})),lock:true,nova:0,homing:1},
 {name:'PARALLAX TWINS',hp:88,move:.55,wall:.85,drone:false,rush:false,rot:1.1,tint:[.23,1,.78],parts:[{id:'VECTOR A',shape:'octa',a:0,hp:15,dist:2.7,orbit:.48},{id:'VECTOR B',shape:'octa',a:Math.PI,hp:15,dist:2.7,orbit:.48}],nova:1,homing:2},
 {name:'ECLIPSE WARDEN',hp:105,move:.72,wall:1,drone:true,rush:false,rot:1,tint:[1,.59,.22],parts:[{id:'WARD A',shape:'box',a:0,hp:20,dist:2.65,orbit:.33},{id:'WARD B',shape:'box',a:Math.PI,hp:20,dist:2.65,orbit:.33}],lock:true,pitch:.28,nova:2,homing:2}
 ];
 
## Geometry / damage
1F original ASTRA cube and marks; reduced patrol, wall cadence, 72 HP.
2F single pitched cube/prismatic energy rings: 84 HP, short rush, single NOVA, core pitch .48 rad; mesh, marks and ray use same rotation.
3F 65 HP core, 4 × 12 HP triangular prisms, all four required to expose core; 4-missile cluster. No rush.
4F 88 HP core, two optional orbiting octahedra × 15 HP, rotating around horizontal plane, single NOVA and 5-missile cluster or delayed sequence. Core can be attacked immediately. Optional parts add target choice; do not disable attacks in this revision.
5F 105 HP core, two rotating ward cubes × 20 HP required to expose core; dual NOVA, alternating 5-shot patterns, existing drones. No rush. Core pitch .28 rad.
All four classes share target routing. SNIPE uses actual triangle ray hit; MAGI cast snapshots a physically overlapping part (remaining scheduled hits do not migrate); SLASH/SHIELD range uses projected convex hull; selected part restricts target, unselected prioritizes reachable exposed parts. Reflect can hit selected part at distance. Part HP is independent of core HP, no heal or gauge from sealed core. Core markers remain SNIPE only. Low floors cap wall bursts at two. Custom rush windup has dedicated ring telegraph. Part tap upper half; PC Shift-click. Selection does not change camera center or guarantee hits.
NOVA: .95s telegraph, 16 units/sec expanding swept ring, 18 damage, evade only (bypasses guard/counter/skill invulnerability). 2-wave version .85s gap plus .95s charge; one contact per wave. Special spawn delayed by rush/near wall; existing distant walls may overlap; drone spawns paused during specials and specials wait for drones/drops. HOMING: .85s prep, 11.5 units/sec, proportional turn 5.4/s, 7.5s TTL, swept contact .53 box, 16 cluster damage once per volley, sequence .85s apart 12 each. Guard/reflect and counter allowed. Freeze cancels specials; MAGI gravity pauses special progression. 
Training: QUANTUM PROXY original cube, HP replenishes, player HP restored each frame, uses full base patrol with basic attacks plus NOVA/homing. No progress.
Progress: per-class contiguous unlock, repeatable clear, best time, ultimate reserved false; isolated localStorage key, QA ?qa=1 unlocks only 1–5 and writes no progress. No cloud integration, no ultimate implementation, no 6–50 implementation. Clear saved immediately at lethal hit; after collapse, automatic return to TOWER SELECT; failure RESTART or tower; STYLE leaves battle for class gate.
Known constraints: horizontal mobile selection only on upper half, lower half dedicated to controls; geometry on floor 2–5 uses existing WebGL line/mesh pipeline, not custom ASTRA material shader. Actual phone QA, difficulty and visual polish require playtest. 
