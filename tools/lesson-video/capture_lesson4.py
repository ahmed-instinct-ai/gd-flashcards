import os, sys, json, time, base64, subprocess, http.server, socketserver, threading, functools, urllib.request

OUT = "/tmp/l4v/shots"
os.makedirs(OUT, exist_ok=True)
W, H = 1280, 720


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
        "--window-size=%d,%d" % (W, H), "--disable-dev-shm-usage",
        "--disable-features=Translate,AcceptCHFrame",
        "--remote-debugging-port=%d" % port, "--user-data-dir=/tmp/l4v/chrome-prof-cap",
        "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(160):
        try:
            raw = urllib.request.urlopen("http://127.0.0.1:%d/json/list" % port, timeout=1).read()
            tabs = [t for t in json.loads(raw) if t.get("type") == "page"]
            if tabs: return proc, tabs[0]["webSocketDebuggerUrl"]
        except Exception:
            pass
        time.sleep(0.25)
    raise RuntimeError("chrome did not start")


def main():
    srv = Srv(("127.0.0.1", 8765), functools.partial(Handler, directory="/tmp"))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    proc, wsurl = launch(9333)
    ws = CDP(wsurl); ws.call("Page.enable"); ws.call("Runtime.enable")
    ws.call("Emulation.setDeviceMetricsOverride", {"width": W, "height": H,
            "deviceScaleFactor": 1, "mobile": False})

    def js(expr):
        r = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return r.get("result", {}).get("value")

    def shot(url, name, wait_sel, settle=1.6, prep=None):
        ws.call("Page.navigate", {"url": url})
        t0 = time.time()
        while time.time() - t0 < 30:
            if js("document.readyState") == "complete": break
            time.sleep(0.05)
        for _ in range(300):
            if js("document.querySelectorAll(%s).length" % json.dumps(wait_sel)): break
            time.sleep(0.05)
        time.sleep(settle)
        if prep:
            js(prep)
            time.sleep(0.6)
        rects = js("""(() => {const out=[];
          document.querySelectorAll('.calendar-event').forEach(e=>{const r=e.getBoundingClientRect();
            out.push({t:(e.querySelector('strong')||{}).textContent, x:r.x, y:r.y, w:r.width, h:r.height});});
          return out;})()""")
        r = ws.call("Page.captureScreenshot", {"format": "png"})
        open(os.path.join(OUT, name + ".png"), "wb").write(base64.b64decode(r["data"]))
        json.dump(rects or [], open(os.path.join(OUT, name + ".json"), "w"), indent=1)
        print(name, "cards:", len(rects or []))

    shot("http://127.0.0.1:8765/new-web/home.html?semester=402", "home402", ".calendar-event")
    shot("http://127.0.0.1:8765/new-web/home.html?semester=301", "home301", ".calendar-event")
    shot("http://127.0.0.1:8765/new-web/news.html?semester=402", "news402", ".news-item")
    shot("http://127.0.0.1:8765/new-web/home.html?semester=402", "home402-pract",
         ".calendar-event", prep="""(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Clinical/i.test(x.textContent)); if(b) b.click(); return !!b;})()""")

    ws.ws.close(); proc.terminate(); srv.shutdown()


if __name__ == "__main__":
    main()
