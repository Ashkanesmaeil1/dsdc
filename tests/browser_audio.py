"""Optional real Chromium smoke test with desktop and mobile viewport.
Uses actual media decoding, and deliberately simulates missing Ogg support in one run.
No physical iOS/Android device is claimed.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import threading, os, shutil
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox'])
  for simulated_no_ogg in [False,True]:
   context=browser.new_context(**(p.devices['Pixel 7'] if simulated_no_ogg else {}))
   context.add_init_script("""
     window.dsdcPlayed=[];
     const nativePlay=HTMLMediaElement.prototype.play;
     HTMLMediaElement.prototype.play=function(){
       return nativePlay.call(this).then(()=>{
        window.dsdcPlayed.push({mime:this.src.split(';')[0],rate:this.playbackRate,ready:this.readyState});
       });
     };
   """)
   if simulated_no_ogg:
    context.add_init_script("""
      const nativeType=HTMLMediaElement.prototype.canPlayType;
      HTMLMediaElement.prototype.canPlayType=function(type){
       return type.includes('ogg')?'':nativeType.call(this,type);
      };
    """)
   page=context.new_page();requests=[];page.on('request',lambda r:requests.append(r.url))
   page.goto(url,wait_until='networkidle')
   page.wait_for_function("!document.querySelector('#query').disabled")
   page.evaluate('navigator.serviceWorker.ready')
   page.wait_for_function('!!navigator.serviceWorker.controller')
   assert not any('audio-new-' in r or 'audio-compat-' in r for r in requests),requests
   page.locator('#query').fill('ich')
   # Mobile opens the entry by tapping a result.
   page.locator('.result').first.click()
   page.locator('.entry-block').first.locator('.speak-button').click()
   page.wait_for_function('window.dsdcPlayed.length===1',timeout=15000)
   page.locator('.entry-block').first.locator('.speak-button').click()
   page.wait_for_function('window.dsdcPlayed.length===2',timeout=15000)
   played=page.evaluate('window.dsdcPlayed')
   mime='data:audio/mpeg' if simulated_no_ogg else 'data:audio/ogg'
   assert [x['rate'] for x in played]==[1,.7],played
   assert all(x['mime']==mime and x['ready']>=2 for x in played),played
   # Wait until the on-demand audio packet has been stored by the SW.
   page.wait_for_function("""async () => {const names=await caches.keys();
     for(const n of names){const c=await caches.open(n);if((await c.keys()).some(r=>r.url.includes('audio-new-070')||r.url.includes('audio-compat-')))return true}return false}""")
   context.set_offline(True);page.reload(wait_until='domcontentloaded')
   page.wait_for_function("!document.querySelector('#query').disabled")
   page.locator('#query').fill('ich');page.locator('.result').first.click()
   page.locator('.entry-block').first.locator('.speak-button').click()
   page.wait_for_function('window.dsdcPlayed.length===1',timeout=15000)
   assert page.evaluate('window.dsdcPlayed[0].mime')==mime
   print('PASS actual Chromium:', 'mobile viewport, simulated Ogg rejection, MP3 playback' if simulated_no_ogg else 'desktop original Ogg playback', '100%/70%, offline reload and sound')
   context.close()
  browser.close()
finally:
 server.shutdown()
