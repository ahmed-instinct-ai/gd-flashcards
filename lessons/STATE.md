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
| 4 | 12 Dec 2026 | schedule.js: how a list of classes becomes a week of blocks | 0.75 pixels per minute, getCalendarRange, getDayLayout lanes, createEvent, the grid columns | live on main (023886c); video 4 min 43 s on the Telegram channel (t.me/rxflowlessons/2); text re-cut against rxflow `cee72f1` on 14 Dec, nine excerpts, on `candidate/lessons-4-5-recut-14dec` |
| 5 | 13 Dec 2026 | library.js: three levels of data, and every number written in one place | loadCatalog, the progress store behind a tick, groupLectures called twice, recordProgress and updateProgress, createDisclosure, openLibrary | live on main (b661fb7); embedded video is the 3 min 44 s cut (t.me/rxflowlessons/3) because Telegram will not play the full 18 min 52 s cut in an embed (t.me/rxflowlessons/5, in the channel, too big for the widget); text re-cut against rxflow `cee72f1` on 14 Dec, eleven excerpts, on `candidate/lessons-4-5-recut-14dec` |
| 6 | 14 Dec 2026 | lecture.js: one lecture file, and the eight shapes it can hold | renderBlock's eight cases, renderTable, the two views and the questions that wait, showLecture's ?block= deep link, openLecture's resolution ladder | text re-cut against rxflow `cee72f1` on `candidate/lesson-6-14dec`, rebuilt on the lesson site's main at b661fb7; video 3 min 40 s (t.me/rxflowlessons/4) is the embed, recorded against the earlier build; publishes 14 Dec |
| 7 | 15 Dec 2026 | practice.js: one question becomes a card, and your answer survives the page | renderQuestion's card, the reveal and its session rules, written questions, the duplicate-option repair, the lecture dialog and its history entry, saved answers and their legacy key, mixed practice keys, the chunked feed and the summary | text on `candidate/lesson-7-15dec`, cut against rxflow `cee72f1` and re-checked at `f776a60`; no video yet, so the page opens with one line saying the video is coming; publishes 15 Dec |
| 8 | 16 Dec 2026 | search.js: a ten megabyte index, a prefix, and one paragraph out of a lecture | the SEARCH state, loadSearchIndex, prefix lookup by binary search, BM25 for lectures and a cheaper ranking for questions, block scoring and snippets, where a result links, and the debounced interaction | text on `candidate/lesson-8-16dec`, cut against rxflow `f776a60` and re-checked at `1f18635`; no video yet, so the page opens with one line saying the video is coming; publishes 16 Dec |
| 9 | 17 Dec 2026 | mcq-sets.js: how a file name becomes a row you can study from | the kind tables and their order, setCleanName, one Arabic form and the phrase table, setKindOf's policy order, the noise rules and setEnglishTopic, readSetName with its overrides and fallbacks, describeQuestionSet's row key, and compareSets | text on `candidate/lesson-9-17dec`, cut against rxflow `1f18635` and re-checked at `a629546`; no video yet, so the page opens with one line saying the video is coming; published 17 Dec on main c6ffb67 |
| 10 | 18 Dec 2026 | content-utils.js: the rules search, cards and saved answers all share | the 77 stopwords, the five skip patterns, the word pattern, questionKey's FNV-1a hash, searchWords and its lastIndex reset, blockText's field list, escapeRegExp, searchText's gates and the glyph map, resolvePlacements and the option-id remap | text on `candidate/lesson-10-18dec`, cut against rxflow `a629546`; no video yet, so the page opens with one line saying the video is coming; publishes 18 Dec |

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

## Lesson 6, where it stands (14 Dec)

- **The text is re-cut against the build he actually reads.** The lesson was first written against rxflow `f35001b`; on 13 Dec three commits landed on that repo's main, ending at `cee72f1` ("Release RxFlow study experience fixes and Library Progress"), and the page it teaches changed underneath it: `js/lecture.js` went from 328 lines to 574 and `lecture.html` from 115 to 46. All twelve original excerpts pointed at lines that no longer held that code, so the entry was re-cut against `cee72f1` and now has thirteen excerpts, each cut by line number with an assertion on its first and last line. Every one matches the file at `cee72f1`.
- **What the new build changed in the teaching.** `renderBlock` still switches over the same eight block types the data holds, but two of them, `details` and `source`, now return null: their text is provenance and lands in a collapsed source note at the end of the lecture instead of printing where it sat. `showLecture` grew the loop that resolves each block and keeps the drawn elements in an array, which is what `?block=` and `?q=` use. The question bank is no longer guarded by a boolean flag but by a stored request (`request ??= displayQuestions()`), and the embedded mode class moved to `js/semester-navigation.js`, so `lecture.js` only sends the Escape message now.
- **The numbers in the prose still hold**, recounted at `cee72f1`: 1,564 lecture files, 122 of them in 402, 161,969 paragraphs, 51,087 lists, 39,785 headings, 14,746 citations, 1,708 figures, 495 details, 436 tables, and exactly 2 callouts. The content files did not change in the merge, only the page that draws them.
- **The video is the older build.** 3 min 40 s at t.me/rxflowlessons/4, recorded against `f35001b`, and it stays as it is. The closing note of the lesson says so in one line: the video was recorded against the earlier build and the line numbers in the text follow the current one. There is no full line-by-line cut for this lesson, unlike lesson 5.
- **The entry is rebuilt on the lesson site's main** at b661fb7 on `candidate/lesson-6-14dec`, carrying the lesson-6 entry and this file only; the branch `coding/lesson-6` is stacked on `coding/lesson-5` and no longer applies to main. Publishes 14 Dec.

