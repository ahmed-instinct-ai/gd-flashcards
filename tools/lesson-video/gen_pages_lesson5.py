#!/usr/bin/env python3
"""Generate the diagram and code pages for lesson 4 (schedule.js / news.js).

Code pages are cut straight out of the real files, so a page can never drift
from the code it teaches.
"""
import html, json, os, re, glob

REPO = "/tmp/rxflow"
OUT = "/tmp/l5v/pages"
SHOTS = "/tmp/l5v/shots"
os.makedirs(OUT, exist_ok=True)

KEYWORDS = set("""const let function return if else for of in await async new try catch
throw class this typeof null true false undefined import export default""".split())

CSS = """
*{box-sizing:border-box}
body{margin:0;background:#f7f5f2;color:#1c1a17;
 font-family:"Noto Sans","DejaVu Sans",-apple-system,"Segoe UI",Roboto,sans-serif;
 -webkit-font-smoothing:antialiased}
.stage.mid{justify-content:center}
.stage.mid .row{flex:0 0 auto}
.stage{width:1280px;height:720px;padding:44px 60px 40px;display:flex;flex-direction:column;gap:18px;overflow:hidden}
.kicker{font:700 14px/1 "Noto Sans",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#9a9285}
h1{margin:0;font-size:38px;line-height:1.14;letter-spacing:-.015em;font-weight:700}
h1 .dim{color:#a9a094}
[data-step]{opacity:0;transform:translateY(8px);transition:opacity .45s ease,transform .45s ease}
[data-step].on{opacity:1;transform:none}
.row{display:flex;gap:22px;align-items:center;flex:1;min-height:0}
.codeWrap{flex:1;display:flex;align-items:center;min-height:0}
.codeWrap .code{flex:0 1 auto;max-height:100%;width:100%}
.code{flex:1;background:#1c1e20;color:#e8e3da;border-radius:14px;padding:14px 0;
 font:14px/1.55 ui-monospace,"DejaVu Sans Mono",monospace;overflow:hidden}
.code.big{font-size:21px;line-height:1.75;padding:22px 0}
.code .ln{display:flex;gap:18px;padding:0 20px;transition:background .3s ease}
.code .num{color:#63686c;width:34px;text-align:right;flex:none;user-select:none}
.code .src{white-space:pre}
.code .ln.hl{background:#333a40}
.code .ln.hl .src{color:#fff}
.code .cm{color:#7f8b93;font-style:italic}
.code .st{color:#a8d08d}
.code .kw{color:#e0a86f}
.code .nm{color:#8fc7d8}
.box{background:#fff;border:1px solid #e5e0d7;border-radius:14px;padding:16px 20px}
.box h3{margin:0 0 10px;font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:#8b8378;font-weight:700}
.kv{display:flex;justify-content:space-between;gap:14px;font:16px/1.9 ui-monospace,"DejaVu Sans Mono",monospace}
.kv .k{color:#8b8378}
.kv .v{color:#1c1a17;font-weight:700}
.note{font-size:18px;line-height:1.45;color:#4a443b;border-left:3px solid #d23b1f;padding-left:14px}
.shot{position:relative;border:1px solid #e5e0d7;border-radius:12px;overflow:hidden;background:#fff}
.shot img{display:block;width:100%}
.ring{position:absolute;border:3px solid #d23b1f;border-radius:8px;box-shadow:0 0 0 4px rgba(210,59,31,.16);opacity:0;transition:opacity .4s ease}
.ring.on{opacity:1}
.dim{opacity:.28;transition:opacity .45s ease}
.cap{font-size:15px;color:#8b8378}
.mono{font:15px/1.5 ui-monospace,"DejaVu Sans Mono",monospace}
.tag{display:inline-block;background:#1d1f21;color:#f3efe7;font:14px/1 ui-monospace,"DejaVu Sans Mono",monospace;padding:7px 11px;border-radius:8px}
.grid-mini{position:relative;background:#fff;border:1px solid #e5e0d7;border-radius:10px;overflow:hidden}
.hourline{position:absolute;left:0;right:0;border-top:1px solid #ece7dd}
.hlabel{position:absolute;left:8px;font:11px/1 ui-monospace,monospace;color:#a9a094;transform:translateY(-50%)}
.hlabel.first{transform:none}
.ev{position:absolute;background:#e3f0e6;border-left:3px solid #2f6b45;border-radius:6px;padding:5px 7px;
 font:11px/1.25 "Noto Sans",sans-serif;color:#22482f;overflow:hidden;transition:all .5s ease}
.ev b{display:block;font-size:11.5px;font-weight:700}
.ev span{font-size:10.5px;opacity:.75}
.col{position:relative;background:#fff;border:1px solid #e5e0d7;border-radius:10px}
.lane{position:absolute;border-radius:7px;background:#e3f0e6;border-left:3px solid #2f6b45;
 color:#22482f;font:13px/1.3 "Noto Sans",sans-serif;padding:6px 8px;overflow:hidden;transition:all .55s ease}
.lane b{display:block;font-size:13.5px}
.lane span{font-size:11.5px;opacity:.75}
.arrow{font:400 26px/1 "Noto Sans",sans-serif;color:#bdb3a3;align-self:center}
"""

