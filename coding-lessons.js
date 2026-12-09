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
    video: 'https://www.youtube.com/embed/luFmCM3RO5I',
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
{
  "id": "lesson-2",
  "day": 2,
  "date": "10 Dec 2026",
  "title": "Google login, built step by step",
  "tagline": "Tables, Google, session, guard: the login layer RxFlow does not have yet.",
  "video": "https://www.youtube.com/embed/Bh7AGjt-Lxo",
  "blocks": [
    {
      "type": "p",
      "text": "Today you add something RxFlow does not have at all: a login. Not a button that looks like one. The whole layer, because a button on its own would do nothing: a database that remembers who someone is, a Google app that vouches for them, a session the browser keeps, and a page that decides what a signed-out visitor may see."
    },
    {
      "type": "p",
      "text": "It is six new files and thirteen that change. Work through it in the order below and each step has something to check before the next one; jump around and you will be looking at a blank page wondering which of the five moving parts is missing."
    },
    {
      "type": "h",
      "text": "The words you need, once each"
    },
    {
      "type": "list",
      "items": [
        {
          "term": "OAuth",
          "text": "the Sign in with Google handshake. Your site never sees a password: Google confirms who the person is and hands your site a token."
        },
        {
          "term": "Client ID and client secret",
          "text": "the two strings Google issues for your app. The ID is public. The secret never goes in your JavaScript."
        },
        {
          "term": "Redirect URI",
          "text": "the exact address Google sends the person back to. It must match character for character or Google refuses."
        },
        {
          "term": "Session",
          "text": "the signed-in state kept in the browser. The token inside it is what proves it."
        },
        {
          "term": "Anon key",
          "text": "Supabase's public key. Safe in the browser, because the database rules, not the key, decide what happens."
        },
        {
          "term": "RLS (row level security)",
          "text": "a rule on a table saying which rows a signed-in person may read or write. Enforced by the database, not by your page."
        },
        {
          "term": "Upsert",
          "text": "insert, or update if the row is already there. A trigger is a function the database runs by itself when something happens."
        }
      ]
    },
    {
      "type": "note",
      "text": "Three decisions change the build, so they are fixed here: a signed-out visitor cannot open home.html and study (every page except the landing, the callback and onboarding sends them back); the semester lives on the account, with a copy in localStorage so pages can read it instantly; and the ticks already saved in his browser are copied into the account once, on first login. Section 6 of the document says what changes if he answers any of them differently."
    },
    {
      "type": "h",
      "text": "Step 1. The tables, before any code"
    },
    {
      "type": "p",
      "text": "Everything else depends on these existing, so they come first. Supabase dashboard, SQL Editor, paste, Run. Create the tables, then the function, then the policies, in that order."
    },
    {
      "type": "p",
      "text": "The profile table holds what Google does not know about him:"
    },
    {
      "type": "code",
      "file": "SQL, profiles",
      "lines": [
        "create table public.profiles (",
        "  id uuid primary key references auth.users (id) on delete cascade,",
        "  full_name text,",
        "  avatar_url text,",
        "  semester text check (semester in (",
      "    '101','102','201','202','301','302','401','402','501','502'",
      "  )),",
        "  migrated_at timestamptz,",
        "  created_at timestamptz not null default now(),",
        "  updated_at timestamptz not null default now()",
        ");"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "id",
          "text": "the same uuid as auth.users.id. That is the join between who Google says you are and your own data. on delete cascade means deleting the user deletes the profile."
        },
        {
          "term": "semester",
          "text": "null means he has not onboarded yet, which is exactly how the callback page decides where to send him next. The check list is the same ten values as websiteSemesters, so a typo like 42 is refused by the database instead of silently showing an empty timetable."
        },
        {
          "term": "migrated_at",
          "text": "when his old browser ticks were copied in. Null means not yet, so the copy runs once per account."
        }
      ]
    },
    {
      "type": "p",
      "text": "Then the two progress tables. Same shape, one for lectures and one for assignments:"
    },
    {
      "type": "code",
      "file": "SQL, lecture_progress and assignment_progress",
      "lines": [
        "create table public.lecture_progress (",
        "  user_id uuid not null references auth.users (id) on delete cascade,",
        "  lecture_id text not null,",
        "  semester text not null,",
        "  completed_at timestamptz not null default now(),",
        "  primary key (user_id, lecture_id)",
        ");",
        "",
        "create table public.assignment_progress (",
        "  user_id uuid not null references auth.users (id) on delete cascade,",
        "  assignment_id text not null,",
        "  semester text not null,",
        "  completed_at timestamptz not null default now(),",
        "  primary key (user_id, assignment_id)",
        ");"
      ]
    },
    {
      "type": "p",
      "text": "The ids are the ones your content files already use (402-gyn-bleeding-early-pregnancy), so nothing has to be renumbered. The primary key is what makes a second tick harmless: the same person cannot have two rows for one lecture, so the upsert later can run as often as it likes."
    },
    {
      "type": "h",
      "text": "Step 2. The row that must exist the moment he signs up"
    },
    {
      "type": "p",
      "text": "The first time someone signs in, Supabase writes a row in its own auth.users table. You do not own that table and should not touch it. But you want a profile row waiting the moment that happens, not on the next page load, so the database does it itself:"
    },
    {
      "type": "code",
      "file": "SQL, trigger",
      "lines": [
        "create function public.handle_new_user()",
        "returns trigger",
        "language plpgsql",
        "security definer set search_path = public",
        "as $$",
        "begin",
        "  insert into public.profiles (id, full_name, avatar_url)",
        "  values (",
        "    new.id,",
        "    new.raw_user_meta_data->>'full_name',",
        "    new.raw_user_meta_data->>'avatar_url'",
        "  )",
        "  on conflict (id) do nothing;",
        "  return new;",
        "end;",
        "$$;",
        "",
        "create trigger on_auth_user_created",
        "  after insert on auth.users",
        "  for each row execute function public.handle_new_user();"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "after insert on auth.users",
          "text": "runs by itself the moment the user is created, which is step 6 of the sign-in flow."
        },
        {
          "term": "security definer",
          "text": "runs with the rights of the function's owner, because the person signing up has no rights on your tables yet."
        },
        {
          "term": "->>",
          "text": "pulls a text field out of the JSON Google sent. Without the second arrow you get the JSON value, not the string."
        }
      ]
    },
    {
      "type": "p",
      "text": "The function in Step 7 is the backup for anyone who signed up before this trigger existed: if the row is missing when a page asks, the page builds it from the Google data it already has."
    },
    {
      "type": "h",
      "text": "Step 3. The rules that stop one student reading another's"
    },
    {
      "type": "p",
      "text": "Your anon key is in the JavaScript, so anyone can copy it. What they cannot do is act as someone else: every request carries the signed-in person's token, and inside the database auth.uid() returns the id from that token. RLS compares the two, per row, on every query."
    },
    {
      "type": "code",
      "file": "SQL, policies",
      "lines": [
        "alter table public.profiles enable row level security;",
        "alter table public.lecture_progress enable row level security;",
        "alter table public.assignment_progress enable row level security;",
        "",
        "create policy \"read own profile\" on public.profiles",
        "  for select using (auth.uid() = id);",
        "create policy \"insert own profile\" on public.profiles",
        "  for insert with check (auth.uid() = id);",
        "create policy \"update own profile\" on public.profiles",
        "  for update using (auth.uid() = id) with check (auth.uid() = id);",
        "",
        "create policy \"read own lectures\" on public.lecture_progress",
        "  for select using (auth.uid() = user_id);",
        "create policy \"write own lectures\" on public.lecture_progress",
        "  for insert with check (auth.uid() = user_id);",
        "create policy \"delete own lectures\" on public.lecture_progress",
        "  for delete using (auth.uid() = user_id);"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "enable row level security",
          "text": "on its own means nobody, no exceptions. The policies are the exceptions you open."
        },
        {
          "term": "using",
          "text": "decides which rows he may see or touch. with check decides what he may write."
        },
        {
          "term": "Why both on an update",
          "text": "with using alone he could take a row of his and rewrite user_id to someone else's. with check stops that."
        },
        {
          "term": "Signed out",
          "text": "auth.uid() is null, so every policy fails and every table returns nothing. That is what makes the public key harmless."
        }
      ]
    },
    {
      "type": "p",
      "text": "Write the same four policies for assignment_progress, swapping lecture for assignment. Then put the whole thing in supabase/schema.sql in the repo, so the setup can be rebuilt instead of remembered."
    },
    {
      "type": "h",
      "text": "Step 4. The Google side: two screens, one exact string"
    },
    {
      "type": "p",
      "text": "console.cloud.google.com, create a project. OAuth consent screen: User type External, app name RxFlow, your support email, and the three scopes openid, email and profile. Those are classed non-sensitive, so no Google review is needed. While Publishing status is Testing only the accounts you list as test users can sign in, up to a hundred, so add your own Gmail first or you will lock yourself out."
    },
    {
      "type": "p",
      "text": "Then Credentials, Create credentials, OAuth client ID, type Web application. One field matters:"
    },
    {
      "type": "code",
      "file": "Authorized redirect URI",
      "lines": [
        "https://<your-project-ref>.supabase.co/auth/v1/callback"
      ]
    },
    {
      "type": "note",
      "text": "That is Supabase's address, not your page's, because Google sends the answer to Supabase, not to you. It must match exactly: https, no port, no trailing slash, the same project ref as your Supabase URL. One character off and Google stops you with redirect_uri_mismatch."
    },
    {
      "type": "h",
      "text": "Step 5. Tell Supabase who it is talking to"
    },
    {
      "type": "p",
      "text": "Authentication, Providers, Google: enable it and paste the client ID and the client secret from Step 4. Those two live in Supabase and nowhere else, because Supabase is the side that talks to Google with the secret."
    },
    {
      "type": "p",
      "text": "Then Authentication, URL Configuration: Site URL is the address the site is served from, and Additional Redirect URLs needs the callback page itself:"
    },
    {
      "type": "code",
      "file": "Additional Redirect URLs",
      "lines": [
        "https://<your-site>/auth-callback.html",
        "http://localhost:8000/auth-callback.html"
      ]
    },
    {
      "type": "note",
      "text": "If redirectTo is not in that list, Supabase quietly ignores it and drops him on the Site URL instead. That is the bug that looks like login worked but I ended up on the landing page."
    },
    {
      "type": "h",
      "text": "Step 6. One client, in one file"
    },
    {
      "type": "p",
      "text": "Every Supabase call in the site goes through one object, so the project URL and the anon key exist in exactly one place."
    },
    {
      "type": "code",
      "file": "js/supabase-client.js (new)",
      "lines": [
        "// One Supabase client for the whole site.",
        "// The anon key is meant to be public: the row level security rules in the",
        "// database decide what a signed-in person may read and write, not this key.",
        "",
        "const SUPABASE_URL = \"https://YOUR-PROJECT-REF.supabase.co\";",
        "const SUPABASE_ANON_KEY = \"YOUR-ANON-KEY\";",
        "",
        "const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);"
      ]
    },
    {
      "type": "p",
      "text": "Line 8 does more than build an object: createClient also watches the address bar for a session, keeps the token fresh in the background, and reads the one Supabase hands back on the callback page. None of that is code you write."
    },
    {
      "type": "p",
      "text": "Script order on every page that needs a session, and it is the same lesson as day one: the library first, then the client, then auth, then everything else."
    },
    {
      "type": "code",
      "file": "every study page",
      "lines": [
        "<script src=\"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js\"></script>",
        "<script src=\"js/supabase-client.js\"></script>",
        "<script src=\"js/auth.js\"></script>",
        "<script src=\"js/page-utils.js\"></script>",
        "<script src=\"js/semester-navigation.js\"></script>",
        "<!-- then the page's own scripts, as today -->"
      ]
    },
    {
      "type": "h",
      "text": "Step 7. auth.js: who is signed in, and may they be here"
    },
    {
      "type": "p",
      "text": "This is the file every page waits on. It answers two questions once, at load, and then never again: is there a session, and what does this person's profile say."
    },
    {
      "type": "code",
      "file": "js/auth.js (new)",
      "lines": [
        "const SEMESTER_CACHE_KEY = \"rxflow-semester\";",
        "const PUBLIC_PAGES = [\"index.html\", \"auth-callback.html\", \"onboarding.html\"];",
        "",
        "let rxSession = null;   // the Supabase session, or null",
        "let rxProfile = null;   // { id, semester, full_name, avatar_url, migrated_at }, or null",
        "",
        "// One promise every page can wait on: \"the session check has finished\".",
        "const rxAuthReady = start();",
        "",
        "async function start() {",
        "  const { data } = await supabaseClient.auth.getSession();",
        "  rxSession = data.session ?? null;",
        "  if (rxSession) {",
        "    rxProfile = await loadProfile(rxSession.user.id);",
        "    if (rxProfile?.semester) saveSemesterCache(rxProfile.semester);",
        "  }",
        "  guardPage();",
        "}"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "rxAuthReady",
          "text": "the promise of the check having finished. It starts as the file loads, so a page can await it instead of guessing when the session is ready. Every page below begins with rxAuthReady.then(...)."
        },
        {
          "term": "getSession()",
          "text": "reads the stored session without contacting Google, and refreshes the token if it is close to expiring."
        },
        {
          "term": "?? null",
          "text": "turns undefined into null so the rest of the file only ever tests one thing."
        },
        {
          "term": "saveSemesterCache",
          "text": "keeps the semester in localStorage, which is what lets the existing synchronous code in getSelectedSemester() keep working unchanged."
        }
      ]
    },
    {
      "type": "p",
      "text": "Then the door policy, which is decision A in one function:"
    },
    {
      "type": "code",
      "file": "js/auth.js",
      "lines": [
        "function guardPage() {",
        "  const page = location.pathname.split(\"/\").pop() || \"index.html\";",
        "  if (PUBLIC_PAGES.includes(page)) return;",
        "  if (!rxSession) location.replace(\"index.html\");",
        "}"
      ]
    },
    {
      "type": "p",
      "text": "location.replace, not location.href, so the back button does not bounce him in and out of a page he cannot see."
    },
    {
      "type": "p",
      "text": "Reading the profile, with the safety net for anyone whose row is missing:"
    },
    {
      "type": "code",
      "file": "js/auth.js",
      "lines": [
        "async function loadProfile(userId) {",
        "  const { data, error } = await supabaseClient",
        "    .from(\"profiles\")",
        "    .select(\"id, semester, full_name, avatar_url, migrated_at\")",
        "    .eq(\"id\", userId)",
        "    .maybeSingle();",
        "  if (error) {",
        "    console.warn(\"Could not read the profile:\", error.message);",
        "    return null;",
        "  }",
        "  return data ?? (await createProfileFromGoogle());",
        "}",
        "",
        "async function createProfileFromGoogle() {",
        "  const user = rxSession.user;",
        "  const row = {",
        "    id: user.id,",
        "    full_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? \"\",",
        "    avatar_url: user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? \"\",",
        "  };",
        "  const { data, error } = await supabaseClient.from(\"profiles\").upsert(row).select().maybeSingle();",
        "  if (error) {",
        "    console.warn(\"Could not create the profile:\", error.message);",
        "    return null;",
        "  }",
        "  return data;",
        "}"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "maybeSingle()",
          "text": "one row or nothing, and not an error when there is no row. Exactly right for a table with one row per person."
        },
        {
          "term": "{ data, error }",
          "text": "every Supabase call returns both and never throws. Checking error is the whole of the error handling."
        },
        {
          "term": "data ?? create",
          "text": "if the row came back use it, if it was null build it. The Google name and photo live in user_metadata under different keys per provider, so both spellings are tried."
        }
      ]
    },
    {
      "type": "p",
      "text": "Starting the sign-in, and the two writes the rest of the site needs:"
    },
    {
      "type": "code",
      "file": "js/auth.js",
      "lines": [
        "async function signInWithGoogle() {",
        "  const { error } = await supabaseClient.auth.signInWithOAuth({",
        "    provider: \"google\",",
        "    options: { redirectTo: new URL(\"auth-callback.html\", location.href).href },",
        "  });",
        "  if (error) alert(\"Google sign-in could not start: \" + error.message);",
        "}",
        "",
        "async function setSemester(value) {",
        "  if (!rxSession) return false;",
        "  const { error } = await supabaseClient",
        "    .from(\"profiles\")",
        "    .update({ semester: value, updated_at: new Date().toISOString() })",
        "    .eq(\"id\", rxSession.user.id);",
        "  if (error) {",
        "    console.warn(\"Could not save the semester:\", error.message);",
        "    return false;",
        "  }",
        "  rxProfile = { ...rxProfile, semester: value };",
        "  saveSemesterCache(value);",
        "  return true;",
        "}"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "signInWithGoogle",
          "text": "navigates the browser away, so it only returns an error if the request could not even be built."
        },
        {
          "term": "redirectTo",
          "text": "built from the current page, so the same code works on github.io/new-web/ and on a domain later. It also has to be in Supabase's list from Step 5."
        },
        {
          "term": "setSemester",
          "text": "an update needs a where, and RLS refuses it if the row is not his. updated_at is set here rather than by a trigger, one less thing to build."
        }
      ]
    },
    {
      "type": "h",
      "text": "Step 8. The button on the landing page"
    },
    {
      "type": "p",
      "text": "Today line 26 of index.html is a plain link to home.html. It becomes a button with no destination of its own, because JavaScript decides where he goes:"
    },
    {
      "type": "code",
      "file": "index.html",
      "lines": [
        "<!-- was: <a class=\"premium-cta\" href=\"home.html\">Find your flow</a> -->",
        "<button class=\"premium-cta\" type=\"button\" id=\"start-btn\">Find your flow</button>"
      ]
    },
    {
      "type": "p",
      "text": "js/landing.js becomes nine lines. Signed in with a semester, straight in. Not signed in, leave the page alone and let the button start Google. The old redirect for bookmarked index.html?semester=402 goes, because the semester now comes from the account."
    },
    {
      "type": "code",
      "file": "js/landing.js (rewritten)",
      "lines": [
        "rxAuthReady.then(() => {",
        "  if (!rxSession) return;",
        "  if (rxProfile?.semester) location.replace(`home.html?semester=${rxProfile.semester}`);",
        "  else location.replace(\"onboarding.html\");",
        "});",
        "",
        "document.getElementById(\"start-btn\").addEventListener(\"click\", () => void signInWithGoogle());"
      ]
    },
    {
      "type": "h",
      "text": "Step 9. The page that finishes the handshake"
    },
    {
      "type": "p",
      "text": "Supabase sends him back to auth-callback.html with the session in the address fragment, the part after the #. Servers never see a fragment, only the browser, which is why the session arrives somewhere only your page can read it. The Supabase library picks it up by itself; the page just has to decide where he goes next."
    },
    {
      "type": "code",
      "file": "auth-callback.html (new)",
      "lines": [
        "<!doctype html>",
        "<html lang=\"en\">",
        "  <head>",
        "    <meta charset=\"utf-8\">",
        "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
        "    <title>Signing in | RxFlow</title>",
        "    <link rel=\"stylesheet\" href=\"css/landing.css\">",
        "  </head>",
        "  <body class=\"landing\">",
        "    <main class=\"premium-hero\">",
        "      <div class=\"premium-copy\">",
        "        <h1>Signing you in…</h1>",
        "        <p id=\"callback-status\" class=\"hero-description\">One moment.</p>",
        "      </div>",
        "    </main>",
        "    <script src=\"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js\"></script>",
        "    <script src=\"js/supabase-client.js\"></script>",
        "    <script src=\"js/auth.js\"></script>",
        "    <script>",
        "      rxAuthReady.then(routeAfterSignIn);",
        "      setTimeout(() => { if (!rxSession) routeAfterSignIn(); }, 8000);",
        "    </script>",
        "  </body>",
        "</html>"
      ]
    },
    {
      "type": "code",
      "file": "js/auth.js",
      "lines": [
        "function routeAfterSignIn() {",
        "  const status = document.getElementById(\"callback-status\");",
        "  if (!rxSession) {",
        "    if (status) status.textContent = \"Sign-in did not complete. Go back and try again.\";",
        "    return;",
        "  }",
        "  mergeLocalProgress().then(() => {",
        "    if (rxProfile?.semester) location.replace(`home.html?semester=${rxProfile.semester}`);",
        "    else location.replace(\"onboarding.html\");",
        "  });",
        "}"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "The 8 second timeout",
          "text": "the case where there is no session at all, for instance he pressed Cancel on Google. Without it the page sits on One moment. forever."
        },
        {
          "term": "A message, not a blank page",
          "text": "if the session never arrives he is told, instead of staring at a spinner."
        },
        {
          "term": "mergeLocalProgress before routing",
          "text": "so onboarding and Home both open with his old ticks already in the account."
        }
      ]
    },
    {
      "type": "h",
      "text": "Step 10. Ask the semester once"
    },
    {
      "type": "p",
      "text": "First login only. The page is public, so a signed-out person who types the address is sent to the landing page instead of seeing a form that cannot work; someone who already chose is sent on rather than asked again."
    },
    {
      "type": "code",
      "file": "js/onboarding.js (new)",
      "lines": [
        "rxAuthReady.then(() => {",
        "  if (!rxSession) {",
        "    location.replace(\"index.html\");",
        "    return;",
        "  }",
        "  if (rxProfile?.semester) {",
        "    location.replace(`home.html?semester=${rxProfile.semester}`);",
        "    return;",
        "  }",
        "  renderChoices();",
        "});",
        "",
        "function renderChoices() {",
        "  const grid = document.getElementById(\"semester-choices\");",
        "  grid.replaceChildren();",
        "  for (const value of websiteSemesters) {",
        "    const button = document.createElement(\"button\");",
        "    button.type = \"button\";",
        "    button.className = \"semester-choice\";",
        "    button.textContent = value;",
        "    button.addEventListener(\"click\", () => void chooseSemester(value));",
        "    grid.append(button);",
        "  }",
        "}",
        "",
        "async function chooseSemester(value) {",
        "  const status = document.getElementById(\"onboarding-status\");",
        "  status.textContent = `Saving Semester ${value}…`;",
        "  const saved = await setSemester(value);",
        "  if (!saved) {",
        "    status.textContent = \"Could not save that. Try again.\";",
        "    return;",
        "  }",
        "  location.replace(`home.html?semester=${value}`);",
        "}"
      ]
    },
    {
      "type": "p",
      "text": "websiteSemesters comes from semester-navigation.js, which is safe to load here: initializeAppShell() returns early on a page with no .page-navigation."
    },
    {
      "type": "h",
      "text": "Step 11. One function decides which semester a page shows"
    },
    {
      "type": "p",
      "text": "getSelectedSemester() already existed; it gains one step in the middle. The order is the whole design: the address first, then the account, then the copy in localStorage, then 402."
    },
    {
      "type": "code",
      "file": "js/semester-navigation.js",
      "lines": [
        "function getSelectedSemester() {",
        "  const params = new URLSearchParams(location.search);",
        "  const lectureId = params.get(\"id\") ?? params.get(\"from\");",
        "  const requestedSemester = params.get(\"semester\") ?? lectureId?.split(\"-\")[0];",
        "  if (isSupportedSemester(requestedSemester)) return requestedSemester;",
        "",
        "  const accountSemester = rxProfile?.semester;",
        "  if (isSupportedSemester(accountSemester)) return accountSemester;",
        "",
        "  try {",
        "    const preferred = localStorage.getItem(\"rxflow-semester\");",
        "    if (isSupportedSemester(preferred)) return preferred;",
        "  } catch {",
        "    // Use the default semester.",
        "  }",
        "  return defaultSemester;",
        "}"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "Why the address stays first",
          "text": "a lecture link a friend sends (lecture.html?id=301-...) must still open that lecture, even for someone whose own semester is 402."
        },
        {
          "term": "Why the copy exists at all",
          "text": "so a semester changed on his phone reaches the laptop on the next page open. Not instantly, and that is fine."
        },
        {
          "term": "The payoff",
          "text": "schedule.js, library.js and news.js all call this function and none of them change. Every link gets the semester glued on by setNavigationSemester(), so Home, Library, News, a lecture page and the MCQs agree without a selector anywhere."
        }
      ]
    },
    {
      "type": "h",
      "text": "Step 12. The header label and the photo in the bottom bar"
    },
    {
      "type": "p",
      "text": "The select in the header goes, because nothing on the page changes the semester any more. In its place, a label:"
    },
    {
      "type": "code",
      "file": "js/semester-navigation.js",
      "lines": [
        "const semesterControls = header.querySelector(\".header-semester\");",
        "const semesterLabel = document.createElement(\"span\");",
        "semesterLabel.className = \"header-semester-label\";",
        "semesterLabel.textContent = `Semester ${getSelectedSemester()}`;",
        "semesterControls.append(semesterLabel);"
      ]
    },
    {
      "type": "p",
      "text": "Delete the same label and select from home.html (lines 19-20), library.html (17-18) and news.html (19-20). populateSemesterSelect() stays in the file, because onboarding and the profile dialog both use it."
    },
    {
      "type": "p",
      "text": "applyNavigationIcons() overwrites the profile link with a person icon. It needs one branch before that, so a signed-in person sees their Google photo instead:"
    },
    {
      "type": "code",
      "file": "js/semester-navigation.js",
      "lines": [
        "function applyNavigationIcons() {",
        "  for (const link of document.querySelectorAll(\".page-navigation a\")) {",
        "    const page = link.getAttribute(\"href\").split(\"?\")[0];",
        "    if (page === \"profile.html\" && rxProfile?.avatar_url) {",
        "      link.setAttribute(\"aria-label\", \"Profile\");",
        "      link.innerHTML = `<img class=\"nav-avatar\" src=\"${rxProfile.avatar_url}\" alt=\"\">`;",
        "      continue;",
        "    }",
        "    const icon = navigationIcons[page];",
        "    if (!icon) continue;",
        "    link.setAttribute(\"aria-label\", icon.label);",
        "    link.innerHTML = icon.svg;",
        "  }",
        "}"
      ]
    },
    {
      "type": "p",
      "text": "And one line after the existing call, because the photo arrives later than the icons do:"
    },
    {
      "type": "code",
      "file": "js/semester-navigation.js",
      "lines": [
        "applyNavigationIcons();",
        "rxAuthReady.then(applyNavigationIcons); // redraw the bottom bar once the photo is known"
      ]
    },
    {
      "type": "code",
      "file": "css/rxflow.css",
      "lines": [
        ".rx-app .nav-avatar { width: 25px; height: 25px; border-radius: 50%; object-fit: cover; }",
        ".rx-app .header-semester-label { font-size: 13px; color: var(--muted); }"
      ]
    },
    {
      "type": "h",
      "text": "Step 13. The profile page, rewritten"
    },
    {
      "type": "p",
      "text": "What is there now: a photo upload, a remove button, a semester select, night mode, and a line saying everything is saved on this device. What is left: his Google photo, his name, his semester, a Change semester button, Sign out, and night mode. The upload goes, because the photo is Google's now."
    },
    {
      "type": "code",
      "file": "js/profile.js (rewritten)",
      "lines": [
        "rxAuthReady.then(() => {",
        "  if (!rxSession) return; // auth.js already sent him to the landing page",
        "  fillProfile();",
        "  wireButtons();",
        "});",
        "",
        "function fillProfile() {",
        "  const photo = document.getElementById(\"profile-photo\");",
        "  const name = document.getElementById(\"profile-name\");",
        "  const semester = document.getElementById(\"profile-semester\");",
        "  if (rxProfile?.avatar_url) photo.src = rxProfile.avatar_url;",
        "  name.textContent = rxProfile?.full_name || rxSession.user.email || \"Your profile\";",
        "  semester.textContent = `Semester ${getSelectedSemester()}`;",
        "}",
        "",
        "function wireButtons() {",
        "  document.getElementById(\"change-semester\").addEventListener(\"click\", openSemesterDialog);",
        "  document.getElementById(\"sign-out\").addEventListener(\"click\", () => void signOutNow());",
        "  document.getElementById(\"semester-save\").addEventListener(\"click\", () => {",
        "    const value = document.getElementById(\"semester-change\").value;",
        "    document.getElementById(\"semester-dialog\").close();",
        "    void changeSemester(value);",
        "  });",
        "  document.getElementById(\"profile-night\").addEventListener(\"change\", (event) => setNightMode(event.target.checked));",
        "}"
      ]
    },
    {
      "type": "p",
      "text": "And the one function that changes the semester now, in js/semester.js, so there is a single place that writes it:"
    },
    {
      "type": "code",
      "file": "js/semester.js (new)",
      "lines": [
        "async function changeSemester(value) {",
        "  const saved = await setSemester(value);",
        "  if (!saved) {",
        "    alert(\"The semester was not saved. Check your connection and try again.\");",
        "    return;",
        "  }",
        "  location.href = `home.html?semester=${value}`;",
        "}"
      ]
    },
    {
      "type": "p",
      "text": "Night mode is untouched. It was never account data, it is a preference of the screen you are looking at."
    },
    {
      "type": "h",
      "text": "Step 14. The ticks move from the device to the account"
    },
    {
      "type": "p",
      "text": "Two small rewrites with the same shape. Lectures first, in library-catalog.js: read the rows from the table instead of a Set in localStorage, and write with an upsert that names the primary key so a tick that already exists is skipped rather than failing."
    },
    {
      "type": "code",
      "file": "js/library-catalog.js",
      "lines": [
        "async function readLectureCompletion() {",
        "  const completed = new Set();",
        "  if (!rxSession) return completed;",
        "  const { data, error } = await supabaseClient",
        "    .from(\"lecture_progress\")",
        "    .select(\"lecture_id\")",
        "    .eq(\"user_id\", rxSession.user.id);",
        "  if (error) console.warn(\"Could not read lecture progress:\", error.message);",
        "  for (const row of data ?? []) completed.add(row.lecture_id);",
        "  return completed;",
        "}",
        "",
        "async function saveLectureCompletion(completed) {",
        "  if (!rxSession) return;",
        "  const { error } = await supabaseClient.from(\"lecture_progress\").upsert(",
        "    [...completed].map((id) => ({",
        "      user_id: rxSession.user.id,",
        "      lecture_id: id,",
        "      semester: String(id).split(\"-\")[0],",
        "    })),",
        "    { onConflict: \"user_id,lecture_id\", ignoreDuplicates: true }",
        "  );",
        "  if (error) console.warn(\"Could not save lecture progress:\", error.message);",
        "}"
      ]
    },
    {
      "type": "p",
      "text": "Unticking is a delete, so the checkbox handler gains one branch. assignments.js is the same three functions against assignment_progress, with the semester already tracked as assignmentSemester."
    },
    {
      "type": "code",
      "file": "js/library-catalog.js",
      "lines": [
        "checkbox.addEventListener(\"change\", async () => {",
        "  if (checkbox.checked) completed.add(id);",
        "  else {",
        "    completed.delete(id);",
        "    await supabaseClient",
        "      .from(\"lecture_progress\")",
        "      .delete()",
        "      .eq(\"user_id\", rxSession.user.id)",
        "      .eq(\"lecture_id\", id);",
        "  }",
        "  await saveLectureCompletion(completed);",
        "  onChange?.(checkbox.checked);",
        "});"
      ]
    },
    {
      "type": "p",
      "text": "A tick now follows him to his phone, survives clearing site data, and can be counted for the whole semester instead of living in one browser."
    },
    {
      "type": "h",
      "text": "Step 15. When it breaks, this is the message you will see"
    },
    {
      "type": "list",
      "items": [
        {
          "term": "Error 400: redirect_uri_mismatch",
          "text": "the redirect URI in the Google client is not exactly https://<project-ref>.supabase.co/auth/v1/callback. Check the project ref and any trailing slash."
        },
        {
          "term": "Back on the landing page with #error=access_denied",
          "text": "he pressed Cancel, or his account is not a test user while the app is in Testing."
        },
        {
          "term": "Back on the landing page with no token at all",
          "text": "redirectTo was not in Supabase's allowed list, so Supabase used the Site URL instead."
        },
        {
          "term": "Stuck on Signing you in…",
          "text": "the callback page cannot see a session. Usually the path is wrong, and GitHub Pages is case sensitive: Auth-Callback.html is a different file."
        },
        {
          "term": "Auth session missing! in the console",
          "text": "a query ran with no session: after sign-out, or on a page whose scripts run before the session check."
        },
        {
          "term": "new row violates row-level security policy",
          "text": "a write without user_id set to auth.uid(), or the table has RLS on and no insert policy."
        },
        {
          "term": "permission denied for table profiles",
          "text": "the table exists but the policies were never created, or RLS is on with no policy at all."
        },
        {
          "term": "Onboarding showed, then Home opens on 402",
          "text": "the profile write failed, so profiles.semester is still null. The console warning from setSemester says why."
        },
        {
          "term": "Logged out on every visit",
          "text": "the site is being opened from two different origins, a preview URL and the real one, or http and https. localStorage is per origin."
        },
        {
          "term": "invalid_client from Google",
          "text": "the secret was pasted with a space or a newline at the end."
        },
        {
          "term": "A blank page instead of a redirect",
          "text": "a JavaScript error before auth.js finished, usually the CDN line missing so window.supabase is undefined."
        }
      ]
    },
    {
      "type": "h",
      "text": "The order to build it in"
    },
    {
      "type": "p",
      "text": "The database, then Google, then Supabase's own settings, then the code, then the pages. Each step above leaves the site in a state you can test, and testing in this order tells you which half is broken:"
    },
    {
      "type": "check",
      "items": [
        "Signed out, open home.html?semester=402: it should land on the landing page, not show a timetable.",
        "First sign-in: Google, consent, then onboarding, not Home.",
        "Choose 402: Home opens on 402 and the header label agrees.",
        "Reload: straight to Home, no landing page.",
        "Open a 301 lecture link: it opens 301, not your own semester.",
        "Change semester on the profile page: it moves, and so does the header.",
        "Sign out: landing page, and every guarded page bounces back to it.",
        "Sign in again: no onboarding the second time.",
        "Open the site on your phone: it opens on the account's semester."
      ]
    },
    {
      "type": "note",
      "text": "You should be able to say, without looking: why the client secret never appears in js/, what makes the anon key safe to publish, which of the three places a redirect URL has to match, and what a signed-out request sees when RLS is on."
    }
  ]
}
];
