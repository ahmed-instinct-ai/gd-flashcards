import re, html, os, json

BASE_CSS = open('/tmp/l3v/pages/c2.html').read()
CSS = BASE_CSS.split('<style>')[1].split('</style>')[0]
JS  = BASE_CSS.split('<script>')[1].split('</script>')[0]
EXTRA = """
.ruler{position:relative;height:190px;background:#fff;border:1px solid #e5e0d7;border-radius:14px;margin-top:6px;overflow:hidden}
.ruler .ticks{position:absolute;left:40px;right:40px;top:70px;height:70px;border-top:2px solid #d9d2c6}
.ruler .tick{position:absolute;top:0;width:1px;background:#d9d2c6}
.ruler .tick.major{background:#b9b0a1;height:70px}
.ruler .lbl{position:absolute;top:74px;font:12px/1 ui-monospace,"DejaVu Sans Mono",monospace;color:#9a9285;transform:translateX(-50%)}
.ruler .mark{position:absolute;top:22px;transform:translateX(-50%);text-align:center;opacity:0;transition:opacity .45s ease,left .8s ease}
.ruler .mark.on{opacity:1}
.ruler .mark .pin{width:2px;height:52px;background:#d23b1f;margin:0 auto}
.ruler .mark .v{font:700 18px/1 ui-monospace,"DejaVu Sans Mono",monospace;color:#d23b1f;margin-bottom:6px}
.lanes{display:flex;gap:18px;margin-top:6px}
.daycol{position:relative;flex:1;background:#fff;border:1px solid #e5e0d7;border-radius:12px;height:270px;overflow:hidden}
.daycol .hour{position:absolute;left:0;right:0;border-top:1px solid #f0ece4}
.daycol .hour span{position:absolute;left:-46px;top:-9px;font:12px/1 ui-monospace,"DejaVu Sans Mono",monospace;color:#9a9285}
.daycol .ev{position:absolute;border-radius:6px;background:#e7f0ea;border-left:3px solid #2f7d4f;padding:5px 7px;font:600 12px/1.25 "Noto Sans",sans-serif;color:#1f4d33;opacity:0;transition:opacity .4s ease,left .6s ease,width .6s ease}
.daycol .ev.on{opacity:1}
.daycol .ev b{display:block;font-size:12px;font-weight:700}
.daycol .ev i{font-style:normal;font-size:11px;color:#3f6b52}
.duo{display:flex;gap:20px;margin-top:4px}
.duo .file{flex:1;background:#1c1e20;border-radius:14px;padding:14px 0;font:14px/1.6 ui-monospace,"DejaVu Sans Mono",monospace;color:#e8e3da}
.duo .file .hd{padding:0 18px 10px;color:#8f979e;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
.duo .file .ln{padding:0 18px}
.duo .file .ln.hl{background:#31363b;color:#fff}
.duo .file .ln.first{animation:hla .5s ease 11s forwards}
.duo .file .ln.second{animation:hla .5s ease 17.5s forwards}
@keyframes hla{to{background:#31363b;color:#fff}}
.grid-scale{margin-top:20px;background:#fff;border:1px solid #e5e0d7;border-radius:14px;padding:16px 20px 24px;opacity:0;transition:opacity .45s}
.grid-scale.on{opacity:1}
.gs-hd{font:700 12px/1 "Noto Sans",sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#9a9285;margin-bottom:26px}
.gs-bar{position:relative;height:110px;border-top:2px solid #d9d2c6}
.gs-lab:first-child{transform:none}
.gs-lab{position:absolute;top:-24px;white-space:nowrap;font:12px/1 ui-monospace,"DejaVu Sans Mono",monospace;color:#9a9285;transform:translateX(-50%)}
.gs-block{position:absolute;left:22.2%;top:0;width:120px;height:82px;background:#e7f0ea;border-left:4px solid #2f7d4f;border-radius:6px;padding:8px 10px;font:600 13px/1.3 "Noto Sans",sans-serif;color:#1f4d33;opacity:0;transition:opacity .5s}
.gs-block.on{opacity:1}
.gs-block i{display:block;font-style:normal;font-size:11px;color:#3f6b52;margin-top:6px}
.daycol{padding-left:0}
.daycol .hour span{left:8px;top:-9px;color:#b9b0a1}
.four{display:flex;align-items:center;gap:26px;margin-top:10px}
.four .vals{flex:none;background:#fff;border:1px solid #e5e0d7;border-radius:14px;padding:16px 20px;font:15px/2 ui-monospace,"DejaVu Sans Mono",monospace;color:#3c3730}
.four .vals .k{color:#9a9285;display:inline-block;width:74px}
.four .vals .v{font-weight:700}
.four .blk{position:relative;flex:1;height:300px;background:#fff;border:1px solid #e5e0d7;border-radius:12px;overflow:hidden}
.four .blk .card{position:absolute;left:40px;top:60px;width:230px;height:118px;background:#e7f0ea;border-left:4px solid #2f7d4f;border-radius:6px;padding:10px 12px;font:600 14px/1.35 "Noto Sans",sans-serif;color:#1f4d33;opacity:0;transition:opacity .5s}
.four .blk .card.on{opacity:1}
.four .blk .card small{display:block;font-weight:400;font-size:12px;color:#3f6b52;margin-top:4px}
.four .blk .arrow{position:absolute;left:290px;top:104px;font:26px/1 "Noto Sans",sans-serif;color:#bdb3a3;opacity:0;transition:opacity .4s}
.four .blk .arrow.on{opacity:1}
"""

