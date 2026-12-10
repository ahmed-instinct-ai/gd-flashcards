import os
OUT = "/tmp/l2v/pages"
os.makedirs(OUT, exist_ok=True)

CSS = r"""
*{box-sizing:border-box}
body{margin:0;background:#f7f5f2;color:#1c1a17;
 font-family:"Noto Sans","DejaVu Sans",-apple-system,"Segoe UI",Roboto,sans-serif;
 -webkit-font-smoothing:antialiased}
.stage{width:1280px;height:720px;padding:52px 64px;display:flex;flex-direction:column;gap:22px;overflow:hidden}
.kicker{font:700 14px/1 "Noto Sans",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#9a9285}
h1{margin:0;font-size:40px;line-height:1.14;letter-spacing:-.015em;font-weight:700}
h1 .dim{color:#a9a094}
[data-step]{opacity:0;transform:translateY(10px);transition:opacity .5s ease,transform .5s ease}
[data-step].on{opacity:1;transform:none}
.row{display:flex;gap:18px;align-items:stretch}
.box{flex:1;background:#fff;border:1px solid #e5e0d7;border-radius:14px;padding:18px 20px}
.box .n{font:700 13px/1 ui-monospace,"DejaVu Sans Mono",monospace;color:#d23b1f;letter-spacing:.1em}
.box h3{margin:9px 0 6px;font-size:21px;line-height:1.25}
.box p{margin:0;font-size:16px;line-height:1.45;color:#5f594f}
.tbl{flex:1;background:#fff;border:1px solid #e5e0d7;border-radius:12px;overflow:hidden}
.tbl .hd{padding:11px 16px;background:#f0ece4;font:700 17px/1.2 ui-monospace,"DejaVu Sans Mono",monospace;display:flex;justify-content:space-between;align-items:center}
.tbl .hd small{font:400 12px/1 "Noto Sans",sans-serif;color:#8b8378;letter-spacing:.06em;text-transform:uppercase}
.tbl ul{margin:0;padding:10px 16px 14px;list-style:none;font:15px/1.72 ui-monospace,"DejaVu Sans Mono",monospace}
.tbl li{display:flex;justify-content:space-between;gap:10px}
.tbl li .k{color:#3c3730}
.tbl li .t{color:#9a9285}
.tbl li.key .k{color:#d23b1f;font-weight:700}
.tbl li.new{background:#fdf0e9;margin:0 -16px;padding:0 16px}
.arrow{align-self:center;font:400 26px/1 "Noto Sans",sans-serif;color:#bdb3a3}
.note{margin-top:2px;font-size:19px;line-height:1.45;color:#4a443b;border-left:3px solid #d23b1f;padding-left:14px}
.chip{display:inline-block;background:#1d1f21;color:#f3efe7;font:14px/1 ui-monospace,"DejaVu Sans Mono",monospace;padding:8px 12px;border-radius:8px}
.uri{font:15px/1.5 ui-monospace,"DejaVu Sans Mono",monospace;background:#fff;border:1px solid #e5e0d7;border-radius:10px;padding:12px 16px}
.uri.bad{border-color:#d23b1f;background:#fdf1ec}
.uri .bad-mark{color:#d23b1f;font-weight:700}
.uri .ok-mark{color:#2f7d4f;font-weight:700}
.dash{border:2px dashed #c9c0b1;border-radius:12px;padding:14px 18px;display:inline-flex;align-items:center;gap:12px;color:#8b8378;font-size:17px;background:rgba(255,255,255,.5)}
.dash b{color:#4a443b;font-weight:600}
.dash .tag{font:700 11px/1 "Noto Sans",sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d23b1f}
.panel{flex:1;background:#fff;border:1px solid #e5e0d7;border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px}
.panel h4{margin:0;font:700 13px/1 "Noto Sans",sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8b8378}
.panel .res{font:700 15px/1 ui-monospace,"DejaVu Sans Mono",monospace;color:#4a443b}
.rows{display:flex;flex-direction:column;gap:6px}
.rrow{display:flex;justify-content:space-between;font:14px/1.3 ui-monospace,"DejaVu Sans Mono",monospace;background:#f6f2ea;border-radius:6px;padding:7px 10px;color:#5f594f}
.rrow.you{background:#eaf5ee;color:#2f7d4f;font-weight:700}
.rrow.hidden{opacity:.35;text-decoration:line-through}
.code{flex:1;background:#1c1e20;color:#e8e3da;border-radius:14px;padding:16px 0;font:15px/1.62 ui-monospace,"DejaVu Sans Mono",monospace;overflow:hidden}
.code .ln{display:flex;gap:16px;padding:0 18px;transition:background .35s ease}
.code .num{color:#666a6e;width:30px;text-align:right;flex:none;user-select:none}
.code .src{white-space:pre}
.code .ln.hl{background:#31363b}
.code .ln.hl .src{color:#fff}
.code .cm{color:#7f8b93}
.code .st{color:#a8d08d}
.code .kw{color:#e0a86f}
.order{display:flex;flex-direction:column;gap:12px}
.ostep{display:flex;align-items:center;gap:16px;background:#fff;border:1px solid #e5e0d7;border-radius:12px;padding:13px 18px}
.ostep .num{width:28px;height:28px;flex:none;border-radius:50%;background:#1c1a17;color:#fff;font:700 14px/28px "Noto Sans",sans-serif;text-align:center}
.ostep .txt{font-size:20px;color:#2b2620}
.ostep .txt small{display:block;font-size:15px;color:#8b8378;margin-top:2px}
.flow{display:flex;align-items:center;gap:14px}
.node{flex:1;background:#fff;border:1px solid #e5e0d7;border-radius:12px;padding:16px 18px;text-align:center}
.node .t{font-size:19px;font-weight:600}
.node .s{font-size:14px;color:#8b8378;margin-top:4px;font-family:ui-monospace,"DejaVu Sans Mono",monospace}
.lec{flex:1;background:#fff;border:1px solid #e5e0d7;border-radius:12px;padding:14px 16px}
.lec .it{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f0ece4;font-size:18px;color:#2b2620}
.lec .it:last-child{border-bottom:none}
.lec .tick{width:24px;height:24px;flex:none;border-radius:6px;border:2px solid #c9c0b1}
.lec .it.done .tick{background:#2f7d4f;border-color:#2f7d4f;position:relative}
.lec .it.done .tick::after{content:"";position:absolute;left:7px;top:3px;width:6px;height:12px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.err{flex:1;background:#fff;border:1px solid #e5e0d7;border-radius:14px;padding:20px 22px}
.err .name{font:700 19px/1.3 ui-monospace,"DejaVu Sans Mono",monospace;color:#d23b1f}
.err .why{margin-top:10px;font-size:17px;line-height:1.45;color:#4a443b}
.foot{margin-top:auto;font-size:16px;color:#9a9285}
"""

