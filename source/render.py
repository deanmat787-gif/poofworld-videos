import sys,base64,subprocess,threading,functools,http.server,os
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=sys.argv[2])
H.func.log_message=lambda *a:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920});pg.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else None);pg.on('pageerror',lambda e:print('E',e))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html');pg.wait_for_function('window.ready',timeout=180000)
    dur=pg.evaluate('DUR')
    def get(t): return base64.b64decode(pg.evaluate(f'frame({t})').split(',')[1])
    if sys.argv[1]=='test':
        import json
        for i,c in enumerate(json.load(open(sys.argv[2]+'/cues.json'))):
            open(f't{i}.jpg','wb').write(get(c['start']+(c['end']-c['start'])*.65))
    else:
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',sys.argv[3]],stdin=subprocess.PIPE)
        for f in range(int(dur*30)):
            ff.stdin.write(get(f/30))
            if f%100==0: print(f,flush=True)
        ff.stdin.close();ff.wait()
