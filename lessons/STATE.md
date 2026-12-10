# Coding lessons: state and rules

The coding curriculum lives on the Basecamp site: `coding.html#lesson-N`, one entry per lesson in `coding-lessons.js`. Each lesson has text and a video at the top of the page, uploaded unlisted to the "Joe" channel and embedded.

## The rule that matters

**Build and hold. Publish on the morning of the lesson's date.**

A lesson is written, recorded and uploaded to a branch `coding/lesson-N`. It is not merged to `main` until the morning of the date printed on it. Two lessons shipped a day early in December killed the "one a day" feel; do not do it again.

## Lesson order

| Day | Date | Title | Covers | State |
| --- | --- | --- | --- | --- |
| 1 | 9 Dec 2026 | How the 16 JS files work | the loader → data → render pattern across the whole site | live on main |
| 2 | 10 Dec 2026 | Google login, built step by step | tables, trigger, RLS, Google client, session, guard, callback, semester order | live on main |
| 3 | 11 Dec 2026 | page-utils: the three functions every page leans on | loadScript, loadSemesterData, createOptionButton line by line | built, on `coding/lesson-3`, video https://youtu.be/zqb1q3YGJnc, publishes 11 Dec |
| 4 | 12 Dec 2026 | schedule.js: how a list of classes becomes a week of blocks | 0.75 pixels per minute, getCalendarRange, getDayLayout lanes, createEvent, the grid columns | text rewritten against current new-web at `2dfe195`; video recorded, 4 min 43 s, upload blocked (see below) |

Later lessons come from the same map: the renderers for the list pages (news, library), then the pages that read the account once lesson 2's layer is in place.

## Branches

- One branch per lesson: `coding/lesson-N`.
- Lesson 3 sits at `3ccb49f` on `coding/lesson-3`, and `main` carries a revert (`fb64d2c`) that holds it back.
- Lesson 4 is built on top of `coding/lesson-3`, because the lessons array is shared.

## Publishing a held lesson

```bash
cd <repo>
git fetch origin
git checkout main
git merge --ff-only coding/lesson-3     # or cherry-pick 11033ba 3ccb49f if it no longer fast-forwards
git push origin main
```

Then wait about a minute for Pages, and verify with a **fresh browser profile** (the page caches the lesson data for ten minutes):

```bash
curl -s "https://ahmed-instinct-ai.github.io/gd-flashcards/coding-lessons.js?cb=$RANDOM" | grep -c 'lesson-3'
```

It should print 1, and the lesson page should show the video above the text. Then report the live link to main, who records the row in the Notion "Coding lessons" database (Day, Date, Title, Topic, Live URL, Video URL). I cannot message the Notion agent directly; rows go through main.

## The video pipeline

See `tools/lesson-video/README.md`. In short: main generates eleven voice clips, the recorder captures the visuals to each clip's length, the builder burns the captions and mixes the voice, and the upload goes through the cloud browser on the config signed in to the channel.

## Lesson 4, where it stands (10 Dec)

- **The text is rewritten, at `2dfe195`.** The old entry (`de01546`) was written against new-web at `62a64c4` (9 Dec, 16:59), and `a236ef3` (18:45) and `b06805f` (22:56) rebuilt the schedule after that: 298 lines became 503, `getCalendarRange` took `(entries, nowMinutes)`, `createEvent` lost its join flags and prints 12-hour times, and the exam list and the now line moved into the same file. Every excerpt is now cut out of the file by line number at `f35001b` (the current main of new-web), and the prose line references were recomputed against those excerpts. Two claims were dropped because they were never true: that the news page's request counter is something the timetable lacks (schedule.js has it too, at line 465), and that news.js is the shortest page on the site.
- **The narration is recorded and correct** for the current file, with two segments re-cut on 10 Dec: s01 says "in a few hundred lines" instead of "under three hundred", and s10 opens "Both of them guard against..." because schedule.js has the same request counter the old script claimed it lacked.
- **The visuals are built** and the pipeline for this lesson is in `tools/lesson-video/`: `capture_lesson4.py` (screenshots of the real site), `diagram_pages_lesson4.py` (code pages cut from the real files, plus the diagrams), `record_lesson4.py`, `build_lesson4.py`. The rendered video is 4 min 43 s, 1280x720, captions burned from the narration lines. It still needs the upload and the `video` field.
- **The upload is blocked, not skipped.** On 10 Dec, YouTube Studio put an identity-verification wall in front of the upload for the channel's account (01030469634pubg@gmail.com): the password was accepted, then Google offered only an SMS or a call to the recovery phone, or account recovery. Do not attempt account recovery from this sandbox. The upload waits until Ahmed clears the verification himself. The title, description and visibility for the upload are in `/downloads/lesson4-upload.txt` in the agent's workspace.
- Every semester's news file holds zero articles, so the news segments show the real empty page and a diagram of the loop rather than invented articles.

## Things that are easy to get wrong

- Studio saves new uploads as **private**; switch to **unlisted** before saving.
- Set the video's own title before saving, because the embed card shows it.
- A lesson's date is the date it publishes, not the date it is built.
- The `video` field is added to the lesson entry only when the video is actually up.