STEPJS = r"""
window.step = function(n){document.querySelectorAll('[data-step]').forEach(function(e){
  if(+e.dataset.step<=n) e.classList.add('on');});};
window.hl = function(){var lines=[].slice.call(arguments).map(Number);
  document.querySelectorAll('.ln').forEach(function(e){
    e.classList.toggle('hl', lines.indexOf(+e.dataset.line)!==-1);});};
window.unhl = function(){document.querySelectorAll('.ln.hl').forEach(function(e){e.classList.remove('hl');});};
window.on = function(sel){document.querySelectorAll(sel).forEach(function(e){e.classList.add('on');});};
window.addcls = function(sel,c){document.querySelectorAll(sel).forEach(function(e){e.classList.add(c);});};
window.attr = function(sel,k,v){document.querySelectorAll(sel).forEach(function(e){e.setAttribute(k,v);});};
window.mark = function(sel,text){document.querySelectorAll(sel).forEach(function(e){e.textContent=text;});};
"""

def page(name, body, extra_css=""):
    html = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<title>%s</title><style>%s%s</style><script>%s</script></head>'
            '<body><div class="stage">%s</div></body></html>') % (name, CSS, extra_css, STEPJS, body)
    open(os.path.join(OUT, name + ".html"), "w").write(html)

def tbl(name, tag, rows):
    lis = "".join('<li class="%s"><span class="k">%s</span><span class="t">%s</span></li>' % (c, k, t)
                  for (c, k, t) in rows)
    return ('<div class="tbl"><div class="hd"><span>%s</span><small>%s</small></div><ul>%s</ul></div>'
            % (name, tag, lis))

