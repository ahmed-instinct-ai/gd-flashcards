import os, sys, json, time, base64, subprocess, http.server, socketserver, threading, functools, shutil

FPS = 30
OUT = "/tmp/l4v/frames"
SRC = "/tmp/l4v/src"
BASE = "http://127.0.0.1:8765"
PAGES = BASE + "/l4v/pages/"
SITE = BASE + "/new-web/"
SITE1 = BASE + "/new-web-1x/"

class Srv(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

class CDP:
    def __init__(self, wsurl):
        from websocket import create_connection
        self.ws = create_connection(wsurl, timeout=60); self.i = 0
    def call(self, method, params=None):
        self.i += 1; mid = self.i
        self.ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get("id") == mid:
                if "error" in msg: raise RuntimeError(method + ": " + json.dumps(msg["error"])[:300])
                return msg.get("result", {})

def launch(port):
    proc = subprocess.Popen(["/usr/bin/google-chrome", "--headless=new", "--no-sandbox",
        "--disable-gpu", "--hide-scrollbars", "--mute-audio", "--force-device-scale-factor=1",
        "--window-size=1280,720", "--disable-dev-shm-usage",
        "--disable-features=Translate,AcceptCHFrame",
        "--remote-debugging-port=%d" % port, "--user-data-dir=/tmp/l4v/chrome-prof",
        "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    import urllib.request
    for _ in range(160):
        try:
            raw = urllib.request.urlopen("http://127.0.0.1:%d/json/list" % port, timeout=1).read()
            tabs = [t for t in json.loads(raw) if t.get("type") == "page"]
            if tabs: return proc, tabs[0]["webSocketDebuggerUrl"]
        except Exception: pass
        time.sleep(0.25)
    raise RuntimeError("chrome did not start")

def dur(path):
    r = subprocess.run(["/opt/instinct/media/bin/ffprobe","-v","error","-show_entries","format=duration",
                        "-of","default=nw=1:nk=1", path], capture_output=True, text=True)
    return float(r.stdout.strip())

class Rec:
    def __init__(self, ws, name, speech):
        self.ws = ws; self.name = name; self.speech = speech; self.t = 0.0; self.n = 0
        self.dir = os.path.join(OUT, name)
        shutil.rmtree(self.dir, ignore_errors=True); os.makedirs(self.dir, exist_ok=True)
    def frame(self):
        r = self.ws.call("Page.captureScreenshot", {"format": "jpeg", "quality": 92,
                                                    "captureBeyondViewport": False})
        open(os.path.join(self.dir, "%05d.jpg" % self.n), "wb").write(base64.b64decode(r["data"]))
        self.n += 1
    def hold(self, sec):
        k = max(0, int(round(sec * FPS)))
        for _ in range(k): self.frame()
        self.t += k / float(FPS)
    def until(self, frac):
        target = frac * self.speech
        if target > self.t: self.hold(target - self.t)
    def js(self, expr):
        r = self.ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return r.get("result", {}).get("value")
    def metrics(self, w, h, dsf=1.0):
        self.ws.call("Emulation.setDeviceMetricsOverride", {"width": w, "height": h,
            "deviceScaleFactor": dsf, "mobile": False})
    def goto(self, url, settle=0.6, wait_sel=None, wait_ready=True):
        self.ws.call("Page.navigate", {"url": url})
        t0 = time.time()
        while wait_ready and time.time() - t0 < 25:
            if self.js("document.readyState") == "complete": break
            time.sleep(0.05)
        if wait_sel:
            for _ in range(240):
                if self.js("document.querySelectorAll(%s).length" % json.dumps(wait_sel)): break
                time.sleep(0.05)
        self.hold(settle)

ARTICLES = """(function(){window.newsDataBySemester=window.newsDataBySemester||{};
window.newsDataBySemester['402']={semester:'402',articles:[
{title:'Practical groups for Surgery posted',date:'8 December 2026',body:'Group lists for the surgical rotation are on the noticeboard outside Hall 116A. Check your group before Sunday.'},
{title:'Endocrinology lecture moved',date:'6 December 2026',body:'Tuesday 11:00 moves to Hall 220 SS for the rest of the semester.'},
{title:'Mid-semester feedback opens',date:'2 December 2026',body:'Feedback on the first six weeks is open until 20 December.'}]};
window.newsDataBySemester['401']={semester:'401',articles:[
{title:'Old semester notice',date:'1 June 2026',body:'This is the previous semester and must not overwrite the new list.'}]};
return 'ok';})()"""

DELAY = """(function(){var real=window.loadNewsData;
window.loadNewsData=function(s){return new Promise(function(res,rej){
  setTimeout(function(){ real(s).then(res,rej); }, s==='401'?1400:80); });};return 'patched';})()"""

def s01(r):
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "home.html", settle=0.9, wait_sel=".calendar-event")
    r.until(0.42)
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "g4.html", settle=0.35)
    r.js("step(1)"); r.until(0.72)
    r.js("step(2)"); r.until(1.0)

def s02(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "k1.html", settle=0.4)
    r.js("hl(12,13)"); r.until(0.30)
    r.js("hl(21)"); r.until(0.44)
    r.js("hl(22,23)"); r.until(0.60)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE1 + "home.html", settle=0.9, wait_sel=".calendar-event")
    r.until(1.0)