## Lessons 4 and 5, re-cut (14 Dec)

- **Both are re-cut against `cee72f1`.** They were live and both were cut against `f35001b`; against `cee72f1` lesson 4 matched 0 of its 9 excerpts and lesson 5 matched 1 of its 10, because `js/schedule.js`, `js/news.js`, `js/library.js` and `js/library-catalog.js` all changed in the 13 Dec merge. Lesson 5 was already 3 of 10 off when it published on 13 Dec, against `0e8b241`.
- **Lesson 4 now has nine excerpts and lesson 5 eleven**, each cut by line number with an assertion on its first and last line, and all of them match the files at `cee72f1`. The cut is checked by `coding-lessons.js` itself: import it, parse the `file` label of every code block, and compare the block's lines with that range in the repo.
- **What the new build changed in lesson 4's teaching.** `js/schedule.js` is 447 lines, not 503, and the exam cards it used to build itself now come from `js/exam-list.js`. `formatTime` grew a `compact` flag, so a block now reads 11:00 AM-12:00 PM where it used to read 11 AM-12 PM. The group you pick is remembered per semester and kind (`preferredGroup`, lines 73-80), and `displaySchedule` scrolls today's column into view when the grid is wider than the screen. The news section was the biggest change: `js/news.js` went from 59 to 382 lines (topics, filters, search, an admin menu, and a store), so the section is now "the same shape on a page that grew", and the request-counter paragraph moved to the one counter the timetable still keeps, with a pointer to the version guard in `js/progress.js`. 402's news file also holds 25 topics and 5 items now, so the old "every semester is empty" note is gone.
- **What the new build changed in lesson 5's teaching.** The ticks no longer live in `js/library-catalog.js`, which is nine lines of catalogue loading: they live in `js/progress.js` as one store per account, semester and kind, with `ids`, `pending`, a retry loop in `flush` and a version guard in `load`. The lesson's steps 1 and 2 were rewritten around `progressStore`, `set` and `flush`. `groupLectures` lost its `subjectFallback` flag, a module holding one subject no longer repeats its own row, and a module row now has three tabs (Lectures, Progress, MCQs), the middle one from `js/module-progress.js`.
- **The numbers in the prose were recounted at `cee72f1`:** 402 still has 122 lectures in 7 subjects with no `module` field, 3 aliases, 2 of the 7 subjects with branches; 402's grid is still 9:00-17:00 and 301's is still 11:00-20:00 for lectures.
- **The videos stay as they are**, both recorded against `f35001b`, and each page carries the same one-line closing note lesson 6 has, with the two differences a reader would otherwise trip over.
- **The branch is `candidate/lessons-4-5-recut-14dec`**, off the lesson site's main at `a52bf41` (the lesson-6 merge), carrying the two entries and this file only. Merged to main at `5f18c24` on 14 Dec.
- **Checked at 390 px**: both pages render with nine and eleven code blocks, no horizontal overflow of the page, and the long excerpt lines wrap inside the figure the way the narrow-width rule in `coding.css` intends.

## Lesson 7, where it stands (15 Dec)

- **The text is written against rxflow `cee72f1` and re-checked at `f776a60`**, on `candidate/lesson-7-15dec` built on the lesson site's main at 5f18c24. It teaches `js/practice.js` (276 lines) and `js/module-practice.js` (432 lines): `renderQuestion`'s card, the reveal and its session rules, written questions, the duplicate-option repair, the lecture dialog with its iframe and history entry, the saved answers and their legacy key, the set grouping, mixed practice and its hashed key, the chunked feed, and the summary.
- **Twenty excerpts, every one cut by line number** with an assertion on the range. All twenty still match at `f776a60`: `practice.js` did not change in that update, and the two lines that did change in `module-practice.js` fall outside every excerpt.
- **The numbers come from the banks, recounted at `f776a60` and unchanged:** 7,701 questions across ten semesters, with 101, 102, 201 and 202 carrying 2,043, 1,253, 1,720 and 1,004; three semesters have no bank at all and 402 holds three questions. 78 questions are written answers, 754 carry a citation, 1,937 carry an exam badge, 3,002 carry an importance, and 49 have no correct answer and are scored as unscored.
- **The duplicate-option guard is insurance, and the lesson says so.** No question in any semester has two options that read the same, so `withUniqueOptions` does nothing on a normal page load.
- **No video yet, and the page says so at the top:** one line at the head of the lesson says the video is coming and will be added to this same page. The narration script is at `/downloads/lesson7-script-ar.json` (10 sections, 59 entries, 1,048 words, `ar-EG`). When a video exists, add the `video` field and drop the top line.