# ---------- d1: four parts ----------
d1 = """
<div class="kicker">Lesson 2 &middot; the login layer</div>
<h1>Four parts, and a button that does <span class="dim">nothing yet</span></h1>
<div data-step="1" style="margin-top:6px"><span class="dash"><span class="tag">not built</span>
 <b>Sign in with Google</b> &nbsp;<span>&mdash; clicking it today does nothing</span></span></div>
<div class="row" style="margin-top:6px">
 <div class="box" data-step="2"><div class="n">1</div><h3>Tables in Supabase</h3><p>Who you are, and what you have finished.</p></div>
 <div class="box" data-step="3"><div class="n">2</div><h3>A Google client</h3><p>Google's permission to ask who you are.</p></div>
 <div class="box" data-step="4"><div class="n">3</div><h3>One client file</h3><p>The project URL and the key, in one place.</p></div>
 <div class="box" data-step="5"><div class="n">4</div><h3>A guard on every page</h3><p>No session, no page.</p></div>
</div>
"""
page("d1", d1)

# ---------- d2: three tables ----------
d2 = """
<div class="kicker">The database</div>
<h1>Three tables: who you are, and what you finished</h1>
<div class="row" style="margin-top:8px">
 <div data-step="1" style="display:flex;flex:1">
  %s
 </div>
 <div data-step="2" style="display:flex;flex:1">
  %s
 </div>
 <div data-step="2" style="display:flex;flex:1">
  %s
 </div>
</div>
<div class="note" data-step="3">Email is the key, so a second sign in <b>updates</b> that row instead of making a new one.</div>
""" % (
 tbl("profiles", "one row per person", [
   ("key","id","uuid &middot; primary key"),
   ("key","email","text &middot; unique"),
   ("","full_name","text"),
   ("","avatar_url","text"),
   ("","semester","text &middot; filled at onboarding")]),
 tbl("lecture_progress", "one row per lecture", [
   ("key","user_id","uuid &rarr; profiles"),
   ("key","lecture_id","text"),
   ("","done","boolean")]),
 tbl("assignment_progress", "one row per assignment", [
   ("key","user_id","uuid &rarr; profiles"),
   ("key","assignment_id","text"),
   ("","done","boolean")]))
page("d2", d2)

# ---------- d3: trigger ----------
d3 = """
<div class="kicker">The row that must exist</div>
<h1>Supabase makes the user. A trigger makes the profile.</h1>
<div class="flow" style="margin-top:10px">
 <div data-step="1" style="display:flex;flex:1">
  %s
 </div>
 <div class="arrow" data-step="3">&rarr;</div>
 <div data-step="3" style="display:flex;flex:1">
  %s
 </div>
</div>
<div class="note" data-step="4">You never insert the profile row by hand. Every account starts with one.</div>
""" % (
 tbl("auth.users", "supabase &middot; its own table", [
   ("","id","uuid"),
   ("","email","text"),
   ("new","raw_user_meta_data","name &middot; picture")]),
 tbl("profiles", "your table", [
   ("new","full_name","copied from Google"),
   ("new","avatar_url","copied from Google"),
   ("new","email","copied from Google"),
   ("","semester","empty &middot; filled at onboarding")]))
page("d3", d3)

# ---------- d4: RLS ----------
d4 = """
<div class="kicker">Row level security</div>
<h1>The key is public. The policy is the lock.</h1>
<div data-step="1" style="margin-top:4px"><span class="chip">const SUPABASE_ANON_KEY = "eyJhbGciOi&hellip;"</span>
 <span style="font-size:17px;color:#5f594f;margin-left:12px">anyone can read this line in your JavaScript</span></div>
<div data-step="2" style="margin-top:6px"><span class="chip">policy: id = auth.uid()</span>
 <span style="font-size:17px;color:#5f594f;margin-left:12px">a row shows only to the person it belongs to</span></div>
<div class="row" style="margin-top:10px">
 <div class="panel" data-step="3"><h4>signed in as you</h4>
  <div class="rows"><div class="rrow you"><span>you@example.com</span><span>semester 402</span></div></div>
  <div class="res">1 row</div></div>
 <div class="panel" data-step="4"><h4>signed out</h4>
  <div class="rows"><div class="rrow hidden"><span>you@example.com</span><span>semester 402</span></div>
   <div class="rrow hidden"><span>someone@else.com</span><span>semester 301</span></div></div>
  <div class="res">0 rows</div></div>
</div>
<div class="foot">Same table, same query. The session decides what comes back.</div>
"""
page("d4", d4)

