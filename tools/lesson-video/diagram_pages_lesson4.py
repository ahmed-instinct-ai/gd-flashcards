#!/usr/bin/env python3
"""Generate the diagram and code pages for lesson 4 (schedule.js / news.js).

Code pages are cut straight out of the real files, so a page can never drift
from the code it teaches.
"""
import html, json, os, re, glob

REPO = "/tmp/new-web"
OUT = "/tmp/l4v/pages"
SHOTS = "/tmp/l4v/shots"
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


# ---------------------------------------------------------------- data helpers
def load_schedule(sem):
    txt = open(os.path.join(REPO, "content", sem, "schedule.js")).read()
    m = re.search(r"\{.*\}", txt, re.S)
    return json.loads(m.group(0))


def tm(t):
    h, mi = t.split(":")
    return int(h) * 60 + int(mi)


def range_for(sem, kind="lecture"):
    data = load_schedule(sem)
    ents = [e for e in data["entries"] if e["kind"] == kind]
    starts = [tm(e["start"]) for e in ents]
    ends = [tm(e["end"]) for e in ents]
    start = (min(starts) // 60) * 60
    end = -(-max(ends) // 60) * 60
    return start, end, min(starts), max(ends)


def hhmm(m):
    h, mi = divmod(m, 60)
    return "%d:%02d" % (h, mi)


# ----------------------------------------------------------------- code pages
code_page("c1", "js/schedule.js", 15, 26, "Three numbers decide everything")
code_page("c2", "js/schedule.js", 35, 38, "timeToMinutes: a string becomes a number", big=True)
code_page("c3", "js/schedule.js", 143, 160, "getCalendarRange: where the grid starts and ends")
code_page("c4", "js/schedule.js", 130, 141, "getVisibleEntries: what gets drawn at all")
code_page("c5", "js/schedule.js", 162, 186, "getDayLayout: a lane for every class that overlaps")
code_page("c6", "js/schedule.js", 188, 212, "createEvent: minutes become pixels")
code_page("c7", "js/schedule.js", 343, 364, "displaySchedule: the grid as four CSS variables")
code_page("c8", "js/news.js", 7, 28, "displayNews: clear, loop, append")
code_page("c9", "js/news.js", 30, 44, "The request counter")

# ------------------------------------------------------------------- d1: block
rects = json.load(open(os.path.join(SHOTS, "home402.json")))
neuro = [r for r in rects if r["t"] == "Neurology"][0]
SCALE = 660.0 / 1280.0
ring = "left:%.1fpx;top:%.1fpx;width:%.1fpx;height:%.1fpx" % (
    neuro["x"] * SCALE, neuro["y"] * SCALE, neuro["w"] * SCALE, neuro["h"] * SCALE)

d1 = """
<div class="stage">
  <div class="kicker">One block on the timetable</div>
  <h1>Four values in, one rectangle out</h1>
  <div class="row" style="gap:26px">
    <div class="shot" style="width:660px">
      <img src="../shots/home402.png">
      <div class="ring" style="%s" data-step="1"></div>
    </div>
    <div style="flex:1;display:flex;flex-direction:column;gap:10px">
      <div class="box" style="padding:14px 18px">
        <h3>The data file says</h3>
        <div class="kv" data-step="2"><span class="k">day</span><span class="v">Saturday</span></div>
        <div class="kv" data-step="3"><span class="k">start</span><span class="v">09:00</span></div>
        <div class="kv" data-step="4"><span class="k">end</span><span class="v">09:55</span></div>
        <div class="kv" data-step="5"><span class="k">room</span><span class="v">Hall 116A SS</span></div>
      </div>
      <div class="arrow" style="align-self:flex-start;margin-left:18px" data-step="6">&darr;</div>
      <div class="box" data-step="6" style="border-color:#2f6b45">
        <h3>schedule.js draws</h3>
        <div class="kv"><span class="k">top</span><span class="v">(540 &minus; 540) &times; 0.75 = 0 px</span></div>
        <div class="kv"><span class="k">height</span><span class="v">(595 &minus; 540) &times; 0.75 = 41 px</span></div>
        <div class="kv"><span class="k">width</span><span class="v">one day column</span></div>
      </div>
      <div class="note" data-step="7">No pixel in the file knows about Neurology. Only these four values.</div>
    </div>
  </div>
</div>""" % ring
write("d1", d1)

# ------------------------------------------------------------------- d2: ruler
d2 = """
<div class="stage mid">
  <div class="kicker">Step 1, the only conversion</div>
  <h1>&ldquo;11:00&rdquo; becomes 660</h1>
  <div class="row" style="align-items:center;gap:34px;margin-top:6px">
    <div class="tag" data-step="1">"11:00"</div>
    <div class="arrow" data-step="1">&rarr;</div>
    <div class="mono" data-step="2">split(":") &rarr; ["11", "00"]</div>
    <div class="arrow" data-step="3">&rarr;</div>
    <div class="mono" data-step="3">map(Number) &rarr; [11, 0]</div>
    <div class="arrow" data-step="4">&rarr;</div>
    <div class="mono" data-step="4" style="font-weight:700;color:#d23b1f">11 &times; 60 + 0 = 660</div>
  </div>
  <div style="position:relative;height:170px;margin-top:6px">
    <div style="position:absolute;left:0;right:0;bottom:60px;height:2px;background:#c9c0b1" data-step="1"></div>
    <div class="mono" style="position:absolute;left:0;bottom:26px;color:#8b8378">midnight</div>
    <div class="mono" style="position:absolute;left:30%;bottom:26px;color:#8b8378">6:00</div>
    <div class="mono" style="position:absolute;left:57%;bottom:26px;color:#8b8378">10:00</div>
    <div class="mono" style="position:absolute;left:70%;bottom:26px;color:#d23b1f;font-weight:700">11:00</div>
    <div style="position:absolute;left:0;bottom:53px;width:1px;height:14px;background:#c9c0b1" data-step="1"></div>
    <div style="position:absolute;left:30%;bottom:53px;width:1px;height:14px;background:#c9c0b1" data-step="1"></div>
    <div style="position:absolute;left:57%;bottom:53px;width:1px;height:14px;background:#c9c0b1" data-step="1"></div>
    <div style="position:absolute;left:70%;bottom:53px;width:2px;height:20px;background:#d23b1f" data-step="1"></div>
    <div class="mono" style="position:absolute;left:71%;bottom:86px;color:#8b8378;font-size:14px" data-step="5">660 minutes from midnight</div>
    <div style="position:absolute;left:57%;bottom:44px;width:13%;height:3px;background:#d23b1f" data-step="6"></div>
    <div class="mono" style="position:absolute;left:57%;bottom:8px;color:#4a443b" data-step="6">660 &minus; 600 = 60 minutes below the 10:00 line</div>
  </div>
  <div class="note" data-step="7">Every later sum in the file works in this one unit: minutes from midnight.</div>
</div>"""
write("d2", d2)

# ------------------------------------------------------------------- d3: lanes
D3_JS = """
var EV=[{id:'a',s:555,e:635,t:'Anatomy'},{id:'b',s:615,e:685,t:'Physiology'},
        {id:'c',s:650,e:705,t:'Histology'}];
var BASE=540, PXPM=1.5, COL=320, GUT=60, GAP=7;
function laneLayout(ids){
  var evs=EV.filter(function(e){return ids.indexOf(e.id)!==-1;})
            .map(function(e){return {id:e.id,s:e.s,e:e.e,t:e.t};})
            .sort(function(x,y){return x.s-y.s;});
  var blocks=[];
  evs.forEach(function(e){
    var b=blocks[blocks.length-1];
    if(!b||e.s>=b.end){b={end:e.e,laneEnds:[],evs:[]};blocks.push(b);}
    var free=-1;
    for(var i=0;i<b.laneEnds.length;i++){if(b.laneEnds[i]<=e.s){free=i;break;}}
    var lane=free===-1?b.laneEnds.length:free;
    b.laneEnds[lane]=e.e;
    b.end=Math.max(b.end,e.e);
    e.lane=lane; b.evs.push(e);
  });
  var box=document.getElementById('col');
  blocks.forEach(function(b){
    var n=b.laneEnds.length, w=(COL-GUT)/n;
    b.evs.forEach(function(e){
      var el=document.getElementById('e'+e.id);
      el.style.top=((e.s-BASE)*PXPM)+'px';
      el.style.height=((e.e-e.s)*PXPM)+'px';
      el.style.left=(GUT+e.lane*w)+'px';
      el.style.width=(w-GAP)+'px';
      el.style.opacity=1;
    });
  });
}
window.step=function(n){
  document.querySelectorAll('[data-step]').forEach(function(e){
    if(+e.dataset.step<=n) e.classList.add('on');});
  if(n<2) laneLayout([]);
  else if(n===2) laneLayout(['a']);
  else if(n===3) laneLayout(['a','b']);
  else laneLayout(['a','b','c']);
};"""

d3 = """
<div class="stage">
  <div class="kicker">Two classes, one afternoon</div>
  <h1>The lane rule, in three moves</h1>
  <div class="row" style="gap:34px">
    <div class="col" id="col" style="width:320px;height:420px">
      <div class="hourline" style="top:0"></div><div class="hlabel" style="top:0">09:00</div>
      <div class="hourline" style="top:90px"></div><div class="hlabel" style="top:90px">10:00</div>
      <div class="hourline" style="top:180px"></div><div class="hlabel" style="top:180px">11:00</div>
      <div class="hourline" style="top:270px"></div><div class="hlabel" style="top:270px">12:00</div>
      <div class="hourline" style="top:360px"></div><div class="hlabel" style="top:360px">13:00</div>
      <div class="lane" id="ea" style="opacity:0"><b>Anatomy</b><span>09:15 &ndash; 10:35</span></div>
      <div class="lane" id="eb" style="opacity:0"><b>Physiology</b><span>10:15 &ndash; 11:25</span></div>
      <div class="lane" id="ec" style="opacity:0"><b>Histology</b><span>10:50 &ndash; 11:45</span></div>
    </div>
    <div style="flex:1;display:flex;flex-direction:column;gap:12px">
      <div class="box" data-step="1"><h3>One class, one lane</h3>
        <div class="mono">Anatomy 09:15 &ndash; 10:35 &rarr; lane 0, the full width of the day</div>
      </div>
      <div class="box" data-step="2"><h3>Physiology starts while Anatomy runs</h3>
        <div class="mono">laneEnds = [10:35] &rarr; no lane is free &rarr; lane 1</div>
        <div class="cap" style="margin-top:6px">Two lanes in this block, so the day is split between them.</div>
      </div>
      <div class="box" data-step="3"><h3>Histology: is a lane free again?</h3>
        <div class="mono">Anatomy ended at 10:35 &le; 10:50 &rarr; lane 0</div>
        <div class="cap" style="margin-top:6px">A lane is free when its previous class has ended. Physiology overlaps Histology too, so all three share one block of two lanes.</div>
      </div>
    </div>
  </div>
</div>"""
write("d3", d3, D3_JS)

# --------------------------------------------------------------- d4: densities
def mini_grid(px, title, label):
    hours = ["09:00", "10:00", "11:00", "12:00", "13:00"]
    rows = []
    for i, h in enumerate(hours):
        rows.append('<div class="hourline" style="top:%dpx"></div>' % (i * 60 * px))
        rows.append('<div class="hlabel%s" style="top:%dpx">%s</div>' % (" first" if i == 0 else "", i * 60 * px, h))
    rows.append('<div class="ev" style="left:56px;right:8px;top:%dpx;height:%dpx"><b>Anatomy</b><span>09:15 &ndash; 10:35</span></div>'
                % (15 * px, 80 * px))
    rows.append('<div class="ev" style="left:56px;right:8px;top:%dpx;height:%dpx"><b>Physiology</b><span>11:00 &ndash; 12:30</span></div>'
                % (120 * px, 90 * px))
    return """<div style="display:flex;flex-direction:column;gap:8px">
      <div class="mono" style="color:#4a443b;font-weight:700">%s</div>
      <div class="grid-mini" style="width:470px;height:%dpx">%s</div>
      <div class="cap">%s</div></div>""" % (title, 300 * px + 30, "".join(rows), label)


d4 = """
<div class="stage">
  <div class="kicker">One constant, the whole grid</div>
  <h1>pixelsPerMinute: 0.75</h1>
  <div class="row" style="gap:44px;margin-top:6px">
    %s
    %s
  </div>
  <div class="note" style="margin-top:6px">Nothing else in the file holds a pixel value of its own, so changing this one number scales every block at once.</div>
</div>""" % (mini_grid(0.75, "0.75 px a minute", "an hour is 45 px: the real setting"),
             mini_grid(1.2, "1.2 px a minute", "the same classes, the same data"))
write("d4", d4)

# ------------------------------------------------------------------ d5: pixels
d5 = """
<div class="stage">
  <div class="kicker">Two style lines</div>
  <h1>Minutes become pixels</h1>
  <div class="row" style="gap:36px;margin-top:4px">
    <div class="col" style="width:330px;height:330px">
      <div class="hourline" style="top:0"></div><div class="hlabel" style="top:0">10:00</div>
      <div class="hourline" style="top:45px"></div><div class="hlabel" style="top:45px">11:00</div>
      <div class="hourline" style="top:90px"></div><div class="hlabel" style="top:90px">12:00</div>
      <div class="hourline" style="top:135px"></div><div class="hlabel" style="top:135px">13:00</div>
      <div class="ev" data-step="5" style="left:56px;right:10px;top:45px;height:45px;opacity:0">
        <b>Surgery</b><span>11:00 &ndash; 12:00 &middot; Hall 116A SS</span></div>
      <div class="mono" data-step="2" style="position:absolute;left:150px;top:52px;color:#d23b1f;font-size:13px">top = 45 px</div>
      <div class="mono" data-step="4" style="position:absolute;left:150px;top:66px;color:#2f6b45;font-size:13px">height = 45 px</div>
    </div>
    <div style="flex:1;display:flex;flex-direction:column;gap:12px">
      <div class="box" data-step="1"><h3>Where it sits</h3>
        <div class="mono">top = (start &minus; gridStart) &times; pixelsPerMinute</div>
        <div class="mono" data-step="2" style="margin-top:8px;font-weight:700;color:#d23b1f">(660 &minus; 600) &times; 0.75 = 45 px</div>
      </div>
      <div class="box" data-step="3"><h3>How tall it is</h3>
        <div class="mono">height = (end &minus; start) &times; pixelsPerMinute</div>
        <div class="mono" data-step="4" style="margin-top:8px;font-weight:700;color:#2f6b45">(720 &minus; 660) &times; 0.75 = 45 px</div>
      </div>
      <div class="note" data-step="6">One hour is always 45 pixels tall, and a 55-minute class is 41.</div>
    </div>
  </div>
</div>"""
write("d5", d5)

# ------------------------------------------------------------ d6: range thumbs
r402 = range_for("402")
r301 = range_for("301")
d6 = """
<div class="stage">
  <div class="kicker">The grid is not midnight to midnight</div>
  <h1>First class to last, snapped to the hour</h1>
  <div class="row" style="gap:26px;margin-top:2px">
    <div style="flex:1;display:flex;flex-direction:column;gap:8px" data-step="1">
      <div class="shot" style="width:100%%"><img src="../shots/home402.png"></div>
      <div class="mono">402 &middot; first %s, last ends %s &rarr; <b>%s to %s</b></div>
    </div>
    <div style="flex:1;display:flex;flex-direction:column;gap:8px" data-step="3">
      <div class="shot" style="width:100%%"><img src="../shots/home301.png"></div>
      <div class="mono">301 &middot; first %s, last ends %s &rarr; <b>%s to %s</b></div>
    </div>
  </div>
  <div class="row" data-step="5" style="gap:22px;align-items:center;margin-top:4px">
    <div class="tag">no entries at all</div>
    <div class="arrow">&rarr;</div>
    <div class="mono" style="color:#d23b1f;font-weight:700">start = 9 &times; 60, end = 18 &times; 60</div>
    <div class="cap">the page still looks like a timetable instead of an empty box</div>
  </div>
</div>""" % (hhmm(r402[2]), hhmm(r402[3]), hhmm(r402[0]), hhmm(r402[1]),
             hhmm(r301[2]), hhmm(r301[3]), hhmm(r301[0]), hhmm(r301[1]))
write("d6", d6)

# --------------------------------------------------------------- d7: two files
def snippet(rel, start, end, marks):
    lines = read_lines(rel)
    rows = []
    for no in range(start, end + 1):
        cls = "ln" + (" hl" if no in marks else "")
        rows.append('  <div class="%s" data-line="%d"><span class="num">%d</span>'
                    '<span class="src">%s</span></div>' % (cls, no, no, hl_line(lines[no - 1])))
    return "\n".join(rows)


d7 = """
<div class="stage">
  <div class="kicker">Two pages, one pattern</div>
  <h1>Ask the loader, then write into the page</h1>
  <div class="row" style="gap:22px;margin-top:2px">
    <div style="flex:1;display:flex;flex-direction:column;gap:10px">
      <div class="mono" style="color:#4a443b;font-weight:700">js/schedule.js</div>
      <div class="code" style="font-size:13px">
%s
      </div>
    </div>
    <div style="flex:1;display:flex;flex-direction:column;gap:10px">
      <div class="mono" style="color:#4a443b;font-weight:700">js/news.js</div>
      <div class="code" style="font-size:13px">
%s
      </div>
    </div>
  </div>
  <div class="note" data-step="2" style="margin-top:4px">Both ask the loader for one semester, and both finish by writing into an element that was already on the page.</div>
</div>""" % (snippet("js/schedule.js", 464, 486, [477, 486]),
             snippet("js/news.js", 30, 44, [35, 44]))
write("d7", d7)

print("pages:", sorted(os.path.basename(p) for p in glob.glob(os.path.join(OUT, "*.html"))))
print("ranges: 402", r402, "301", r301)
