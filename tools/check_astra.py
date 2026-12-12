"""Replay the same browser inputs against both builds on the local HTTP server."""
from pathlib import Path
import subprocess
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get("CLIMBER_TEST_URL", "http://127.0.0.1:3000/")
ROOT = Path(__file__).resolve().parents[1]

# Drive the existing loop without dropping frames on software WebGL. Freeze the
# simulation clock between inputs. Leave the browser's own animation frames alone.
CLOCK = """
let frameCallback, clock=1000, seed=941;
const nativeRAF=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=cb=>cb.name==='frame'?(frameCallback=cb,1):nativeRAF(cb);
performance.now=()=>clock;
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
window.advance=n=>{
  for(let i=0;i<n;i++)frameCallback(clock+=50);
  const error=document.querySelector('#view').getContext('webgl').getError();
  if(error)throw Error('WebGL '+error);
  return inspectBattle();
};
"""
# Read-only probe in the test browser, never included in the playable build.
PROBE = """
window.inspectBattle=()=>({gatePage,playing,combatStyle,theta,radius,charge,
  bhp,hp,heal,stun,dash,dashCD,guardianGauge,bladeCombo,won,
  marks:marks.map(m=>!!m.hit),walls:walls.map(w=>w.p),bossPos,yaw});
"""


def replay(browser, build, full=False):
    page = browser.new_page(viewport={"width": 740, "height": 460} if full else {"width": 720, "height": 450}, has_touch=True)
    errors, states = [], []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.add_init_script(CLOCK)
    source = ((ROOT / build).read_text() if build == "index.html" else
              subprocess.check_output(["git", "show", "b10a32174131f5295e42044b35d4c474cdc78cb0:index.html"], cwd=ROOT, text=True))
    html = source.replace("\nqaPreload();", "\n" + PROBE + "\nqaPreload();")
    page.route(BASE + build + "*", lambda route: route.fulfill(body=html, content_type="text/html"))
    page.goto(BASE + build + "?audio=0&bgm=0" + ("" if full else "&stress=0"))
    mouse, keys = page.mouse, page.keyboard

    def step(n):
        state = page.evaluate("n=>advance(n)", n)
        assert not errors, errors
        states.append(state)
        return state

    def click(selector):
        assert page.locator(selector).is_visible(), selector
        page.locator(selector).evaluate("button=>button.click()")

    def enter(name):
        click("#select" + name)
        click("#start")
        assert step(48)["gatePage"] == "countdown"
        state = step(1)
        assert state["playing"] and state["combatStyle"] == name.upper()
        assert state["bhp"] == 130 and state["hp"] == 100
        mouse.move(360, 225)

    step(2)
    click("#enter")
    if full:
        enter("Slash")
        keys.down("w")
        step(17)
        keys.up("w")
        for _ in range(60):
            mouse.click(370, 230)
            state = step(7)
            if not state["playing"]:
                break
            if state["hp"] < 70 and state["heal"] == 100:
                click("#heal")
        assert state["won"]
        step(6)
        step(22)
        assert page.locator("#clearPresentation").is_visible()
        step(60)
        click("#reset")
        state = step(50)
        assert state["playing"] and state["hp"] == 100 and state["bhp"] == 130
        for _ in range(14):
            state = step(31)
            if not state["playing"]:
                break
        assert not state["won"] and state["hp"] == 0
        click("#styleMenu")
        step(1)
        assert page.locator("#gatePage").is_visible()
        page.close()
        print(build, len(states), "normal difficulty checkpoints passed", flush=True)
        return states

    enter("Snipe")
    mouse.down()
    assert step(15)["charge"] < .97
    mouse.up()
    assert step(1)["bhp"] == 130
    mouse.down()
    assert step(17)["charge"] == 1
    mouse.up()
    assert step(2)["bhp"] == 127
    keys.down('d')
    assert step(5)["theta"] < .72
    keys.up('d')
    keys.press("Space")
    assert step(1)["dash"] > 0
    assert step(6)["dash"] == 0
    click("#reset")
    assert step(49)["bhp"] == 130
    click("#styleMenu")

    enter("Magi")
    mouse.down()
    mouse.move(360, 162)
    assert step(80)["charge"] == 1
    mouse.up()
    click("#chooseGravity")
    assert step(12)["bhp"] == 109
    assert step(60)["bhp"] == 103
    click("#styleMenu")

    enter("Slash")
    keys.down("w")
    assert step(17)["radius"] == 4.3
    keys.up("w")
    for _ in range(3):
        mouse.click(360, 225)
        combo = step(7)
    assert combo["bhp"] == 117.7
    mouse.down()
    step(51)
    mouse.up()
    click("#chooseBreak")
    assert step(10)["bhp"] == 89.2
    click("#styleMenu")

    enter("Shield")
    step(45)
    mouse.down()
    shield = step(37)
    assert shield["hp"] == 100 and shield["guardianGauge"] > 10
    mouse.up()
    click("#styleMenu")
    enter("Snipe")
    # A simultaneous left movement and right charge, followed by cancellation.
    cdp = page.context.new_cdp_session(page)
    def touch(kind, points):
        cdp.send("Input.dispatchTouchEvent", {"type":kind, "touchPoints":[
            {"id":i, "x":x, "y":y} for i,(x,y) in enumerate(points)]})
    touch("touchStart", [(101,340),(573,341)])
    step(4)
    touch("touchMove", [(101,282),(573,341)])
    state = step(10)
    assert state["radius"] < 7.8 and state["charge"] > .5
    touch("touchCancel", [])
    state = step(1)
    assert state["charge"] == 0 and state["bhp"] == 130
    page.close()
    print(build, len(states), 'checkpoints passed', flush=True)
    return states


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path="/usr/bin/chromium",
            args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        for full in (False, True):
            astra = replay(browser, "index.html", full)
            classic = replay(browser, "classic.html", full)
            for i, (a, b) in enumerate(zip(astra, classic, strict=True)):
                assert a == b, (i, a, b)
        print("All recorded game states match.")
        browser.close()
