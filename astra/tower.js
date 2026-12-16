// Upper floors share the original combat engine and its coordinate system.
const Tower = (() => {
  'use strict';
  const sectors = [
    ['ORIGIN', '#73deff', '起動層'], ['CIRRUS', '#53f5db', '風切層'],
    ['CRUCIBLE', '#ff995e', '融解層'], ['PARALLAX', '#ba98ff', '偏光層'],
    ['EVENTIDE', '#ff77af', '薄明層'], ['ZENITH', '#ffdb83', '天頂層']
  ];
  const lessons = [
    '移動しながらコアを狙う', '拡がる光の波を回避', '四枚の花弁を破壊',
    '追尾弾を引きつけて回避', '双盾を壊し、連続波を越える'
  ];
  // A destructible relay controls the next cast. Seals instead protect the core.
  function pack(shape, count, hp, orbit, formation, link = '') {
    return Array.from({length:count}, (_, i) => ({
      id: (link ? 'LINK ' : 'SEAL ') + (i+1), shape, hp, orbit, formation, link,
      a: i * Math.PI * 2 / count, index:i
    }));
  }
  function floor(name, hint, hp, route, spin, pattern, parts, hazards = '', phases = []) {
    return {name,hint,hp,route,spin,pattern:pattern.split(' '),parts,phases,
      lock:parts.some(p=>!p.link),drone:hazards.includes('D'),rush:hazards.includes('R'),
      nova:hazards.includes('N')?2:1,homing:hazards.includes('H')?2:1};
  }
  function phase(at, parts, route, pattern, spin) {
    return {at,parts,route,pattern:pattern.split(' '),spin,lock:parts.some(p=>!p.link)};
  }
  const upper = [
    floor('JETSTREAM','赤い直線から横へ抜ける',100,'arc',1,'rail nova',pack('fin',2,16,.32,'wing','rail')),
    floor('NEEDLE FALL','足元の赤い照準から離れる',96,'zig',-1,'mark homing',pack('spire',3,11,-.42,'tide','mark')),
    floor('MANTA RAY','翼を割り、突進をかわす',85,'sweep',1,'rail mark',pack('fin',2,18,.28,'wing'),'R'),
    floor('ION LANCE','三連照準を歩いて外す',106,'star',-1,'trail rail homing',pack('claw',2,18,-.55,'pincer','trail'),'H'),
    floor('TEMPEST ROOK','半壊で翼が開く。二度目の封印に注意',108,'arc',1,'trail nova',pack('spire',2,13,.36,'tide'),'R',[
      phase(.5,pack('fin',2,13,-.44,'wing'),'zig','rail homing mark',-1)
    ]),
    floor('KILN HEART','赤い円の外へ離脱',104,'cross',-1,'flare rail',pack('claw',3,12,.26,'pincer','flare')),
    floor('CINDER WELL','青い環の内側が安全',101,'arc',1,'well mark',pack('spire',2,15,-.39,'helix','well')),
    floor('FORKED SUN','交差する光の隙間へ',98,'zig',1,'cross flare',pack('fin',3,12,-.29,'tide'),'R'),
    floor('MAGMA VEIN','爆心を離れ、次の青い環へ',114,'sweep',-1,'flare well trail',pack('claw',4,11,.32,'helix','trail'),'D'),
    floor('SOL FURNACE','内と外を見極め、炉心を割る',112,'star',1,'well flare cross',pack('claw',3,12,.31,'pincer'),'N',[
      phase(.5,pack('spire',2,16,-.52,'helix','nova'),'cross','nova trail flare',-1)
    ]),
    floor('LENS ARRAY','最初の直線に直角の追撃',108,'star',1,'echo mark',pack('spire',3,13,.5,'tide','echo'),'R'),
    floor('REVERSAL','往復する波を二度かわす',98,'sweep',-1,'return rail',pack('fin',2,21,-.52,'wing')),
    floor('PHASE LOOM','斜めにずれる交差線を読む',108,'zig',-1,'prism well',pack('fin',4,12,.32,'helix','prism'),'D'),
    floor('VIOLET SHIFT','追尾弾の後に照準が連続',102,'arc',1,'homing trail echo',pack('claw',3,15,-.46,'tide'),'RH'),
    floor('GEMINI VEIL','変形後は波の戻りに注意',118,'cross',-1,'prism well homing',pack('spire',2,16,.45,'helix'),'H',[
      phase(.55,pack('claw',2,16,-.39,'pincer'),'sweep','return echo trail',1)
    ]),
    floor('BLOOD CLOCK','回転する照準の停止を待つ',117,'arc',-1,'dial flare',pack('fin',4,12,.34,'tide','dial'),'R'),
    floor('RED ORBIT','環状の爆風を内か外へ逃れる',107,'zig',1,'belt return',pack('claw',3,14,-.41,'pincer')),
    floor('RIFT WALKER','連続照準の直後に交差線',113,'cross',-1,'hunt well dial',pack('spire',4,13,.43,'helix','hunt'),'D'),
    floor('DUSK REAVER','回転線と追尾の間に翼を破壊',104,'star',1,'dial homing belt',pack('fin',3,17,-.37,'wing'),'RH'),
    floor('UMBRA REGENT','封印解除後も反転に備える',121,'sweep',1,'belt echo return',pack('claw',3,13,.4,'tide'),'R',[
      phase(.5,pack('spire',3,11,-.47,'helix'),'arc','dial hunt flare',-1)
    ]),
    floor('GOLDEN RATIO','十字を避けたら青い環の内へ',120,'star',1,'eclipse prism',pack('spire',4,14,-.4,'tide','eclipse'),'D'),
    floor('PERIHELION','近距離の爆発と環状の爆風を回避',115,'cross',-1,'belt flare hunt',pack('claw',3,17,.44,'helix'),'R'),
    floor('AETHER WING','追尾と往復波。翼で追尾を封じる',125,'zig',1,'homing return dial',pack('fin',4,15,-.42,'wing','homing'),'DH'),
    floor('LAST MERIDIAN','封印が再生。追撃に備え移動を続ける',120,'arc',-1,'hunt eclipse return',pack('spire',3,13,.43,'tide'),'RH',[
      phase(.45,pack('fin',2,17,-.54,'wing'),'star','prism belt homing',1)
    ]),
    floor('ASTRA SERAPH','三形態。双翼、螺旋、最後の王冠を砕く',144,'sweep',1,'prism well nova',pack('fin',2,18,.38,'wing'),'RH',[
      phase(2/3,pack('spire',3,13,-.43,'helix'),'cross','hunt return homing',-1),
      phase(1/3,pack('claw',4,10,.35,'tide'),'star','eclipse dial belt return',1)
    ])
  ].map((f,i)=>{
    const tier=1+Math.floor(i/5), step=i%5;
    const tint=sectors[tier][1].match(/\w\w/g).map(x=>parseInt(x,16)/255);
    return {...f,tint,tier,step,move:.58+tier*.043+.025*step,rot:1.14-.06*tier,
      pitch:.18+.066*step,wall:.72+.034*tier,rest:6.2-.43*tier,tempo:1.12-.047*tier};
  });

  function mesh(n, radius, height, bevel, lean) {
    const v=[],f=[];
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n,j=(i+1)%n;
      v.push([radius*Math.cos(a),0,bevel*Math.sin(a)]);
      f.push([i,j,n],[j,i,n+1]);
    }
    v.push([lean,height,.22],[0,-height*.76,-.18]);
    return {v,f};
  }
  const meshes={fin:mesh(4,.56,1.5,.77,.68),spire:mesh(6,.64,1.24,.64,0),claw:mesh(5,.74,.97,.8,-.51)};
  function pose(p,t,yaw){
    const sign=p.index%2?-1:1, wave=t*1.7+p.a;
    let angle=p.a+yaw+p.orbit*t, tilt=0, lift=0, r=2.6;
    switch(p.formation){
      case 'wing': angle+=Math.PI/2; tilt=.93+.34*Math.cos(t*2); lift=.46*Math.sin(t*2); break;
      case 'helix': lift=1.08*Math.sin(wave); tilt=.5*sign; r+=.24*Math.cos(wave); break;
      case 'tide': lift=.85*Math.cos(wave); tilt=-.48*Math.sin(wave); r+=.37*Math.sin(t*1.6); break;
      case 'pincer': angle+=sign*.28*Math.sin(t*1.8); tilt=-.85; r+=.45*Math.cos(t*1.8); break;
    }
    return {angle,tilt,offset:[Math.sin(angle)*r,lift,Math.cos(angle)*r]};
  }
  function waypoint(route,index,r,spin) {
    const a=index*spin*Math.PI, q=r*.83;
    switch(route){
      case 'zig': return [q*Math.cos(a),2.05,q*.68*Math.sin(a/2)];
      case 'cross': return index%2?[q*Math.sin(a/4),2.05,q*Math.cos(a/4)]:[0,2.05,0];
      case 'sweep': return [q*Math.sin(a/3),2.05,q*.62*Math.sin(2*a/3)];
      default: {const b=route==='star'?a*.8:a*.36;return [q*Math.sin(b),2.05,q*Math.cos(b)];}
    }
  }
  return {upper,sectors,lessons,meshes,pose,waypoint};
})();
