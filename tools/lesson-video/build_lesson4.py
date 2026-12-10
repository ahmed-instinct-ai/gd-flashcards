import os, subprocess, json, math, re, sys

FF = "/opt/instinct/media/bin/ffmpeg"
FP = "/opt/instinct/media/bin/ffprobe"
FR = "/tmp/l4v/frames"; SEG = "/tmp/l4v/seg"; OUT = "/tmp/l4v/out"
FPS = 30
LINES = {
 "s01": "This is the timetable, and nothing on it was typed by hand. Every block began as four values in a data file: a day, a start time, an end time and a room. js/schedule.js turns those four values into rectangles, in under three hundred lines. By the end, you will be able to point at any block and say which line put it there.",
 "s02": "Three numbers decide everything, before any drawing happens. Seven days, in the order this university runs its week, Saturday first. Three quarters of a pixel for every minute. A sixty-four pixel strip for the hour labels, and a hundred and twenty-eight pixels as the narrowest a day may get. Nothing else in the file holds a pixel value of its own.",
 "s03": "Every time in the data is a string: eleven colon zero zero. The grid cannot add strings, so this is the first thing that happens to any entry. Split on the colon, turn both halves into numbers, and return hours times sixty, plus minutes. Eleven o'clock becomes six hundred and sixty, and every later calculation works in minutes from midnight.",
 "s04": "The grid does not run from midnight to midnight. It runs from the first class of the day to the last, snapped outwards to whole hours. A first class at half past eight makes the grid start at eight. A last class ending at twenty past three makes it end at four. And with no entries at all, it falls back to nine until six.",
 "s05": "Before anything is laid out, one filter decides what gets drawn. The entry has to be the kind you are looking at, lecture or practical. And it has to be in the group you selected, unless it is marked common, which every group sees. Two rules, in one place, so the rest of the file never has to think about them again.",
 "s06": "Here is the problem the timetable has and the news page does not: two classes can happen at once. This function walks a day's classes in order and gives each one a lane, a narrow column inside the day. If a class starts while another is still running, it takes the next free lane. Two overlaps make two lanes, and the day's width is shared between them, so nothing hides underneath anything else.",
 "s07": "Now minutes become pixels. The top of a block is its start, minus the top of the grid, times three quarters of a pixel per minute. The height is its length in minutes, times the same number. One hour is forty-five pixels tall. Change the constant, and every block on the page grows or shrinks together.",
 "s08": "The last piece sets the grid itself: one width for the whole calendar, one list of column widths, one height, one hour height, all as CSS variables. The blocks position themselves inside it. And a click on any block fills the dialog with the same four values the block was drawn from, which is why the dialog can never disagree with the block.",
 "s09": "The timetable is a grid, so it needs the pixel maths. Not every page does. The news page reads a list and stacks it, in fifty-nine lines. Clear the container, loop over the articles, build one element per article: a heading, a date, a paragraph. No coordinates, no lanes. The browser does the stacking.",
 "s10": "But it has one thing the timetable does not, and it is worth carrying to any page that fetches. Change the semester twice quickly, and two loads are in the air at once. Each call takes a number, and when its answer arrives it checks the number is still the current one. The slow, older answer is thrown away instead of overwriting the new list.",
 "s11": "Two pages, one pattern. The schedule turns data into pixels. The news page turns data into a list. Both start by asking the loader for the semester, and both finish by writing into an element that was already on the page. Once you can see that, a page you have never read is mostly a question of which of the two it is."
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
        d = dur(os.path.join("/tmp/l4v/src", n + ".wav"))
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
    for n in NAMES: cmd += ["-i", os.path.join("/tmp/l4v/src", n + ".wav")]
    f = []
    for i, s in enumerate(starts):
        f.append("[%d:a]adelay=%d:all=1[a%d]" % (i, int(round(s*1000)), i))
    mixin = "".join("[a%d]" % i for i in range(len(NAMES)))
    total = starts[-1] + dur(os.path.join("/tmp/l4v/src", NAMES[-1] + ".wav")) + 1.4
    f.append("%samix=inputs=%d:normalize=0:dropout_transition=0[m]" % (mixin, len(NAMES)))
    f.append("[m]apad,atrim=0:%.3f,afade=t=out:st=%.3f:d=1.1,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a]" % (total, total-1.1))
    out = os.path.join(OUT, "voice.wav")
    cmd += ["-filter_complex",";".join(f),"-map","[a]","-ar","48000",out]
    run(cmd)
    print("voice %.2fs" % dur(out))
    return out, total

def main():
    os.makedirs(OUT, exist_ok=True)
    stage = sys.argv[1] if len(sys.argv) > 1 else "all"
    if stage == "encode":
        encode(); return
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
    final = os.path.join(OUT, "lesson4.mp4")
    run([FF,"-loglevel","error","-y","-i",master,"-i",voice,
         "-filter_complex","[0:v]ass=%s[v]" % ass.replace(":", "\\:"),
         "-map","[v]","-map","1:a","-c:v","libx264","-preset","medium","-crf","20",
         "-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest",
         "-movflags","+faststart",final])
    print("FINAL %.2fs -> %s" % (dur(final), final))

if __name__ == "__main__":
    main()
