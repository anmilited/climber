// PHASE II. Each score is a set of volleys. A source may be broken while
// winding up, and the remaining voices keep their original strike times.
const Bestiary = (() => {
  const sectors=[
    ['PHANTASM','#67f4c9','幻獣層'],['AERIAL','#77caff','天翔層'],
    ['DRACONIS','#ff8968','竜皇層'],['GENESIS','#ffdf87','神域層']
  ];
  function form(beast,parts,gate,score,options={}){
    const modules=Object.entries(parts).map(([id,hp])=>({id,hp,required:gate.includes(id)}));
    const volleys=score.split('|').map(sequence=>sequence.split(' ').map(note=>{
      const [kind,source='CORE']=note.split('.');
      if(source!=='CORE'&&!parts[source])throw Error(beast+' / '+source);
      return {kind,source};
    }));
    return {beast,parts:modules,lock:gate.length>0,quota:gate.length,volleys,
      flying:false,wings:0,heads:1,scale:1,gait:1,orbit:1,regrow:false,...options};
  }
  const pair={LEFT:16,RIGHT:16},wing=['LEFT','RIGHT'],tri={FIRE:18,ICE:18,VOID:18};
  const rows=[
    ['PRISM UNICORN','角を砕けば収束光が止まる','64ffd3',138,
      form('unicorn',{HORN:19,LEGS:22},[],'lance.HORN|charge|lance.HORN stamp',{gait:1.28})],
    ['LUNAR FANG','側面からの二連跳躍。脚を狙う','a8bcff',141,
      form('wolf',{FANG:16,LEGS:21},[],'leap.LEGS leap.LEGS|chase.FANG fang.FANG|flank.LEGS',{gait:1.55,orbit:-1})],
    ['TITAN HORN','胸甲を割り、突進からの震撃に備える','ffa763',145,
      form('bull',{ARMOR:24,HORN:17,LEGS:20},['ARMOR'],'charge stamp|fork.HORN|quake.LEGS charge',{scale:1.13,gait:.82})],
    ['SOLAR LION','咆哮の外へ。たてがみが光れば射線の間へ','ffcf61',148,
      form('lion',{MANE:26,FANG:18},[],'roar.FANG sun.MANE|leap corona.MANE|sun.MANE roar.FANG',{orbit:-1})],
    ['CHIMERA PRIME','頭か毒尾を破壊。変形後は翼に注意','ff87ca',153,
      form('chimera',{FANG:17,TAIL:16,HORN:14},['FANG','TAIL'],'venom.TAIL lance.HORN|fang.FANG sweep.TAIL|charge fork.HORN',{quota:1}),
      form('chimera',{LEFT:15,RIGHT:15,TAIL:18},[],'dive.LEFT venom.TAIL|gale.RIGHT sweep.TAIL|leap stamp',{flying:true,wings:1,orbit:-1})],

    ['CRYSTAL HAWK','翼を断ち、急降下と斬撃波を弱める','68e5ff',154,
      form('hawk',pair,[],'dive.LEFT|slash.RIGHT slash.LEFT|dive.RIGHT slash.LEFT',{flying:true,wings:1,gait:1.4})],
    ['STORM RAVEN','旋回中の羽根は交互に飛来','898aff',157,
      form('raven',{...pair,PLUME:19},[],'feathers.LEFT feathers.RIGHT|spiral.PLUME gale.LEFT|feathers.RIGHT dive.LEFT',{flying:true,wings:1,orbit:-1,gait:1.6})],
    ['CELESTIAL OWL','追尾光が止まってから回転線を抜ける','cdbbff',158,
      form('owl',{EYE:22,...pair},['EYE'],'track.EYE dial|dial track.EYE|gale.LEFT gale.RIGHT',{flying:true,wings:1,gait:.8})],
    ['AETHER WYVERN','片翼を壊して降ろす。空中ブレスに注意','59ffcf',164,
      form('wyvern',{LEFT:20,RIGHT:20,HEAD:19},wing,'dive.LEFT breath.HEAD|charge breath.HEAD|gale.RIGHT dive.LEFT',{quota:1,flying:true,wings:1,scale:1.06})],
    ['PHOENIX NOVA','炎羽を避け、再生後の爆心から離れる','ff7046',167,
      form('phoenix',{...pair,PLUME:18},[],'ember.PLUME feathers.LEFT|dive.RIGHT ember.PLUME',{flying:true,wings:1}),
      form('phoenix',{LEFT:18,RIGHT:18,HEART:20},['HEART'],'supernova.HEART|ember.RIGHT corona.LEFT|dive.RIGHT sun.HEART',{at:.42,flying:true,wings:2,orbit:-1,scale:1.12})],

    ['OBSIDIAN DRAKE','背甲を割る前に尾を落とすと安全','e777ff',170,
      form('drake',{ARMOR:27,TAIL:22,LEGS:19},['ARMOR'],'sweep.TAIL quake.LEGS|charge backhand.TAIL|stamp sweep.TAIL',{scale:1.15,gait:.8})],
    ['ASTRAL SERPENT','蛇行突進の後、包囲の中心を追う','46eedb',174,
      form('serpent',{HEAD:20,TAIL:22,COIL:24},[],'slither.HEAD cage.COIL|coil.TAIL coil.COIL|chase.HEAD slither.HEAD',{orbit:-1,gait:1.32})],
    ['TWIN DRAGON','炎の扇と氷の十字。片頭で封印解除','ff914b',176,
      form('twin',{FIRE:24,ICE:24,TAIL:18},['FIRE','ICE'],'breath.FIRE frost.ICE|shards.ICE ember.FIRE|sweep.TAIL frost.ICE breath.FIRE',{quota:1,heads:2})],
    ['VOID LEVIATHAN','連なる波は内、外、内の順で回避','77aaff',180,
      form('leviathan',{HEAD:20,COIL:26,TAIL:23},['COIL'],'well.HEAD belt.COIL well.TAIL|ripple.TAIL quake.COIL|cage.HEAD tide.TAIL',{flying:true,wings:1,scale:1.1,gait:.74})],
    ['DRAGON EMPEROR','地上の尾、空の翼、最後は皇角を狙う','ff6653',185,
      form('emperor',{TAIL:20,ARMOR:18},[],'sweep.TAIL quake|charge backhand.TAIL'),
      form('emperor',pair,wing,'dive.LEFT gale.RIGHT|feathers.RIGHT dive.LEFT',{flying:true,wings:1,quota:1}),
      form('emperor',{HORN:19,TAIL:17},['HORN'],'fork.HORN sweep.TAIL|charge breath|sun.HORN stamp',{scale:1.12,orbit:-1})],

    ['DIVINE CERBERUS','三頭のうち二頭を封じ、残る属性を読む','fa78ae',188,
      form('cerberus',tri,Object.keys(tri),'fang.FIRE frost.ICE cage.VOID|chase.VOID roar.FIRE shards.ICE|frost.ICE venom.VOID charge',{heads:3,quota:2,gait:1.26})],
    ['ORBITAL ANGEL','浮遊砲と六翼。砲台を先に落とせる','ffeda7',192,
      form('angel',{...pair,ORB1:17,ORB2:17,HALO:25},['HALO'],'bolt.ORB1 track.ORB2 halo.HALO|gale.LEFT bolt.ORB2 gale.RIGHT|dial.HALO lance.ORB1',{wings:3,flying:true,orbit:-1})],
    ['QUANTUM HYDRA','頭は一度再生。三首を同時に失わせる','78f6ab',194,
      form('hydra',{...tri,LUX:14,ABYSS:14},['FIRE','ICE','VOID','LUX','ABYSS'],'venom.ABYSS frost.ICE sun.LUX|breath.FIRE cage.VOID chase.ABYSS|lance.LUX shards.ICE ember.FIRE',{heads:5,quota:3,regrow:true})],
    ['GENESIS TITAN','分離した両拳の着点を見て、融合後の胸甲へ','f5a665',198,
      form('titan',{FIST1:21,FIST2:21,HALO:16},['FIST1','FIST2'],'hammer.FIST1 hammer.FIST2 dial.HALO|clap.FIST2 quake.FIST1',{quota:1}),
      form('titan',{ARMOR:25,FIST1:16,FIST2:16},['ARMOR'],'clap.FIST1 hammer.FIST2 stamp|quake.FIST2 sun charge',{scale:1.1})],
    ['ASTRA GENESIS','四形態。最後は光輪と移動する安全圏を読む','fff09e',232,
      form('sovereign',{HORN:19,MANE:18,LEGS:19},['HORN','MANE'],'lance.HORN charge sun.MANE|leap.LEGS stomp.MANE',{quota:1}),
      form('seraph',{LEFT:17,RIGHT:17,ORB1:13,ORB2:13},wing,'dive.LEFT bolt.ORB2 feathers.RIGHT|gale.RIGHT track.ORB1 halo',{wings:3,flying:true,quota:1,orbit:-1}),
      form('primordial',{FIRE:18,ICE:18,TAIL:16},['FIRE','ICE','TAIL'],'breath.FIRE sweep.TAIL frost.ICE|shards.ICE slither.FIRE backhand.TAIL',{heads:2,quota:2,wings:1}),
      form('genesis',{ORB1:18,ORB2:18,HALO:20},['HALO'],'dial.HALO eclipse.ORB1 tide.ORB2|halo.HALO cage.ORB2 supernova|bolt.ORB1 spiral eclipse',{flying:true,orbit:-1})]
  ];
  const floors=rows.map(([name,hint,hex,hp,first,...rest],i)=>{
    const tier=Math.floor(i/5),tint=hex.match(/../g).map(v=>parseInt(v,16)/255);
    return {name,hint,hp,tint,tier,...first,wall:0,rot:1,move:.85,drone:false,rush:false,
      tempo:1.1-.065*tier-.013*(i%5),power:15+tier*2+(i===19?2:0),
      phases:rest.map((p,j)=>({...p,at:p.at??(rest.length-j)/(rest.length+1)}))};
  });
  return {sectors,floors};
})();
