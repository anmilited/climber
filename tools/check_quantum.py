"""Real Chromium game loop/class pilot on new 46–50 floors. Existing HP, resource, range and phase gates; skip rendering between sampled frames. No test hooks in built site."""
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from check_tower import ROOT,CLOCK,PROBE,HOOK,Handler
import os,sys,json
def suite(base,style):
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
  page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  page.set_default_timeout(180000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script(CLOCK)
  # Original pilot starts on sector ten of the 50F tower. The phase 1 five-door gallery contains only one sector.
  hook=HOOK.replace("[Math.floor((n-1)/5)]","[0]")
  html=(ROOT/'index.html').read_text().replace('\nqaPreload();','\n'+PROBE+hook+'\nqaPreload();').replace('collapseTick();render();ui()', 'collapseTick();camera();ui()')
  page.route(base+'index.html*',lambda r:r.fulfill(body=html,content_type='text/html'))
  page.goto(base+'index.html?audio=0&bgm=0');page.evaluate("advance(2);document.querySelector('#enter').click()")
  rows=[]
  for floor in range(46,51):
   r=page.evaluate('args=>pilot(args)',[style,floor]);print(json.dumps(r),flush=True);rows.append(r)
  assert all(r['won'] for r in rows),rows
  page.reload();assert page.evaluate('s=>saves()[["SNIPE","MAGI","SLASH","SHIELD"].indexOf(s)]',style)==5
  assert not errors,errors;b.close()
if __name__=='__main__':
 srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)));Thread(target=srv.serve_forever,daemon=True).start()
 for style in sys.argv[1:] or ['SNIPE','MAGI','SLASH','SHIELD']:suite('http://127.0.0.1:%s/'%srv.server_port,style)
 srv.shutdown()