JS = """
window.step=function(n){document.querySelectorAll('[data-step]').forEach(function(e){
  if(+e.dataset.step<=n) e.classList.add('on');});};
window.hl=function(){var a=[].slice.call(arguments).map(Number);
  document.querySelectorAll('.ln').forEach(function(e){
    e.classList.toggle('hl', a.indexOf(+e.dataset.line)!==-1);});};
window.on=function(s){document.querySelectorAll(s).forEach(function(e){e.classList.add('on');});};
window.off=function(s){document.querySelectorAll(s).forEach(function(e){e.classList.remove('on');});};
window.css=function(sel,k,v){document.querySelectorAll(sel).forEach(function(e){e.style[k]=v;});};
window.txt=function(sel,t){document.querySelectorAll(sel).forEach(function(e){e.textContent=t;});};
"""


def esc(s):
    return html.escape(s, quote=False)


def hl_line(line):
    """Tiny JS highlighter: strings, comments, keywords, numbers-as-is."""
    out = []
    i = 0
    n = len(line)
    while i < n:
        c = line[i]
        if c == "/" and i + 1 < n and line[i + 1] == "/":
            out.append('<span class="cm">%s</span>' % esc(line[i:]))
            break
        if c in "\"'`":
            q = c
            j = i + 1
            while j < n:
                if line[j] == "\\":
                    j += 2
                    continue
                if line[j] == q:
                    j += 1
                    break
                j += 1
            out.append('<span class="st">%s</span>' % esc(line[i:j]))
            i = j
            continue
        if c.isalpha() or c in "_$":
            j = i
            while j < n and (line[j].isalnum() or line[j] in "_$"):
                j += 1
            word = line[i:j]
            if word in KEYWORDS:
                out.append('<span class="kw">%s</span>' % esc(word))
            else:
                out.append(esc(word))
            i = j
            continue
        out.append(esc(c))
        i += 1
    return "".join(out)


def read_lines(rel):
    with open(os.path.join(REPO, rel)) as f:
        return f.read().split("\n")


def code_page(name, rel, start, end, title, big=False):
    lines = read_lines(rel)
    rows = []
    for no in range(start, end + 1):
        text = lines[no - 1].replace("\t", "  ")
        rows.append(
            '  <div class="ln" data-line="%d"><span class="num">%d</span>'
            '<span class="src">%s</span></div>' % (no, no, hl_line(text))
        )
    body = """
<div class="stage">
  <div class="kicker">%s &middot; lines %d-%d</div>
  <h1>%s</h1>
  <div class="codeWrap"><div class="code%s">
%s
  </div></div>
</div>""" % (esc(rel), start, end, title, " big" if big else "", "\n".join(rows))
    write(name, body)


def write(name, body, extra_js=""):
    page = """<!doctype html><html lang="en"><head><meta charset="utf-8"><title>%s</title>
<style>%s</style><script>%s%s</script></head><body>%s</body></html>""" % (
        name, CSS, JS, extra_js, body)
    with open(os.path.join(OUT, name + ".html"), "w") as f:
        f.write(page)


# ------------------------------------------------------------- lesson 5 pages
# Every code page below is cut from the real file by line number.

P = "js/library.js"
C = "js/library-catalog.js"

CSS = CSS + """
.codeWrap{align-items:flex-start}
.code.dense{font-size:12.5px;line-height:1.42;padding:8px 0}
.code.dense .ln{padding:0 16px;gap:14px}
.code.dense .num{width:28px}
h1.dense{font-size:26px}
.stage.dense{padding:26px 60px 24px;gap:11px}
"""


def code_page_dense(name, rel, start, end, title):
    """Same as code_page, for excerpts too long to fit at the normal size."""
    lines = read_lines(rel)
    rows = []
    for no in range(start, end + 1):
        text = lines[no - 1].replace("\t", "  ")
        rows.append(
            '  <div class="ln" data-line="%d"><span class="num">%d</span>'
            '<span class="src">%s</span></div>' % (no, no, hl_line(text))
        )
    body = """
<div class="stage mid">
  <div class="kicker">%s &middot; lines %d-%d</div>
  <h1 class="dense">%s</h1>
  <div class="codeWrap"><div class="code dense">
%s
  </div></div>
</div>""" % (esc(rel), start, end, title, "\n".join(rows))
    write(name, body)


code_page("l5-cat-load", C, 1, 9, "loadCatalog: the catalogue is a script")
code_page("l5-cat-store", C, 11, 25, "The tick, written locally first")
code_page_dense("l5-cat-account", C, 45, 75, "saveLectureProgressToAccount")
code_page("l5-group", P, 36, 44, "groupLectures, four lines of work")
code_page("l5-count", P, 46, 60, "recordProgress writes nothing yet")
code_page("l5-modwrite", P, 139, 145, "one row's writer")
code_page_dense("l5-disc", P, 62, 90, "createDisclosure")
code_page_dense("l5-open", P, 255, 285, "openLibrary, in order")
code_page("l5-pageshow", P, 293, 301, "pageshow: the ticks may be stale")

