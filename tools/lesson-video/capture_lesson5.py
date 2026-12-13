import os, sys, json, time, base64, subprocess, http.server, socketserver, threading, functools, urllib.request

OUT = "/tmp/l5v/shots"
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


def launch(port, prof):
    proc = subprocess.Popen(["/usr/bin/google-chrome", "--headless=new", "--no-sandbox",
        "--disable-gpu", "--hide-scrollbars", "--mute-audio", "--force-device-scale-factor=1",
        "--window-size=%d,%d" % (W, H), "--disable-dev-shm-usage",
        "--disable-features=Translate,AcceptCHFrame",
        "--remote-debugging-port=%d" % port, "--user-data-dir=" + prof,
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
    srv = Srv(("127.0.0.1", 8766), functools.partial(Handler, directory="/tmp"))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    proc, wsurl = launch(9334, "/tmp/l5v/chrome-prof-cap")
    ws = CDP(wsurl); ws.call("Page.enable"); ws.call("Runtime.enable")
    ws.call("Emulation.setDeviceMetricsOverride", {"width": W, "height": H,
            "deviceScaleFactor": 1, "mobile": False})

    def js(expr):
        r = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True})
        return r.get("result", {}).get("value")

    def shot(url, name, wait_sel, steps=(), settle=1.1):
        ws.call("Page.navigate", {"url": url})
        t0 = time.time()
        while time.time() - t0 < 30:
            if js("document.readyState") == "complete": break
            time.sleep(0.05)
        for _ in range(400):
            if js("document.querySelectorAll(%s).length" % json.dumps(wait_sel)): break
            time.sleep(0.05)
        time.sleep(settle)
        for expr, pause in steps:
            out = js(expr)
            time.sleep(pause)
        info = js("""(() => {
          const rows=[...document.querySelectorAll('details')].map(d=>({
            name:d.name||'', open:d.open,
            title:(d.querySelector('.outline-title')||{}).textContent||'',
            count:(d.querySelector('.outline-count')||{}).textContent||''}));
          const strip=(document.getElementById('library-progress-text')||{}).textContent||'';
          const pct=(document.getElementById('library-percent')||{}).textContent||'';
          return {rows:rows, strip:strip, pct:pct};})()""")
        r = ws.call("Page.captureScreenshot", {"format": "png"})
        open(os.path.join(OUT, name + ".png"), "wb").write(base64.b64decode(r["data"]))
        json.dump(info, open(os.path.join(OUT, name + ".json"), "w"), indent=1)
        print("==", name, "| strip:", info.get("strip"), info.get("pct"), "| details:", len(info.get("rows", [])))
        for row in info.get("rows", [])[:12]:
            print("   ", "open" if row["open"] else "    ", repr(row["title"])[:44], row["count"])

    SITE = "http://127.0.0.1:8766/new-web/"

    # 1. the page as it opens
    shot(SITE + "library.html?semester=402", "lib402-top", ".module-outline")

    # 2. one module open (402: the module is the subject)
    open_mod = """(() => {const d=[...document.querySelectorAll('details.module-outline')]
      .find(x=>/Medicine 402-1/.test((x.querySelector('.outline-title')||{}).textContent||''));
      if(!d) return 'no module'; d.querySelector('summary').click(); return 'opened';})()"""
    shot(SITE + "library.html?semester=402", "lib402-module", ".module-outline",
         steps=[(open_mod, 0.8)])

    # 3. module + subject open -> the branch rows
    open_sub = """(() => {const d=[...document.querySelectorAll('details')]
      .find(x=>x.name && x.name.startsWith('subjects-') && /Medicine 402-1/.test((x.querySelector('.outline-title')||{}).textContent||''));
      if(!d) return 'no subject'; d.querySelector('summary').click(); return 'opened';})()"""
    shot(SITE + "library.html?semester=402", "lib402-branch", ".module-outline",
         steps=[(open_mod, 0.7), (open_sub, 0.7)])

    # 4. the same page with a few lectures ticked
    tick = """(() => {const boxes=[...document.querySelectorAll('input[data-lecture-id]')];
      boxes.slice(0,3).forEach(b=>{b.checked=true; b.dispatchEvent(new Event('change',{bubbles:true}));});
      return boxes.length;})()"""
    shot(SITE + "library.html?semester=402", "lib402-ticked", ".module-outline",
         steps=[(open_mod, 0.7), (open_sub, 0.6), (tick, 0.9)])

    # 5. a semester that does have modules
    shot(SITE + "library.html?semester=101", "lib101-top", ".module-outline")

    # 6. 402 scrolled to the module list body
    shot(SITE + "library.html?semester=402", "lib402-scroll", ".module-outline",
         steps=[("(() => {window.scrollTo(0, 300); return 1;})()", 0.6)])

    ws.ws.close(); proc.terminate(); srv.shutdown()


if __name__ == "__main__":
    main()