# ---------- d5: google ----------
d5 = """
<div class="kicker">The Google side</div>
<h1>Three things to create, and one address to get exactly right</h1>
<div class="row" data-step="1" style="margin-top:6px">
 <div class="box"><div class="n">1</div><h3>Project</h3><p>Holds the client.</p></div>
 <div class="box"><div class="n">2</div><h3>Consent screen</h3><p>What the person sees.</p></div>
 <div class="box"><div class="n">3</div><h3>OAuth client</h3><p>Type: Web application.</p></div>
</div>
<div data-step="2" style="margin-top:4px">
 <div style="font:700 13px/1 'Noto Sans',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8b8378;margin-bottom:8px">Authorised redirect URI</div>
 <div class="uri" id="u1">https://zrmvgatmafvvsvluquva.supabase.co/auth/v1/callback</div>
</div>
<div data-step="3" style="margin-top:10px;font-size:18px;color:#4a443b">That is <b>Supabase's</b> address, not yours. Your site never appears in this field.</div>
<div data-step="4" style="margin-top:4px"><div class="uri bad">https://zrmvgatmafvvsvluquva.supabase.co/auth/v1/callback<span class="bad-mark">/</span> &nbsp; &larr; one character off</div></div>
<div data-step="5" style="margin-top:6px;font-size:18px;color:#d23b1f;font-weight:600">Google refuses before your code ever runs.</div>
"""
page("d5", d5)

# ---------- d8: round trip ----------
d8 = """
<div class="kicker">The round trip</div>
<h1>Out to Google, back through Supabase, into your page</h1>
<div class="flow" style="margin-top:8px">
 <div class="node" data-step="1"><div class="t">Your site</div><div class="s">signInWithGoogle()</div></div>
 <div class="arrow" data-step="2">&rarr;</div>
 <div class="node" data-step="2"><div class="t">Google</div><div class="s">who is this?</div></div>
 <div class="arrow" data-step="3">&rarr;</div>
 <div class="node" data-step="3"><div class="t">Supabase</div><div class="s">/auth/v1/callback</div></div>
 <div class="arrow" data-step="4">&rarr;</div>
 <div class="node" data-step="4"><div class="t">auth-callback.html</div><div class="s">your page</div></div>
</div>
<div data-step="5" style="margin-top:6px"><div class="uri">auth-callback.html<span class="bad-mark">#access_token=eyJhbGciOiJIUzI1NiJ9&hellip;&amp;refresh_token=8f2c&hellip;</span></div>
 <div style="font-size:17px;color:#5f594f;margin-top:8px">the session arrives in the address fragment; Supabase reads it, the callback cleans it</div></div>
<div data-step="6" style="margin-top:4px"><div class="uri">auth-callback.html<span class="ok-mark">&nbsp;&nbsp;&rarr; home.html?semester=402</span></div></div>
<div class="note" data-step="7">Onboarding runs once, the first time, and never again.</div>
"""
page("d8", d8)

# ---------- d9: order ----------
d9 = """
<div class="kicker">getSelectedSemester()</div>
<h1>One question, four places to answer it, in this order</h1>
<div class="order" style="margin-top:6px">
 <div class="ostep" data-step="1"><div class="num">1</div><div class="txt">the address<small>?semester=402</small></div></div>
 <div class="ostep" data-step="2"><div class="num">2</div><div class="txt">the account<small>profiles.semester</small></div></div>
 <div class="ostep" data-step="3"><div class="num">3</div><div class="txt">the browser cache<small>localStorage</small></div></div>
 <div class="ostep" data-step="4"><div class="num">4</div><div class="txt">nothing<small>which means the payment screen</small></div></div>
</div>
<div class="note" data-step="5">The address stays first, so a shared link lands on the right semester.</div>
"""
page("d9", d9)

# ---------- d10: row ----------
d10 = """
<div class="kicker">What a tick becomes</div>
<h1>A tick stops being a browser fact. It becomes a row.</h1>
<div class="flow" style="margin-top:10px">
 <div data-step="1" style="display:flex;flex:1">
  <div class="lec">
   <div class="it done" data-step="2"><span class="tick"></span><span>Lecture 3 &middot; Membranes</span></div>
   <div class="it"><span class="tick"></span><span>Lecture 4 &middot; Enzymes</span></div>
   <div class="it"><span class="tick"></span><span>Lecture 5 &middot; Transport</span></div>
  </div>
 </div>
 <div class="arrow" data-step="3">&rarr;</div>
 <div data-step="3" style="display:flex;flex:1">
  %s
 </div>
</div>
<div class="note" data-step="4">A row in lecture_progress, so it follows you to another machine.</div>
""" % tbl("lecture_progress", "your table", [
   ("new","user_id","you"),
   ("new","lecture_id","lecture-3"),
   ("new","done","true")])
page("d10", d10)

