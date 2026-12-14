"""Chromium coverage for the SHIELD cue, contact queue and real pointer handlers."""
from math import cos, sin, pi
from check_astra import BASE, ROOT, CLOCK, PROBE, sync_playwright

# Supply repeatable contacts at the incoming-damage boundary. No test hooks ship.
HOOK = """
window.contact=(kind='wall',id={})=>meleeIncoming(10,[0,0,1],id,kind,performance.now());
window.readGuard=()=>{
 const t=performance.now();
 meleeInputTick(t);
 meleeHud();
 return {visible:!!$('reflectReady').getClientRects().length,
   arc:+$('reflectArc').getAttribute('stroke-dashoffset'),
   hp:bhp,heal,guard:guardianActive(),count:guardianContacts.length,
   success:meleeFx.some(e=>e.kind==='reflect')};
};
window.checkBoundaries=()=>{
 const assert=(ok,key)=>{if(!ok)throw Error(key)};
 const down=()=>{meleeBegin({clientX:200,clientY:300});clock+=170;guardianInputTick(clock)};
 const drag=x=>guardianDrag({clientX:x,clientY:300});
 const ready=()=>readGuard().visible;
 down();
 for(const kind of ['rush','unknown']){
   assert(contact(kind)===0&&!ready()&&!guardianReflect(clock),kind);
 }
 assert(contact('shot',null)===0&&!ready(),'missing source');
 const source={};
 contact('wall',source);contact('wall',source);
 assert(ready()&&guardianContacts.length===1,'duplicate source');
 clock+=100;contact('drop');
 clock+=50;
 assert(Math.abs(readGuard().arc-5000/230)<.01,'second arc');
 assert(guardianReflect(clock)&&ready()&&Math.abs(readGuard().arc-15000/230)<.01,'first still open');
 assert(guardianReflect(clock)&&!ready()&&!guardianReflect(clock),'consumed');
 contact('shot');clock+=200;contact('drop');clock+=40;
 assert(ready()&&guardianReflect(clock)&&!ready(),'expired first');
 contact('wall');clock+=230.01;
 assert(!ready()&&!guardianReflect(clock),'timeout');
 meleeCancel();down();contact('wall');drag(205);
 assert(ready(),'short move');
 meleeCancel();assert(!ready(),'cancel');
 down();clock+=2450;contact('wall');assert(ready(),'late contact');
 clock+=50;assert(!ready()&&!guardianActive()&&!guardianReflect(clock),'guard cap');
 meleeCancel();combatStyle='SLASH';
 for(const dt of [120,120.01]){
   bladeTap();const start=performance.now();
   assert(bladeCounter.end-start===120,'counter constant');
   clock+=dt;
   assert(contact('shot')===(dt===120?0:10),'counter boundary');
   clock+=400;
 }
};
"""


def run(browser, touch):
    page = browser.new_page(viewport=({"width":390,"height":844} if touch else
                                      {"width":960,"height":540}), has_touch=touch, is_mobile=touch)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(CLOCK.replace("let frameCallback, clock=1000, seed=941;", "let frameCallback, seed=941; window.clock=1000;"))
    html = (ROOT/'index.html').read_text().replace('\nqaPreload();', '\n'+PROBE+HOOK+'\nqaPreload();')
    page.route(BASE+'index.html*', lambda route: route.fulfill(body=html, content_type='text/html'))
    page.goto(BASE+'index.html?audio=0&bgm=0&stress=0')
    js = page.evaluate
    js("advance(2);document.querySelector('#enter').click();document.querySelector('#selectShield').click()")
    assert '遠距離攻撃のガード直後に任意の方向へフリック' in page.inner_text('#gatePage')
    assert '防御直後に全方向フリックで反射' in page.inner_text('#briefControls')
    js("document.querySelector('#start').click();advance(49)")
    assert page.text_content("#hint")=="タップ攻撃 / 長押しガード / 防御直後に全方向フリックで反射"
    cdp = page.context.new_cdp_session(page)
    x,y = (277,560) if touch else (680,340)

    def pointer(action, dx=0, dy=0):
        if touch:
            pts = [] if action=='End' else [{'x':x+dx,'y':y+dy,'id':1}]
            cdp.send('Input.dispatchTouchEvent', {'type':'touch'+action,'touchPoints':pts})
        else:
            if action!='End':
                page.mouse.move(x+dx,y+dy)
            if action=='Start':
                page.mouse.down()
            if action=='End':
                page.mouse.up()

    pointer('Start')
    pointer('Move',55)
    assert not js('readGuard().visible') and js('contact()') == 10
    pointer('End')
    for i,dt in enumerate([201,210,215,220,225,229,229.99,230,230.01]):
        pointer('Start')
        before = js('clock+=180;readGuard()')
        assert before['guard'] and not before['visible'], before
        assert js("contact('shot')")==0
        assert js('readGuard().visible')
        if i==0:
            js("advance(1)")
            page.screenshot(path='/tmp/reflect-'+('touch' if touch else 'mouse')+'.png')
            dt-=50
        ready = js("dt=>{clock+=dt;return readGuard()}",dt)
        assert ready['visible']==(i<8), (dt,ready)
        pointer('Move',round(60*cos(i*pi/4)),round(60*sin(i*pi/4)))
        after = js('readGuard()')
        assert not after['visible'] and after['hp']==round(before['hp']-(3.9 if i<8 else 0),1), (i,after)
        if i<8:
            assert after['success'] and after['heal']==min(100,before['heal']+12)
        pointer('End')
    pointer('Start')
    assert js("clock+=180;readGuard();contact('drop');readGuard().visible")
    pointer('End')
    assert not js('readGuard().visible')
    js('checkBoundaries()')
    assert not errors, errors
    print('touch' if touch else 'mouse','PASS',flush=True)
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for touch in [True,False]:
            run(browser,touch)
        browser.close()
