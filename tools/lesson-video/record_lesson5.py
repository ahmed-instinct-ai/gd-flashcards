import os, sys, json, time, base64, subprocess, http.server, socketserver, threading, functools, shutil

FPS = 30
OUT = "/tmp/l5v/frames"
BASE = "http://127.0.0.1:8765"
PAGES = BASE + "/l5v/pages/"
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
        "--remote-debugging-port=%d" % port, "--user-data-dir=/tmp/l5v/chrome-prof-rec",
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


def open_module(r):
    return r.js("""(() => {const d=[...document.querySelectorAll('details.module-outline')]
      .find(x=>/Medicine 402-1/.test((x.querySelector('.outline-title')||{}).textContent||''));
      if(d){d.querySelector('summary').click(); return 1;} return 0;})()""")


def open_subject(r):
    return r.js("""(() => {const d=[...document.querySelectorAll('details')]
      .find(x=>x.name && x.name.startsWith('subjects-') &&
        /Medicine 402-1/.test((x.querySelector('.outline-title')||{}).textContent||''));
      if(d){d.querySelector('summary').click(); return 1;} return 0;})()""")


def tick_three(r):
    return r.js("""(() => {const boxes=[...document.querySelectorAll('input[data-lecture-id]')];
      boxes.slice(0,3).forEach(b=>{b.checked=true; b.dispatchEvent(new Event('change',{bubbles:true}));});
      return boxes.length;})()""")


def scroll_to(r, y):
    return r.js("(() => {window.scrollTo({top:%d,behavior:'smooth'}); return %d;})()" % (y, y))


# ------------------------------------------------------------------ segments
def s01(r):
    # the page as it opens: the strip, then the module list
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "library.html?semester=402", settle=0.7, wait_sel=".module-outline")
    r.until(0.30)
    scroll_to(r, 240); r.until(0.62)
    scroll_to(r, 0); r.until(0.86)
    r.metrics(1280, 720, 1.0)
    r.until(1.0)


def s02(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "l5-cat-load.html", settle=0.5)
    r.js("hl(2)"); r.until(0.22)
    r.js("hl(3)"); r.until(0.36)
    r.js("hl(4)"); r.until(0.48)
    r.js("hl(5,6,7)"); r.until(0.74)
    hl_all(r, 1, 9); r.until(1.0)


def s03(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "l5-cat-store.html", settle=0.5)
    r.js("hl(13)"); r.until(0.18)
    r.js("hl(19,20,21,22,23)"); r.until(0.40)
    r.goto(PAGES + "l5-d-stores.html", settle=0.45)
    r.js("step(1)"); r.until(0.52)
    r.js("step(2)"); r.until(0.68)
    r.js("step(3)"); r.until(0.86)
    r.js("step(4)"); r.until(1.0)


def s04(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "l5-cat-account.html", settle=0.5)
    r.js("hl(45,46)"); r.until(0.20)
    r.js("hl(49,50,51)"); r.until(0.38)
    r.js("hl(54,55,56,57,58,59,60,61,62,63,64)"); r.until(0.66)
    r.js("hl(69,70,71,72,73,74)"); r.until(0.86)
    hl_all(r, 45, 75); r.until(1.0)


def s05(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "l5-group.html", settle=0.5)
    r.js("hl(37)"); r.until(0.18)
    r.js("hl(38,39,40,41)"); r.until(0.56)
    r.js("hl(43)"); r.until(0.76)
    hl_all(r, 36, 44); r.until(1.0)


def s06(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "l5-d-levels.html", settle=0.45)
    for n, f in [(1, 0.14), (2, 0.26), (3, 0.36), (4, 0.44), (5, 0.56), (6, 0.74), (7, 0.84)]:
        r.js("step(%d)" % n); r.until(f)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "library.html?semester=101", settle=0.7, wait_sel=".module-outline")
    r.until(1.0)


def s07(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "l5-count.html", settle=0.5)
    r.js("hl(46,47)"); r.until(0.12)
    r.js("hl(50,51)"); r.until(0.24)
    r.js("hl(54,55,56)"); r.until(0.44)
    r.js("hl(58,59,60)"); r.until(0.56)
    r.goto(PAGES + "l5-modwrite.html", settle=0.4)
    r.js("hl(139,140,141,142,143,144,145)"); r.until(0.70)
    r.goto(PAGES + "l5-d-writes.html", settle=0.4)
    r.js("step(1)"); r.until(0.80)
    r.js("step(2)"); r.until(0.85)
    r.js("step(3)"); r.until(0.92)
    r.js("step(4)"); r.until(1.0)


def s08(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "l5-disc.html", settle=0.5)
    r.js("hl(63,64,65,66)"); r.until(0.22)
    r.js("hl(69)"); r.until(0.44)
    r.js("hl(77,78,79,80,81,82,83,84,85,86)"); r.until(0.62)
    r.js("hl(89)"); r.until(0.72)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "library.html?semester=402", settle=0.6, wait_sel=".module-outline")
    open_module(r); r.until(0.84)
    open_subject(r); r.until(1.0)


def s09(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "l5-open.html", settle=0.5)
    r.js("hl(256,257,258,259,260,261)"); r.until(0.22)
    r.js("hl(263,264,265,266,267,268)"); r.until(0.44)
    r.js("hl(269,270)"); r.until(0.56)
    r.js("hl(272,273,274,275,276,277)"); r.until(0.74)
    r.js("hl(278,279,280,281,282,283,284,285)"); r.until(0.90)
    hl_all(r, 255, 285); r.until(1.0)


def s10(r):
    r.metrics(1280, 720, 1.0)
    r.goto(PAGES + "l5-pageshow.html", settle=0.5)
    r.js("hl(294)"); r.until(0.18)
    r.js("hl(295,296)"); r.until(0.40)
    r.js("hl(297,298,299)"); r.until(0.58)
    r.js("hl(300)"); r.until(0.68)
    r.metrics(1024, 576, 1.25)
    r.goto(SITE + "library.html?semester=402", settle=0.6, wait_sel=".module-outline")
    r.until(0.74)
    open_module(r); r.until(0.78)
    open_subject(r); r.until(0.82)
    tick_three(r); r.until(1.0)


SEGS = dict(s01=s01, s02=s02, s03=s03, s04=s04, s05=s05, s06=s06, s07=s07,
            s08=s08, s09=s09, s10=s10)


def main(names):
    srv = Srv(("127.0.0.1", 8765), functools.partial(Handler, directory="/tmp"))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    proc, wsurl = launch(9333)
    ws = CDP(wsurl); ws.call("Page.enable"); ws.call("Runtime.enable")
    for name in names:
        speech = dur("/tmp/l5v/src/%s.wav" % name)
        r = Rec(ws, name, speech)
        print("== %s target %.2fs" % (name, speech), flush=True)
        SEGS[name](r)
        r.hold(0.45)
        print("   frames %d (want %d)" % (r.n, int(round((speech + 0.45) * FPS))), flush=True)
    ws.ws.close(); proc.terminate(); srv.shutdown()
    print("done", flush=True)


if __name__ == "__main__":
    main(sys.argv[1:])
