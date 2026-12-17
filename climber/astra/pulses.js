// Each beat snapshots the arena. The renderer and strike use the same volumes.
const Pulses = (() => {
  const sequences = {
    rail:['rail'], mark:['mark'], trail:['mark','mark','mark'],
    cross:['cross'], flare:['flare'], well:['well'], belt:['belt'],
    echo:['rail','perpendicular'], prism:['cross','diagonal'],
    dial:['dial'], hunt:['mark','mark','cross'], eclipse:['cross','well']
  };
  const hints = {
    rail:'横へ移動',perpendicular:'直角の追撃',cross:'十字を離れる',diagonal:'斜めの追撃',
    mark:'照準から離れる',flare:'円の外へ',well:'青い円の中へ',belt:'赤い帯を離れる',dial:'回転停止後に回避'
  };
  function beat(cast,boss,player,tempo){
    const type=sequences[cast.kind][cast.step];
    const q=Math.atan2(player[2]-boss[2],player[0]-boss[0]);
    if(!cast.step)cast.axis=q;
    const a=type==='perpendicular'?cast.axis+Math.PI/2:type==='diagonal'?cast.axis+Math.PI/4:q;
    const axes=['cross','diagonal','dial'].includes(type)?[a,a+Math.PI/2]:[a];
    const radial={mark:[0,1.92],flare:[0,6.6],well:[8.4,Infinity],belt:[4.8,9.2]}[type];
    const duration=({mark:cast.step?.92:1.26,flare:1.78,well:2.1,belt:1.6,dial:2.24}[type]||1.37)*tempo;
    Object.assign(cast,{type,axes,radial,duration,center:(type==='mark'?player:boss).slice(),
      age:0,phase:'charge',width:1.14,hint:hints[type]});
  }
  function start(kind,boss,eye,tempo){
    const cast={kind,step:0,beats:sequences[kind].length};
    beat(cast,boss,eye,tempo);
    return cast;
  }
  function axes(cast){
    if(cast.type!=='dial')return cast.axes;
    const u=Math.min(1,cast.age/(cast.duration*.6));
    return cast.axes.map(a=>a+Math.PI*(u*u*(3-2*u)));
  }
  function inside(cast,p){
    const x=p[0]-cast.center[0],z=p[2]-cast.center[2];
    if(cast.radial){
      const r=Math.hypot(x,z);
      return r>=cast.radial[0] && r<=cast.radial[1];
    }
    return axes(cast).some(a=>Math.abs(x*Math.sin(a)-z*Math.cos(a))<=cast.width);
  }
  return {sequences,start,beat,axes,inside};
})();