# ---------- d11: failures ----------
d11 = """
<div class="kicker">When it does not work</div>
<h1>Three failures you will actually hit</h1>
<div class="row" style="margin-top:8px">
 <div class="err" data-step="1"><div class="name">redirect_uri_mismatch</div><div class="why">The address is not on Google's list, character for character.</div></div>
 <div class="err" data-step="2"><div class="name">empty profile</div><div class="why">The trigger is missing, so the row was never created.</div></div>
 <div class="err" data-step="3"><div class="name">nothing visible</div><div class="why">Row level security has no policy, so the query returns no rows.</div></div>
</div>
<div class="foot">Each one names its cause. Read the message before changing code.</div>
"""
page("d11", d11)

# ---------- code pages ----------
CODE_CSS = ".stage{padding:40px 64px 112px;gap:16px}h1{font-size:30px}.code{font-size:13px;line-height:1.45;padding:12px 0}.code .num{width:26px}"

def code_page(name, kicker, title, lines, extra=""):
    body = ['<div class="kicker">%s</div><h1>%s</h1><div class="code">' % (kicker, title)]
    for i, ln in enumerate(lines, 1):
        body.append('<div class="ln" data-line="%d"><span class="num">%d</span><span class="src">%s</span></div>'
                    % (i, i, ln))
    body.append('</div>%s' % extra)
    page(name, "".join(body), extra_css=CODE_CSS)

s6_lines = [
 '<span class="cm">// One Supabase client for the whole site.</span>',
 '<span class="cm">// The anon key is meant to be public: the row level security rules in the</span>',
 '<span class="cm">// database decide what a signed-in person may read and write, not this key.</span>',
 '',
 '<span class="kw">const</span> SUPABASE_URL = <span class="st">"https://YOUR-PROJECT-REF.supabase.co"</span>;',
 '<span class="kw">const</span> SUPABASE_ANON_KEY = <span class="st">"YOUR-ANON-KEY"</span>;',
 '',
 '<span class="kw">const</span> supabaseClient = window.supabase.createClient(',
 '  SUPABASE_URL, SUPABASE_ANON_KEY);',
]
code_page("s6", "js/supabase-client.js &middot; new", "One file, so the URL and the key exist in one place", s6_lines)

s7_lines = [
 '<span class="kw">const</span> SEMESTER_CACHE_KEY = <span class="st">"rxflow-semester"</span>;',
 '<span class="kw">const</span> PUBLIC_PAGES = [<span class="st">"index.html"</span>, <span class="st">"auth-callback.html"</span>, <span class="st">"onboarding.html"</span>];',
 '<span class="kw">let</span> rxSession = <span class="kw">null</span>, rxProfile = <span class="kw">null</span>;',
 '<span class="kw">const</span> rxAuthReady = start();',
 '<span class="kw">async function</span> start() {',
 '  <span class="kw">const</span> { data } = <span class="kw">await</span> supabaseClient.auth.getSession();',
 '  rxSession = data.session ?? <span class="kw">null</span>;',
 '  <span class="kw">if</span> (rxSession) rxProfile = <span class="kw">await</span> loadProfile(rxSession.user.id);',
 '  guardPage();',
 '}',
 '<span class="kw">function</span> guardPage() {',
 '  <span class="kw">const</span> page = location.pathname.split(<span class="st">"/"</span>).pop() || <span class="st">"index.html"</span>;',
 '  <span class="kw">if</span> (PUBLIC_PAGES.includes(page)) <span class="kw">return</span>;',
 '  <span class="kw">if</span> (!rxSession) location.replace(<span class="st">"index.html"</span>);',
 '}',
 '<span class="kw">async function</span> loadProfile(userId) {',
 '  <span class="kw">const</span> { data } = <span class="kw">await</span> supabaseClient.from(<span class="st">"profiles"</span>)',
 '    .select(<span class="st">"id, semester, full_name, avatar_url"</span>).eq(<span class="st">"id"</span>, userId).maybeSingle();',
 '  <span class="kw">return</span> data ?? <span class="kw">null</span>;',
 '}',
 '<span class="kw">async function</span> setSemester(semester) {',
 '  <span class="kw">await</span> supabaseClient.from(<span class="st">"profiles"</span>).update({ semester }).eq(<span class="st">"id"</span>, rxSession.user.id);',
 '  saveSemesterCache(semester);',
 '}',
]
code_page("s7", "js/auth.js &middot; new", "Four small functions every page waits on", s7_lines)

print("pages written:", sorted(os.listdir(OUT)))
