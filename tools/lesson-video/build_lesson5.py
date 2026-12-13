import os, subprocess, json, re, sys

FF = "/opt/instinct/media/bin/ffmpeg"
FP = "/opt/instinct/media/bin/ffprobe"
BASE = "/tmp/l5v"
FR = BASE + "/frames"; SEG = BASE + "/seg"; OUT = BASE + "/out"; SRC = BASE + "/src"
FPS = 30
NAMES = ["s%02d" % i for i in range(1, 11)]
LEAD = 0.30

LINES = {
 's01': 'This is the library, the page you open most. Two files do the work: library-catalog.js fetches the catalogue and owns your ticks, and library.js builds everything you see. Nothing in either file is hard. What matters is the order.',
 's02': 'loadCatalog reads content, then the semester, then catalog.js. It is a script, not JSON: it sets one global. The last three lines check that the file names the semester it was asked for, and throw if it does not. A wrong catalogue should fail loudly, not draw an empty page.',
 's03': 'Your ticks have to survive a reload before anyone signs in, and follow the account to another device. So they are written to localStorage first, under rxflow-lectures, and to the account second. Both writes sit in try-catch, because a tick should never break the page.',
 's04': 'The comment says it best: the account is the real store, localStorage is the first paint and the fallback when nobody is signed in, so a tick has to reach both. Notice it waits for rxAuthReady first, so it does not race the guard that might be sending you to the login page.',
 's05': 'groupLectures is four lines of real work. Ask the caller which group a lecture belongs to, create the group the first time you see it, push the lecture in, sort by order. It is called twice: once to build the modules, and once inside each module to build the subjects.',
 's06': 'And the caller decides what a group is. Most semesters give every lecture a module. Semester 402 gives none of its 122 lectures a module, so every one falls back to its subject, and the subjects become the top level. Same page, same function, one ??.',
 's07': "Here is the decision that explains the file. countCompleted and completionPercent are obvious. But recordProgress computes nothing: it pushes a function to write later. A module's percentage is not known when its row is built, because the subjects inside it do not exist yet. So every row registers its own writer, and one call to updateProgress fills in every number at once.",
 's08': 'createDisclosure is the only markup the page makes: a details, a summary, a counter, and for modules a progress bar. Rows in the same group share a name, so opening one closes the other. That is the whole reason the module list stays readable.',
 's09': 'openLibrary is all order. Load, stop if the catalogue is empty, group, find the lecture you came from so its row is open, write the summary, append the modules, then one updateProgress, then unhide. The loading line goes last, which is why you never see a half-built library.',
 's10': 'And two listeners run after the first paint. popstate closes the practice view. pageshow runs when the browser restores the page from its cache: the ticks in the DOM may be stale, so it re-reads localStorage, resets every checkbox, and calls updateProgress once more. That is why that function has a name.',
}


def dur(p):
    r = subprocess.run([FP, "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", p], capture_output=True, text=True)
    return float(r.stdout.strip())


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit("FAILED: %s\n%s" % (" ".join(cmd[:6]), r.stderr[-1500:]))


def encode():
    os.makedirs(SEG, exist_ok=True)
    for n in NAMES:
        d = os.path.join(FR, n)
        cnt = len(os.listdir(d))
        out = os.path.join(SEG, n + ".mp4")
        run([FF, "-loglevel", "error", "-y", "-framerate", str(FPS),
             "-i", os.path.join(d, "%05d.jpg"),
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
             "-r", str(FPS), "-an", out])
        print("%s %d frames -> %.2fs" % (n, cnt, dur(out)))


def concat():
    lst = os.path.join(OUT, "list.txt")
    with open(lst, "w") as f:
        for n in NAMES:
            f.write("file '%s'\n" % os.path.join(SEG, n + ".mp4"))
    run([FF, "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
         "-c", "copy", os.path.join(OUT, "master.mp4")])
    return dur(os.path.join(OUT, "master.mp4"))


def chunks(text):
    sents = re.split(r'(?<=[.!?:])\s+', text.strip())
    out = []
    for sent in sents:
        words = sent.split()
        if len(words) <= 9:
            out.append(sent)
            continue
        parts = re.split(r'(?<=,)\s+', sent)
        cur = []
        for p in parts:
            w = p.split()
            if cur and len(cur) + len(w) > 9:
                out.append(" ".join(cur)); cur = w
            else:
                cur = cur + w
        if cur:
            out.append(" ".join(cur))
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
        d = dur(os.path.join(SRC, n + ".wav"))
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
    print("captions:", len(ev), "lines")
    return p


def audio(starts):
    cmd = [FF, "-loglevel", "error", "-y"]
    for n in NAMES:
        cmd += ["-i", os.path.join(SRC, n + ".wav")]
    f = []
    for i, s in enumerate(starts):
        f.append("[%d:a]adelay=%d:all=1[a%d]" % (i, int(round(s * 1000)), i))
    mixin = "".join("[a%d]" % i for i in range(len(NAMES)))
    total = starts[-1] + dur(os.path.join(SRC, NAMES[-1] + ".wav")) + 1.4
    f.append("%samix=inputs=%d:normalize=0:dropout_transition=0[m]" % (mixin, len(NAMES)))
    f.append("[m]apad,atrim=0:%.3f,afade=t=out:st=%.3f:d=1.1,"
             "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a]"
             % (total, total - 1.1))
    out = os.path.join(OUT, "voice.wav")
    cmd += ["-filter_complex", ";".join(f), "-map", "[a]", "-ar", "48000", out]
    run(cmd)
    print("voice %.2fs" % dur(out))
    return out, total


def main():
    os.makedirs(OUT, exist_ok=True)
    encode()
    master = os.path.join(OUT, "master.mp4")
    md = concat()
    print("master %.2fs" % md)
    starts, t = [], 0.0
    for n in NAMES:
        starts.append(t + LEAD)
        t += dur(os.path.join(SEG, n + ".mp4"))
    print("starts:", ["%.2f" % s for s in starts])
    ass = captions(starts)
    voice, total = audio(starts)
    final = os.path.join(OUT, "lesson5.mp4")
    run([FF, "-loglevel", "error", "-y", "-i", master, "-i", voice,
         "-filter_complex", "[0:v]ass=%s[v]" % ass.replace(":", "\\:"),
         "-map", "[v]", "-map", "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest",
         "-movflags", "+faststart", final])
    print("FINAL %.2fs -> %s" % (dur(final), final))


if __name__ == "__main__":
    main()