## Lesson 8, where it stands (16 Dec)

- **The text is written against rxflow `f776a60` and re-checked at `1f18635`**, on `candidate/lesson-8-16dec` built on the lesson site's main at 4493cdd (the lesson-7 release). It teaches `js/search.js` (461 lines), which main picked as the largest uncovered file: the `SEARCH` state object, `loadSearchIndex`, prefix lookup as a range in the sorted term list, BM25 for lectures with the 1.8 title boost, the cheaper ranking for questions, `scoreBlock` and `bestBlock` and the snippet builder, where a result links, and the debounced, cancellable interaction.
- **Fourteen excerpts, every one cut by line number** with an assertion on the range. All fourteen still match at `1f18635`: the 16 Dec update touched landing, news, module-progress and semester-navigation, and left `js/search.js` and the index files alone.
- **The numbers come from the indexes, counted at `f776a60`:** ten index files, 217,679 distinct terms, 973,529 postings, all 1,564 lectures, 7,880 question ids, 10.3 MB in total, from 502's 153 KB to 101's 1.45 MB. The index files did not change in the 16 Dec update. `js/search.js` is loaded by seven pages because the box is in the header.
- **No video yet, and the page says so at the top**, the same one line lesson 7 carries.
- **The lesson leans on two neighbours it does not teach:** `scripts/build-search-index.mjs` (218 lines, including the glyph learning) and the helpers in `js/content-utils.js` (`searchWords`, `escapeRegExp`, `searchText`).

## Lesson 9, where it stands (16 Dec)

- **The text is written against rxflow `1f18635`**, on `candidate/lesson-9-17dec` built on the lesson site's main at d83201c (the lesson-8 release). It teaches `js/mcq-sets.js` (370 lines), the largest file left uncovered and the one lesson 7 pointed at: the kind tables and their order, `setCleanName`, the Arabic normalisation and phrase table, `setKindOf`'s policy order, the noise rules and `setEnglishTopic`, `readSetName` with its override and fallbacks, `describeQuestionSet`'s row key, and `compareSets`.
- **Fourteen excerpts, every one cut by line number** with an assertion on the range, and all fourteen verified against `1f18635` after the entry was generated.
- **The numbers come from running the file against the banks**, not from guessing: 7,701 questions collapse to 144 distinct row keys, split 2,292 practice, 1,753 past, 1,359 training, 1,353 high-yield, 941 bank and 3 other; 2,353 questions carry a subtopic and 7,698 carry a source file.
- **No video yet, and the page says so at the top**, the same one line lessons 7 and 8 carry.

## Lesson 10, where it stands (17 Dec)

- **The text is written against rxflow `a629546`**, on `candidate/lesson-10-18dec` built on the lesson site's main at c6ffb67 (the lesson-9 release). It teaches `js/content-utils.js` (101 lines), the shared text layer the other lessons kept pointing at: the stopword set, the five skip patterns, the word pattern and its three alphabets, `questionKey` and its FNV-1a hash, `searchWords` and the global-regex `lastIndex` reset, `blockText`'s field list, `escapeRegExp`, `searchText`'s two skipped block types and its glyph map, and `resolvePlacements` with the option-id remap.
- **Eleven excerpts, every one cut by line number** with an assertion on both ends of the range, and all eleven verified against `a629546` after the entry was generated.
- **The numbers come from running the file and grepping the repo**: 77 stopwords, 5 skip patterns, 3,708 slide markers (all of them under content/402), 13 placements sharing a question (2 in 102, 11 in 201, all 11 of those with an optionOrder), a real bank question hashing to `qacfc2ab8`, and 7 of the site's 17 pages loading the file.
- **No video yet, and the page says so at the top**, the same one line lessons 7, 8 and 9 carry.

## Things that are easy to get wrong

- Studio saves new uploads as **private**; switch to **unlisted** before saving.
- Set the video's own title before saving, because the embed card shows it.
- A lesson's date is the date it publishes, not the date it is built.
- The `video` field is added to the lesson entry only when the video is actually up.
