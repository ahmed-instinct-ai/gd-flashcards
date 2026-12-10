# Lesson 4 narration: schedule.js, the grid and the news list

Eleven segments, matching the eleven sections of the lesson text. Each segment is one voice clip, `s01.wav` to `s11.wav`, and the same words are burned in as captions: one sentence per caption card, exactly as written here, no paraphrase.

The lengths below are measured from the words at the calm teaching pace of lessons 2 and 3 (2.7 words a second). Clips come back two to five seconds longer than the target, so record the visuals to the clip that arrives rather than the number below; the caption timings are taken from the clip, never from this file.

| Clip | Covers | Words | Voice at 2.7 words a second |
| --- | --- | --- | --- |
| s01 | the hook: four values become rectangles | 64 | 24 s |
| s02 | the three constants | 61 | 23 s |
| s03 | timeToMinutes | 60 | 22 s |
| s04 | getCalendarRange | 65 | 24 s |
| s05 | getVisibleEntries | 62 | 23 s |
| s06 | getDayLayout and the lanes | 73 | 27 s |
| s07 | createEvent: minutes become pixels | 56 | 21 s |
| s08 | displaySchedule: the grid and the click | 63 | 23 s |
| s09 | the news list, without the maths | 54 | 20 s |
| s10 | the request counter | 65 | 24 s |
| s11 | close: two pages, one pattern | 63 | 23 s |

Total 686 words, about 4 minutes 15 seconds of voice.

## s01
This is the timetable, and nothing on it was typed by hand. Every block began as four values in a data file: a day, a start time, an end time and a room. js/schedule.js turns those four values into rectangles, in under three hundred lines. By the end, you will be able to point at any block and say which line put it there.

Visual: the live timetable, then a slow zoom on one block while the four values appear beside it.

## s02
Three numbers decide everything, before any drawing happens. Seven days, in the order this university runs its week, Saturday first. Three quarters of a pixel for every minute. A sixty-four pixel strip for the hour labels, and a hundred and twenty-eight pixels as the narrowest a day may get. Nothing else in the file holds a pixel value of its own.

Visual: the constants block from the lesson, each line highlighting as it is named, then the same grid at two different `pixelsPerMinute` values.

## s03
Every time in the data is a string: eleven colon zero zero. The grid cannot add strings, so this is the first thing that happens to any entry. Split on the colon, turn both halves into numbers, and return hours times sixty, plus minutes. Eleven o'clock becomes six hundred and sixty, and every later calculation works in minutes from midnight.

Visual: the four lines of `timeToMinutes`, then an animated diagram: "11:00" sliding along a ruler to the 660 mark.

## s04
The grid does not run from midnight to midnight. It runs from the first class of the day to the last, snapped outwards to whole hours. A first class at half past eight makes the grid start at eight. A last class ending at twenty past three makes it end at four. And with no entries at all, it falls back to nine until six.

Visual: two semesters' timetables side by side, with the top and bottom hour lines marked; then an empty one showing the fallback.

## s05
Before anything is laid out, one filter decides what gets drawn. The entry has to be the kind you are looking at, lecture or practical. And it has to be in the group you selected, unless it is marked common, which every group sees. Two rules, in one place, so the rest of the file never has to think about them again.

Visual: the filter in code, then the live page switching between Lectures and Practicals, with the common classes staying put.

## s06
Here is the problem the timetable has and the news page does not: two classes can happen at once. This function walks a day's classes in order and gives each one a lane, a narrow column inside the day. If a class starts while another is still running, it takes the next free lane. Two overlaps make two lanes, and the day's width is shared between them, so nothing hides underneath anything else.

Visual: an animated diagram, three blocks arriving one at a time into a day column and separating into lanes; then the real page with a clashing pair.

## s07
Now minutes become pixels. The top of a block is its start, minus the top of the grid, times three quarters of a pixel per minute. The height is its length in minutes, times the same number. One hour is forty-five pixels tall. Change the constant, and every block on the page grows or shrinks together.

Visual: the arithmetic on screen over a real block, then the same grid at 1 pixel per minute.

## s08
The last piece sets the grid itself: one width for the whole calendar, one list of column widths, one height, one hour height, all as CSS variables. The blocks position themselves inside it. And a click on any block fills the dialog with the same four values the block was drawn from, which is why the dialog can never disagree with the block.

Visual: the four `setProperty` lines, then the live grid, then a click opening the dialog with the day, time and room.

## s09
The timetable is a grid, so it needs the pixel maths. Not every page does. The news page reads a list and stacks it, in fifty-nine lines. Clear the container, loop over the articles, build one element per article: a heading, a date, a paragraph. No coordinates, no lanes. The browser does the stacking.

Visual: `displayNews` from the lesson, then the live news page with its articles.

## s10
But it has one thing the timetable does not, and it is worth carrying to any page that fetches. Change the semester twice quickly, and two loads are in the air at once. Each call takes a number, and when its answer arrives it checks the number is still the current one. The slow, older answer is thrown away instead of overwriting the new list.

Visual: the request counter lines, then the live page with the semester switched twice quickly; the stale response visibly discarded.

## s11
Two pages, one pattern. The schedule turns data into pixels. The news page turns data into a list. Both start by asking the loader for the semester, and both finish by writing into an element that was already on the page. Once you can see that, a page you have never read is mostly a question of which of the two it is.

Visual: the two files side by side, the loader call and the final write highlighted in each.