def esc(t):
    return html.escape(t, quote=False)

KW = r'\b(const|let|function|return|if|else|for|of|new|await|async|true|false|null)\b'
def hl_line(t):
    s = esc(t)
    # strings
    s = re.sub(r'(&quot;|`|")([^"`]*?)(&quot;|`|")', lambda m: '<span class="st">%s%s%s</span>' % m.groups(), s)
    s = re.sub(KW, r'<span class="kw">\1</span>', s)
    s = re.sub(r'(//[^<]*)$', r'<span class="cm">\1</span>', s)
    return s

def code_page(name, kicker, title, path, start, end, extra_css="", extra_body="", compact=True):
    lines = open(path).read().split('\n')[start-1:end]
    body = []
    for i, ln in enumerate(lines, start):
        body.append('<div class="ln" data-line="%d"><span class="num">%d</span><span class="src">%s</span></div>' % (i, i, hl_line(ln)))
    html_out = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>%s</title><style>%s%s</style><script>%s</script></head>'
                '<body><div class="stage"><div class="kicker">%s</div><h1>%s</h1><div class="code">%s</div>%s</div></body></html>') % (
        name, CSS, EXTRA + extra_css, JS, kicker, title, "".join(body), extra_body)
    open('/tmp/l4v/pages/%s.html' % name, 'w').write(html_out)
    print(name, len(lines), 'lines')

def page(name, kicker, title, inner, extra_css=""):
    html_out = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>%s</title><style>%s%s</style><script>%s</script></head>'
                '<body><div class="stage"><div class="kicker">%s</div><h1>%s</h1>%s</div></body></html>') % (
        name, CSS, EXTRA + extra_css, JS, kicker, title, inner)
    open('/tmp/l4v/pages/%s.html' % name, 'w').write(html_out)
    print(name)

S = '/tmp/new-web/js/schedule.js'
N = '/tmp/new-web/js/news.js'

code_page('k1', 'js/schedule.js &middot; lines 12-23', 'Three numbers, and the week', S, 12, 23)
code_page('k2', 'js/schedule.js &middot; lines 30-33', 'timeToMinutes: the only conversion that matters', S, 30, 33)
code_page('k3', 'js/schedule.js &middot; lines 113-127', 'getCalendarRange: where the grid starts and ends', S, 113, 127)
code_page('k4', 'js/schedule.js &middot; lines 100-112', 'getVisibleEntries: what gets drawn at all', S, 100, 112)
code_page('k5', 'js/schedule.js &middot; lines 126-150', 'getDayLayout: a lane for every overlap', S, 126, 150)
code_page('k6', 'js/schedule.js &middot; lines 152-166', 'createEvent: minutes become pixels', S, 152, 166)
code_page('k7', 'js/schedule.js &middot; lines 201-211', 'displaySchedule: the grid is four numbers', S, 201, 211)
code_page('k8', 'js/news.js &middot; lines 7-28', 'displayNews: a list, with no maths at all', N, 7, 28)
code_page('k9', 'js/news.js &middot; lines 30-38', 'openNews: the number that keeps answers honest', N, 30, 38)

