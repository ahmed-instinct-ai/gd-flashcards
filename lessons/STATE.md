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
| 4 | 12 Dec 2026 | schedule.js: how a list of classes becomes a week of blocks | the grid (constants, timeToMinutes, getCalendarRange, getVisibleEntries, getDayLayout lanes, createEvent, displaySchedule) plus the news list page and its request counter | text committed on `coding/lesson-4` at `de01546`; video not recorded, waiting on the eleven voice clips |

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

## Things that are easy to get wrong

- Studio saves new uploads as **private**; switch to **unlisted** before saving.
- Set the video's own title before saving, because the embed card shows it.
- A lesson's date is the date it publishes, not the date it is built.
- The `video` field is added to the lesson entry only when the video is actually up.
