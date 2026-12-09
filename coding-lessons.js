// Coding lessons: one entry per lesson, in the order they were taught.
// A lesson is a list of blocks. Block types:
//   { type: 'p', text }                          a paragraph
//   { type: 'h', text }                          a heading
//   { type: 'code', file, lines: [...] }         a code excerpt, one array item per line
//   { type: 'img', src, alt, caption }           a screenshot of the site
//   { type: 'list', items: [{ term, text }] }    a small table of name -> job
//   { type: 'check', items: [...] }              a "you should be able to say" list
//   { type: 'note', text }                       a boxed aside
// A lesson may also carry a video: 'https://www.youtube.com/embed/<id>'.
// When it is set the reader draws a 16:9 player under the title, above the
// first block; leave it out and the lesson renders exactly as before.
// To add a lesson, copy the shape of lesson 1 and append it to this array.
// Nothing else in the site needs to change: the list page and the reader are
// both built from this file.

export const lessons = [
  {
    id: 'lesson-1',
    day: 1,
    date: '9 Dec 2026',
    title: 'How the 16 JS files work',
    tagline: 'Loader, data, render: the one pattern every page follows.',
    video: 'https://www.youtube.com/embed/sdQVSNOiymE',
    blocks: [
      {
        type: 'p',
        text: 'RxFlow has 3,577 files. Only 29 of them are written by hand: 16 JS files, 7 HTML pages, 3 CSS files and 3 build scripts, about 3,300 lines together. The other 3,471 files are content: lecture text, schedules, catalogues. They are generated in one repeated shape, so you learn the shape once and it covers all of them.',
      },
      {
        type: 'p',
        text: 'Today you do not need any syntax. You need the pattern. Every page in RxFlow does the same three things, in this order: a loader asks for a data file, the data file sets one global variable, a renderer turns that variable into the thing you see on screen. Learn it once on the Home page and the other pages read the same way.',
      },
      { type: 'h', text: 'The 16 JS files, one line each' },
      {
        type: 'list',
        items: [
          { term: 'page-utils.js', text: 'The toolbox. Loads other files, builds small buttons. Everything else uses it.' },
          { term: 'schedule-loader.js', text: 'Asks for the schedule data of one semester.' },
          { term: 'assignments-loader.js', text: 'Asks for the assignments data of one semester.' },
          { term: 'news-loader.js', text: 'Asks for the news data of one semester.' },
          { term: 'semester-navigation.js', text: 'Which semester is selected, the header, the night button, the bottom nav.' },
          { term: 'schedule.js', text: 'Draws the week grid on Home.' },
          { term: 'assignments.js', text: 'Draws the Assignments list under the grid.' },
          { term: 'news.js', text: 'Draws the News page.' },
          { term: 'library-catalog.js', text: 'Reads the lecture catalogue, and remembers which lectures you ticked.' },
          { term: 'library.js', text: 'Draws the Library: modules, lectures, progress.' },
          { term: 'lecture.js', text: 'Draws one lecture page.' },
          { term: 'practice.js', text: 'The question engine: shows a question, checks the answer.' },
          { term: 'module-practice.js', text: 'Practice for one module.' },
          { term: 'exam-practice.js', text: 'The MCQs tab: mixed practice across topics.' },
          { term: 'profile.js', text: 'Photo upload and crop, semester picker on the profile page.' },
          { term: 'landing.js', text: 'Sends old bookmarks to the right page.' },
        ],
      },
      { type: 'h', text: 'One rule before the code: order' },
      {
        type: 'p',
        text: 'home.html loads the files in a fixed order, and the browser runs them top to bottom. This is the bottom of home.html:',
      },
      {
        type: 'code',
        file: 'home.html',
        lines: [
          '<script src="js/page-utils.js"></script>',
          '<script src="js/semester-navigation.js"></script>',
          '<script src="js/schedule-loader.js"></script>',
          '<script src="js/assignments-loader.js"></script>',
          '<script src="js/assignments.js"></script>',
          '<script src="js/schedule.js"></script>',
        ],
      },
      {
        type: 'p',
        text: 'page-utils.js has to be first, because the functions loadScript() and createOptionButton() are defined inside it, and the four files after it call them. Move that one line down and the schedule never appears: the browser console says "loadScheduleData is not defined". Order is not style. It is the reason the page works.',
      },
      { type: 'h', text: 'Step 1: ask for the data' },
      {
        type: 'p',
        text: 'This is schedule-loader.js, the whole file. Nine lines of code. Read it once, then read the explanation under it.',
      },
      {
        type: 'code',
        file: 'js/schedule-loader.js',
        lines: [
          'async function loadScheduleData(semester) {',
          '  await loadScript(`content/${semester}/schedule.js`).catch(() => {',
          '    throw new Error(`Schedule data for Semester ${semester} could not be loaded.`);',
          '  });',
          '  if (window.scheduleData?.semester !== semester) {',
          '    throw new Error(`Schedule data for Semester ${semester} is invalid.`);',
          '  }',
          '  return window.scheduleData;',
          '}',
        ],
      },
      {
        type: 'p',
        text: 'Line 1: async means "this function takes time and will pause in the middle". The browser does not freeze while it waits.',
      },
      {
        type: 'p',
        text: 'Line 2: await loadScript(...) builds a script tag for content/402/schedule.js, adds it to the page, and waits until the browser has downloaded and run it. That is how a page asks for a file that was not in the HTML: it makes a new script tag at runtime.',
      },
      {
        type: 'p',
        text: 'Line 2 again: .catch(() => {...}) is what happens if the file is missing. Instead of a silent blank page, you get one readable sentence on screen.',
      },
      {
        type: 'p',
        text: 'Line 5: window.scheduleData?.semester !== semester is a check that the file we got really is for the semester we asked for. The ?. means "if window.scheduleData exists, read its semester; if it is undefined, stop here and do not crash". If the file answered 402 but the page asked for 301, the loader refuses it.',
      },
      { type: 'p', text: 'Line 8: hand the object back to whoever called the loader.' },
      {
        type: 'img',
        src: 'coding/img/01-loading.webp',
        alt: 'Home page while the schedule data is still loading',
        caption:
          'This is the moment the await is waiting. On a weak phone connection it lasts a second or two. The header and the panel are already there because they are plain HTML; the grid is empty because nothing has drawn it yet. That grey sentence is set by one line in schedule.js: scheduleStatus.textContent = `Loading Semester ${semester}…`.',
      },
      { type: 'h', text: 'Step 2: the data file is an object, not code' },
      {
        type: 'p',
        text: 'Here is the top of content/402/schedule.js. This is the file the loader just fetched.',
      },
      {
        type: 'code',
        file: 'content/402/schedule.js',
        lines: [
          'window.scheduleData = {',
          '  "semester": "402",',
          '  "lectureGroups": [],',
          '  "practicalGroups": ["A", "B"],',
          '  "practicalLabel": "Clinical rounds",',
          '  "entries": [',
          '    {',
          '      "kind": "lecture",',
          '      "day": "Saturday",',
          '      "start": "09:00",',
          '      "end": "09:55",',
          '      "subject": "Neurology",',
          '      "location": "Hall 116A SS"',
          '    },',
        ],
      },
      {
        type: 'p',
        text: 'No functions, no logic. One line of work: put an object on window.scheduleData. window means "visible to every script on this page", which is exactly why the loader can read it a moment later and hand it to schedule.js.',
      },
      {
        type: 'p',
        text: 'Each entry is one class: kind, day, start, end, subject, location. That is the whole data model of your timetable. 1,564 of the files in content/ follow the same idea with window.lectureData: content is data, and the code stays small because of it.',
      },
      { type: 'h', text: 'Step 3: the renderer turns time into pixels' },
      {
        type: 'p',
        text: 'schedule.js builds one button per class. This is the part of createEvent() that places it:',
      },
      {
        type: 'code',
        file: 'js/schedule.js (the constant, then two lines inside createEvent)',
        lines: [
          'const pixelsPerMinute = 0.75;',
          '',
          'event.style.top = `${(start - calendarStart) * pixelsPerMinute}px`;',
          'event.style.height = `${(end - start) * pixelsPerMinute}px`;',
          'title.textContent = entry.subject;',
        ],
      },
      {
        type: 'p',
        text: 'pixelsPerMinute = 0.75 is the whole trick. Time becomes height. Saturday 11:00 to 12:55 is 115 minutes, so the block is 115 x 0.75 = 86 pixels tall. The first class of the week starts at 09:00 and the grid starts at 09:00, so its top is 0.',
      },
      {
        type: 'p',
        text: 'calendarStart is not a fixed 09:00. getCalendarRange() takes the earliest start of the week, rounds it down to the hour, and uses that. Add a class at 08:00 to the data file and the whole grid shifts up by itself.',
      },
      {
        type: 'img',
        src: 'coding/img/02-schedule.webp',
        alt: 'Home page with the weekly schedule drawn',
        caption:
          'Every green block is one of those buttons, positioned by the two lines above. Saturday 09:00-09:55 Neurology sits at the 09:00 line and is 41 pixels tall; Surgery 11:00-12:55 is 86. The small gaps between blocks are the 5 minutes between classes that are already in the data. The classes are not in a table: they are absolutely positioned boxes on a time axis.',
      },
      { type: 'h', text: 'Step 4: the click opens the dialog' },
      { type: 'p', text: 'Still inside createEvent(), the last thing it does is listen for a click:' },
      {
        type: 'code',
        file: 'js/schedule.js',
        lines: [
          'event.addEventListener("click", () => {',
          '  eventTitle.textContent = entry.subject;',
          '  eventTime.textContent = `${entry.day}, ${entry.start}–${entry.end}`;',
          '  eventLocation.textContent = entry.location;',
          '  eventLocation.hidden = !entry.location;',
          '  eventDetails.showModal();',
          '});',
        ],
      },
      {
        type: 'p',
        text: 'addEventListener("click", ...) means "when this button is clicked, run this function". The function copies four values from the entry into the dialog, then showModal() displays it. The dialog itself is the <dialog id="schedule-event-details"> element at the bottom of home.html: plain HTML, no drawing needed.',
      },
      {
        type: 'img',
        src: 'coding/img/03-dialog.webp',
        alt: 'A class clicked, showing the details dialog',
        caption:
          'I clicked the Saturday 09:00 Neurology block. The title, the time and the location are the same four fields that were in the object in step 2. That is the full journey of one value: from a generated file, through the loader, into a button, into a dialog.',
      },
      { type: 'h', text: 'Step 5: the semester dropdown' },
      {
        type: 'p',
        text: 'The dropdown in the header is not special either. semester-navigation.js decides which semester the page opens with:',
      },
      {
        type: 'code',
        file: 'js/semester-navigation.js',
        lines: [
          'function getSelectedSemester() {',
          '  const params = new URLSearchParams(location.search);',
          '  const lectureId = params.get("id") ?? params.get("from");',
          '  const requestedSemester = params.get("semester") ?? lectureId?.split("-")[0];',
          '  if (isSupportedSemester(requestedSemester)) return requestedSemester;',
          '  try {',
          '    const preferred = localStorage.getItem("rxflow-semester");',
          '    if (isSupportedSemester(preferred)) return preferred;',
          '  } catch {',
          '    // Use the default semester.',
          '  }',
          '  return defaultSemester;',
          '}',
        ],
      },
      {
        type: 'p',
        text: 'Read it as three questions in order. Is the semester in the address bar (?semester=301)? If not, is there one saved on this device from last time (localStorage)? If not, use the default, which is 402.',
      },
      {
        type: 'p',
        text: 'Then openSemester(semester) does the rest: it sets the heading, writes the semester into the address bar with history.replaceState so a refresh keeps it, and calls loadScheduleData(semester). Same loader as step 1, different folder.',
      },
      {
        type: 'img',
        src: 'coding/img/04-semester301.webp',
        alt: 'The same page after switching the semester dropdown to 301',
        caption:
          'I picked 301 in the dropdown. The heading changed, the address became ?semester=301, and the grid is a different timetable because the loader fetched content/301/schedule.js instead of content/402/schedule.js. One function, one folder name.',
      },
      { type: 'h', text: 'Step 6: night mode is one attribute' },
      {
        type: 'code',
        file: 'js/semester-navigation.js',
        lines: [
          'function setNightMode(enabled) {',
          '  document.documentElement.dataset.theme = enabled ? "night" : "paper";',
          '  try {',
          '    localStorage.setItem("rxflow-night-mode", JSON.stringify(enabled));',
          '  } catch {',
          '    // Theme still applies when storage is unavailable.',
          '  }',
        ],
      },
      {
        type: 'p',
        text: 'dataset.theme writes one attribute on the <html> element: data-theme="night". That is all the JS does. Every colour in css/rxflow.css is a variable, and the night rules swap the values of those variables. Not one element is restyled by hand, which is why the whole site flips at once.',
      },
      {
        type: 'img',
        src: 'coding/img/05-night.webp',
        alt: 'The same schedule in night mode',
        caption:
          'Same HTML, same JS, same data. One attribute changed on the html element and CSS did the rest. This is the cleanest example in your project of the line between the three languages: HTML is structure, CSS is looks, JS is behaviour.',
      },
      { type: 'h', text: 'What you should be able to say after today' },
      {
        type: 'check',
        items: [
          'Every page follows loader → data file → renderer, and I can name the three files for the Home page.',
          'The order of the script tags matters, because each file uses functions defined in the file above it.',
          'A content file is data on window, not code. The renderer is the only thing that draws.',
          'A class block is a button placed with top and height in pixels, from the times in the data.',
        ],
      },
      {
        type: 'p',
        text: 'Tomorrow: page-utils.js line by line. loadScript(), promises, and what async and await really do: the ten lines every other file stands on.',
      },
      {
        type: 'note',
        text: 'The screenshots are from main at 62a64c4, the same code you have on your machine. The loading screen was taken with the data file served slowly on purpose, the way it behaves on a weak connection; the site itself was not changed for it.',
      },
    ],
  },
];
