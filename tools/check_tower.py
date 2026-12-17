"""Run from the repository with Python Playwright and Chromium. No hooks ship."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import os
from playwright.sync_api import sync_playwright
from check_astra import ROOT, CLOCK, PROBE

HOOK = """
const verify=(ok,label)=>{if(!ok)throw Error([combatStyle,floorNumber,gatePage,label].join(' '))};
const click=id=>$(id).click();
window.startFloor=function(n){
 document.querySelectorAll('#labFloors nav button')[Math.floor((n-1)/5)].click();
 const b=document.querySelector('[data-floor="'+n+'"]');
 verify(!b.disabled,'locked');b.click();advance(50);
 verify(playing&&floorNumber===n&&bhp===labCfg.hp,'start');
}
function draw(){
 render();
 verify(!gl.getError()&&!gl.isContextLost(),'WebGL');
 verify([O,T,A,L,P].every(buf=>buf.every(Number.isFinite)),'geometry');
}
// Stand at a reachable radius and search for a visible angle. This fixture
// controls positioning and replenishes HP. It does not write enemy HP.
function hit(){
 const part=labActive()[0],id=part?.id||'CORE';
 const target=labGeometry().find(g=>g.id===id).center;
 if(combatStyle==='MAGI'){
  labSelected=part?.id||null;magiCast('orbs',target);advance(11);return;
 }
 if(combatStyle==='SNIPE'){
  charging=true;advance(18);
  const g=labGeometry().find(x=>x.id===id);
  for(let j=0;g&&j<32;j++){
   theta=j*Math.PI/16;radius=11;camera();
   const d=sub(g.center,eye),z=dot(d,fwd);
   aim=[(1+dot(d,right)*sx/z)/2,(1-dot(d,up)*sy/z)/2];
   if(aim.every(a=>a>.01&&a<.99)&&(intersect(ray(...aim))?.id||'CORE')===id)break;
  }
  release();return;
 }
 const a=Math.atan2(target[0],target[2]);
 theta=a;radius=Math.max(FIELD.minRadius,Math.hypot(target[0],target[2])+1.85);
 labSelected=part?.id||null;camera();
 if(combatStyle==='SLASH')bladeTap();else guardianTap();
 advance(8);
}
window.series=style=>{
 if(gatePage==='tower')click('labTowerBack');
 gateSelect(style);click('start');
 verify(document.querySelectorAll('.labFloor:disabled').length===4,'class isolation');
 let attempts=0,forms=0;
 for(let n=1;n<=30;n++){
  startFloor(n);let phase=-1,strokes=0;
  while(playing&&++strokes<220){
   if(towerPhase!==phase){
    forms++;phase=towerPhase;
    if(style==='SNIPE')draw();
    if(labCoreLocked())verify(!labImpact('CORE',1).actual,'seal');
   }
   hp=100;hit();attempts++;
  }
  verify(won&&bhp<=0&&towerPhase===(labCfg.phases?.length??0),'completion '+strokes+' '+bhp);
  if(style==='SNIPE'&&n===30){advance(30);draw();}
  advance(80);
  const q=JSON.parse(localStorage.getItem(Evolution.key))[style];
  verify(gatePage==='tower'&&q.cleared.length===n&&q.best[n]>0,'progress');
 }
 startFloor(1);stressDamage(150,fwd,false,null,'nova');advance(1);
 verify(gatePage==='result','loss');click('labRestart');advance(50);
 verify(playing&&hp===100&&floorNumber===1,'retry');
 stressDamage(150,fwd,false,null,'nova');advance(1);click('labResultTower');
 verify(gatePage==='tower'&&!$('labTowerNote').textContent.includes('CLEARED'),'back');
 return {style,attempts,forms};
};
window.saves=()=>Evolution.classes.map(c=>labProgress[c].cleared.length);
window.probeTraining=()=>{
 const old=localStorage.getItem(Evolution.key);
 click('labTrain');advance(52);verify(playing&&labTraining,'dummy');
 labImpact('CORE',2000);advance(2);verify(bhp===999&&hp===100,'reset');
 click('styleMenu');verify(localStorage.getItem(Evolution.key)===old,'dummy save');
};
window.noSave=()=>{
 click('start');startFloor(30);
 while(playing){for(const p of labActive())labImpact(p.id,999);labImpact('CORE',999);completeBoss();}
 advance(83);verify(!localStorage.getItem(Evolution.key),'QA saved');
};
window.extraChecks=()=>{
 const legacy=Evolution.fresh();
 legacy.SNIPE={cleared:[1,2,3,4,5],best:{5:18.6}};
 const restored=Evolution.sanitize(JSON.parse(JSON.stringify(legacy)));
 verify(Evolution.available(restored,'SNIPE',6)&&!Evolution.available(restored,'SNIPE',7),'upgrade');
 verify(!Evolution.available(restored,'MAGI',2),'class isolation');
 Evolution.clear(restored,'SNIPE',5,35);
 verify(restored.SNIPE.best[5]===18.6&&restored.SNIPE.cleared.length===5,'replay');
 startFloor(6);
 verify(!labCoreLocked(),'optional link');
 for(const p of labActive())labImpact(p.id,100);
 towerCast();verify(labSpecial.kind==='nova','disabled rail');
 click('styleMenu');click('start');
};
window.specials=()=>{
 startFloor(30);
 let strikes=0;
 for(const name of Object.keys(Pulses.sequences)){
  labStartSpecial(name);
  while(labSpecial){
   const a=labSpecial,p=a.center;
   const r=a.type==='well'?10:a.type==='belt'?6:0;
   const unsafe=add(p,V(r,0,0));
   const safe=a.radial?add(p,V(a.type==='well'?0:12,0,0)):
    add(p,V(9*Math.cos(a.axes[0]+.7),0,9*Math.sin(a.axes[0]+.7)));
   a.age=a.duration;draw();
   verify(!Pulses.inside(a,safe)&&Pulses.inside(a,unsafe),'volumes '+name);
   for(const [pos,protect,loss] of [[safe,false,false],[unsafe,true,false],[unsafe,false,true]]){
    hp=100;a.phase='charge';a.age=a.duration;
    pulseTick(a,[{a:pos,b:pos,t0:1,t1:51,protectUntil:protect?60:null}],1,51);
    verify((hp<100)===loss,'contact '+name);
   }
   strikes++;a.age=.3;pulseTick(a,[],1,51);
  }
 }
 for(const kind of ['nova','return','homing']){
  hp=100;labStartSpecial(kind);advance(8);draw();advance(18);draw();
  for(let i=0;i<300&&labSpecial;i++)advance(1);
  verify(!labSpecial,'stuck '+kind);
 }
 return strikes;
};
window.soak=frames=>{
 let casts=0,last=null,maxWalls=0,maxDrops=0;
 for(let j=0;j<frames;j++){
  hp=100;advance(1);
  if(last!==labSpecial&&labSpecial)casts++;
  last=labSpecial;
  maxWalls=Math.max(maxWalls,walls.length);maxDrops=Math.max(maxDrops,pressure.drops.length);
  if(j%240===0)draw();
 }
 verify(playing&&casts>=10&&maxWalls<=STRESS.wallCap&&maxDrops<=STRESS.dropCap,'soak '+casts);
 return {casts,maxWalls,maxDrops};
};
// Deterministic, engine-level pilot. Reads exact poses, uses normal resource,
// range and time constraints. No HP refill, teleport, freeze or damage injection.
window.pilot=([style,n])=>{
 if(gatePage==='tower')click('labTowerBack');
 gateSelect(style);click('start');startFloor(n);
 const melee=meleeClass();let heals=0,dodges=0;
 for(let j=0;playing&&j<4800;j++){
  keys.clear();camera();
  const targets=labGeometry().filter(g=>g.id!=='CORE'||!labCoreLocked())
   .sort((a,b)=>len(sub(a.center,eye))-len(sub(b.center,eye)));
  const dir=sub(targets[0].center,eye);
  if(melee){
   const delta=Math.atan2(dir[0]*eye[2]-dir[2]*eye[0],dot(targets[0].center,eye)-eye[1]*targets[0].center[1]);
   if(Math.abs(delta)>.12)keys.add(delta<0?'d':'a');
   keys.add(Math.hypot(targets[0].center[0],targets[0].center[2])>radius+1?'s':'w');
  }else{
   keys.add('d');if(radius<9)keys.add('s');if(radius>10)keys.add('w');
  }
  if(hp<=68&&heal>=100){click('heal');heals++;}
  const a=labSpecial;
  const incoming=labCfg.beast&&beastNext();
  const avoid=(incoming?.zones&&incoming.at-a.age<.15&&Hunt.inside(incoming.zones,eye))||walls.some(w=>!w.checked&&Math.abs(dot(sub(eye,w.origin),w.dir)-w.p)<w.speed*.14+.42&&Math.abs(dot(sub(eye,w.origin),w.side))<w.w/2+.3)
   ||(a?.beats&&a.phase==='charge'&&a.duration-a.age<.15&&Pulses.inside(a,eye))
   ||(a?.phase==='wave'&&!a.hit&&Math.abs(len(sub(eye,a.center))-a.radius)<2.3)
   ||a?.missiles?.some(m=>m.launched&&!m.done&&len(sub(m.p,eye))<2.1)
   ||pressure.charge?.phase==='rush';
  if(avoid&&evade(melee?0:1,melee?-1:0))dodges++;
  if(style==='SNIPE'){
   if(!charging){charging=true;charge=0;}
   if(charge>=.97)for(const g of targets){
    const d=sub(g.center,eye),z=dot(d,fwd);
    aim=[(1+dot(d,right)*sx/z)/2,(1-dot(d,up)*sy/z)/2];
    if(aim.every(a=>a>.01&&a<.99)&&(n===1?intersect(ray(...aim)):intersect(ray(...aim))?.id===g.id)){release();break;}
   }
  }else if(style==='MAGI'){
   if(!magiInput)magiBegin({clientX:260,clientY:540});
   if(magiInput.level>=1){
    magiDrag((dot(dir,right)-magiInput.local[0])/MAGI.dragGain,(magiInput.local[1]-dot(dir,fwd))/MAGI.dragGain);
    magiRelease();
   }
  }else if(j%7===0){
   if(style==='SHIELD')guardianTap();else bladeTap();
  }
  advance(1);
 }
 keys.clear();
 const result={style,n,won,hp,bhp,heals,dodges,form:towerPhase,parts:labActive().map(p=>p.id),time:labElapsed.toFixed(1)};
 advance(80);if(playing)labOpenTower();else if(!won)click('labResultTower');return result;
};

