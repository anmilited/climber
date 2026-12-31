// A volley may announce multiple strikes together. Offsets reserve time
// for a fresh evade between contacts (the PC cooldown is .70 seconds).
const Hunt=(()=>{
  const {sin,cos,PI,hypot,atan2}=Math;
  const moves={
    lance:['収束光 / 横へ','ray',1.32,'shot'],fork:['三叉光 / 射線の間へ','fork',1.47,'shot'],
    charge:['突進 / 横へ','run',1.54,'rush'],stamp:['震脚 / 離れる','disk',1.44],
    leap:['跳躍 / 着地点から離れる','jump',1.39,'rush'],chase:['追尾牙 / 照準を外す','hunt',1.52,'shot'],
    fang:['牙 / 側面へ','cone',1.24,'rush'],flank:['回り込み / 後ろへ','pounce',1.48,'rush'],
    quake:['断層 / 十字を離れる','cross',1.57],roar:['咆哮 / 円外へ','disk',1.67],
    sun:['放射光 / 隙間へ','star',1.49,'shot'],corona:['日輪 / 帯の内か外へ','band',1.48],
    venom:['毒霧 / 三点を離れる','mines',1.39],sweep:['尾撃 / 距離を取る','arc',1.51,'rush'],
    dive:['急降下 / 着地点を外す','dive',1.52,'rush'],slash:['斬撃波 / 横へ','slash',1.34,'shot'],
    feathers:['弾羽 / 扇の間へ','fan',1.57,'shot'],spiral:['渦巻 / 停止後に回避','spiral',1.84,'shot'],
    gale:['翼風 / 斜線を離れる','split',1.4,'shot'],track:['追尾光 / 引きつけて横へ','track',1.71,'shot'],
    dial:['回転光 / 停止後に回避','dial',1.83],breath:['ブレス / 側面へ','cone',1.58],
    ember:['火羽 / 炎を離れる','embers',1.53],supernova:['大爆発 / 外へ回避','disk',1.98],
    backhand:['返し尾 / 内側へ','band',1.25,'rush'],slither:['蛇行 / 軌道の外へ','snake',1.66,'rush'],
    cage:['包囲 / 青い円の中へ','safe',1.91],coil:['締め付け / 中心へ','coil',1.72],
    frost:['氷結 / 交差点を外す','ice',1.55],shards:['氷柱 / 扇の間へ','fork',1.31,'shot'],
    well:['引力 / 青い円の中へ','safe',1.77],belt:['外周波 / 帯を避ける','band',1.41],
    ripple:['波紋 / 足元から離れる','mark',1.38],tide:['潮流 / 青い円を追う','tide',1.84],
    bolt:['浮遊砲 / 射線を外す','ray',1.18,'shot'],halo:['光輪 / 内か外へ','halo',1.58],
    hammer:['鉄拳 / 落下点を離れる','mark',1.49,'rush'],clap:['圧壊 / 中央を離れる','clap',1.38],
    stomp:['神獣震 / 斜めへ','cross',1.36],eclipse:['日蝕 / 青い円を追う','eclipse',1.87]
  };
  const motion=new Set(['run','jump','pounce','snake','dive']);
  function canFly(cfg,live){
    return cfg.flying&&(!cfg.wings||!cfg.parts.some(p=>p.id==='LEFT')||!!(live('LEFT')&&live('RIGHT')));
  }
  function choose(cfg,live,turn,choice){
    const valid=cfg.volleys.map(v=>v.filter(q=>(q.source==='CORE'||live(q.source))&&(q.kind!=='dive'||canFly(cfg,live)))).filter(v=>v.length);
    const index=turn>0&&choice<.24?turn+1:turn;
    const notes=valid.length?valid[index%valid.length]:[{kind:'stamp',source:'CORE'},{kind:'ripple',source:'CORE'}];
    let last=0;
    const events=notes.map(({kind,source},i)=>{
      const [hint,shape,base,damageType='nova']=moves[kind];
      const weak=cfg.parts.some(p=>p.id==='LEGS')&&!live('LEGS');
      const duration=base*cfg.tempo+(motion.has(shape)&&weak?.36:0);
      const follow=i>0&&motion.has(shape)&&motion.has(moves[notes[i-1].kind][1]);
      const at=Math.max(last+(follow?duration:.92-.04*cfg.tier),duration);
      last=at;
      return {kind,shape,hint,source,damageType,at,duration,start:at-duration,
        power:cfg.power-(motion.has(shape)&&weak?6:0),sign:(turn+i)%2?1:-1};
    });
    return {kind:'beast',events,age:0};
  }
  function init(e,root,source,eye){
    e.origin=root.slice();e.sourcePos=source.slice();e.aim=eye.slice();
    const a=atan2(eye[2]-root[2],eye[0]-root[0]);
    e.direction=a;
    const flank=e.shape==='pounce'?e.sign*2.7:0;
    const reach=motion.has(e.shape)?Math.min(10,hypot(eye[0]-root[0],eye[2]-root[2])):0;
    e.goal=[root[0]+cos(a)*reach-sin(a)*flank,2,root[2]+sin(a)*reach+cos(a)*flank];
  }
  function route(e,k){
    const s=(e.shape==='snake'?1.48*sin(k*PI*2):e.shape==='pounce'?3.2*sin(PI*k):0)*e.sign;
    return [e.origin[0]+(e.goal[0]-e.origin[0])*k-sin(e.direction)*s,2,
            e.origin[2]+(e.goal[2]-e.origin[2])*k+cos(e.direction)*s];
  }
  // All dimensions are in ground-plane units. Drawing and collision use
  // precisely the same collection of capsules, discs and annular sectors.
  function volumes(e,u,eye){
    const kind=e.kind,shape=e.shape,root=e.origin,aim=e.aim,sign=e.sign;
    if((shape==='track'||shape==='hunt')&&u<.54)e.aim=eye.slice();
    const weapons=['ray','track','fan','fork','cone','slash','split'];
    const from=weapons.includes(shape)?e.sourcePos:root;
    const a=atan2(e.aim[2]-from[2],e.aim[0]-from[0]),v=[];
    const offset=(p,d,r)=>[p[0]+r*cos(d),.1,p[2]+r*sin(d)];
    const ring=(p,lo,hi,dir=0,angle=PI)=>v.push({p,lo,hi,dir,angle});
    const line=(p,q,w)=>v.push({p,q,w});
    const ray=(d,w,back=0,length=e.reach||36)=>line(offset(from,d,-back),offset(from,d,length),w);
    const spin=sign*Math.min(1,u/.6)*PI;
    switch(shape){
      case 'run':case 'snake':
        for(let j=0;j<10;j++)line(route(e,j/10),route(e,(j+1)/10),1.45);
        break;
      case 'jump':case 'pounce':case 'dive':ring(e.goal,0,shape==='dive'?3.1:shape==='pounce'?3.25:2.48);break;
      case 'ray':case 'track':ray(a,kind==='bolt'?.83:1.2);break;
      case 'slash':ray(a,.84);ray(a+sign*.48,.84);break;
      case 'fork':case 'fan':{
        const n=shape==='fan'?3:1;
        for(let j=-n;j<=n;j++)ray(a+j*(n===3?.31:.56),.57);break;
      }
      case 'cone':ring(from,0,kind==='fang'?5.7:13,a,kind==='fang'?1.1:.55);break;
      case 'arc':ring(root,0,7.25,a,2.16);break;
      case 'dial':case 'cross':case 'star':case 'spiral':case 'split':{
        const n=shape==='star'?5:shape==='spiral'?3:2;
        const angle=shape==='split'?sign*.4:shape==='dial'||shape==='spiral'?spin:0;
        for(let j=0;j<n;j++)ray(a+angle+j*PI/n,n===2?1.08:.68,e.reach||33);break;
      }
      case 'disk':ring(root,0,kind==='supernova'?10.6:kind==='roar'?7.6:5.45);break;
      case 'band':ring(root,kind==='backhand'?2.5:4.4,kind==='backhand'?7.2:10.3);break;
      case 'halo':ring(root,2.1,4.8);ring(root,7.1,10.4);break;
      case 'clap':for(const j of [-1,1])ring(offset(aim,a+PI/2,j*2),0,2.9);break;
      case 'mirror':for(const j of [-1,1])ring(offset(aim,a+PI/2,j*1.8),0,2.50);break;
      case 'mark':case 'hunt':ring(e.aim,0,kind==='hammer'?3:2.16);break;
      case 'ice':case 'mines':case 'embers':{
        for(let j=-1;j<=1;j++){
          const d=shape==='embers'?a:a+PI/2,p=offset(aim,d,j*3.25);
          if(shape==='ice'&&!j){
            for(const b of [a,a+PI/2])line(offset(p,b,-5),offset(p,b,5),.83);
          }else ring(p,0,1.78);
        }break;
      }
      case 'coil':ring(aim,Math.max(1.9,6-4.1*u),8.1);break;
      case 'safe':case 'tide':case 'eclipse':{
        const moving=shape!=='safe';
        const p=moving?offset(aim,a+sign*PI/2,5*Math.min(1,u/.74)):kind==='well'?root:aim;
        ring(p,moving?3.6:kind==='well'?7.1:3.2,Infinity);
        if(shape==='eclipse')ring(p,0,1.4);
        break;
      }
      default:throw Error(shape);
    }
    return v;
  }
  function inside(zones,p){
    return zones.some(z=>{
      const x=p[0]-z.p[0],y=p[2]-z.p[2];
      if(z.q){
        const dx=z.q[0]-z.p[0],dy=z.q[2]-z.p[2];
        const k=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy||1)));
        return (x-k*dx)**2+(y-k*dy)**2<=z.w*z.w;
      }
      const r=hypot(x,y);
      return r>=z.lo&&r<=z.hi&&(z.angle===PI||cos(atan2(y,x)-z.dir)>=cos(z.angle));
    });
  }
  return {canFly,choose,init,route,volumes,inside,motion,moves};
})();
