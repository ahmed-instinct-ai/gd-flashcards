import os, sys, json, time, base64, subprocess, http.server, socketserver, threading, functools, shutil

FPS = 30
OUT = "/tmp/l4v/frames"
BASE = "http://127.0.0.1:8765"
PAGES = BASE + "/l4v/pages/"
SITE = BASE + "/new-web/"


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
        "--remote-debugging-port=%d" % port, "--user-data-dir=/tmp/l4v/chrome-prof-rec",
        "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    import urllib.request
    for _ in range(160):
        try:
            raw = urllib.request.urlopen("http://127.0.0.1:%d/json/list" % port, timeout=1).read()
            tabs = [t for t in json.loads(raw) if t.get("type") == "page"]
            if tabs: return proc, tabs[0]["webSocketDebuggerUrl"]
        except Exception:
            pass
        time.sleep(0.25)
    raise RuntimeError("chrome did not start")


def dur(path):
    r = subprocess.run(["/opt/instinct/media/bin/ffprobe", "-v", "error", "-show_entries",
                        "format=duration", "-of", "default=nw=1:nk=1", path],
                       capture_output=True, text=True)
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
        for _ in range(max(0, int(round(sec * FPS)))):
            self.frame()
        self.t += max(0, int(round(sec * FPS))) / float(FPS)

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


def hl_all(r, a, b):
    r.js("hl(%s)" % ",".join(str(i) for i in range(a, b + 1)))


def click_text(r, text):
    return r.js("""(() => {const b=[...document.querySelectorAll('button')]
      .find(x=>new RegExp(%s,'i').test(x.textContent)); if(b){b.click(); return b.textContent.trim();}
      return null;})()""" % json.dumps(text))


# ------------------------------------------------------------------ segments
def s01(r):
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "home.html?semester=402", settle=0.7, wait_sel=".calendar-event")
    r.until(0.34)
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "d1.html", settle=0.5)
    for n, f in [(1, 0.40), (2, 0.50), (3, 0.58), (4, 0.66), (5, 0.74), (6, 0.84), (7, 0.94)]:
        r.js("step(%d)" % n); r.until(f)
    r.until(1.0)


def s02(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "c1.html", settle=0.5)
    r.js("hl(15,16,17,18,19,20,21,22,23)"); r.until(0.24)
    r.js("hl(24)"); r.until(0.40)
    r.js("hl(25)"); r.until(0.50)
    r.js("hl(26)"); r.until(0.60)
    r.js("hl(15,16,17,18,19,20,21,22,23,24,25,26)"); r.until(0.66)
    r.goto(PAGES + "d4.html", settle=0.5)
    r.js("step(1)"); r.until(0.76)
    r.js("step(2)"); r.until(1.0)


def s03(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "c2.html", settle=0.5)
    r.js("hl(35)"); r.until(0.16)
    r.js("hl(36)"); r.until(0.34)
    r.js("hl(37)"); r.until(0.42)
    r.goto(PAGES + "d2.html", settle=0.5)
    for n, f in [(1, 0.50), (2, 0.60), (3, 0.68), (4, 0.76), (5, 0.86), (6, 0.94), (7, 1.0)]:
        r.js("step(%d)" % n); r.until(f)
    r.until(1.0)


def s04(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "d6.html", settle=0.5)
    r.js("step(1)"); r.until(0.18)
    r.js("step(3)"); r.until(0.46)
    r.js("step(5)"); r.until(0.64)
    r.goto(PAGES + "c3.html", settle=0.45)
    r.js("hl(144,145)"); r.until(0.72)
    r.js("hl(150,151)"); r.until(0.86)
    r.js("hl(143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160)"); r.until(1.0)


def s05(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "c4.html", settle=0.5)
    r.js("hl(130,131)"); r.until(0.14)
    r.js("hl(132,133,134)"); r.until(0.40)
    r.js("hl(137,138,139)"); r.until(0.62)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "home.html?semester=301", settle=0.6, wait_sel=".calendar-event")
    r.until(0.74)
    click_text(r, "Practicals"); r.until(0.88)
    click_text(r, "Lectures"); r.until(1.0)


