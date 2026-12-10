import os, subprocess, json, math, re, sys

FF = "/opt/instinct/media/bin/ffmpeg"
FP = "/opt/instinct/media/bin/ffprobe"
FR = "/tmp/l3v/frames"; SEG = "/tmp/l3v/seg"; OUT = "/tmp/l3v/out"
FPS = 30
LINES = {
 "s01": "Forty-one lines, three functions, and seven pages cannot start without it. You have used this file in every lesson so far without looking at it.",
 "s02": "This is all of it. Nothing hidden, nothing imported, no configuration. Three functions, one job each: fetch a script, fetch a semester's data, build a button.",
 "s03": "Load script takes the address of a file and returns a Promise. A script tag is created, its source set, and it is put into the head. Until that line runs, nothing is downloaded.",
 "s04": "When the file has run, the tag removes itself and the Promise resolves. When the file is missing, the tag is removed too, and the Promise rejects with the address in the message.",
 "s05": "Five loaders call it: the schedule, the library catalogue, the questions, one lecture, the exam file. One function, five callers, one behaviour, and a missing file says the same thing everywhere.",
 "s06": "Load semester data wraps it and adds two checks. The first is a cache: if the data is already on window for this semester, nothing is downloaded again.",
 "s07": "The second is a real check. A file that ran but set nothing on window is treated as broken, not drawn as an empty page. News and assignments both use this one.",
 "s08": "Create option button builds a button, two spans and a click handler. Exam practice calls it once per topic, so the number of buttons follows the data.",
 "s09": "Three things a page does before it draws: get a script, get data, make a control. No state, no config, no database. That is why it is safe to load on every page.",
 "s10": "Switch the semester to three oh one and back to four oh two. The second time the grid is instant, because the data is still on window.",
 "s11": "Check it yourself: change semesters twice, open a semester with no news file, and count the window reads in the file. Two, both inside load semester data.",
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
        d = dur(os.path.join("/tmp/l3v/src", n + ".wav"))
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
    for n in NAMES: cmd += ["-i", os.path.join("/tmp/l3v/src", n + ".wav")]
    f = []
    for i, s in enumerate(starts):
        f.append("[%d:a]adelay=%d:all=1[a%d]" % (i, int(round(s*1000)), i))
    mixin = "".join("[a%d]" % i for i in range(len(NAMES)))
    total = starts[-1] + dur(os.path.join("/tmp/l3v/src", NAMES[-1] + ".wav")) + 1.4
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
    final = os.path.join(OUT, "lesson3.mp4")
    run([FF,"-loglevel","error","-y","-i",master,"-i",voice,
         "-filter_complex","[0:v]ass=%s[v]" % ass.replace(":", "\\:"),
         "-map","[v]","-map","1:a","-c:v","libx264","-preset","medium","-crf","20",
         "-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest",
         "-movflags","+faststart",final])
    print("FINAL %.2fs -> %s" % (dur(final), final))

if __name__ == "__main__":
    main()