# g1: the ruler
ticks = []
for m in range(0, 1441, 60):
    pct = m / 1440 * 100
    cls = 'tick major' if m % 180 == 0 else 'tick'
    ticks.append('<div class="%s" style="left:%.4f%%"></div>' % (cls, pct))
    if m % 180 == 0:
        ticks.append('<div class="lbl" style="left:%.4f%%">%d:00</div>' % (pct, m // 60))
g1 = ('<div class="ruler"><div class="ticks">%s'
      '<div class="mark on" style="left:45.83%%"><div class="v" id="mv">11:00</div><div class="pin"></div></div>'
      '</div></div>'
      '<div class="grid-scale" data-step="1">'
      '<div class="gs-hd">the same day, on the grid</div>'
      '<div class="gs-bar"><div class="gs-lab" style="left:0">9:00</div>'
      '<div class="gs-lab" style="left:100%%">18:00</div>'
      '<div class="gs-block" data-step="2"><b>11:00</b><i>top = (660 &minus; 540) &times; 0.75 = 90px</i></div>'
      '</div></div>') % "".join(ticks)
page('g1', 'js/schedule.js &middot; the conversion', 'A clock time becomes a distance along the day', g1)

# g2: lanes
hours = "".join('<div class="hour" style="top:%dpx"><span>%s</span></div>' % ((h-9)*60, '' if h == 9 else '%d:00' % h) for h in range(9, 14))
g2 = ('<div class="lanes"><div class="daycol" id="day">%s'
      '<div class="ev" id="e1" style="top:0px;height:115px;left:64px;right:12px"><b>Neurology</b><i>09:00-10:55</i></div>'
      '<div class="ev" id="e2" style="top:60px;height:55px;left:50%%;right:12px"><b>Psychiatry</b><i>10:00-10:55</i></div>'
      '<div class="ev" id="e3" style="top:120px;height:115px;left:64px;right:12px"><b>Surgery</b><i>11:00-12:55</i></div>'
      '</div></div>'
      '<div class="note" style="margin-top:18px" id="cap">Walk the day in order. A class that starts before the previous one ends takes the next free lane.</div>') % hours
page('g2', 'js/schedule.js &middot; getDayLayout', 'Two classes at once: one day, two lanes', g2)

# g3: two files
def duo_lines(path, a, b, cls):
    out = []
    for i in range(a, b+1):
        out.append('<div class="ln %s" data-line="%d">%s</div>' % (cls, i, esc(open(path).read().split('\n')[i-1])))
    return "".join(out)
g3 = ('<div class="duo">'
      '<div class="file"><div class="hd">js/schedule.js</div>%s<div class="ln" style="color:#8f979e">...</div>%s</div>'
      '<div class="file"><div class="hd">js/news.js</div>%s<div class="ln" style="color:#8f979e">...</div>%s</div>'
      '</div><div class="note" style="margin-top:20px">Both ask the loader for the semester, and both write into an element that was already on the page. Only the middle differs.</div>') % (
      duo_lines(S, 262, 264, 'first'), duo_lines(S, 208, 209, 'second'), duo_lines(N, 35, 35, 'first'), duo_lines(N, 22, 22, 'second'))
page('g3', 'two files &middot; one pattern', 'The same shape, twice', g3)

# g4: four values
g4 = ('<div class="four"><div class="vals">'
      '<div><span class="k">day</span><span class="v">Tuesday</span></div>'
      '<div><span class="k">start</span><span class="v">09:00</span></div>'
      '<div><span class="k">end</span><span class="v">10:55</span></div>'
      '<div><span class="k">room</span><span class="v">Hall 220 SS</span></div>'
      '</div><div class="blk"><div class="arrow" data-step="1">&rarr;</div>'
      '<div class="card" data-step="2">Gynaecology<small>09:00-10:55</small><small>Hall 220 SS</small></div>'
      '</div></div>'
      '<div class="note" style="margin-top:22px">Four values in a data file. One rectangle on the grid. Nothing else on the page was typed by hand.</div>')
page('g4', 'the timetable &middot; one block', 'Four values become a rectangle', g4)