def s03(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "k2.html", settle=0.4)
    r.js("hl(31)"); r.until(0.34)
    r.js("hl(32)"); r.until(0.55)
    r.goto(PAGES + "g1.html", settle=0.35)
    r.js("step(1)"); r.until(0.78)
    r.js("step(2)"); r.until(1.0)

def s04(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "k3.html", settle=0.4)
    r.js("hl(114,115,116)"); r.until(0.30)
    r.js("hl(119,120)"); r.until(0.50)
    r.js("hl(121,122,123,124)"); r.until(0.66)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "home.html", settle=0.9, wait_sel=".calendar-event")
    r.until(0.90)
    r.js("""(() => {const s=document.querySelector('#schedule-semester');
      const opts=[].map.call(s.options,o=>o.value); s.value=opts[opts.length-1];
      s.dispatchEvent(new Event('change',{bubbles:true})); return s.value;})()""")
    r.until(1.0)

def s05(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "k4.html", settle=0.4)
    r.js("hl(101,102)"); r.until(0.34)
    r.js("hl(105,106,107,108,109)"); r.until(0.60)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "home.html", settle=0.9, wait_sel=".calendar-event")
    r.until(0.80)
    r.js("""(() => {const b=document.querySelector('.segment-button[data-kind="practical"]');
      if(b) b.click(); return !!b;})()""")
    r.until(1.0)

def s06(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "k5.html", settle=0.4)
    r.js("hl(127,128,129,130,131,132,133)"); r.until(0.32)
    r.js("hl(137,138,139,140,141)"); r.until(0.52)
    r.js("hl(144,145,146,147,148)"); r.until(0.68)
    r.goto(PAGES + "g2.html", settle=0.35)
    r.js("lane(1)"); r.until(0.78)
    r.js("lane(2)"); r.until(0.89)
    r.js("lane(3)"); r.until(1.0)

def s07(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "k6.html", settle=0.4)
    r.js("hl(160,161)"); r.until(0.36)
    r.js("hl(163,164,165,166)"); r.until(0.58)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE1 + "home.html", settle=0.9, wait_sel=".calendar-event")
    r.until(1.0)

def s08(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "k7.html", settle=0.4)
    r.js("hl(201,202)"); r.until(0.32)
    r.js("hl(210,211)"); r.until(0.55)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "home.html", settle=0.9, wait_sel=".calendar-event")
    r.until(0.80)
    r.js("""(() => {const e=document.querySelectorAll('.calendar-event')[3]; if(e) e.click(); return !!e;})()""")
    r.until(1.0)

def s09(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "k8.html", settle=0.4)
    r.js("hl(8)"); r.until(0.28)
    r.js("hl(10,11,12,13,14)"); r.until(0.46)
    r.js("hl(21,22)"); r.until(0.62)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "news.html", settle=0.7)
    r.js(ARTICLES)
    r.js("openNews('402')")
    r.until(1.0)

def s10(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "k9.html", settle=0.4)
    r.js("hl(31)"); r.until(0.30)
    r.js("hl(36,37,38)"); r.until(0.52)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "news.html", settle=0.7)
    r.js(ARTICLES)
    r.js("openNews('402')")
    r.hold(0.8)
    r.js(DELAY)
    r.until(0.72)
    r.js("openNews('401')")
    r.hold(0.35)
    r.js("openNews('402')")
    r.until(1.0)

def s11(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "g3.html", settle=0.4)
    r.until(1.0)

SEGS = {"s01": s01, "s02": s02, "s03": s03, "s04": s04, "s05": s05, "s06": s06,
        "s07": s07, "s08": s08, "s09": s09, "s10": s10, "s11": s11}

def main(names):
    srv = Srv(("127.0.0.1", 8765), functools.partial(Handler, directory="/tmp"))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    proc, wsurl = launch(9334)
    ws = CDP(wsurl); ws.call("Page.enable"); ws.call("Runtime.enable")
    for name in names:
        speech = dur(os.path.join(SRC, name + ".wav"))
        r = Rec(ws, name, speech)
        t0 = time.time()
        print("== %s speech %.2fs" % (name, speech), flush=True)
        SEGS[name](r)
        r.hold(0.45)
        print("   frames %d (want %d) in %.1fs" % (r.n, int(round((speech + 0.45) * FPS)), time.time()-t0), flush=True)
    ws.ws.close(); proc.terminate(); srv.shutdown()
    print("done", flush=True)

if __name__ == "__main__":
    main(sys.argv[1:])