# ------------------------------------------------------------------- diagrams


def d_stores():
    body = """
<div class="stage mid">
  <div class="kicker">one tick, two stores</div>
  <h1>Where a tick has to land</h1>
  <div class="row" style="gap:34px">
    <div class="box" data-step="1" style="flex:0 0 300px;text-align:center">
      <h3>the checkbox</h3>
      <div class="mono" style="font-size:22px;font-weight:700;margin:6px 0 2px">&#9745; Lecture 12</div>
      <div class="cap">change &rarr; one handler</div>
    </div>
    <div class="arrow" data-step="2">&rarr;</div>
    <div style="display:flex;flex-direction:column;gap:18px;flex:1">
      <div class="box" data-step="2">
        <h3>localStorage &middot; rxflow-lectures</h3>
        <div class="mono" style="font-size:19px">[&quot;402-a&quot;,&quot;402-b&quot;,&quot;402-c&quot;]</div>
        <div class="cap" style="margin-top:8px">written first, read at first paint, survives a reload before sign-in</div>
      </div>
      <div class="box" data-step="3">
        <h3>the account &middot; lecture_progress</h3>
        <div class="mono" style="font-size:19px">upsert &nbsp;onConflict: user_id,lecture_id</div>
        <div class="cap" style="margin-top:8px">written second, after rxAuthReady; the real store, follows the device</div>
      </div>
    </div>
  </div>
  <div class="note" data-step="4">Neither write may break the page: both sit in try/catch, and a failed save only logs.</div>
</div>"""
    write("l5-d-stores", body)


def d_levels():
    body = """
<div class="stage mid">
  <div class="kicker">groupLectures, called twice</div>
  <h1>One function, every level</h1>
  <div class="row" style="align-items:flex-start;gap:30px">
    <div style="flex:1;display:flex;flex-direction:column;gap:12px">
      <div class="box" data-step="1" style="border-left:4px solid #2f6b45">
        <h3>module &middot; library.js line 265</h3>
        <div class="mono">groupLectures(lectures, lecture =&gt;<br>&nbsp;&nbsp;lecture.module ?? { ...getSubject(lecture) })</div>
      </div>
      <div class="box" data-step="2" style="margin-left:34px">
        <h3>subject &middot; line 279</h3>
        <div class="mono">groupLectures(module.lectures, getSubject)</div>
      </div>
      <div class="box" data-step="3" style="margin-left:68px">
        <h3>branch &middot; only when the subject has them &middot; line 111</h3>
        <div class="mono">lectures.filter(l =&gt; l.branch === branch.id)</div>
      </div>
      <div class="box" data-step="4" style="margin-left:102px">
        <h3>lecture</h3>
        <div class="mono">checkbox + link</div>
      </div>
    </div>
    <div style="flex:0 0 430px;display:flex;flex-direction:column;gap:14px">
      <div class="box" data-step="5">
        <h3>most semesters</h3>
        <div class="mono" style="font-size:15px">lecture.module is set<br>&rarr; the module is the top level</div>
      </div>
      <div class="box" data-step="6" style="border-left:4px solid #d23b1f">
        <h3>semester 402</h3>
        <div class="mono" style="font-size:15px">122 lectures, none has a module<br>&rarr; l.module ?? subject<br>&rarr; the subject is the top level</div>
      </div>
      <div class="cap" data-step="7">Same page, same function. Only the caller changes.</div>
    </div>
  </div>
</div>"""
    write("l5-d-levels", body)


def d_writes():
    body = """
<div class="stage mid">
  <div class="kicker">recordProgress &rarr; updateProgress</div>
  <h1>Nobody counts itself</h1>
  <div class="row" style="align-items:flex-start;gap:30px">
    <div class="box" style="flex:1" data-step="1">
      <h3>while the page is built</h3>
      <div class="mono" style="font-size:15px;line-height:2">
        module row &rarr; push a writer<br>
        subject row &rarr; push a writer<br>
        branch row &rarr; push a writer<br>
        summary strip &rarr; push a writer
      </div>
      <div class="cap" style="margin-top:10px">nothing is computed here: the counts are not knowable yet</div>
    </div>
    <div class="arrow" data-step="2">&rarr;</div>
    <div class="box" style="flex:1" data-step="3" style="border-left:4px solid #d23b1f">
      <h3>updateProgress()</h3>
      <div class="mono" style="font-size:15px;line-height:2">
        for (const update of progressUpdates) update();
      </div>
      <div class="cap" style="margin-top:10px">one call fills every number on the page</div>
    </div>
  </div>
  <div class="row" style="flex:0 0 auto;gap:14px" data-step="4">
    <div class="tag">first load</div>
    <div class="tag">account sync lands</div>
    <div class="tag">pageshow from cache</div>
    <div class="cap" style="margin-left:6px">three moments, one function</div>
  </div>
</div>"""
    write("l5-d-writes", body)


d_stores()
d_levels()
d_writes()
print("pages:", len([n for n in os.listdir(OUT) if n.startswith("l5-")]))
