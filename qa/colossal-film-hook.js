{
 captureConfig(vs,fs);
 for(const n of [46,47,48,49,50,50]){const breathCut=n===50&&globalThis.dragonSeen;if(n===50)globalThis.dragonSeen=true;
 labTraining=false;floorNumber=n;selectCombatStyle('SNIPE');reset();playing=true;gatePage='battle';labStart=now;camera();
 if(breathCut){towerPhase=2;towerForm({...labCfg,...labCfg.phases[1]});labTurn=0;}
 for(let i=0;i<115;i++){const t=advanceClock(50);dt=.05;prev=t;now+=dt;keys.clear();if(i<30)keys.add('s');else if(i<50&&n===46)keys.add('w');update();collapseTick();camera();
 if(i<16||i%2)continue;render();let ev=beastNext(),r=(beast.afterglow||[]).at(-1);
 captureFrame({uEye:eye,uRight:right,uUp:up,uFwd:fwd,uScale:[sx,sy],uOffset:view.offset,buffers:[O,T,A,spectacleMesh,L,P],floor:n+'F  /  '+['ANUBIS','SHIVA','YAMATA','FENRIR','GENESIS'][n-46]+(breathCut?'  III':''),label:(r&&labAge-r.t<1.1?'IMPACT   '+r.e.kind:ev?'WIND-UP   '+ev.kind:'APPROACH')+'   |   '+labAge.toFixed(1)+'s'});
 }}
}