def s06(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "d3.html", settle=0.5)
    r.js("step(1)"); r.until(0.20)
    r.js("step(2)"); r.until(0.46)
    r.js("step(3)"); r.until(0.66)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "home.html?semester=301", settle=0.7, wait_sel=".calendar-event")
    r.js("""(() => {const c=[...document.querySelectorAll('.calendar-event')];
      const target=c.find(e=>/HPHY/.test(e.textContent))||c[c.length-1];
      if(target){target.scrollIntoView({block:'center'});} return c.length;})()""")
    r.until(1.0)


def s07(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "c6.html", settle=0.5)
    r.js("hl(198,199)"); r.until(0.30)
    r.js("hl(201,202,203,204,205)"); r.until(0.52)
    r.goto(PAGES + "d5.html", settle=0.5)
    for n, f in [(1, 0.58), (2, 0.68), (3, 0.76), (4, 0.84), (5, 0.90), (6, 0.97)]:
        r.js("step(%d)" % n); r.until(f)
    r.until(1.0)


def s08(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "c7.html", settle=0.5)
    r.js("hl(351,352)"); r.until(0.22)
    r.js("hl(355,358,359)"); r.until(0.38)
    r.js("hl(363,364)"); r.until(0.52)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "home.html?semester=402", settle=0.6, wait_sel=".calendar-event")
    r.until(0.64)
    r.js("""(() => {const c=[...document.querySelectorAll('.calendar-event')]
      .find(e=>/Surgery/.test(e.textContent)); if(c){c.click(); return true;} return false;})()""")
    r.until(0.94)
    r.js("""(() => {const d=document.getElementById('schedule-event-details');
      if(d&&d.open){d.close();} return true;})()""")
    r.until(1.0)


def s09(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "c8.html", settle=0.5)
    r.js("hl(7,8)"); r.until(0.16)
    r.js("hl(10,11,12,13,14)"); r.until(0.36)
    r.js("hl(16,17,18,19,20,21)"); r.until(0.60)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "news.html?semester=402", settle=0.8)
    r.until(0.80)
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "c8.html", settle=0.45)
    r.js("hl(25,26,27)"); r.until(1.0)


def s10(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "c9.html", settle=0.5)
    r.js("hl(30,31)"); r.until(0.24)
    r.js("hl(35,36,37,38)"); r.until(0.50)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "news.html?semester=402", settle=0.6)
    r.until(0.60)
    r.js("""(() => {const s=document.getElementById('news-semester');
      if(!s) return null; s.value='301'; s.dispatchEvent(new Event('change',{bubbles:true})); return s.value;})()""")
    r.until(0.70)
    r.js("""(() => {const s=document.getElementById('news-semester');
      if(!s) return null; s.value='402'; s.dispatchEvent(new Event('change',{bubbles:true})); return s.value;})()""")
    r.until(1.0)


def s11(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "d7.html", settle=0.5)
    r.js("step(1)"); r.until(0.30)
    r.js("step(2)"); r.until(1.0)


SEGS = dict(s01=s01, s02=s02, s03=s03, s04=s04, s05=s05, s06=s06, s07=s07,
            s08=s08, s09=s09, s10=s10, s11=s11)


def main(names):
    srv = Srv(("127.0.0.1", 8765), functools.partial(Handler, directory="/tmp"))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    proc, wsurl = launch(9333)
    ws = CDP(wsurl); ws.call("Page.enable"); ws.call("Runtime.enable")
    for name in names:
        speech = dur("/tmp/l4v/src/%s.wav" % name)
        r = Rec(ws, name, speech)
        print("== %s target %.2fs" % (name, speech), flush=True)
        SEGS[name](r)
        r.hold(0.45)
        print("   frames %d (want %d)" % (r.n, int(round((speech + 0.45) * FPS))), flush=True)
    ws.ws.close(); proc.terminate(); srv.shutdown()
    print("done", flush=True)


if __name__ == "__main__":
    main(sys.argv[1:])
