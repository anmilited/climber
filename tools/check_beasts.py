"""PHASE II integration checks in Chromium. Run python3 tools/check_beasts.py."""
import argparse
import os
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from check_tower import ROOT, CLOCK, PROBE, HOOK, Handler, inputs

TEST = """
window.prepare=()=>{
 verify(Evolution.floors.length===50,'roster');
 for(const style of Evolution.classes)for(let n=1;n<=30;n++)
  verify(Evolution.clear(labProgress,style,n,45,false,false),'legacy');
 labSave();
};
window.checkForm=(n,phase)=>{
 if(gatePage==='gate')click('start');
 startFloor(n);
 for(let j=0;j<phase;j++){
  for(const p of labActive())labImpact(p.id,999);
  labImpact('CORE',999);advance(18);
 }
 verify(towerPhase===phase,'phase');
 advance(18);draw();
 const mesh=labGeometry(),all=labActive(),rays=[],seen=new Set();
 verify(mesh===labGeometry(),'cache');
 for(const p of all){
  const nodes=mesh.filter(g=>g.id===p.id);
  verify(nodes.length,'missing '+p.id);
  let visible=false;
  for(let i=0;i<24&&!visible;i++){
   const o=V(10*Math.sin(i*TAU/24),2.05,10*Math.cos(i*TAU/24));
   visible=nodes.some(g=>beastRay(mesh,o,norm(sub(g.center,o)))?.id===p.id);
  }
  if(visible)rays.push(p.id);
  verify(labDistance(nodes[0],nodes[0].center)<.01,'ground hull '+p.id);
 }
 verify(rays.length===all.length,'ray '+all.filter(p=>!rays.includes(p.id)).map(p=>p.id));
 if(labCoreLocked())verify(!labImpact('CORE',1).actual,'sealed');
 let strikes=0;
 for(let j=0;j<labCfg.volleys.length;j++){
  const volley=Hunt.choose(labCfg,labPart,j,1);
  let last=0;
  for(const e of volley.events){
   seen.add(e.kind);
   verify(e.at-last>=.79,'gap '+e.kind);last=e.at;
   const source=beastSource(e.source,e.kind);
   Hunt.init(e,bossPos,source,eye);
   let zones;
   for(const u of [.02,.38,.7,1])zones=Hunt.volumes(e,u,eye);
   let unsafe=null,safe=null;
   for(let i=0;i<96&&!(unsafe&&safe);i++)for(let r=4.3;r<=21;r+=.5){
    const point=V(r*Math.sin(i*TAU/96),2.05,r*Math.cos(i*TAU/96));
    if(Hunt.inside(zones,point))unsafe=point;else safe=point;
   }
   verify(unsafe&&safe,'no path '+e.kind);
   for(const [x,protectedHit,loss] of [[safe,false,false],[unsafe,true,false],[unsafe,false,true]]){
    const single={...e,fired:false,at:e.duration,start:0};
    labSpecial={kind:'beast',events:[single],age:single.at-dt*.75};
    hp=100;beastTick([{t0:0,t1:50,a:x,b:x,protectUntil:protectedHit?51:null}],0,50);
    verify(single.fired&&(hp<100)===loss,'contact '+e.kind);
   }
   strikes++;
  }
  labSpecial=volley;
  volley.age=volley.events[0].at*.65;
  beastTick([{t0:0,t1:50,a:eye,b:eye,protectUntil:null}],0,50);
  draw();
 }
 for(const p of all){
  const index=labCfg.volleys.findIndex(v=>v.some(x=>x.source===p.id));
  const event=labCfg.volleys[index]?.find(x=>x.source===p.id);
  if(event)labSpecial={kind:'beast',age:0,events:[{...event}]};
  verify(labImpact(p.id,999).actual>0,'destroy '+p.id);
  if(event)verify(labSpecial.events[0].cancelled,'cancel '+p.id);
  verify(!labGeometry().some(g=>g.id===p.id),'stale hitbox');
  for(let j=0;j<labCfg.volleys.length;j++){
   const next=Hunt.choose(labCfg,labPart,j,1);
   verify(!next.events.some(x=>x.source===p.id),'stale cast');
   if(labCfg.wings&&labParts.some(q=>q.id==='LEFT'&&!q.hp))
    verify(!next.events.some(x=>x.kind==='dive'),'flight');
  }
  verify(labCoreLocked()===(labParts.filter(x=>!x.hp&&x.required).length<labCfg.quota),'quota');
 }
 verify(!labCoreLocked(),'exposure');
 if(labCfg.regrow){
  labSpecial=null;hp=100;advance(182);
  verify(labActive().length===all.length&&!labCoreLocked(),'regen');
  for(const p of labActive()){labImpact(p.id,999);verify(!p.revive,'regen loop');}
 }
 labSpecial=null;
 verify(labImpact('CORE',999).actual>0,'damage');
 if(phase===labCfg.phases.length){
  completeBoss();verify(won,'kill');advance(28);draw();advance(55);
  verify(gatePage==='tower'&&!localStorage.getItem(Evolution.key),'QA isolation');
 }else{
  advance(4);draw();verify(towerPhase===phase+1,'transition');labOpenTower();
 }
 return [labCfg.name,phase,mesh.length,rays.length,strikes,[...seen]];
};
window.lossCheck=()=>{
 startFloor(50);advance(46);click('reset');advance(50);
 verify(!labSpecial&&hp===100&&towerPhase===0,'reset');
 stressDamage(150,fwd,false,null,'nova');advance(1);
 verify(gatePage==='result','loss');
 click('labRestart');advance(51);verify(playing&&floorNumber===50&&hp===100,'restart');
 stressDamage(150,fwd,false,null,'nova');advance(1);click('labResultTower');
 verify(gatePage==='tower'&&document.querySelector('[data-floor="50"]'),'focus');
};
window.longBattle=(n,frames)=>{
 startFloor(n);
 let maxNodes=0,maxZones=0,events=0,prevCast;
 for(let i=0;i<frames;i++){
  hp=100;advance(1);
  if(labSpecial&&labSpecial!==prevCast)events++;
  prevCast=labSpecial;
  if(i%12===0){
   maxNodes=Math.max(maxNodes,labGeometry().length);
   maxZones=Math.max(maxZones,labSpecial?.events.reduce((sum,e)=>sum+(e.zones?.length||0),0)||0);
  }
  if(i%200===0)draw();
 }
 verify(playing&&events>20&&maxZones<45,'soak');
 labOpenTower();verify(!beast.cache,'release');
 return {events,maxNodes,maxZones};
};
"""
def suite(browser,base,mode):
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script(CLOCK)
    html=(ROOT/'index.html').read_text().replace('\nqaPreload();','\n'+PROBE+HOOK+TEST+'\nqaPreload();')
    html=html.replace('collapseTick();render();ui()', 'collapseTick();camera();ui()')
    page.route(base+'index.html*',lambda r:r.fulfill(body=html,content_type="text/html"))
    page.goto(base+'index.html?audio=0&bgm=0'+('' if mode=='pilot' else '&qa=1'))
    js=page.evaluate
    js("advance(2);document.querySelector('#enter').click()")
    if mode=='pilot':
        js('prepare()')
        page.reload()
        assert js('saves()')==[30]*4
        js("advance(2);document.querySelector('#enter').click()")
        for style in ['SNIPE','MAGI','SLASH','SHIELD']:
            for n in range(31,51):
                result=js("args=>pilot(args)",[style,n])
                print(result,flush=True)
                assert result['won'],result
        page.reload()
        assert js('saves()')==[50]*4
        print('4 x 50 restored',flush=True)
    elif mode=='forms':
        attacks=set()
        for n in range(31,51):
            count=js(f'Evolution.floors[{n-1}].phases.length')
            for phase in range(count+1):
                row=js(f'checkForm({n},{phase})')
                print(n,*row,flush=True)
                attacks.update(row[-1])
        print('Attack types',len(attacks),flush=True)
        assert len(attacks)==js('Object.keys(Hunt.moves).length')
        js('lossCheck()')
    else:
        cdp=page.context.new_cdp_session(page)
        js("document.querySelector('#start').click()")
        for n in [48,47,50,48]:
            counts=js(f'longBattle({n},3600)')
            cdp.send('HeapProfiler.collectGarbage')
            print(n,counts,cdp.send('Runtime.getHeapUsage')['usedSize'],flush=True)
    assert not errors,errors
    page.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('modes',nargs='*')
    modes=parser.parse_args().modes or ['inputs','forms','pilot','soak']
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                                   args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for mode in modes:
            if mode=='inputs':
                for mobile in [True,False]:
                    inputs(browser,base,mobile,50)
            else:
                suite(browser,base,mode)
            print(mode,'PASS',flush=True)
        browser.close()
    server.shutdown()