"""
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass


def run(browser, base, qa):
    page=browser.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True)
    errors=[]
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(CLOCK)
    html=(ROOT/'index.html').read_text().replace('\nqaPreload();','\n'+PROBE+HOOK+'\nqaPreload();')
    html=html.replace('collapseTick();render();ui()', 'collapseTick();camera();ui()')
    page.route(base+'index.html*',lambda r:r.fulfill(body=html,content_type="text/html"))
    page.goto(base+'index.html?audio=0&bgm=0'+('&qa=1' if qa else ''))
    js=page.evaluate
    js("advance(2);document.querySelector('#enter').click()")
    if qa:
        for style in ['SNIPE','MAGI','SLASH','SHIELD']:
            results=[]
            for n in range(1,31):
                attempt=js("args=>pilot(args)",[style,n])
                if not attempt['won']:
                    print('retry',attempt,flush=True)
                    attempt=js("args=>pilot(args)",[style,n])
                results.append(attempt)
            print('pilot',style,sum(r['won'] for r in results),'summit',results[-1],flush=True)
            assert all(r['won'] for r in results),[r for r in results if not r['won']]
        js("document.querySelector('#labTowerBack').click()")
        js("noSave();extraChecks()")
        print('QA no save, strike beats',js("specials()"),flush=True)
        print('30F 600 simulated seconds',js("soak(12000)"),flush=True)
        js("document.querySelector('#styleMenu').click();document.querySelector('#start').click()")
        result=js("(()=>{startFloor(28);return soak(12000)})()")
        print('28F 600 simulated seconds',result,flush=True)
        assert result['maxDrops']>0
    else:
        js("probeTraining()")
        for style in ['SNIPE','MAGI','SLASH','SHIELD']:
            print(js("style=>series(style)",style),flush=True)
        page.reload()
        assert js('saves()')==[30]*4
    assert not errors,errors
    page.close()


def inputs(browser,base,mobile,floor=30):
    size={'width':390,'height':844} if mobile else {'width':900,'height':540}
    page=browser.new_page(viewport=size,has_touch=mobile,is_mobile=mobile)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script(CLOCK)
    hook=PROBE+"""
    window.actions=()=>({guard:guardianActive(),magic:magiInput?.level,blade:bladeLast>0,shield:guardianLast>0,
      mover:!!mover,attack:aimPointer!==null,cast:!!magiFx.length});
    """
    html=(ROOT/'index.html').read_text().replace('\nqaPreload();','\n'+hook+'\nqaPreload();')
    html=html.replace('collapseTick();render();ui()', 'collapseTick();if(window.painting)render();else camera();ui()')
    page.route(base+'index.html*',lambda r:r.fulfill(body=html,content_type="text/html"))
    page.goto(base+'index.html?audio=0&bgm=0&qa=1')
    js=page.evaluate
    cdp=page.context.new_cdp_session(page)
    def fingers(event,*points):
        cdp.send('Input.dispatchTouchEvent',{'type':'touch'+event,'touchPoints':[
            {'x':x,'y':y,'id':i+1} for i,(x,y) in enumerate(points)]})
    js('window.painting=true;advance(2);window.painting=false')
    def click(sel):
        node=page.locator(sel)
        if mobile: node.tap()
        else: node.click()
    click('#enter')
    for i,style in enumerate(['SNIPE','MAGI','SLASH','SHIELD']):
        if i: click('#labNext')
        click('#start')
        click(f'#labFloors nav button:nth-child({(floor-1)//5+1})')
        click(f'[data-floor="{floor}"]')
        state=js('advance(50);window.painting=true;advance(1)')
        assert state['combatStyle']==style and state['playing'],state
        js('window.painting=false')
        if mobile:
            fingers('Start',(85,565))
            js('advance(1)')
            fingers('Move',(109,565))
            fingers('Start',(109,565),(280,570))
            assert js('actions().mover&&actions().attack'),js('actions()')
        else:
            page.keyboard.down('d')
            page.mouse.move(450,300)
            page.mouse.down()
        js('advance(17)')
        a=js('actions()')
        assert js('inspectBattle().theta')!=state['theta']
        assert {'SNIPE':js('inspectBattle().charge')>=.97,'MAGI':a.get('magic')==1,
                'SLASH':a['blade'],'SHIELD':a['guard']}[style],a
        if mobile:
            fingers('Move',(170,565),(280,570))
            fingers('End')
        else:
            page.keyboard.up('d')
            page.mouse.up()
            page.keyboard.press('Space')
        state=js('advance(1)')
        assert state['dashCD']>0 and not js('actions().attack'),state
        js('advance(55);window.painting=true;advance(2);window.painting=false')
        assert not errors,errors
        click('#styleMenu')
    page.close()
    print('two-hand touch' if mobile else 'mouse + keyboard','PASS',flush=True)


if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                                   args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for mobile in ([] if os.getenv("PILOT_ONLY") else [True,False]):
            inputs(browser,base,mobile)
        if not os.getenv('INPUT_ONLY'):
            for qa in ([True] if os.getenv("PILOT_ONLY") else [False,True]):
                run(browser,base,qa)
        browser.close()
    server.shutdown()
