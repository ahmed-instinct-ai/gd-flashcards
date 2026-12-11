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
| 3 | 11 Dec 2026 | page-utils: the three functions every page leans on | loadScript, loadSemesterData, createOptionButton line by line | live on main, video https://youtu.be/zqb1q3YGJnc |
| 4 | 12 Dec 2026 | schedule.js: how a list of classes becomes a week of blocks | 0.75 pixels per minute, getCalendarRange, getDayLayout lanes, createEvent, the grid columns | text on `coding/lesson-4`; video recorded, 4 min 43 s, up on the Telegram channel (t.me/rxflowlessons/2), publishes 12 Dec |
| 5 | 13 Dec 2026 | library.js: three levels of data, and every number written in one place | loadCatalog, the two stores a tick has to reach, groupLectures called twice, recordProgress and updateProgress, createDisclosure, openLibrary | text on `coding/lesson-5`; embedded video is the 3 min 44 s cut (t.me/rxflowlessons/3) because Telegram will not play the full 18 min 52 s cut in an embed (t.me/rxflowlessons/5, in the channel, too big for the widget); publishes 13 Dec |
| 6 | 14 Dec 2026 | lecture.js: one lecture file, and the eight shapes it can hold | renderBlock's eight cases, renderTable, the two views and the questions that wait, showLecture's ?block= deep link, openLecture's resolution ladder | text on `coding/lesson-6`; video recorded, 3 min 40 s, up on the Telegram channel (t.me/rxflowlessons/4), publishes 14 Dec |

Later lessons come from the same map: the renderers for the list pages (news, library, both now written), then the lecture page and the practice panel, then the pages that read the account once lesson 2's layer is in place.

## Branches

- One branch per lesson: `coding/lesson-N`.
- Lesson 3 sits at `3ccb49f` on `coding/lesson-3`, and `main` carries a revert (`fb64d2c`) that holds it back.
- Lesson 4 is built on top of `coding/lesson-3`, because the lessons array is shared.
- Lesson 5 is built on top of `coding/lesson-4`, for the same reason.
- Lesson 6 is built on top of `coding/lesson-5`, for the same reason.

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

## Lesson 5, where it stands (10 Dec)

- **The text is written and pushed**, on `coding/lesson-5`, built on top of lesson 4 because the lessons array is shared. It teaches `js/library-catalog.js` (91 lines) and `js/library.js` (302 lines) at new-web `f35001b`: `loadCatalog`, the two stores a tick has to reach (localStorage first, the account second), `groupLectures` called twice for two different levels, `recordProgress` and `updateProgress` as the deferred writes, `createDisclosure` as the page's only markup, `openLibrary` as an order of operations, and the two listeners that run after the first paint.
- **Every excerpt is cut from the file by line number** with an assertion on its first and last line, so a moved line fails the build instead of shipping a stale excerpt. The entry was imported with node and rendered from the branch before pushing.
- **Two facts the lesson leans on, checked in the data:** `content/402/catalog.js` holds 122 lectures in 7 subjects, gives none of them a `module`, so every one falls back to its subject as the top level; and 2 of those 7 subjects carry branches. Other semesters do give lectures a module, which is why the same `groupLectures` call builds modules in one semester and subjects in another.
- **The narration is ten segments, approved by main on 10 Dec** (he said keep all ten rather than cut to the 2-2.5 minute default). The captions are the same lines, with two spoken forms turned back into code: "catalog.js" and "??" instead of the spoken words.
- **The visuals are built**, in `tools/lesson-video/` on this branch: `capture_lesson5.py` (six screenshots of the real library at 402 and 101, in `shots5/`), `gen_pages_lesson5.py` (nine code pages cut from the real files by line number, plus three diagram pages: the two stores, the four levels with the 402 fallback, and the deferred writes), `record_lesson5.py` (ten segments, one per narration clip) and `build_lesson5.py` (encode, captions, mix, render to `lesson5.mp4`). Two of the code pages are 29 and 31 lines and use a denser type size; they were checked in a 1280x720 frame so nothing is clipped.
- **The recorder is smoke-tested** on two segments with silent stand-in clips of the right length: frame counts came out exact and the frames were read back. The real clips have not arrived.
- **Still to do:** record with main's clips, build, upload (unlisted, title set before saving), then the `video` field and the STATE row in the same commit. Publishes 13 Dec.
- The code pages read from a clone of new-web at `f35001b`; the screenshots come from the recording copy of the site with the login guard patched out, which is never pushed.

## Lesson 6, where it stands (11 Dec)

- **The text is written and pushed**, on `coding/lesson-6`, built on top of lesson 5 because the lessons array is shared. It teaches `js/lecture.js` (328 lines) against `lecture.html` (115 lines) at new-web `f35001b`; both files are unchanged in the current main (`7e11d6f`), which only touched the meta description and the hero text.
- **Twelve excerpts, every one cut by line number** with an assertion on the first and last line of the range. The entry was imported with node (six lessons, 43 blocks) and rendered from the branch before pushing.
- **The numbers in the prose come from the lecture files, counted, not guessed.** The site has 1,564 lecture files and 402 has 122 of them. Across the whole site: 161,969 paragraphs, 51,087 lists, 39,785 headings, 14,746 citations, 1,708 figures, 495 details, 436 tables, and exactly 2 callouts. So `renderBlock`'s switch has eight cases and the site leans on six of them hard.
- **Still to do:** the narration (to main), the visuals, the recording, the upload, and the video field. Publishes 14 Dec.

## Things that are easy to get wrong

- Studio saves new uploads as **private**; switch to **unlisted** before saving.
- Set the video's own title before saving, because the embed card shows it.
- A lesson's date is the date it publishes, not the date it is built.
- The `video` field is added to the lesson entry only when the video is actually up.
