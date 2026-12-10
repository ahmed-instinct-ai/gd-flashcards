import os, subprocess, json, math, re, sys

FF = "/opt/instinct/media/bin/ffmpeg"
FP = "/opt/instinct/media/bin/ffprobe"
FR = "/tmp/l2v/frames"; SEG = "/tmp/l2v/seg"; OUT = "/tmp/l2v/out"
FPS = 30
LINES = {
 "s01": "That sign in button does nothing right now. By the end it will know who you are. Four parts: tables in Supabase, a Google client, one shared client file, and a guard on every page.",
 "s02": "Three tables. Profiles holds what Google never sends: your semester and your photo. The other two hold progress, one row per lecture, one per assignment. Email is the primary key, so a second sign in updates that row instead of making a new one.",
 "s03": "You never create the profile row by hand. The moment Supabase makes a user, a trigger copies the name, the email and the photo across. So every account starts with a row.",
 "s04": "Row level security is what makes the public key safe. The anon key sits in your JavaScript, so anyone can read it. The policy is the lock: a row shows only when its id matches the signed in user. Signed out, the table looks empty.",
 "s05": "Then the Google side. One project, one consent screen, one O auth client. The redirect U R I is the address that matters, and it is Supabase's callback, not yours. Get one character wrong and Google refuses before your code runs.",
 "s06": "Both pages need the same session, so there is one client file. It reads the project U R L and the anon key, then hands out a single supabase object. Create client does the token refreshing for you.",
 "s07": "Auth dot J S is four small functions. R X auth ready asks Supabase who is signed in. Guard page sends anyone without a session back to the landing page. Load profile fetches the row, set semester saves it.",
 "s08": "Clicking the button leaves your site for Google, and comes back to auth callback. Supabase puts the session in the address fragment, the callback reads it and cleans the U R L. Onboarding runs once, the first time, and never again.",
 "s09": "Get selected semester answers one question in a fixed order: the address wins, then the account, then the browser cache, then nothing, which means the payment screen. The address stays first so a shared link lands on the right semester.",
 "s10": "The profile page is the row, drawn. Change the name, upload a photo, and it writes back to profiles. A tick beside a lecture stops being a browser fact and becomes a row, so it follows you to another machine.",
 "s11": "Three failures you will actually hit. Redirect U R I mismatch, when the address is not on Google's list. An empty profile, when the trigger is missing. And nothing visible, when row level security has no policy.",
}
NAMES = ["s%02d" % i for i in range(1, 12)]
LEAD = 0.30   # silence before the voice in each segment

def dur(p):
    r = subprocess.run([FP,"-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",p],
                       capture_output=True, text=True)
    return float(r.stdout.strip())

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: sys.exit("FAILED: %s\n%s" % (" ".join(cmd[:6]), r.stderr[-1500:]))

def encode():
    os.makedirs(SEG, exist_ok=True)
    for n in NAMES:
        d = os.path.join(FR, n)
        cnt = len(os.listdir(d))
        out = os.path.join(SEG, n + ".mp4")
        run([FF,"-loglevel","error","-y","-framerate",str(FPS),"-i",os.path.join(d,"%05d.jpg"),
             "-c:v","libx264","-preset","veryfast","-crf","19","-pix_fmt","yuv420p",
             "-r",str(FPS),"-an",out])
        print("%s %d frames -> %.2fs" % (n, cnt, dur(out)))

def concat():
    lst = os.path.join(OUT, "list.txt")
    with open(lst,"w") as f:
        for n in NAMES: f.write("file '%s'\n" % os.path.join(SEG, n + ".mp4"))
    run([FF,"-loglevel","error","-y","-f","concat","-safe","0","-i",lst,"-c","copy",
         os.path.join(OUT,"master.mp4")])
    return dur(os.path.join(OUT,"master.mp4"))

def chunks(text):
    import re as _re
    sents = _re.split(r'(?<=[.!?:])\s+', text.strip())
    out = []
    for sent in sents:
        words = sent.split()
        if len(words) <= 9:
            out.append(sent); continue
        parts = _re.split(r'(?<=,)\s+', sent)
        cur = []
        for p in parts:
            w = p.split()
            if cur and len(cur) + len(w) > 9:
                out.append(" ".join(cur)); cur = w
            else:
                cur = cur + w
        if cur: out.append(" ".join(cur))
    return out

def ts(t):
    h = int(t // 3600); m = int((t % 3600) // 60); s = t % 60
    return "%d:%02d:%05.2f" % (h, m, s)

def captions(starts):
    head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Noto Sans,28,&H00FFFFFF,&H00FFFFFF,&H00000000,&H50000000,0,0,0,0,100,100,0,0,3,10,0,2,80,80,34,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    for n, start in zip(NAMES, starts):
        d = dur(os.path.join("/tmp/l2v/src", n + ".wav"))
        cs = chunks(LINES[n])
        weights = [len(c) + 5 for c in cs]
        tot = float(sum(weights))
        t = start
        for c, w in zip(cs, weights):
            span = d * w / tot
            ev.append("Dialogue: 0,%s,%s,Cap,,0,0,0,,{\\fad(140,140)}%s" % (ts(t), ts(t + span), c))
            t += span
    p = os.path.join(OUT, "cap.ass")
    open(p, "w").write(head + "\n".join(ev) + "\n")
    print("captions:", len(ev), "lines ->", p)
    return p

def audio(starts):
    cmd = [FF,"-loglevel","error","-y"]
    for n in NAMES: cmd += ["-i", os.path.join("/tmp/l2v/src", n + ".wav")]
    f = []
    for i, s in enumerate(starts):
        f.append("[%d:a]adelay=%d:all=1[a%d]" % (i, int(round(s*1000)), i))
    mixin = "".join("[a%d]" % i for i in range(len(NAMES)))
    total = starts[-1] + dur(os.path.join("/tmp/l2v/src", NAMES[-1] + ".wav")) + 1.4
    f.append("%samix=inputs=%d:normalize=0:dropout_transition=0[m]" % (mixin, len(NAMES)))
    f.append("[m]apad,atrim=0:%.3f,afade=t=out:st=%.3f:d=1.1,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a]" % (total, total-1.1))
    out = os.path.join(OUT, "voice.wav")
    cmd += ["-filter_complex",";".join(f),"-map","[a]","-ar","48000",out]
    run(cmd)
    print("voice %.2fs" % dur(out))
    return out, total

def main():
    os.makedirs(OUT, exist_ok=True)
    encode()
    master = os.path.join(OUT, "master.mp4")
    md = concat(); print("master %.2fs" % md)
    starts, t = [], 0.0
    for n in NAMES:
        starts.append(t + LEAD)
        t += dur(os.path.join(SEG, n + ".mp4"))
    print("starts:", ["%.2f" % s for s in starts])
    ass = captions(starts)
    voice, total = audio(starts)
    final = os.path.join(OUT, "lesson2.mp4")
    run([FF,"-loglevel","error","-y","-i",master,"-i",voice,
         "-filter_complex","[0:v]ass=%s[v]" % ass.replace(":", "\\:"),
         "-map","[v]","-map","1:a","-c:v","libx264","-preset","medium","-crf","20",
         "-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest",
         "-movflags","+faststart",final])
    print("FINAL %.2fs -> %s" % (dur(final), final))

if __name__ == "__main__":
    main()
