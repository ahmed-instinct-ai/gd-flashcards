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
},
{
  "id": "lesson-3",
  "day": 3,
  "date": "11 Dec 2026",
  "title": "page-utils: the three functions every page leans on",
  "tagline": "Forty-one lines, three functions, seven pages: the helper you have been using all along.",
  "video": "https://www.youtube.com/embed/zqb1q3YGJnc",
  "blocks": [
    {
      "type": "p",
      "text": "Forty-one lines, three functions, and seven pages cannot start without it. You have used this file in every lesson so far without looking at it. Today you read it line by line, then watch what each function does on the site."
    },
    {
      "type": "note",
      "text": "Open js/page-utils.js in the editor and keep the site open in another tab. Every code block below is the real file, cut to the lines being explained."
    },
    {
      "type": "h",
      "text": "The whole file"
    },
    {
      "type": "p",
      "text": "This is all of it. Nothing hidden, nothing imported, no configuration."
    },
    {
      "type": "code",
      "file": "js/page-utils.js",
      "lines": [
        "function loadScript(src) {",
        "  return new Promise((resolve, reject) => {",
        "    const script = document.createElement(\"script\");",
        "    script.src = src;",
        "    script.addEventListener(\"load\", () => {",
        "      script.remove();",
        "      resolve();",
        "    });",
        "    script.addEventListener(\"error\", () => {",
        "      script.remove();",
        "      reject(new Error(`Could not load ${src}.`));",
        "    });",
        "    document.head.append(script);",
        "  });",
        "}",
        "",
        "async function loadSemesterData(semester, file, dataKey, label) {",
        "  if (!window[dataKey]?.[semester]) {",
        "    await loadScript(`content/${semester}/${file}.js`).catch(() => {",
        "      throw new Error(`${label} could not be loaded.`);",
        "    });",
        "  }",
        "  const data = window[dataKey]?.[semester];",
        "  if (!data) throw new Error(`${label} data is invalid.`);",
        "  return data;",
        "}",
        "",
        "function createOptionButton(title, countLabel, onClick) {",
        "  const button = document.createElement(\"button\");",
        "  const titleText = document.createElement(\"span\");",
        "  const countText = document.createElement(\"span\");",
        "  button.type = \"button\";",
        "  button.className = \"library-option\";",
        "  titleText.className = \"library-option-title\";",
        "  titleText.textContent = title;",
        "  countText.className = \"library-option-count\";",
        "  countText.textContent = countLabel;",
        "  button.append(titleText, countText);",
        "  button.addEventListener(\"click\", () => onClick(button));",
        "  return button;",
        "}"
      ]
    },
    {
      "type": "p",
      "text": "Three functions, one job each: fetch a script, fetch a semester's data, build a button. That is the whole file. The rest of this lesson is what each one is doing."
    },
    {
      "type": "h",
      "text": "Step 1. loadScript(src): a script tag you can wait for"
    },
    {
      "type": "p",
      "text": "The browser already knows how to load a script. What it does not give you is a way to say \"run the next line once that file has arrived\". This function adds the missing piece."
    },
    {
      "type": "code",
      "file": "js/page-utils.js · lines 1-15",
      "lines": [
        "function loadScript(src) {",
        "  return new Promise((resolve, reject) => {",
        "    const script = document.createElement(\"script\");",
        "    script.src = src;",
        "    script.addEventListener(\"load\", () => {",
        "      script.remove();",
        "      resolve();",
        "    });",
        "    script.addEventListener(\"error\", () => {",
        "      script.remove();",
        "      reject(new Error(`Could not load ${src}.`));",
        "    });",
        "    document.head.append(script);",
        "  });",
        "}"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "Line 1",
          "text": "the function takes the address of a file and nothing else."
        },
        {
          "term": "Line 2",
          "text": "it returns a Promise. That is the whole trick: a value that says \"I am not finished, but you can await me\"."
        },
        {
          "term": "Lines 3 and 4",
          "text": "a real script element, with src set. Setting src is what starts the download."
        },
        {
          "term": "Lines 5 to 8",
          "text": "when the file has run, the tag removes itself and the Promise resolves. The code inside the file has already done its work by then, usually by setting something on window."
        },
        {
          "term": "Lines 9 to 12",
          "text": "when the file is missing or broken, the tag is removed too and the Promise rejects with a message naming the address. That is why a missing content file shows a sentence instead of a blank page."
        },
        {
          "term": "Line 13",
          "text": "the tag goes into document.head. Until this line runs, nothing is downloaded. Appending is the start."
        }
      ]
    },
    {
      "type": "p",
      "text": "What you see on the site: nothing yet. This is plumbing. Its effect shows up in the next function, and in the moment a page that would have shown an empty box shows the grid instead."
    },
    {
      "type": "h",
      "text": "Step 2. Who calls it, and why a helper at all"
    },
    {
      "type": "p",
      "text": "Five places call loadScript directly. Each one needs a file for the semester in the address, and each one has to wait for it."
    },
    {
      "type": "list",
      "items": [
        {
          "term": "js/schedule-loader.js:2",
          "text": "the weekly schedule for the semester."
        },
        {
          "term": "js/library-catalog.js:2",
          "text": "the library catalogue."
        },
        {
          "term": "js/practice.js:212",
          "text": "the multiple-choice questions."
        },
        {
          "term": "js/lecture.js:189",
          "text": "one lecture's content, named by its id."
        },
        {
          "term": "js/exam-practice.js:136",
          "text": "the exam question file."
        }
      ]
    },
    {
      "type": "code",
      "file": "js/schedule-loader.js",
      "lines": [
        "async function loadSchedule(semester) {",
        "  await loadScript(`content/${semester}/schedule.js`).catch(() => {",
        "    throw new Error(\"The schedule could not be loaded.\");",
        "  });",
        "  const data = window.scheduleData?.[semester];",
        "  if (!data) throw new Error(\"The schedule data is invalid.\");",
        "  return data;",
        "}"
      ]
    },
    {
      "type": "p",
      "text": "Without the helper those six lines would be copied into five files, and the day one copy forgets to remove the tag or to name the file in its error, the five drift apart. One function, five callers, one behaviour."
    },
    {
      "type": "h",
      "text": "Step 3. loadSemesterData: the wrapper that adds two checks"
    },
    {
      "type": "p",
      "text": "Two of the five loaders do the same thing every time, so they were folded into one function: load the file for this semester, then check that what arrived is real."
    },
    {
      "type": "code",
      "file": "js/page-utils.js · lines 17-26",
      "lines": [
        "async function loadSemesterData(semester, file, dataKey, label) {",
        "  if (!window[dataKey]?.[semester]) {",
        "    await loadScript(`content/${semester}/${file}.js`).catch(() => {",
        "      throw new Error(`${label} could not be loaded.`);",
        "    });",
        "  }",
        "  const data = window[dataKey]?.[semester];",
        "  if (!data) throw new Error(`${label} data is invalid.`);",
        "  return data;",
        "}"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "semester",
          "text": "which semester, so it can build the address content/402/news.js."
        },
        {
          "term": "file",
          "text": "the file name inside that folder: news or assignments."
        },
        {
          "term": "dataKey",
          "text": "the name the data file puts on window: newsDataBySemester or assignmentDataBySemester."
        },
        {
          "term": "label",
          "text": "the word that goes into the error message, so the page can say News could not be loaded instead of naming a file."
        },
        {
          "term": "Line 18",
          "text": "the cache check. The question mark reads safely: if window[dataKey] is not there yet the whole thing is undefined, the condition is true, and the file loads. If it is there for this semester, the file is skipped."
        },
        {
          "term": "Lines 23 to 25",
          "text": "the data check. A file that ran but set nothing on window is treated as broken rather than silently drawn as an empty page."
        }
      ]
    },
    {
      "type": "p",
      "text": "What you see on the site: switch the semester in the header from 402 to 301 and back to 402. The second time the grid appears at once, because the object is still on window keyed by semester. Nothing is downloaded twice."
    },
    {
      "type": "h",
      "text": "Step 4. The two pages that use the wrapper"
    },
    {
      "type": "code",
      "file": "js/news-loader.js",
      "lines": [
        "async function loadNews(semester) {",
        "  return loadSemesterData(semester, \"news\", \"newsDataBySemester\", \"News\");",
        "}"
      ]
    },
    {
      "type": "p",
      "text": "That is the whole loader. The same three lines exist in js/assignments-loader.js with assignments, assignmentDataBySemester and Assignments. If the data file is missing, the page says News could not be loaded, and it says it from one place."
    },
    {
      "type": "h",
      "text": "Step 5. createOptionButton: a control built from code"
    },
    {
      "type": "p",
      "text": "Some buttons on the site are not in the HTML. Exam practice builds one button per topic, with the question count beside it, so the number of buttons follows the data."
    },
    {
      "type": "code",
      "file": "js/page-utils.js · lines 28-41",
      "lines": [
        "function createOptionButton(title, countLabel, onClick) {",
        "  const button = document.createElement(\"button\");",
        "  const titleText = document.createElement(\"span\");",
        "  const countText = document.createElement(\"span\");",
        "  button.type = \"button\";",
        "  button.className = \"library-option\";",
        "  titleText.className = \"library-option-title\";",
        "  titleText.textContent = title;",
        "  countText.className = \"library-option-count\";",
        "  countText.textContent = countLabel;",
        "  button.append(titleText, countText);",
        "  button.addEventListener(\"click\", () => onClick(button));",
        "  return button;",
        "}"
      ]
    },
    {
      "type": "list",
      "items": [
        {
          "term": "Lines 29 to 31",
          "text": "three elements: the button and its two spans. The spans exist so the title and the count can be styled and aligned separately."
        },
        {
          "term": "Line 32",
          "text": "type set to button. Inside a form, a button without a type submits the form. This one never does."
        },
        {
          "term": "Lines 33 to 37",
          "text": "the classes and the two pieces of text. The classes are the same ones the static buttons use, so a built button looks identical to a hand-written one."
        },
        {
          "term": "Line 38",
          "text": "append puts both spans inside the button in one call, in order."
        },
        {
          "term": "Line 39",
          "text": "the click handler is passed in, so the same builder serves any list of options. The button is handed to the handler, which is how the caller knows which one was clicked."
        }
      ]
    },
    {
      "type": "code",
      "file": "js/exam-practice.js · line 28",
      "lines": [
        "return createOptionButton(topic, `${questionCount} ${questionCount === 1 ? \"question\" : \"questions\"}`, onClick);"
      ]
    },
    {
      "type": "p",
      "text": "What you see on the site: the topic list in Exam practice. Each row is one call to this function: the topic name on the left, the count on the right, and one click handler for all of them."
    },
    {
      "type": "h",
      "text": "Step 6. Why the three live in one file"
    },
    {
      "type": "p",
      "text": "They are the three things a page does before it can draw anything: get a script, get data for the semester, make a control. None of them keeps state, none reads a config, none touches the database. That is what makes the file safe to load on every page: the only thing it changes in the world is the script tag it adds and then removes."
    },
    {
      "type": "note",
      "text": "It is also why the account layer plugs in here without rewriting it. When progress moves from the browser to the account, the loaders stay as they are and only the reading and writing of a tick moves to the database."
    },
    {
      "type": "h",
      "text": "Check it yourself"
    },
    {
      "type": "check",
      "items": [
        "Open home.html with semester 402 in the address. The grid appears and the console is empty.",
        "Change the semester to 301, then back to 402. The second 402 is instant: no second download in the network tab.",
        "Open news.html with a semester that has no news file. The page says News could not be loaded, not a blank box.",
        "Open exam practice. The topic buttons carry the question count on the right and every row is clickable.",
        "Search js/page-utils.js for window and count the reads: two, both inside loadSemesterData. Nothing else in the file touches the page."
      ]
    }
  ]
},
  {
    "id": "lesson-4",
    "day": 4,
    "date": "12 Dec 2026",
    "title": "schedule.js: how a list of classes becomes a week of blocks",
    "tagline": "0.75 pixels per minute, lanes for the classes that overlap, and one click that opens the details.",
    "video": "https://t.me/rxflowlessons/2?embed=1",
    "blocks": [
      {
        "type": "p",
        "text": "Last lesson you got the data onto the page. This one is the drawing. js/schedule.js is 447 lines and most of it does one job: it takes entries that say day, start, end and room, and turns them into rectangles on a grid. By the end you will be able to look at any block on the timetable and say which line decided where it sits."
      },
      {
        "type": "p",
        "text": "The file carries two things this lesson does not teach: the exam list, which since the 13 Dec release hands its cards to js/exam-list.js from line 246, and the red line that marks the current time, from line 363. Both are worth reading after this, and neither uses anything the grid does not already use. Everything below is the grid itself."
      },
      {
        "type": "note",
        "text": "The whole idea in one sentence: a class is a rectangle whose top is (start minus the first hour of the grid) times 0.75 pixels, and whose height is its length in minutes times the same 0.75."
      },
      {
        "type": "h",
        "text": "The three numbers everything is built on"
      },
      {
        "type": "p",
        "text": "Before any drawing, the file fixes what a minute and a day are worth on screen. Change these three and the whole grid changes with them, because nothing else in the file contains a pixel value of its own."
      },
      {
        "type": "code",
        "file": "js/schedule.js · lines 14-25",
        "lines": [
          "const days = [",
          "  \"Saturday\",",
          "  \"Sunday\",",
          "  \"Monday\",",
          "  \"Tuesday\",",
          "  \"Wednesday\",",
          "  \"Thursday\",",
          "  \"Friday\"",
          "];",
          "const pixelsPerMinute = 0.75;",
          "const timeColumnWidth = 64;",
          "const minDayWidth = 128;"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "days",
            "text": "the seven columns, in the order this university runs its week. Saturday first is a decision, not an accident."
          },
          {
            "term": "pixelsPerMinute",
            "text": "0.75. An hour is 45 pixels, a 55-minute class is 41 pixels, and a three-hour practical is 135."
          },
          {
            "term": "timeColumnWidth",
            "text": "64. The strip on the left holding the hour labels."
          },
          {
            "term": "minDayWidth",
            "text": "128. The narrowest a day column may get before the grid starts to scroll sideways."
          }
        ]
      },
      {
        "type": "h",
        "text": "Step 1. timeToMinutes: the only conversion that matters"
      },
      {
        "type": "p",
        "text": "Every time in the data is a string like \"11:00\". The grid cannot add or subtract strings, so the first thing that happens to every entry is this."
      },
      {
        "type": "code",
        "file": "js/schedule.js · lines 34-37",
        "lines": [
          "function timeToMinutes(time) {",
          "  const [hours, minutes] = time.split(\":\").map(Number);",
          "  return hours * 60 + minutes;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "\"11:00\" becomes 660. That is the number every later calculation uses: the range of the grid, the lane search, the top of the block and its height all work in minutes from midnight. What you see on the site: a class at 11:00 sits exactly one hour below the 10:00 label, because 660 minus 600 is 60, times 0.75 is 45 pixels, which is exactly the hour height."
      },
      {
        "type": "h",
        "text": "Step 2. getCalendarRange: where the grid starts and ends"
      },
      {
        "type": "p",
        "text": "The grid does not run from midnight to midnight. It runs from the first class of the day to the last, snapped outwards to whole hours, and stretched if needed to include the current time."
      },
      {
        "type": "code",
        "file": "js/schedule.js · lines 158-175",
        "lines": [
          "function getCalendarRange(entries, nowMinutes) {",
          "  let start = 9 * 60;",
          "  let end = 18 * 60;",
          "",
          "  if (entries.length > 0) {",
          "    const starts = entries.map(entry => timeToMinutes(entry.start));",
          "    const ends = entries.map(entry => timeToMinutes(entry.end));",
          "    start = Math.floor(Math.min(...starts) / 60) * 60;",
          "    end = Math.ceil(Math.max(...ends) / 60) * 60;",
          "  }",
          "",
          "  if (nowMinutes !== null) {",
          "    start = Math.min(start, Math.floor(nowMinutes / 60) * 60);",
          "    end = Math.max(end, Math.ceil(nowMinutes / 60) * 60);",
          "  }",
          "",
          "  return { start, end };",
          "}"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "Lines 2 and 3",
            "text": "the empty case: with no entries the grid still draws, 9:00 to 18:00, so the page looks like a timetable rather than a blank box."
          },
          {
            "term": "Lines 5 to 10",
            "text": "every start and every end, converted once; then floor to the hour on the first and ceil on the last."
          },
          {
            "term": "Lines 12 to 15",
            "text": "the current time is folded in, so the red now line can never fall outside the grid. Pass null and this block does nothing."
          },
          {
            "term": "Line 17",
            "text": "the two numbers the rest of the drawing needs."
          }
        ]
      },
      {
        "type": "p",
        "text": "What you see on the site: semester 402 runs from 9:00 to 17:00 because its last class ends at 16:55, and semester 301 runs from 11:00 to 20:00. A shorter grid is not a different page; it is the same code with different first and last classes."
      },
      {
        "type": "h",
        "text": "Step 3. getVisibleEntries: what gets drawn at all"
      },
      {
        "type": "p",
        "text": "The schedule holds lectures and practicals in one array. The two controls above the grid, the kind switch and the group select, are applied here, once, before anything is laid out. Since 13 Dec the choice is remembered as well: preferredGroup, lines 73 to 80, keeps the last group you picked for each semester and kind in localStorage, so the grid comes back the way you left it."
      },
      {
        "type": "code",
        "file": "js/schedule.js · lines 145-156",
        "lines": [
          "function getVisibleEntries() {",
          "  const groups = getGroupsForKind(selectedKind);",
          "  return currentSchedule.entries.filter(entry => {",
          "    if (entry.kind !== selectedKind) {",
          "      return false;",
          "    }",
          "",
          "    return groups.length === 0",
          "      || entry.group === selectedGroup",
          "      || entry.group === \"common\";",
          "  });",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "Two rules in one filter: the entry has to be the kind you are looking at, and it has to be in the chosen group, unless it is common, which every group sees. What you see on the site: switching from Lectures to Clinical rounds redraws the grid with different blocks, and the common classes stay on screen in both."
      },
      {
        "type": "h",
        "text": "Step 4. getDayLayout: the lanes"
      },
      {
        "type": "p",
        "text": "Two classes at the same time cannot sit on top of each other, so the file gives each one a lane. This is the cleverest part of the file and the part worth reading twice."
      },
      {
        "type": "code",
        "file": "js/schedule.js · lines 177-201",
        "lines": [
          "function getDayLayout(entries) {",
          "  const events = entries.map(entry => ({",
          "    entry,",
          "    start: timeToMinutes(entry.start),",
          "    end: timeToMinutes(entry.end)",
          "  })).sort((first, second) => first.start - second.start);",
          "  const blocks = [];",
          "",
          "  for (const event of events) {",
          "    let block = blocks.at(-1);",
          "    if (!block || event.start >= block.end) {",
          "      block = { end: event.end, laneEnds: [], events: [] };",
          "      blocks.push(block);",
          "    }",
          "",
          "    // A lane is free when its previous class has ended.",
          "    const freeLane = block.laneEnds.findIndex(end => end <= event.start);",
          "    const lane = freeLane === -1 ? block.laneEnds.length : freeLane;",
          "    block.laneEnds[lane] = event.end;",
          "    block.end = Math.max(block.end, event.end);",
          "    block.events.push({ ...event, lane });",
          "  }",
          "",
          "  return blocks;",
          "}"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "Line 6",
            "text": "sorted by start time. Everything after this depends on the order."
          },
          {
            "term": "Lines 10 to 14",
            "text": "a block is a run of classes that overlap in time. When the next class starts after everything in the current block has ended, a new block begins."
          },
          {
            "term": "Line 18",
            "text": "find a lane whose last class has already finished. That is the whole lane rule."
          },
          {
            "term": "Line 19",
            "text": "no free lane means this class needs a new one, so the block gets wider."
          },
          {
            "term": "Lines 20 to 22",
            "text": "remember when this lane is free again, stretch the block to the latest end, and keep the class with its lane number."
          }
        ]
      },
      {
        "type": "p",
        "text": "What you see on the site: semester 301's Saturday has classes that overlap in the late afternoon, and those blocks sit side by side, each half the day's width, with nothing hidden behind anything else."
      },
      {
        "type": "h",
        "text": "Step 5. createEvent: minutes become pixels"
      },
      {
        "type": "p",
        "text": "This is where the three numbers from the top of the file finally do their work. Two style lines decide the whole position of a block."
      },
      {
        "type": "code",
        "file": "js/schedule.js · lines 203-226",
        "lines": [
          "function createEvent({ entry, start, end, lane }, calendarStart, laneCount) {",
          "  const event = document.createElement(\"button\");",
          "  const title = document.createElement(\"strong\");",
          "  const time = document.createElement(\"span\");",
          "  const location = document.createElement(\"span\");",
          "",
          "  event.type = \"button\";",
          "  event.className = `calendar-event ${entry.kind}`;",
          "  event.classList.toggle(\"compact\", end - start <= 60);",
          "  event.setAttribute(\"aria-haspopup\", \"dialog\");",
          "  event.style.top = `${(start - calendarStart) * pixelsPerMinute}px`;",
          "  event.style.height = `${(end - start) * pixelsPerMinute}px`;",
          "",
          "  if (laneCount > 1) {",
          "    const laneWidth = 100 / laneCount;",
          "    event.style.left = `calc(${lane * laneWidth}% + 4px)`;",
          "    event.style.right = `calc(${(laneCount - lane - 1) * laneWidth}% + 4px)`;",
          "  }",
          "",
          "  title.textContent = entry.subject;",
          "  time.className = \"event-time\";",
          "  time.textContent = formatRange(start, end);",
          "  location.className = \"event-location\";",
          "  location.textContent = entry.location;"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "Line 11",
            "text": "top is minutes since the first hour of the grid, times 0.75."
          },
          {
            "term": "Line 12",
            "text": "height is the length of the class, times 0.75. A 55-minute class is 41 pixels."
          },
          {
            "term": "Line 9",
            "text": "a class of an hour or less is marked compact, so the stylesheet can drop the time line rather than clip it."
          },
          {
            "term": "Lines 14 to 18",
            "text": "when a day has more than one lane, each block takes an equal share of the width and leaves 4 pixels of gap. Left and right are both set, so the block fills its lane exactly."
          },
          {
            "term": "Lines 20 to 24",
            "text": "the text inside the block comes straight from the entry: subject, then formatRange, which turns 660 and 720 into 11:00 AM–12:00 PM (the 13 Dec build started printing the minutes; it used to say 11 AM–12 PM), then the room."
          }
        ]
      },
      {
        "type": "p",
        "text": "What you see on the site: hover the top of a block and it starts exactly on the hour line. Two classes of different lengths have different heights, in proportion."
      },
      {
        "type": "h",
        "text": "Step 6. displaySchedule: the grid, and the click"
      },
      {
        "type": "p",
        "text": "The last piece sets the grid itself: how many columns a day gets, how tall the whole body is, and what a click on a block does."
      },
      {
        "type": "code",
        "file": "js/schedule.js · lines 286-303",
        "lines": [
          "  const columns = [",
          "    `${timeColumnWidth}px`,",
          "    ...laneCounts.map(count => `minmax(${count * minDayWidth}px, ${count}fr)`)",
          "  ];",
          "  weekCalendar.style.setProperty(\"--calendar-width\", `${timeColumnWidth + totalLanes * minDayWidth}px`);",
          "  weekCalendar.style.setProperty(\"--calendar-columns\", columns.join(\" \"));",
          "",
          "  const nowMinutes = showsCurrentWeek() ? getNowMinutes() : null;",
          "  const { start: calendarStart, end: calendarEnd } = getCalendarRange(visibleEntries, nowMinutes);",
          "  currentCalendarStart = calendarStart;",
          "  currentCalendarEnd = calendarEnd;",
          "  const calendarHeight = (calendarEnd - calendarStart) * pixelsPerMinute;",
          "  const hourHeight = 60 * pixelsPerMinute;",
          "",
          "  calendarDays.textContent = \"\";",
          "  calendarBody.textContent = \"\";",
          "  calendarBody.style.setProperty(\"--calendar-height\", `${calendarHeight}px`);",
          "  calendarBody.style.setProperty(\"--hour-height\", `${hourHeight}px`);"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "Lines 1 to 4",
            "text": "one column for the hour strip, then one minmax per day, widened by that day's lane count."
          },
          {
            "term": "Lines 6 and 7",
            "text": "two CSS variables on the calendar: its total width, and the column list."
          },
          {
            "term": "Lines 8 to 14",
            "text": "the range, with the current time folded in, then the body height and the hour height, from the same two constants."
          },
          {
            "term": "Lines 17 and 18",
            "text": "two more variables on the body, which is what makes the hour lines and the blocks agree."
          }
        ]
      },
      {
        "type": "p",
        "text": "The grid is CSS variables rather than hundreds of inline styles: one width for the whole calendar, one column list, one height, one hour height. The blocks then position themselves inside it. A click on any block fills the dialog with the same four values it was drawn from, which is why the dialog can never disagree with the block. One thing at the end of displaySchedule is new: it finds the day column marked aria-current and scrolls it into view when the grid is wider than the screen (lines 347 to 351), which is what makes the timetable open on today on a phone."
      },
      {
        "type": "note",
        "text": "This is the pattern to keep from the whole lesson: the data is converted once, at the top of each function, and every later step works in the same units. Nothing in this file reads a pixel back out of the DOM to decide where something goes."
      },
      {
        "type": "h",
        "text": "The same shape, on a page that grew"
      },
      {
        "type": "p",
        "text": "The timetable is a grid, so it needs pixel math. Not every page does. The news page is the other end of the same idea: read a list, build an element per item, let the browser stack them. That page changed a great deal in the 13 Dec release, from 59 lines to 382, because topics, filters, search and an admin menu moved into it, but the function that draws the list kept its shape."
      },
      {
        "type": "code",
        "file": "js/news.js · lines 245-270",
        "lines": [
          "function displayNews(data) {",
          "  newsData = data;",
          "  newsTopics = data.topics ?? [];",
          "  newsSubjects = data.subjects ?? [];",
          "  newsItemIds = (data.items ?? []).map((entry) => entry.id);",
          "",
          "  if (newsIsAdmin) {",
          "    topicsList.closest(\".news-panel\").hidden = false;",
          "    updateFilterCounts();",
          "    renderTopics();",
          "  }",
          "",
          "  itemsList.textContent = \"\";",
          "  if ((data.items ?? []).length === 0) {",
          "    const empty = document.createElement(\"li\");",
          "    empty.className = \"empty-message\";",
          "    empty.textContent = `No news for Semester ${data.semester} yet.`;",
          "    itemsList.append(empty);",
          "  } else {",
          "    for (const entry of data.items) {",
          "      const controls = newsIsAdmin && window.rxNewsAdmin?.itemControls(entry);",
          "      itemsList.append(renderBulletinItem(entry, newsProgress, controls));",
          "    }",
          "  }",
          "  updateNewsCount();",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "The first lines only keep the data and, when the reader is an admin, redraw the topics panel. Then comes the drawing, which is the part that did not change: clear the container, write one empty row if there is nothing to show, otherwise loop over the items and append one element per item, and update the counter at the top. No coordinates and no lanes: the browser does the stacking. The empty case is the same idea as the 9 to 6 fallback in getCalendarRange."
      },
      {
        "type": "p",
        "text": "The request counter that used to guard this page went with the rewrite. News now arrives from a store (js/news-store.js), so the guard against a slow answer overwriting a newer one moved into the stores: js/progress.js remembers the version it started reading at and starts again if a write landed meanwhile (line 100). The timetable still loads a file, so it still keeps its own counter."
      },
      {
        "type": "code",
        "file": "js/schedule.js · lines 414-427",
        "lines": [
          "async function openSemester(semester) {",
          "  const request = ++loadRequest;",
          "  clearSchedule();",
          "  scheduleHeading.textContent = `Semester ${semester}`;",
          "  scheduleStatus.textContent = `Loading Semester ${semester}…`;",
          "  history.replaceState(null, \"\", `?semester=${semester}`);",
          "  setNavigationSemester(semester);",
          "  void openAssignments(semester);",
          "",
          "  try {",
          "    const schedule = await loadScheduleData(semester);",
          "    if (request !== loadRequest) {",
          "      return;",
          "    }"
        ]
      },
      {
        "type": "p",
        "text": "Change the semester twice quickly and two loads are in the air at once. Each call takes a number, and when its answer arrives it checks that the number is still the current one; the slow, older answer is thrown away instead of overwriting the new grid. The same number is checked in the catch, so a failed older request cannot print its error over a newer timetable."
      },
      {
        "type": "note",
        "text": "Semester 402's news file now holds 25 topics and 5 items, and the other semesters hold none, so what the news page shows depends on the semester you are in: a real bulletin in 402, an empty one elsewhere. The drawing code is the same either way."
      },
      {
        "type": "h",
        "text": "Two pages, one pattern"
      },
      {
        "type": "p",
        "text": "The schedule turns data into pixels. The news page turns data into a list. Both start by asking the loader for one semester, and both finish by writing into an element that was already on the page. Once you can see that, a page you have never read is mostly a question of which of the two it is."
      },
      {
        "type": "p",
        "text": "Tomorrow: the library, where the data has three levels instead of two, and the catalogue file it reads before anything is drawn."
      },
      {
        "type": "note",
        "text": "Source: js/schedule.js and js/news.js at rxflow cee72f1, every excerpt cut by line number, not retyped. Re-checked on 16 Dec at 1f18635: both files have changed since, so these line numbers follow cee72f1 rather than the current build. The changes that matter for a reader: the news page went from 59 lines to 382 in the 13 Dec release, and a block now prints its times with the minutes (11:00 AM-12:00 PM, where the old code said 11 AM-12 PM). The video was recorded against an earlier build still; where the recording and this page differ, the page is right."
      }
    ]
  },
  {
    "id": "lesson-5",
    "day": 5,
    "date": "13 Dec 2026",
    "title": "library.js: three levels of data, and every number written in one place",
    "tagline": "One page holds 122 lectures in seven subjects, keeps your ticks in three places at once, and updates every counter from a single call.",
    "video": "https://t.me/rxflowlessons/3?embed=1",
    "blocks": [
      {
        "type": "p",
        "text": "The library is the page you open most, and the one with the most moving parts: 301 lines in js/library.js, 9 in js/library-catalog.js, and 139 in js/progress.js, which is where your ticks actually live since the 13 Dec release. It draws a list that is four levels deep in one semester and two levels deep in another, counts what you have ticked, and keeps those ticks in three places at once: memory, localStorage and your account. No single part of it is hard. The lesson is the order it does things in."
      },
      {
        "type": "note",
        "text": "The whole idea in one sentence: no row counts itself. Each row hands a small write function to one list, and a single call at the end runs them all, in the order the rows were built."
      },
      {
        "type": "h",
        "text": "Three files, three jobs"
      },
      {
        "type": "p",
        "text": "js/library-catalog.js never touches the page, and it is now nine lines: it fetches the catalogue and refuses a bad one. js/progress.js owns the ticks, one store per account, semester and kind of thing being ticked, which reads them, writes them, retries them and tells the page when they changed. js/library.js builds every element you see. Read in that order, the page stops being one big file."
      },
      {
        "type": "code",
        "file": "js/library-catalog.js · lines 1-9",
        "lines": [
          "async function loadCatalog(semester, { fresh = false } = {}) {",
          "  const source = `content/${semester}/catalog.js`;",
          "  await loadScript(fresh ? `${source}?v=${Date.now()}` : source);",
          "  const catalog = window.libraryCatalog;",
          "  if (catalog?.semester !== semester || !Array.isArray(catalog.lectures)) {",
          "    throw new Error(`Library catalog for Semester ${semester} is invalid.`);",
          "  }",
          "  return catalog;",
          "}"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "The source",
            "text": "content/<semester>/catalog.js, one file per semester, in the same folder the lecture data lives in."
          },
          {
            "term": "fresh",
            "text": "after a semester switch the URL gets a ?v=<timestamp> added, so the browser cannot hand back the copy it cached."
          },
          {
            "term": "window.libraryCatalog",
            "text": "the catalogue is a script, not JSON. It sets one global and the loader reads it back."
          },
          {
            "term": "The check",
            "text": "the file must name the semester it was asked for and carry a lectures array, or it throws. A wrong file has to fail here, loudly, instead of drawing an empty library."
          }
        ]
      },
      {
        "type": "p",
        "text": "That last line earns its keep. content/402/catalog.js is 122 lectures across seven subjects, generated from the lecture files, and it carries a small aliases map for ids that were renamed (three of them). If a catalogue were ever half-written, the page would say so instead of quietly showing nothing."
      },
      {
        "type": "h",
        "text": "Step 1. A tick is a store, not a flag"
      },
      {
        "type": "p",
        "text": "A tick has to survive a reload, it has to show the moment you click, and it has to follow the account to another device. The release replaced the two small localStorage helpers with one store per account, semester and resource. Every page that ticks lectures asks for the same one, so a tick in the library and a tick on the lecture page cannot disagree."
      },
      {
        "type": "code",
        "file": "js/progress.js · lines 9-28",
        "lines": [
          "function progressStore(kind, semester) {",
          "  const userId = rxSession.user.id;",
          "  const key = accountKey(`${semester}:${kind}`);",
          "  if (progressStores.has(key)) return progressStores.get(key);",
          "  const table = kind + \"_progress\";",
          "  const column = kind + \"_id\";",
          "  const ids = new Set();",
          "  const pending = new Map();",
          "  const writing = new Set();",
          "  const listeners = new Set();",
          "  let reading;",
          "  let version = 0;",
          "  let readError = false;",
          "  const prefix = key + \":pending:\";",
          "  try {",
          "    for (const id of JSON.parse(localStorage.getItem(key) || \"[]\")) ids.add(id);",
          "    for (const name of Object.keys(localStorage)) {",
          "      if (name.startsWith(prefix)) pending.set(name.slice(prefix.length), localStorage.getItem(name) === \"1\");",
          "    }",
          "  } catch { /* Storage may be disabled. */ }"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "progressStores",
            "text": "one map of stores for the whole tab. Ask twice for the same account and semester and you get the same object back, not a second copy of the ids."
          },
          {
            "term": "accountKey",
            "text": "the account id, the semester and the kind of thing being ticked. Another account on the same browser starts from an empty set."
          },
          {
            "term": "ids",
            "text": "the Set the page reads. It is filled from the account and saved to localStorage, and it is changed in place, so every closure that captured it sees the change."
          },
          {
            "term": "pending",
            "text": "what you have clicked and the server has not confirmed. One entry per id, and it survives a reload through its own localStorage key."
          },
          {
            "term": "The two reads at the bottom",
            "text": "the saved set, then every leftover pending key. A tick made just before the tab closed is still there to be sent."
          }
        ]
      },
      {
        "type": "p",
        "text": "update, at line 30, is the only place the set is written: it folds the pending changes into ids, saves ids to localStorage, and calls every listener. That is why the page can paint ticks before the account has answered."
      },
      {
        "type": "h",
        "text": "Step 2. set and flush: the account is the real store"
      },
      {
        "type": "p",
        "text": "The comment at the top of the file still says it: the account is the real store, localStorage is the first paint and the fallback. What changed is that a click no longer waits for the network. set records the change, writes a small per-lecture key so a reload mid-flight cannot lose it, and hands the id to flush."
      },
      {
        "type": "code",
        "file": "js/progress.js · lines 79-85",
        "lines": [
          "  function set(id, checked) {",
          "    if (rxSession?.user.id !== userId) return;",
          "    pending.set(id, checked);",
          "    try { localStorage.setItem(prefix + id, checked ? \"1\" : \"0\"); } catch {}",
          "    void flush(id);",
          "    update();",
          "  }"
        ]
      },
      {
        "type": "code",
        "file": "js/progress.js · lines 53-77",
        "lines": [
          "  async function flush(id) {",
          "    if (writing.has(id) || rxSession?.user.id !== userId) return;",
          "    writing.add(id);",
          "    try {",
          "      while (pending.has(id) && rxSession?.user.id === userId) {",
          "        const checked = pending.get(id);",
          "        const query = supabaseClient.from(table);",
          "        const { error } = checked",
          "          ? await query.upsert({ user_id: userId, [column]: id, semester },",
          "              { onConflict: \"user_id,\" + column, ignoreDuplicates: true })",
          "          : await query.delete().eq(\"user_id\", userId).eq(column, id);",
          "        if (error) throw error;",
          "        version++;",
          "        if (pending.get(id) === checked) {",
          "          pending.delete(id);",
          "          try { localStorage.removeItem(prefix + id); } catch {}",
          "        }",
          "      }",
          "    } catch (error) {",
          "      console.warn(\"Pending progress change\", error.message);",
          "    } finally {",
          "      writing.delete(id);",
          "      update(false);",
          "    }",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "flush is the whole write policy in 25 lines. The writing set stops a second flush for the same id. The while loop keeps going while the id is still pending, so a click that lands during a request is sent after it instead of being lost. The query is an upsert or a delete depending on what you last clicked. A success clears the pending entry and its key; a failure leaves both in place, and the next click, reload or reconnect tries again."
      },
      {
        "type": "list",
        "items": [
          {
            "term": "ignoreDuplicates",
            "text": "ticking the same lecture twice cannot fail on the second write, because the row is already there."
          },
          {
            "term": "onConflict: user_id,<column>",
            "text": "one row per person per lecture, which is what the table's key says too."
          },
          {
            "term": "The delete branch",
            "text": "un-ticking removes the row. There is no completed:false state to keep in sync."
          },
          {
            "term": "version",
            "text": "counts the writes that landed. The read uses it to notice that the account changed while it was reading."
          },
          {
            "term": "console.warn",
            "text": "a failed save does not interrupt studying. The tick stands locally and the next attempt sends it."
          }
        ]
      },
      {
        "type": "p",
        "text": "The read side is load, lines 87 to 110. It pages through the account's rows two hundred at a time, remembers the version it started with, and if a write landed while it was reading it starts the whole read again rather than replace a newer answer with an older one. When it does finish it clears ids, fills it from the account, and sends any pending change again. The update at the end is what redraws every number on the page."
      },
      {
        "type": "h",
        "text": "Step 3. groupLectures: one function, every level"
      },
      {
        "type": "code",
        "file": "js/library.js · lines 17-25",
        "lines": [
          "  function groupLectures(lectures, getGroup) {",
          "    const groups = new Map();",
          "    for (const lecture of lectures) {",
          "      const group = getGroup(lecture);",
          "      if (!groups.has(group.id)) groups.set(group.id, { ...group, lectures: [] });",
          "      groups.get(group.id).lectures.push(lecture);",
          "    }",
          "    return [...groups.values()].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "Four lines of real work. Walk the list, ask the caller which group a lecture belongs to, create the group the first time it is seen, push the lecture in. Then sort the groups by their order field, so the order inside the catalogue file does not have to match the order on screen."
      },
      {
        "type": "p",
        "text": "It is called twice: once in openLibrary to build the modules, and once per module to build the subjects inside it. The caller decides what a group is, so one function builds both levels."
      },
      {
        "type": "code",
        "file": "js/library.js · lines 267-271",
        "lines": [
          "    const subjectById = new Map((catalog.subjects ?? []).map(subject => [subject.id, subject]));",
          "    const getSubject = lecture => subjectById.get(lecture.subjectId) ?? lecture.subject;",
          "    const groups = groupLectures(lectures, lecture => lecture.module ?? getSubject(lecture));",
          "    const returnId = params.get(\"from\");",
          "    const returnLecture = lectures.find(lecture => lecture.id === (catalog.aliases?.[returnId] ?? returnId));"
        ]
      },
      {
        "type": "p",
        "text": "Line 269 is the part that lets one page survive two shapes of data. Most semesters give every lecture a module, so the group is the module. Semester 402 gives none of its 122 lectures a module at all, so every one of them falls back to its subject and the subjects become the top level. Same page, same function, one ?? . The 13 Dec build dropped the extra subjectFallback flag the old code spread into that object; the fallback is now just the ??."
      },
      {
        "type": "p",
        "text": "Below that, createSubjectContent adds the fourth level when it exists: a subject with branches splits its lectures by branch id, and a subject without them lists its lectures directly. In 402, two of the seven subjects have branches and five do not, so both paths are live on the page you are looking at. A module that holds a single subject skips its own row, because that row would only repeat the module's name."
      },
      {
        "type": "h",
        "text": "Step 4. recordProgress: why nothing counts itself"
      },
      {
        "type": "code",
        "file": "js/library.js · lines 27-41",
        "lines": [
          "  function countCompleted(lectures) {",
          "    return lectures.filter(lecture => completed.has(lecture.id)).length;",
          "  }",
          "",
          "  function completionPercent(count, total) {",
          "    return total ? Math.round(count / total * 100) : 0;",
          "  }",
          "",
          "  function recordProgress(lectures, write) {",
          "    progressUpdates.push(() => write(countCompleted(lectures), lectures.length));",
          "  }",
          "",
          "  function updateProgress() {",
          "    for (const update of progressUpdates) update();",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "Read those four functions in order. countCompleted asks the Set how many of these lectures are ticked. completionPercent turns that into a whole number. recordProgress computes nothing at all: it pushes a function that will do the writing later. updateProgress runs every function in the list."
      },
      {
        "type": "p",
        "text": "The deferral is the interesting decision. A module's percentage cannot be known when its row is built, because the subjects that hold its lectures are created after the module element exists. So each row registers its own writer, and one call at the end fills in the module percentages, the subject fractions and the overall strip together."
      },
      {
        "type": "code",
        "file": "js/library.js · lines 126-132",
        "lines": [
          "    recordProgress(module.lectures, (count, total) => {",
          "      row.counter.textContent = `${completionPercent(count, total)}%`;",
          "      row.bar.max = total || 1;",
          "      row.bar.value = count;",
          "      row.details.dataset.completed = String(count);",
          "      row.details.dataset.total = String(total);",
          "    });"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "counter",
            "text": "the percentage on the right of the module row."
          },
          {
            "term": "bar.max = total || 1",
            "text": "a module with no lectures still gets a valid progress element instead of a division by zero."
          },
          {
            "term": "dataset.completed and dataset.total",
            "text": "the two numbers kept on the element for the CSS to colour the row."
          }
        ]
      },
      {
        "type": "p",
        "text": "That single list is why the page can come back to life more than once without re-reading anything. The store calls its listeners on every change, and the listener library.js registers at the bottom of the file re-ticks every checkbox and calls updateProgress. The first load, a tick, a failed write that lands later and a return to the tab all go through that one function."
      },
      {
        "type": "h",
        "text": "Step 5. createDisclosure: the only markup on the page"
      },
      {
        "type": "code",
        "file": "js/library.js · lines 43-71",
        "lines": [
          "  function createDisclosure(title, count, groupName, description, withBar) {",
          "    const details = document.createElement(\"details\");",
          "    const summary = document.createElement(\"summary\");",
          "    const heading = createTextElement(\"span\", title);",
          "    const counter = createTextElement(\"span\", count);",
          "    const copy = document.createElement(\"span\");",
          "    const content = document.createElement(\"div\");",
          "    if (groupName) details.name = groupName;",
          "    heading.className = \"outline-title\";",
          "    counter.className = \"outline-count\";",
          "    copy.className = \"outline-copy\";",
          "    content.className = \"outline-content\";",
          "    copy.append(heading);",
          "    if (description) copy.append(createTextElement(\"small\", description));",
          "    let bar = null;",
          "    if (withBar) {",
          "      // Each module carries its own bar, so the row says how far that module is",
          "      // without opening it or doing the arithmetic from the overall number.",
          "      bar = document.createElement(\"progress\");",
          "      bar.className = \"outline-bar\";",
          "      bar.max = 1;",
          "      bar.value = 0;",
          "      bar.setAttribute(\"aria-hidden\", \"true\");",
          "      copy.append(bar);",
          "    }",
          "    summary.append(copy, counter);",
          "    details.append(summary, content);",
          "    return { details, content, counter, bar };",
          "  }"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "details and summary",
            "text": "the row is a native fold. Opening it is the browser's job, not JavaScript's."
          },
          {
            "term": "details.name",
            "text": "rows in the same group share a name, so opening one closes the other. That is what stops the module list from becoming a wall of open panels."
          },
          {
            "term": "The bar",
            "text": "only modules get one, created empty with max 1 and value 0, and filled in later by the writer above."
          },
          {
            "term": "aria-hidden on the bar",
            "text": "the counter beside it already says the number in words. A screen reader announcing a progress element as well would say it twice."
          },
          {
            "term": "The return object",
            "text": "details to append, content to fill, counter and bar for the writer. That is the whole contract the rest of the file uses."
          }
        ]
      },
      {
        "type": "h",
        "text": "Step 6. openLibrary: the order of operations"
      },
      {
        "type": "code",
        "file": "js/library.js · lines 258-286",
        "lines": [
          "  async function openLibrary() {",
          "    const catalog = await loadCatalog(semester);",
          "    const { lectures } = catalog;",
          "    moduleProgress = createModuleProgress(semester, lectures, progress);",
          "    if (!lectures.length) {",
          "      status.textContent = `No lectures for Semester ${semester} yet.`;",
          "      return;",
          "    }",
          "",
          "    const subjectById = new Map((catalog.subjects ?? []).map(subject => [subject.id, subject]));",
          "    const getSubject = lecture => subjectById.get(lecture.subjectId) ?? lecture.subject;",
          "    const groups = groupLectures(lectures, lecture => lecture.module ?? getSubject(lecture));",
          "    const returnId = params.get(\"from\");",
          "    const returnLecture = lectures.find(lecture => lecture.id === (catalog.aliases?.[returnId] ?? returnId));",
          "",
          "    recordProgress(lectures, (count, total) => {",
          "      progressText.textContent = `${count} of ${total} lectures completed`;",
          "      progressBar.max = total;",
          "      progressBar.value = count;",
          "      progressPercent.textContent = `${completionPercent(count, total)}%`;",
          "    });",
          "    for (const group of groups) {",
          "      const subjects = groupLectures(group.lectures, getSubject);",
          "      moduleList.append(createModule({ ...group, subjects }, returnLecture));",
          "    }",
          "    updateProgress();",
          "    status.hidden = true;",
          "    semesterProgress.hidden = moduleList.hidden = false;",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "Nothing in it is clever. It is all order: load the catalogue; if there is nothing in it, say so and stop; create the module progress panel; build a map from subject id to subject; group the lectures into modules; find the lecture you came from so its row can be open; write the summary strip; append one module per group; call updateProgress once; unhide the two sections and hide the status line."
      },
      {
        "type": "list",
        "items": [
          {
            "term": "catalog.aliases?.[returnId]",
            "text": "lecture.html sends you back with ?from=<id>, and the alias map finds the current id if the old one was renamed."
          },
          {
            "term": "returnLecture",
            "text": "passed down through createModule and createSubject so the right folds are open when the page appears."
          },
          {
            "term": "createModuleProgress",
            "text": "built once per semester, before any row exists, and shared by every module's Progress tab."
          },
          {
            "term": "The two hidden flags at the end",
            "text": "the status line and the two sections flip only after every module is on the page, which is why you never see a half-built library."
          },
          {
            "term": "The catch on line 288",
            "text": "if anything in that chain throws, the page says \"Library could not be loaded.\" instead of sitting on \"Loading library…\" forever."
          }
        ]
      },
      {
        "type": "h",
        "text": "What happens after the first paint"
      },
      {
        "type": "p",
        "text": "Two things at the bottom of the file cover the cases where the page is already built. popstate closes the practice view when the back button leaves it. progress.subscribe registers the re-render, and progress.refresh asks the store to read the account now, which is the call that turns saved ticks into painted ticks on a fresh load."
      },
      {
        "type": "code",
        "file": "js/library.js · lines 290-301",
        "lines": [
          "  window.addEventListener(\"popstate\", () => {",
          "    if (!history.state?.moduleQuiz && !quiz.hidden) quiz.querySelector(\"button\").click();",
          "  });",
          "",
          "  progress.subscribe(() => {",
          "    for (const checkbox of moduleList.querySelectorAll(\"input[data-lecture-id]:not(.module-progress input)\")) {",
          "      checkbox.checked = completed.has(checkbox.dataset.lectureId);",
          "    }",
          "    updateProgress();",
          "  });",
          "  await progress.refresh();",
          "});"
        ]
      },
      {
        "type": "p",
        "text": "That is the real reason updateProgress is a named function instead of a line inside openLibrary. Every change the store announces needs every number rewritten, and only the first of those moments is the first load."
      },
      {
        "type": "h",
        "text": "What this lesson leaves for later"
      },
      {
        "type": "p",
        "text": "createModule, lines 123 to 256, builds the three-way switcher (Lectures, Progress, MCQs) and loads the question bank only when you ask for it. The Progress tab comes from js/module-progress.js, which reads the semester bulletin and shares the same stores, and the MCQs panel from js/module-practice.js. That panel deserves its own lesson, and nothing in it changes what you learned here: it uses the same disclosure function and the same deferred writes."
      },
      {
        "type": "check",
        "items": [
          "Say why a module's percentage cannot be written when its row is created.",
          "Say where a tick goes the moment you click it, and what happens to it if the network is down.",
          "Say why the same groupLectures call can build modules in one semester and subjects in another.",
          "Find the line that decides which row is open when you come back from a lecture.",
          "Say what calls updateProgress after the first paint, and why it is a named function."
        ]
      },
      {
        "type": "note",
        "text": "Source: js/library.js, js/library-catalog.js and js/progress.js at rxflow cee72f1, every excerpt cut by line number, not retyped. Re-checked on 16 Dec at 1f18635: js/library.js has changed since, so these line numbers follow cee72f1 rather than the current build. The changes that matter for a reader: the ticks lived in js/library-catalog.js when the video was recorded, and a module row had two tabs where it now has three. The video was recorded against an earlier build still; where the recording and this page differ, the page is right."
      }
    ]
  },
  {
    "id": "lesson-6",
    "day": 6,
    "date": "14 Dec 2026",
    "title": "lecture.js: one lecture file, and the eight shapes it can hold",
    "tagline": "A switch over block types, a link that finds the lecture wherever it lives, and a page that does not lose your place.",
    "video": "https://t.me/rxflowlessons/4?embed=1",
    "blocks": [
      {
        "type": "p",
        "text": "This is the page you actually study from, and js/lecture.js is 574 lines of it. lecture.html is 46 lines of containers: a title, a status line, an article, a switch with two buttons, and two panels. Every word you read on a lecture page is made by this file, from a data file that is nothing but a list of blocks."
      },
      {
        "type": "note",
        "text": "The whole idea in one sentence: a lecture file is a list of blocks, and this page is a switch that turns each block into an element, with two kinds held back on purpose. Everything else in the file is about finding which lecture you asked for, and not losing your place once it is drawn."
      },
      {
        "type": "h",
        "text": "What the page gives the script"
      },
      {
        "type": "p",
        "text": "Before any code runs, lecture.html has already put the containers on the page, and it has left three things hidden: the completion label, the switch, and the MCQs panel. Nothing appears until the script has something to put in it, which is why a slow connection shows a status line and not a half-drawn page."
      },
      {
        "type": "h",
        "text": "Step 1. Eight kinds of block, one switch"
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 251-263",
        "lines": [
          "function renderBlock(block) {",
          "  switch (block.type) {",
          "    case \"heading\": {",
          "      const level = Math.min(6, Math.max(2, block.level || 2));",
          "      return lectureText(`h${level}`, block.text);",
          "    }",
          "    case \"paragraph\":",
          "      return lectureText(\"p\", block.text);",
          "    case \"citation\": {",
          "      const citation = lectureText(\"p\", block.text);",
          "      citation.className = \"lecture-citation\";",
          "      return citation;",
          "    }"
        ]
      },
      {
        "type": "p",
        "text": "A heading, a paragraph, a citation. Three cases, three one-line elements. The heading clamps its own level: whatever the data says, it can never be an h1, because the lecture title is the h1 on that page, and it can never go below h6."
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 264-282",
        "lines": [
          "    case \"list\": {",
          "      const list = document.createElement(block.ordered ? \"ol\" : \"ul\");",
          "      if (block.layout === \"columns\") list.className = \"lecture-list-columns\";",
          "      for (const [index, text] of block.items.entries()) {",
          "        const item = lectureText(\"li\", text);",
          "        const nested = block.nested?.[index];",
          "        if (nested?.length) {",
          "          const sublist = document.createElement(\"ul\");",
          "          for (const subText of nested) sublist.append(lectureText(\"li\", subText));",
          "          item.append(sublist);",
          "        }",
          "        const number = block.itemNumbers?.[index];",
          "        if (block.ordered && Number.isInteger(number)) {",
          "          item.value = number;",
          "        }",
          "        list.append(item);",
          "      }",
          "      return list;",
          "    }"
        ]
      },
      {
        "type": "p",
        "text": "The list case is the first one with real decisions in it: ordered or not, one column or several, a nested list under any item, and an item number that the data can override. That last one matters when a source numbers its list from twenty and the page must not renumber it from one."
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 283-305",
        "lines": [
          "    case \"table\":",
          "      return renderTable(block);",
          "    case \"callout\": {",
          "      const box = document.createElement(\"aside\");",
          "      box.className = `lecture-callout lecture-callout-${block.variant || \"key\"}`;",
          "      if (block.title) box.append(lectureText(\"h2\", block.title));",
          "      if (block.text) box.append(lectureText(\"p\", block.text));",
          "      if (block.items) {",
          "        const list = document.createElement(\"ul\");",
          "        for (const text of block.items) list.append(lectureText(\"li\", text));",
          "        box.append(list);",
          "      }",
          "      return box;",
          "    }",
          "    // The old per-lecture extraction dump. It is no longer printed where it sat",
          "    // in the reading; showLecture moves it into the source note at the end.",
          "    case \"details\":",
          "      return null;",
          "    // Provenance an extraction wants to keep but never show as body text:",
          "    // warnings, page and slide references, notes about the source. Anything a",
          "    // future extraction marks this way lands in the source note.",
          "    case \"source\":",
          "      return null;"
        ]
      },
      {
        "type": "p",
        "text": "Table hands off to its own function. Callout is one small element: an aside with a variant class. Two callouts exist in the whole site, against 161,969 paragraphs, so that case is cheap insurance rather than the main road. The last two cases draw nothing at all: details and source both return null. They are not shapes in the reading any more, they are provenance, and the text of all 495 details blocks across the site now lands in the source note at the end of the lecture instead of printing where it sat."
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 306-323",
        "lines": [
          "    case \"figure\": {",
          "      const figure = document.createElement(\"figure\");",
          "      const image = document.createElement(\"img\");",
          "      image.src = block.assetPath;",
          "      image.alt = block.alt ?? block.caption ?? \"\";",
          "      image.loading = \"lazy\";",
          "      image.width = block.width;",
          "      image.height = block.height;",
          "      if (block.detailAssetPath) {",
          "        const link = document.createElement(\"a\");",
          "        link.href = block.detailAssetPath;",
          "        link.target = \"_blank\";",
          "        link.rel = \"noopener\";",
          "        link.append(image);",
          "        figure.append(link);",
          "      } else {",
          "        figure.append(image);",
          "      }"
        ]
      },
      {
        "type": "p",
        "text": "Figure is the one that shows pictures: 1,708 of them across the site's 1,564 lecture files. The image is lazy, it carries its width and height so the page does not jump as it loads, and when the data gives a detailAssetPath the picture becomes a link to the full-size version. There is no default case under the switch, so a block type it does not know returns nothing at all, and the page skips it instead of printing a hole."
      },
      {
        "type": "h",
        "text": "Step 2. renderTable: the only nested markup on the page"
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 229-249",
        "lines": [
          "function renderTable(block) {",
          "  const wrapper = document.createElement(\"div\");",
          "  const table = document.createElement(\"table\");",
          "  const header = table.createTHead().insertRow();",
          "  const body = table.createTBody();",
          "",
          "  wrapper.className = \"lecture-table\";",
          "  for (const column of block.columns) {",
          "    const cell = lectureText(\"th\", column);",
          "    cell.scope = \"col\";",
          "    header.append(cell);",
          "  }",
          "  for (const values of block.rows) {",
          "    const row = body.insertRow();",
          "    for (const value of values) {",
          "      row.insertCell().textContent = cleanExtractedText(value);",
          "    }",
          "  }",
          "  wrapper.append(table);",
          "  return wrapper;",
          "}"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "createTHead and createTBody",
            "text": "the header row is built through the table API, so the browser keeps the header and the body as separate sections."
          },
          {
            "term": "cell.scope = \"col\"",
            "text": "one attribute, and a screen reader can tell you which column a number belongs to."
          },
          {
            "term": "The wrapper div",
            "text": "a table wider than a phone has to scroll sideways inside something. This is that something."
          },
          {
            "term": "textContent",
            "text": "every cell is text, never markup. A lecture file cannot inject an element into the page through a table, and the cell text goes through cleanExtractedText first, which turns the symbol-font bullets of the old slides into real ones."
          }
        ]
      },
      {
        "type": "h",
        "text": "Step 3. Two views, and the questions that wait"
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 14-21",
        "lines": [
          "function setupLectureViews(semester, lectureId) {",
          "  const viewSwitch = document.getElementById(\"lecture-switch\");",
          "  const readingButton = document.getElementById(\"reading-button\");",
          "  const mcqButton = document.getElementById(\"mcq-button\");",
          "  const readingPanel = document.getElementById(\"reading-panel\");",
          "  const mcqPanel = document.getElementById(\"mcq-panel\");",
          "",
          "  let request;"
        ]
      },
      {
        "type": "p",
        "text": "Five containers, and one variable that holds a request. The request is the whole reason a lecture opens quickly: the reading panel is what you came for, and the question bank for a semester is a much bigger file, so nothing asks for it until you press MCQs."
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 23-42",
        "lines": [
          "  async function displayQuestions() {",
          "    const status = createTextElement(\"p\", \"Loading MCQs…\");",
          "    status.setAttribute(\"role\", \"status\");",
          "    mcqPanel.replaceChildren(status);",
          "",
          "    try {",
          "      const bank = await loadPracticeQuestions(semester);",
          "      const questions = bank.filter(question => question.lectureIds.includes(lectureId));",
          "      if (questions.length === 0) {",
          "        status.textContent = \"No MCQs for this lecture yet.\";",
          "        return;",
          "      }",
          "      const items = questions.map((question, index) =>",
          "        question.showAsWritten ? renderWrittenQuestion(question, index) : renderQuestion(question, index));",
          "      mcqPanel.replaceChildren(...items);",
          "    } catch {",
          "      request = null;",
          "      status.textContent = \"MCQs could not be loaded.\";",
          "    }",
          "  }"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "request ??= displayQuestions()",
            "text": "the click stores the request the first time and reuses it after, so a second click cannot start a second one."
          },
          {
            "term": "bank.filter(...lectureIds.includes(lectureId))",
            "text": "the bank holds every question in the semester; this keeps the ones that name this lecture."
          },
          {
            "term": "The empty state",
            "text": "a lecture with no questions says so, in the panel, rather than showing an empty list."
          },
          {
            "term": "The catch",
            "text": "on failure the stored request is cleared, so the button works again instead of being dead for the rest of the visit."
          }
        ]
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 44-63",
        "lines": [
          "  function showView(showMcqs) {",
          "    const mcqsAreVisible = !mcqPanel.hidden;",
          "    if (showMcqs === mcqsAreVisible) return;",
          "",
          "    const wasPinned = viewSwitch.getBoundingClientRect().top <= 0;",
          "    readingPanel.hidden = showMcqs;",
          "    mcqPanel.hidden = !showMcqs;",
          "    readingButton.classList.toggle(\"active\", !showMcqs);",
          "    mcqButton.classList.toggle(\"active\", showMcqs);",
          "    readingButton.setAttribute(\"aria-pressed\", String(!showMcqs));",
          "    mcqButton.setAttribute(\"aria-pressed\", String(showMcqs));",
          "",
          "    if (wasPinned) lectureTitle.scrollIntoView({ block: \"start\" });",
          "  }",
          "",
          "  readingButton.addEventListener(\"click\", () => showView(false));",
          "  mcqButton.addEventListener(\"click\", () => {",
          "    showView(true);",
          "    request ??= displayQuestions();",
          "  });"
        ]
      },
      {
        "type": "p",
        "text": "showView keeps four things in agreement: which panel is hidden, which button looks active, what each button says to a screen reader, and where the page is scrolled. That last one is the one you feel: it notes whether the switch was pinned to the top when you clicked, and only then scrolls the title back into view, so changing view from the top of the page does not jump you anywhere."
      },
      {
        "type": "h",
        "text": "Step 4. showLecture: load the file, check it, draw it"
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 397-411",
        "lines": [
          "async function showLecture(lecture, semester) {",
          "  lectureTitle.textContent = lecture.title;",
          "  document.title = `${lecture.title} | RxFlow`;",
          "  lectureBack.href = `library.html?from=${encodeURIComponent(lecture.id)}`;",
          "",
          "  try {",
          "    await loadScript(`content/${semester}/lectures/${encodeURIComponent(lecture.id)}.js`);",
          "    const data = window.lectureData;",
          "    if (data?.id !== lecture.id) throw new Error(\"Invalid lecture content.\");",
          "",
          "    const content = document.createDocumentFragment();",
          "    const warnings = data.contentWarnings ?? [];",
          "    const sourceTexts = [];",
          "    const sourceBlockIndexes = [];",
          "    const renderedBlocks = [];"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "document.title",
            "text": "the browser tab names the lecture, which is what a bookmark or a shared link carries."
          },
          {
            "term": "lectureBack.href",
            "text": "the back link already knows the id, so the library can open the right row and land you back where you were."
          },
          {
            "term": "data?.id !== lecture.id",
            "text": "the file you loaded has to be the lecture you asked for. One comparison stops the wrong content being drawn under the right title."
          },
          {
            "term": "contentWarnings",
            "text": "collected here and handed to the source note, which sits collapsed at the end of the lecture; a page with almost no readable body opens that note instead, because then the note is the only thing that explains what is missing."
          }
        ]
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 413-432",
        "lines": [
          "    for (const [index, block] of data.blocks.entries()) {",
          "      const resolved = resolveSourceBlock(block);",
          "      if (resolved?.note) {",
          "        sourceTexts.push(resolved.note);",
          "        sourceBlockIndexes.push(index);",
          "        renderedBlocks.push(null);",
          "        continue;",
          "      }",
          "      if (resolved?.drop) {",
          "        renderedBlocks.push(null);",
          "        continue;",
          "      }",
          "      const effective = resolved?.text === undefined ? block : { ...block, text: resolved.text };",
          "      const element = renderBlock(effective);",
          "      renderedBlocks.push(element ?? null);",
          "      if (element) {",
          "        bodyBlocks += 1;",
          "        content.append(element);",
          "      }",
          "    }"
        ]
      },
      {
        "type": "p",
        "text": "Below that, the page keeps every element it just made in an array, in order, with null in the slots a block did not draw, so the indexes still line up with the data. A link can carry ?block=17, and the page will highlight the eighteenth block, scroll it to the middle of the screen, and mark the words from ?q=. That is how a note in Notion can point at one paragraph of a lecture."
      },
      {
        "type": "p",
        "text": "Last, the review status. A lecture file can say it needs review, and the page prints that under the title rather than letting a checked-looking page imply the content was verified."
      },
      {
        "type": "h",
        "text": "Step 5. openLecture: finding the lecture that the link names"
      },
      {
        "type": "p",
        "text": "This is the part of the file that earns its length. A lecture link is just an id in a query string, and ids travel: through chats, through Notion, through old bookmarks, and through a site that has been reorganised more than once. So the page does not trust the id on its own."
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 499-529",
        "lines": [
          "async function openLecture() {",
          "  const params = new URLSearchParams(location.search);",
          "  const lectureId = params.get(\"id\");",
          "  const prefix = lectureId?.split(\"-\")[0];",
          "  if (!lectureId) {",
          "    // A link with no id at all cannot be resolved. Send the reader back to the",
          "    // library instead of calling a lecture out of date.",
          "    location.replace(`library.html?semester=${encodeURIComponent(getSelectedSemester())}`);",
          "    return;",
          "  }",
          "",
          "  // The catalog that drew the link comes first, then the id's own prefix, then",
          "  // every other catalog: a lecture opens wherever it actually lives.",
          "  const linkSemester = params.get(\"semester\");",
          "  const candidates = [linkSemester, prefix]",
          "    .filter((value, index, all) => isSupportedSemester(value) && all.indexOf(value) === index);",
          "",
          "  let semester = null;",
          "  let found = null;",
          "  for (const candidate of candidates) {",
          "    found = findLecture(await loadCatalog(candidate), lectureId);",
          "    if (!found) {",
          "      // A cached catalog can hand out an id this page cannot see; one read that",
          "      // skips the cache settles whether the link is really dead.",
          "      found = findLecture(await loadCatalog(candidate, { fresh: true }), lectureId);",
          "    }",
          "    if (found) {",
          "      semester = candidate;",
          "      break;",
          "    }",
          "  }"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "The candidates",
            "text": "the semester the link came from first, then the prefix inside the id, deduplicated. Those are the two best guesses and they cost nothing."
          },
          {
            "term": "fresh: true",
            "text": "if a candidate's catalogue says no, the page asks that same catalogue again with the cache skipped. A cached catalogue can hand out an id the page cannot see."
          },
          {
            "term": "findLectureElsewhere",
            "text": "only then does it read the other catalogues, because a lecture opens wherever it actually lives, not where the link claims."
          },
          {
            "term": "canonicalId",
            "text": "when two ids were merged, the old one redirects to the kept one, so every old link keeps working."
          }
        ]
      },
      {
        "type": "p",
        "text": "If nothing matches, the page says the link is out of date and prints the id it could not find. That small line is deliberate: it is the only thing that tells you which of your links was wrong."
      },
      {
        "type": "h",
        "text": "Step 6. The tick at the top of the page"
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 551-565",
        "lines": [
          "  const completion = document.getElementById(\"lecture-completion\");",
          "  if (!document.body.classList.contains(\"embedded\")) {",
          "    const progress = progressStore(\"lecture\", semester);",
          "    const checkbox = createLectureCompletion(lecture.id, lecture.title, progress);",
          "    const text = createTextElement(\"span\", \"\");",
          "    completion.append(checkbox, text);",
          "    const render = () => {",
          "      checkbox.checked = progress.ids.has(lecture.id);",
          "      text.textContent = checkbox.checked ? \"Completed\" : \"Mark as complete\";",
          "    };",
          "    render();",
          "    progress.subscribe(render);",
          "    void progress.refresh();",
          "    completion.hidden = false;",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "The completion control is the same one the library draws, from the same two functions in js/library-catalog.js: one checkbox, one local write, one account write. The page adds two things of its own. The label changes from \"Mark as complete\" to \"Completed\" as you tick it, and after the page is already drawn it asks the account whether this lecture was finished elsewhere, and ticks itself if it was."
      },
      {
        "type": "h",
        "text": "One line worth its own minute"
      },
      {
        "type": "code",
        "file": "js/lecture.js · lines 1-7",
        "lines": [
          "if (new URLSearchParams(location.search).has(\"embed\")) {",
          "  document.addEventListener(\"keydown\", event => {",
          "    // \"*\" because a file:// page has the origin \"null\", which is not a valid target origin.",
          "    // The parent checks that the message comes from this frame's window.",
          "    if (event.key === \"Escape\") window.parent.postMessage({ lecturePanel: \"close\" }, \"*\");",
          "  });",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "A lecture page can also open inside a panel on another page. In that mode Escape tells the parent window to close the panel. The comment explains the \"*\": a page opened from a local file has the origin \"null\", which is not a valid target origin, so the message is sent to any parent, and the parent is the one that checks where it came from. The class that drops the header and margins in that mode is added elsewhere, by js/semester-navigation.js, which every page loads."
      },
      {
        "type": "h",
        "text": "What this lesson leaves for later"
      },
      {
        "type": "p",
        "text": "The MCQs view draws its questions with renderQuestion and displayPracticeList, which live in js/practice.js and js/module-practice.js. That is the next lesson's subject, and nothing in it changes what you learned here: it is another switch over data, into another set of elements."
      },
      {
        "type": "check",
        "items": [
          "Say what a lecture file contains, in one sentence, without naming a single field.",
          "Say which three things on lecture.html are hidden until the script has something to put in them.",
          "Say why the question bank loads on a click instead of with the page.",
          "Say what ?block=17 does and where the page remembers the elements it needs for it.",
          "Say what the page tries, in order, before it decides a lecture link is dead."
        ]
      },
      {
        "type": "note",
        "text": "Source: js/lecture.js at rxflow cee72f1, every excerpt cut by line number, not retyped. Re-checked on 16 Dec at 1f18635: the file has changed since, so these line numbers follow cee72f1 rather than the current build. The video was recorded against an earlier build still; where the recording and this page differ, the page is right."
      }
    ]
  },
  {
    "id": "lesson-7",
    "day": 7,
    "date": "15 Dec 2026",
    "title": "practice.js: one question becomes a card, and your answer survives the page",
    "tagline": "A radio group, a reveal, a lecture in a dialog, and a score that counts what you answered rather than what you skipped.",
    "blocks": [
      {
        "type": "note",
        "text": "The video for this lesson is coming, and it will be added to this same page when it is ready."
      },
      {
        "type": "p",
        "text": "The practice panel is where the studying actually happens: 7,701 questions across ten semesters, drawn one card at a time. Two files run it. js/practice.js is 276 lines and knows how to draw one question. js/module-practice.js is 432 lines and knows how to run a session over a list of them: what to save, what to shuffle, and what to say at the end. lecture.html, library.html and exam-practice.html all load practice.js; only the library loads module-practice.js."
      },
      {
        "type": "note",
        "text": "The whole idea in one sentence: a question is a card with a prompt, options and a line of feedback, and nearly everything else in these two files is about remembering which card you answered and putting it back when you return."
      },
      {
        "type": "h",
        "text": "What the panel is given"
      },
      {
        "type": "p",
        "text": "Neither file invents a question. The bank arrives as one script per semester, and loadPracticeQuestions is the only place that knows its shape. There are two shapes in the data: the newer window.practiceQuestions, and the older window.lectureMcqs, an object keyed by lecture id. Both come out of here as one flat list, and every question from the old shape gets its lecture id attached on the way through, because everything downstream filters by that id."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 265-276",
        "lines": [
          "async function loadPracticeQuestions(semester) {",
          "  await loadScript(`content/${semester}/mcqs.js`);",
          "  if (Array.isArray(window.practiceQuestions)) return withUniqueOptionLists(resolvePlacements(window.practiceQuestions));",
          "",
          "  const legacyBank = window.lectureMcqs;",
          "  if (!legacyBank || typeof legacyBank !== \"object\" || Array.isArray(legacyBank)) {",
          "    throw new Error(\"Invalid MCQ bank.\");",
          "  }",
          "  return withUniqueOptionLists(Object.entries(legacyBank).flatMap(([lectureId, questions]) =>",
          "    questions.map(question => ({ ...question, lectureIds: [lectureId] }))",
          "  ));",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "Three of the ten semesters have no bank at all, and 402, the semester the app opens on, holds three questions. So the empty state you will meet further down is not hypothetical. Most of what you can practise comes from 101, 102, 201 and 202, which carry 2,043, 1,253, 1,720 and 1,004 questions between them."
      },
      {
        "type": "h",
        "text": "Step 1. One question, one card"
      },
      {
        "type": "p",
        "text": "renderQuestion is the heart of the file. It builds one section, and every part of that section is named and configured before anything is appended to it."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 132-150",
        "lines": [
          "function renderQuestion(question, index, session) {",
          "  const card = document.createElement(\"section\");",
          "  const prompt = createTextElement(\"h3\", `${index + 1}. ${question.question}`);",
          "  const feedback = document.createElement(\"p\");",
          "  const citations = createCitations(question);",
          "  const options = [];",
          "  card.className = \"mcq-question\";",
          "  // So a search result can land on this exact question.",
          "  card.dataset.questionId = questionKey(question);",
          "  prompt.className = \"mcq-prompt\";",
          "  renderedQuestionCount += 1;",
          "  prompt.id = `mcq-prompt-${renderedQuestionCount}`;",
          "  card.setAttribute(\"role\", \"group\");",
          "  card.setAttribute(\"aria-labelledby\", prompt.id);",
          "  feedback.className = \"mcq-feedback\";",
          "  feedback.setAttribute(\"role\", \"status\");",
          "  card.append(prompt);",
          "  const badge = createQuestionBadge(question);",
          "  if (badge) card.append(badge);"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "card.dataset.questionId",
            "text": "questionKey comes from js/content-utils.js, and this attribute is what lets a search result land on one exact question."
          },
          {
            "term": "prompt.id and aria-labelledby",
            "text": "the card is a group whose name is the question itself, so a screen reader reads the stem with every option instead of reading the options alone."
          },
          {
            "term": "role=\"status\" on the feedback line",
            "text": "the verdict is announced when it changes, without moving focus away from the option you clicked."
          },
          {
            "term": "createQuestionBadge",
            "text": "1,937 questions in the bank carry an exam badge and 3,002 carry an importance, and this badge is the only place either shows."
          }
        ]
      },
      {
        "type": "p",
        "text": "There is a comment just above the function that explains why the card is a section and not a fieldset, and it is worth its own minute, because it is a layout bug written down."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 124-130",
        "lines": [
          "// One card per question. The prompt used to be a <legend>, which the browser lays",
          "// out in the fieldset's border area: the card's own background started below it,",
          "// so the first line of the question sat on the page background, looked detached",
          "// from the options, and could be clipped by the sticky bar above it. A section",
          "// with its own heading keeps the stem, the options and the feedback inside one",
          "// card, and the radio group keeps its name through aria-labelledby.",
          "let renderedQuestionCount = 0;"
        ]
      },
      {
        "type": "p",
        "text": "The prompt used to be a legend inside a fieldset. The browser lays a legend out in the border area of its fieldset, so the card's own background started below the question, the first line sat on the page background, and on a phone it could be clipped by the sticky bar. A section with its own heading keeps the stem, the options and the feedback inside one box, and aria-labelledby keeps the radio group's name."
      },
      {
        "type": "h",
        "text": "Step 2. The reveal"
      },
      {
        "type": "p",
        "text": "Answering runs one function. It decides what to say, and then, if there is a session behind the card, it freezes the card so the answer cannot be changed."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 152-169",
        "lines": [
          "  function revealAnswer(value) {",
          "    if (!question.correctOptionId) {",
          "      feedback.textContent = question.explanation;",
          "    } else {",
          "      const result = value === question.correctOptionId ? \"Correct.\" : \"Incorrect.\";",
          "      feedback.textContent = `${result} ${question.explanation ?? \"\"}`;",
          "    }",
          "    if (citations) citations.hidden = false;",
          "    if (!session) return;",
          "    for (const input of options) {",
          "      input.disabled = true;",
          "      input.checked = input.value === value;",
          "      input.parentElement.classList.toggle(\"answer-correct\", input.value === question.correctOptionId);",
          "      input.parentElement.classList.toggle(\"answer-incorrect\",",
          "        Boolean(question.correctOptionId) && input.checked && input.value !== question.correctOptionId);",
          "    }",
          "    if (check) check.hidden = true;",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "Three cases live in there. A question with no correct answer prints only its explanation, which is what the 49 unscored questions in the bank do. A right answer prints Correct and the explanation. A wrong one prints Incorrect and the same explanation. The citations, if the question has any, only appear now, and 754 questions carry one."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 172-189",
        "lines": [
          "  for (const option of question.options) {",
          "    const label = document.createElement(\"label\");",
          "    const input = document.createElement(\"input\");",
          "    input.type = \"radio\";",
          "    input.name = `question-${index}`;",
          "    input.value = option.id;",
          "    input.addEventListener(\"change\", () => {",
          "      if (session && !session.instant) {",
          "        check.disabled = false;",
          "        return;",
          "      }",
          "      revealAnswer(input.value);",
          "      if (session) session.onAnswer(input.value);",
          "    });",
          "    label.append(input, createTextElement(\"span\", option.text));",
          "    options.push(input);",
          "    card.append(label);",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "Each option is a label wrapping a radio, so the whole row is clickable, not just the dot. With a session that is not in instant mode, a change only enables the Check answer button; the reveal waits for the click. In instant mode, which is how the module feed runs, the change reveals at once and reports the answer to the session."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 191-206",
        "lines": [
          "  if (session && !session.instant) {",
          "    check = createTextElement(\"button\", \"Check answer\");",
          "    check.className = \"primary-button\";",
          "    check.type = \"button\";",
          "    check.disabled = true;",
          "    check.addEventListener(\"click\", () => {",
          "      const selected = options.find(input => input.checked);",
          "      if (!selected) return;",
          "      revealAnswer(selected.value);",
          "      session.onAnswer(selected.value);",
          "    });",
          "    card.append(check);",
          "  }",
          "  card.append(feedback);",
          "  if (citations) card.append(citations);",
          "  if (session && session.answer !== undefined) revealAnswer(session.answer);"
        ]
      },
      {
        "type": "p",
        "text": "The last line is the one that makes a returning session work. If the session already holds an answer for this question, the card reveals it while it is being built, before you have touched anything, so a set you left half done comes back looking the way you left it."
      },
      {
        "type": "h",
        "text": "Step 3. The written question"
      },
      {
        "type": "p",
        "text": "Not every question has options. 78 of the 7,701 are written answers, and they get their own small renderer."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 210-229",
        "lines": [
          "function renderWrittenQuestion(question, index) {",
          "  const card = document.createElement(\"article\");",
          "  card.className = \"mcq-question written-question\";",
          "  card.dataset.questionId = questionKey(question);",
          "  const prompt = createTextElement(\"p\", `${index + 1}. ${question.question}`);",
          "  prompt.className = \"written-prompt\";",
          "  card.append(prompt);",
          "  if (question.examBadge) card.append(createQuestionBadge(question));",
          "",
          "  const reveal = document.createElement(\"details\");",
          "  const summary = createTextElement(\"summary\", \"Show answer\");",
          "  const savedOption = question.options.find(option => option.id === question.correctOptionId);",
          "  const answer = question.writtenAnswer ?? savedOption?.text ?? \"Answer unavailable.\";",
          "  reveal.append(summary, createTextElement(\"p\", answer));",
          "  reveal.addEventListener(\"toggle\", () => {",
          "    summary.textContent = reveal.open ? \"Hide answer\" : \"Show answer\";",
          "  });",
          "  card.append(reveal);",
          "  return card;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "It is a details element, closed, with the answer inside. The summary line renames itself when you open it, so a closed card says Show answer and an open one says Hide answer. There is no radio group, no feedback line and nothing to score, which is why isCorrect in the other file asks about correctOptionId before it asks anything else."
      },
      {
        "type": "h",
        "text": "Step 4. Two options that read the same"
      },
      {
        "type": "p",
        "text": "This next pair of functions is a repair, and it was written because of a complaint. A source file carried the same option twice, once as ESV and once as ESV. with the full stop, and a student who picked the copy that was not the key was told they were wrong for choosing the right thing."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 236-259",
        "lines": [
          "function optionKey(text) {",
          "  return String(text ?? \"\").trim().toLowerCase().replace(/\\s+/g, \" \").replace(/[.,;:]+$/, \"\");",
          "}",
          "",
          "function withUniqueOptions(question) {",
          "  if (!Array.isArray(question?.options) || question.options.length < 2) return question;",
          "  const kept = [];",
          "  const byKey = new Map();",
          "  for (const option of question.options) {",
          "    const key = optionKey(option?.text);",
          "    const existing = byKey.get(key);",
          "    if (!existing) {",
          "      byKey.set(key, option);",
          "      kept.push(option);",
          "      continue;",
          "    }",
          "    // The twin the key points at is the one worth keeping.",
          "    if (option.id === question.correctOptionId && existing.id !== question.correctOptionId) {",
          "      kept[kept.indexOf(existing)] = option;",
          "      byKey.set(key, option);",
          "    }",
          "  }",
          "  return kept.length === question.options.length ? question : { ...question, options: kept };",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "optionKey lowercases the text, collapses spaces and strips trailing punctuation, so the two copies collide on one key. withUniqueOptions keeps one of them, and when the key points at the copy it is about to drop, it swaps that copy in and drops the other. The count check at the end means a question with nothing to repair is returned as it was, not copied."
      },
      {
        "type": "p",
        "text": "Honesty about this one: the guard is insurance now, not a live bug. In today's data it finds nothing. No question in any semester has two options that read the same, so this code does not run on a normal page load. It stays because the banks are generated from source files and the next import can bring the twins back, and because the failure it prevents is silent and unfair rather than loud."
      },
      {
        "type": "h",
        "text": "Step 5. A lecture inside a dialog"
      },
      {
        "type": "p",
        "text": "A question can point at the passage it came from, and the passage opens without leaving the quiz. That is a dialog with an iframe inside it, built once, the first time a citation is opened."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 29-51",
        "lines": [
          "function createLecturePanel() {",
          "  const panel = document.createElement(\"dialog\");",
          "  const close = createTextElement(\"button\", \"X\");",
          "  const frame = document.createElement(\"iframe\");",
          "  panel.id = \"lecture-panel\";",
          "  panel.className = \"lecture-panel\";",
          "  close.type = \"button\";",
          "  close.className = \"lecture-panel-close\";",
          "  close.setAttribute(\"aria-label\", \"Close lecture\");",
          "  frame.title = \"Lecture\";",
          "  panel.append(close, frame);",
          "",
          "  // X button and Escape both just close the dialog; the \"close\" event below tidies up.",
          "  close.addEventListener(\"click\", closeLecturePanel);",
          "  panel.addEventListener(\"close\", () => {",
          "    frame.contentWindow.location.replace(\"about:blank\");",
          "    document.body.style.overflow = \"\";",
          "    // Remove the history entry we added on open, so Back does not land on a dead step.",
          "    if (lecturePanelOpenedFromHistory) {",
          "      lecturePanelOpenedFromHistory = false;",
          "      history.back();",
          "    }",
          "  });"
        ]
      },
      {
        "type": "p",
        "text": "The close event is where the tidying happens: the frame is blanked so the lecture stops running behind a closed panel, the page's scroll is handed back, and if this panel put a history entry there, it steps back over it."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 52-58",
        "lines": [
          "  // Escape pressed while the lecture inside the frame has focus: the frame sends us a message.",
          "  // The frame is identified by its window, not by origin: on file:// every origin is \"null\",",
          "  // so an origin check either passes for anything or fails for the real frame.",
          "  window.addEventListener(\"message\", event => {",
          "    if (event.source !== frame.contentWindow) return;",
          "    if (event.data?.lecturePanel === \"close\") close.click();",
          "  });"
        ]
      },
      {
        "type": "p",
        "text": "This is the other half of the block you saw in lesson 6. The lecture page, opened with embed=1, listens for Escape and posts a message to its parent window. Here the parent accepts that message only from its own frame, and it identifies the frame by window rather than by origin, because a page opened from a file has the origin null, and an origin check would either pass for anything or fail for the real frame."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 64-89",
        "lines": [
          "function openLecturePanel(citation, { fromHistory = false } = {}) {",
          "  if (!lecturePanel) createLecturePanel();",
          "  lecturePanelCitation = citation;",
          "  // A name the screen reader can announce when the dialog opens.",
          "  lecturePanel.setAttribute(\"aria-label\", `Lecture passage from ${citation.lectureTitle}`);",
          "  // replace() loads the page without adding a browser-history step, so Back stays simple.",
          "  lecturePanelFrame.contentWindow.location.replace(`lecture.html?id=${encodeURIComponent(citation.lectureId)}&block=${citation.blockIndex}&embed=1`);",
          "  document.body.style.overflow = \"hidden\";",
          "  if (!lecturePanel.open) lecturePanel.showModal();",
          "  if (fromHistory) {",
          "    lecturePanelOpenedFromHistory = true;",
          "    return;",
          "  }",
          "  if (!lecturePanelOpenedFromHistory) {",
          "    // Keep the passage itself in the entry: memory alone loses it on reload.",
          "    history.pushState({",
          "      lecturePanel: true,",
          "      citation: {",
          "        lectureId: citation.lectureId,",
          "        blockIndex: citation.blockIndex,",
          "        lectureTitle: citation.lectureTitle",
          "      }",
          "    }, \"\");",
          "    lecturePanelOpenedFromHistory = true;",
          "  }",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "The frame is loaded with replace() so that opening a passage adds no history step of its own, and the panel then pushes one entry carrying the citation itself, not just a flag. That is why Back closes the panel instead of leaving the page."
      },
      {
        "type": "code",
        "file": "js/practice.js · lines 91-102",
        "lines": [
          "function restoreLecturePanel(state) {",
          "  if (state?.lecturePanel) {",
          "    const citation = state.citation ?? lecturePanelCitation;",
          "    if (citation) openLecturePanel(citation, { fromHistory: true });",
          "    return;",
          "  }",
          "  lecturePanelOpenedFromHistory = false;",
          "  closeLecturePanel();",
          "}",
          "",
          "window.addEventListener(\"popstate\", event => restoreLecturePanel(event.state));",
          "restoreLecturePanel(history.state);"
        ]
      },
      {
        "type": "p",
        "text": "restoreLecturePanel runs at load as well as on popstate, so a reload with the panel open lands with the same passage open again, from the citation kept in the history entry."
      },
      {
        "type": "h",
        "text": "Step 6. Answers that survive the page"
      },
      {
        "type": "p",
        "text": "Saving is the other file's job, and it starts with a key, because two semesters must not write over each other."
      },
      {
        "type": "code",
        "file": "js/module-practice.js · lines 7-31",
        "lines": [
          "function answersKey(key) {",
          "  return accountKey(getSelectedSemester() + \":answers:\" + key);",
          "}",
          "",
          "function readSavedAnswers(storeKey) {",
          "  if (!storeKey) return {};",
          "  try {",
          "    const raw = localStorage.getItem(answersKey(storeKey)) ??",
          "      localStorage.getItem(accountKey(\"rxflow-mcq-answers:\" + storeKey));",
          "    const parsed = raw ? JSON.parse(raw) : null;",
          "    return parsed && typeof parsed === \"object\" ? parsed : {};",
          "  } catch {",
          "    return {};",
          "  }",
          "}",
          "",
          "function writeSavedAnswers(storeKey, saved) {",
          "  if (!storeKey) return true;",
          "  try {",
          "    localStorage.setItem(answersKey(storeKey), JSON.stringify(saved));",
          "    return true;",
          "  } catch {",
          "    return false;",
          "  }",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "accountKey comes from js/progress.js and prefixes the key with the account; the semester goes in front of the set key, so 101 and 201 can hold different answers to the same set name. The second read is a legacy key, kept so answers saved before the key was renamed are still found. Read and write are both wrapped in try/catch, because local storage can be full or switched off, and the panel needs to keep working when it is."
      },
      {
        "type": "code",
        "file": "js/module-practice.js · lines 42-66",
        "lines": [
          "function snapshotAnswers(answers) {",
          "  const saved = {};",
          "  for (const [question, optionId] of answers) {",
          "    const option = (question.options ?? []).find(entry => entry.id === optionId);",
          "    if (!option) continue;",
          "    // The text is stored with the id: a duplicate option may be dropped later,",
          "    // and the answer still has to point at the copy that stayed.",
          "    saved[questionKey(question)] = { id: option.id, text: option.text };",
          "  }",
          "  return saved;",
          "}",
          "",
          "function restoreAnswers(questions, storeKey) {",
          "  const saved = readSavedAnswers(storeKey);",
          "  const answers = new Map();",
          "  for (const question of questions) {",
          "    const entry = saved[questionKey(question)] ?? saved[oldPromptKey(question)];",
          "    if (!entry) continue;",
          "    const options = question.options ?? [];",
          "    const match = options.find(option => optionKey(option.text) === optionKey(entry.text)) ??",
          "      options.find(option => option.id === entry.id);",
          "    if (match) answers.set(question, match.id);",
          "  }",
          "  return answers;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "snapshotAnswers stores the option's text next to its id, and that is deliberate: a duplicate option may be dropped later, and the answer still has to point at the copy that stayed. restoreAnswers then matches by text first and by id second, which is what lets a saved answer survive a re-import that renumbers the options underneath it."
      },
      {
        "type": "h",
        "text": "Step 7. Sets, and a session made of the topics you pick"
      },
      {
        "type": "p",
        "text": "groupCollections turns a flat list into one row per set, named Subject · Topic from the source names, sorted, and it keeps the set's key on the row, because that key is what the answers are saved under."
      },
      {
        "type": "code",
        "file": "js/module-practice.js · lines 80-100",
        "lines": [
          "function groupCollections(questions, subjectTitle, moduleTitle) {",
          "  const groups = new Map();",
          "  for (const question of questions) {",
          "    const set = describeQuestionSet(question, subjectTitle);",
          "    if (!groups.has(set.key)) {",
          "      groups.set(set.key, {",
          "        // The key is what the answers are saved under, so the row keeps it.",
          "        key: set.key,",
          "        kind: set.kind,",
          "        topic: set.topic,",
          "        year: set.year,",
          "        subject: set.subject || moduleTitle || \"\",",
          "        questions: [],",
          "      });",
          "    }",
          "    groups.get(set.key).questions.push(question);",
          "  }",
          "  return [...groups.values()]",
          "    .map(collection => ({ ...collection, name: setLabel(collection.subject, collection.topic) }))",
          "    .sort(compareSets);",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "The naming and the sort live in js/mcq-sets.js. This function only groups and carries the key through."
      },
      {
        "type": "p",
        "text": "Mixed practice sits above every set, and its key cannot come from a row, because the list is built fresh each time you tick topics."
      },
      {
        "type": "code",
        "file": "js/module-practice.js · lines 70-77",
        "lines": [
          "function mixedStoreKey(moduleTitle, questions, key = questionKey) {",
          "  const seed = questions.map(key).sort().join(\"|\");",
          "  let hash = 0;",
          "  for (let index = 0; index < seed.length; index += 1) {",
          "    hash = (hash * 31 + seed.charCodeAt(index)) % 2147483647;",
          "  }",
          "  return `mixed|${moduleTitle}|${questions.length}|${hash}`;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "A hash over the question keys, the module title and the count. Pick the same topics tomorrow and the same key comes back, so yesterday's answers are still waiting. Add one topic and it is a new session, which is what you would expect."
      },
      {
        "type": "code",
        "file": "js/module-practice.js · lines 198-224",
        "lines": [
          "  form.addEventListener(\"submit\", event => {",
          "    event.preventDefault();",
          "    const picked = boxes.filter(entry => entry.box.checked);",
          "    if (!picked.length) {",
          "      message.textContent = \"Tick at least one topic first.\";",
          "      return;",
          "    }",
          "    message.textContent = \"\";",
          "    const pickedQuestions = selectedQuestions();",
          "    const questions = shuffleQuestions(uniqueQuestions(pickedQuestions));",
          "    const storeKey = mixedStoreKey(moduleTitle, questions);",
          "    const oldKey = mixedStoreKey(moduleTitle, pickedQuestions, q =>",
          "      getSelectedSemester() === \"402\" ? oldPromptKey(q) : questionKey(q));",
          "    if (oldKey !== storeKey) {",
          "      try {",
          "        const imported = localStorage.getItem(accountKey(\"rxflow-mcq-answers:\" + oldKey));",
          "        if (imported && !localStorage.getItem(answersKey(storeKey))) {",
          "          localStorage.setItem(answersKey(storeKey), imported);",
          "        }",
          "      } catch { /* Local storage is optional. */ }",
          "    }",
          "    onStart();",
          "    openModuleQuiz(quiz, `${moduleTitle} · Mixed practice (${picked.length} ${picked.length === 1 ? \"topic\" : \"topics\"})`, questions, onExit, {",
          "      topicOf: question => labelByQuestion.get(question) ?? question.subtopic ?? \"NL\",",
          "      storeKey",
          "    });",
          "  });"
        ]
      },
      {
        "type": "p",
        "text": "The handler shuffles and deduplicates before it builds the key, so the same topics picked in a different order are still the same session. The oldKey branch is a migration: it computes the key the 402 banks used before the question ids changed, and copies those answers across once, only if the new key has nothing saved yet."
      },
      {
        "type": "h",
        "text": "Step 8. The session"
      },
      {
        "type": "code",
        "file": "js/module-practice.js · lines 251-268",
        "lines": [
          "function openModuleQuiz(quiz, moduleTitle, selection, onExit, options = {}) {",
          "  let questions = selection;",
          "  const storeKey = options.storeKey ?? \"\";",
          "  let retrying = false;",
          "  // Coming back to a set picks up where it was left: the answers saved against",
          "  // this row are put back before the first question renders.",
          "  let answers = restoreAnswers(questions, storeKey);",
          "  let feedObserver = null;",
          "  quiz.hidden = false;",
          "",
          "  const warning = createTextElement(\"p\", \"Answers could not be saved on this device. Leaving this page may lose your changes.\");",
          "  warning.className = \"quiz-save-warning\";",
          "  warning.setAttribute(\"role\", \"alert\");",
          "  warning.hidden = true;",
          "",
          "  function remember() {",
          "    if (!retrying) warning.hidden = writeSavedAnswers(storeKey, snapshotAnswers(answers));",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "openModuleQuiz restores the answers for this row before a single card is drawn. remember() writes the whole map after every answer, and when that write fails the warning appears under the progress bar and says answers may not survive leaving the page."
      },
      {
        "type": "code",
        "file": "js/module-practice.js · lines 399-427",
        "lines": [
          "    function renderChunk() {",
          "      const chunk = questions.slice(rendered, rendered + FEED_CHUNK);",
          "      for (const question of chunk) {",
          "        feed.append(createFeedCard(question, rendered));",
          "        rendered += 1;",
          "      }",
          "",
          "      if (rendered >= questions.length) {",
          "        if (feedObserver) {",
          "          feedObserver.disconnect();",
          "          feedObserver = null;",
          "        }",
          "        sentinel.remove();",
          "      }",
          "    }",
          "",
          "    bar.append(warning);",
          "    quiz.append(top, bar, feed, sentinel);",
          "    renderChunk();",
          "",
          "    if (typeof IntersectionObserver === \"function\") {",
          "      feedObserver = new IntersectionObserver(entries => {",
          "        if (entries.some(entry => entry.isIntersecting)) renderChunk();",
          "      }, { rootMargin: \"800px 0px\" });",
          "      feedObserver.observe(sentinel);",
          "    } else {",
          "      while (rendered < questions.length) renderChunk();",
          "    }",
          ""
        ]
      },
      {
        "type": "p",
        "text": "The feed draws twenty cards at a time, and a sentinel at the bottom asks for the next twenty when it comes within 800 pixels of the viewport. That is why a set of two thousand questions opens as fast as a set of ten. If the browser has no IntersectionObserver, the loop just draws everything at once."
      },
      {
        "type": "code",
        "file": "js/module-practice.js · lines 302-313",
        "lines": [
          "    const correct = questions.filter(isCorrect).length;",
          "    const incorrect = questions.filter(question => question.correctOptionId && answers.has(question) && !isCorrect(question)).length;",
          "    const answered = questions.filter(question => answers.has(question)).length;",
          "    const skipped = questions.length - answered;",
          "    const unscored = answered - correct - incorrect;",
          "    const card = document.createElement(\"section\");",
          "    card.className = \"rx-panel quiz-summary\";",
          "    // The score is over what was answered, not over the whole set. Tapping \"See",
          "    // results\" after one question used to read 0%, which looks like a failed",
          "    // attempt instead of an unfinished one.",
          "    const scoredAnswered = questions.filter(question => question.correctOptionId && answers.has(question)).length;",
          "    const percent = scoredAnswered ? Math.round(correct / scoredAnswered * 100) : null;"
        ]
      },
      {
        "type": "p",
        "text": "The summary counts four things, and the percentage is over the questions you answered, not over the whole set. That comment is another complaint written down: tapping See results after one question used to read 0%, which looks like a failed attempt rather than an unfinished one."
      },
      {
        "type": "p",
        "text": "Retry missed questions starts a separate drill with a fresh map and does not overwrite the saved set. Practice again does reset it, and that is the only thing that does."
      },
      {
        "type": "h",
        "text": "What this lesson leaves for later"
      },
      {
        "type": "p",
        "text": "Two neighbours are still outside these files. The sets are named and sorted by js/mcq-sets.js, and every key here is wrapped by accountKey from js/progress.js, which is where the account layer begins. The library page that calls displayPracticeList is the other half of the picture, and the account is the lesson after that."
      },
      {
        "type": "check",
        "items": [
          "Say what a question card is made of, in order, without naming a single class.",
          "Say what happens to a card when a session answers it, and why the inputs are disabled rather than removed.",
          "Say why the saved answer keeps the option's text as well as its id.",
          "Say what a mixed practice key is built from, and why it cannot be a row key.",
          "Say why the score is divided by the questions answered rather than the questions in the set."
        ]
      },
      {
        "type": "note",
        "text": "Source: js/practice.js and js/module-practice.js at rxflow cee72f1, every excerpt cut by line number, not retyped. Re-checked on 16 Dec at 1f18635: every range still matches."
      }
    ]
  },
  {
    "id": "lesson-8",
    "day": 8,
    "date": "16 Dec 2026",
    "title": "search.js: a ten megabyte index, a prefix, and one paragraph out of a lecture",
    "tagline": "Binary search over a sorted term list, BM25 over the postings, and a fetch that pulls the one block worth showing.",
    "blocks": [
      {
        "type": "note",
        "text": "The video for this lesson is coming, and it will be added to this same page when it is ready."
      },
      {
        "type": "p",
        "text": "js/search.js is 461 lines and it is loaded on seven of the site's pages, because the search box lives in the header. It never reads a lecture to answer a search. It reads an index that was built ahead of time, ranks what the index says, and only then fetches the lecture behind the handful of results it is about to show."
      },
      {
        "type": "note",
        "text": "The whole idea in one sentence: the index says where the words are and never what the sentence says, so ranking is arithmetic over numbers, and the text arrives later for the five results that earned a passage."
      },
      {
        "type": "h",
        "text": "What an index is here"
      },
      {
        "type": "p",
        "text": "One file per semester, content slash semester slash search-index.js, written by scripts/build-search-index.mjs. Ten of them exist. Together they hold 217,679 distinct terms, 973,529 postings, all 1,564 lectures and 7,880 question ids, and they weigh 10.3 MB: 502's index is 153 KB and 101's is 1.45 MB."
      },
      {
        "type": "p",
        "text": "The page keeps all of that in one object, and the object is the whole state of search."
      },
      {
        "type": "code",
        "file": "js/search.js · lines 1-12",
        "lines": [
          "// Indexes are loaded on demand. Snippets enhance already usable links.",
          "const SEARCH = {",
          "  indexes: new Map(),      // semester -> index object",
          "  loading: new Map(),      // semester -> promise",
          "  query: \"\",",
          "  results: [],",
          "  active: -1,",
          "  scope: \"semester\",       // \"semester\" or \"all\"",
          "  run: 0,",
          "  controller: null,",
          "  timer: 0,",
          "};"
        ]
      },
      {
        "type": "list",
        "items": [
          {
            "term": "indexes",
            "text": "a Map from semester to the loaded index, so a semester is parsed once per visit."
          },
          {
            "term": "loading",
            "text": "a Map from semester to the promise that is still fetching it. Two keystrokes a millisecond apart share one fetch."
          },
          {
            "term": "run",
            "text": "a counter, incremented on every new search. A slow answer from an older run compares its number and gives up."
          },
          {
            "term": "controller",
            "text": "the AbortController for the fetches of the current run, so cancelling stops the network, not just the drawing."
          },
          {
            "term": "timer",
            "text": "the debounce handle, which is why typing does not start a search per letter."
          }
        ]
      },
      {
        "type": "h",
        "text": "Step 1. Loaded on demand, once per semester"
      },
      {
        "type": "code",
        "file": "js/search.js · lines 18-35",
        "lines": [
          "async function loadSearchIndex(semester) {",
          "  if (SEARCH.indexes.has(semester)) return SEARCH.indexes.get(semester);",
          "  if (!SEARCH.loading.has(semester)) {",
          "    const promise = loadScript(`content/${semester}/search-index.js?v=2`)",
          "      .then(() => {",
          "        const index = window.searchIndexBySemester?.[semester];",
          "        if (!index) throw new Error(`No search index for ${semester}.`);",
          "        SEARCH.indexes.set(semester, index);",
          "        return index;",
          "      })",
          "      .catch((error) => {",
          "        SEARCH.loading.delete(semester);",
          "        throw error;",
          "      });",
          "    SEARCH.loading.set(semester, promise);",
          "  }",
          "  return SEARCH.loading.get(semester);",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "The first line is the cache and the second is the promise. A semester already in indexes returns at once. A semester already being fetched returns the same promise instead of a second request. The catch deletes the promise so a failed load can be retried, which matters because a search that fails is a search you will try again. The version in the URL, v=2, is there to bust the browser cache the day the index format changes."
      },
      {
        "type": "h",
        "text": "Step 2. A prefix is a range in a sorted list"
      },
      {
        "type": "code",
        "file": "js/search.js · lines 37-53",
        "lines": [
          "// A prefix is a range in the sorted term list, so \"hyperthyro\" reaches",
          "// hyperthyroidism without any stemming.",
          "function termIndexes(terms, prefix) {",
          "  let low = 0;",
          "  let high = terms.length;",
          "  while (low < high) {",
          "    const mid = (low + high) >> 1;",
          "    if (terms[mid] < prefix) low = mid + 1;",
          "    else high = mid;",
          "  }",
          "  const found = [];",
          "  for (let i = low; i < terms.length && found.length < 10; i++) {",
          "    if (!terms[i].startsWith(prefix)) break;",
          "    found.push(i);",
          "  }",
          "  return found;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "This is the whole reason the terms are sorted when the index is built. A binary search finds the first term that is not smaller than the prefix, then the loop walks forward while the term still starts with it, and stops at ten. So hyperthyro reaches hyperthyroidism without any stemming, and the cost is a walk over one narrow slice instead of a scan of 217,679 terms."
      },
      {
        "type": "h",
        "text": "Step 3. Ranking the lectures, BM25 in fifteen lines"
      },
      {
        "type": "p",
        "text": "BM25 is the scoring rule search engines have used since the nineties, and this is the whole of it."
      },
      {
        "type": "code",
        "file": "js/search.js · lines 58-82",
        "lines": [
          "function rankLectures(index, query, limit) {",
          "  const groups = searchWords(query).map((word) => termIndexes(index.terms, word));",
          "  if (!groups.length) return [];",
          "  const average = index.lectures.reduce((sum, lecture) => sum + lecture.words, 0) / (index.lectures.length || 1);",
          "  const scores = new Map();",
          "",
          "  for (const group of groups) {",
          "    if (!group.length) continue;",
          "    const partial = new Map();",
          "    for (const at of group) {",
          "      const list = index.postings[at];",
          "      const df = list.length / 2;",
          "      const idf = Math.log(1 + (index.lectures.length - df + 0.5) / (df + 0.5));",
          "      for (let i = 0; i < list.length; i += 2) {",
          "        const lecture = list[i];",
          "        const tf = list[i + 1];",
          "        const length = index.lectures[lecture].words / average || 1;",
          "        const weight = (idf * (tf * (K1 + 1))) / (tf + K1 * (1 - B + B * length));",
          "        partial.set(lecture, (partial.get(lecture) || 0) + weight);",
          "      }",
          "    }",
          "    for (const [lecture, score] of partial) {",
          "      scores.set(lecture, (scores.get(lecture) || 0) + score / group.length);",
          "    }",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "Read it as three ideas. The idf line says a word that appears in many lectures is worth less than a rare one. The tf part saturates: the fifth mention of a word adds much less than the first, and K1 controls how fast it flattens. The length part divides by how long the lecture is against the average, and B controls how much that matters, so a long lecture does not win by having more room to repeat itself. The postings are stored as flat pairs, id then count, which is why the loop steps by two."
      },
      {
        "type": "p",
        "text": "Then the title gets a thumb on the scale."
      },
      {
        "type": "code",
        "file": "js/search.js · lines 84-95",
        "lines": [
          "  // A word in the title is worth more than the same word in a paragraph.",
          "  const lowered = searchWords(query);",
          "  for (const lecture of scores.keys()) {",
          "    const title = index.lectures[lecture].title.toLowerCase();",
          "    if (lowered.every((word) => title.includes(word))) scores.set(lecture, scores.get(lecture) * 1.8);",
          "  }",
          "",
          "  return [...scores.entries()]",
          "    .sort((a, b) => b[1] - a[1])",
          "    .slice(0, limit)",
          "    .map(([lecture, score]) => ({ kind: \"passage\", semester: index.semester, lecture: index.lectures[lecture], score }));",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "A lecture whose title holds every word of the query is multiplied by 1.8. That is the difference between searching insulin and landing on a lecture called Insulin, rather than a lecture that mentions it forty times in the middle."
      },
      {
        "type": "h",
        "text": "Step 4. The questions, ranked more cheaply"
      },
      {
        "type": "code",
        "file": "js/search.js · lines 97-129",
        "lines": [
          "function rankMcqs(index, query, limit) {",
          "  const { mcqs } = index;",
          "  if (!mcqs || !mcqs.terms.length) return [];",
          "  const groups = searchWords(query).map((word) => termIndexes(mcqs.terms, word));",
          "  const scores = new Map();",
          "  for (const group of groups) {",
          "    if (!group.length) continue;",
          "    for (const at of group) {",
          "      const list = mcqs.postings[at];",
          "      const df = list.length / 2;",
          "      const idf = Math.log(1 + (mcqs.ids.length - df + 0.5) / (df + 0.5));",
          "      for (let i = 0; i < list.length; i += 2) {",
          "        const question = list[i];",
          "        const tf = list[i + 1];",
          "        scores.set(question, (scores.get(question) || 0) + (idf * tf) / (tf + K1) / group.length);",
          "      }",
          "    }",
          "  }",
          "  return [...scores.entries()]",
          "    .sort((a, b) => b[1] - a[1])",
          "    .slice(0, limit)",
          "    .map(([question, score]) => ({",
          "      kind: \"mcq\",",
          "      semester: index.semester,",
          "      question: mcqs.ids[question],",
          "      module: mcqs.modules[question],",
          "      written: mcqs.written[question],",
          "      text: mcqs.texts[question],",
          "      topic: mcqs.topics?.[question] ?? \"\",",
          "      lecture: mcqs.lectures[question] >= 0 ? index.lectures[mcqs.lectures[question]] : null,",
          "      score,",
          "    }));",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "The same idea with the length part taken out, because a question is short and its length says nothing useful. What comes back carries more than a score: the module, whether it is a written question, its text, its topic and the lecture it belongs to. That is what lets a result be labelled MCQ or Written and linked to the right page without a second lookup."
      },
      {
        "type": "h",
        "text": "Step 5. From a ranked lecture to one paragraph"
      },
      {
        "type": "p",
        "text": "A ranked lecture is only a title and a number. To show a passage, the page has to fetch the lecture and pick one block out of it."
      },
      {
        "type": "code",
        "file": "js/search.js · lines 133-139",
        "lines": [
          "async function lectureBlocks(semester, id, signal) {",
          "  const response = await fetch(`content/${semester}/lectures/${encodeURIComponent(id)}.js`, { signal });",
          "  if (!response.ok) throw new Error(\"Lecture could not be loaded.\");",
          "  const source = await response.text();",
          "  const start = source.indexOf(\"{\");",
          "  return JSON.parse(source.slice(start, source.lastIndexOf(\"}\") + 1)).blocks;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "The lecture files are scripts that set a global, not JSON, so the text is sliced from the first brace to the last and parsed. That is the only place search reads the content of a lecture, and it happens after the ranking, for at most five results."
      },
      {
        "type": "code",
        "file": "js/search.js · lines 143-164",
        "lines": [
          "function scoreBlock(text, query) {",
          "  const tokens = text.toLowerCase().match(/[a-z0-9\\u0600-\\u06ff\\u0370-\\u03ff]{2,}/g) || [];",
          "  const positions = new Map();",
          "  tokens.forEach((token, at) => {",
          "    for (const word of query) {",
          "      if (token === word || token.startsWith(word)) {",
          "        if (!positions.has(word)) positions.set(word, []);",
          "        positions.get(word).push(at);",
          "      }",
          "    }",
          "  });",
          "  if (!positions.size) return null;",
          "  const hits = [...positions.values()];",
          "  const coverage = positions.size / query.length;",
          "  let tightness = 0;",
          "  if (positions.size > 1) {",
          "    const flat = [];",
          "    for (const list of hits) for (const at of list) flat.push(at);",
          "    tightness = 1 / (Math.max(...flat) - Math.min(...flat) + 1);",
          "  }",
          "  return { coverage, tightness, density: tokens.length ? [...positions.values()].reduce((n, l) => n + l.length, 0) / Math.sqrt(tokens.length) : 0 };",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "scoreBlock measures three things about one block against the words you typed. Coverage is how many of your words appear at all, and it is the first thing that matters. Tightness is how close together they sit, so a paragraph with all three words in one sentence beats one that scatters them. Density is how often they appear for the block's length, which keeps a short block from losing to a long one by sheer size."
      },
      {
        "type": "code",
        "file": "js/search.js · lines 166-182",
        "lines": [
          "function bestBlock(blocks, query, lecture) {",
          "  const glyphs = new Map((lecture.glyphs ?? []).map(([code, value]) => [String.fromCodePoint(code), value]));",
          "  let best = null;",
          "  blocks.forEach((block, index) => {",
          "    if (block.type === \"details\") return;",
          "    const text = searchText(block, glyphs);",
          "    if (!text) return;",
          "    const score = scoreBlock(text, query);",
          "    if (!score) return;",
          "    if (!best || score.coverage > best.score.coverage ||",
          "        (score.coverage === best.score.coverage && score.tightness > best.score.tightness) ||",
          "        (score.coverage === best.score.coverage && score.tightness === best.score.tightness && score.density > best.score.density)) {",
          "      best = { index, block, text, score };",
          "    }",
          "  });",
          "  return best;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "bestBlock walks the lecture and keeps the winner, comparing coverage first, then tightness, then density, in that order. details blocks are skipped, which is the same decision lesson 6 met from the other side: their text is provenance and lives in the source note, not in the reading."
      },
      {
        "type": "code",
        "file": "js/search.js · lines 184-203",
        "lines": [
          "function snippetNodes(text, query, radius = 90) {",
          "  const lower = text.toLowerCase();",
          "  const at = Math.max(0, lower.search(new RegExp(query.map(escapeRegExp).join(\"|\"), \"i\")));",
          "  const from = Math.max(0, at - radius);",
          "  const to = Math.min(text.length, at + radius * 2);",
          "  const cut = (from > 0 ? \"…\" : \"\") + text.slice(from, to).replace(/\\s+/g, \" \").trim() + (to < text.length ? \"…\" : \"\");",
          "  const pattern = new RegExp(\"(\" + query.map(escapeRegExp).join(\"|\") + \")\", \"gi\");",
          "  const nodes = [];",
          "  cut.split(pattern).forEach((part, index) => {",
          "    if (!part) return;",
          "    if (index % 2) {",
          "      const mark = document.createElement(\"mark\");",
          "      mark.textContent = part;",
          "      nodes.push(mark);",
          "    } else {",
          "      nodes.push(document.createTextNode(part));",
          "    }",
          "  });",
          "  return nodes;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "snippetNodes cuts a window around the first hit, ninety characters either side, and builds the result as real nodes, with a mark element around each matching word. Nothing is inserted as HTML, so a lecture cannot put markup into the search panel."
      },
      {
        "type": "h",
        "text": "Step 6. Where a result goes"
      },
      {
        "type": "code",
        "file": "js/search.js · lines 205-219",
        "lines": [
          "function resultLink(result) {",
          "  const params = new URLSearchParams({ semester: result.semester });",
          "  if (result.kind === \"mcq\") {",
          "    params.set(\"mcq\", result.question);",
          "    if (!result.lecture || result.written) {",
          "      params.set(\"module\", result.module);",
          "      return \"exam-practice.html?\" + params;",
          "    }",
          "  } else if (Number.isInteger(result.index)) {",
          "    params.set(\"block\", result.index);",
          "    params.set(\"q\", searchWords(SEARCH.query).join(\" \"));",
          "  }",
          "  params.set(\"id\", result.lecture.id);",
          "  return \"lecture.html?\" + params;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "A passage link carries the lecture id, the block index and the query words, which is exactly the pair lesson 6 taught: block scrolls to the paragraph, q marks the words inside it. A question link carries the mcq id, and when the question has no lecture of its own it goes to exam-practice with the module instead. Lesson 7's feed is the page on the other end of that link."
      },
      {
        "type": "h",
        "text": "Step 7. The interaction"
      },
      {
        "type": "code",
        "file": "js/search.js · lines 414-433",
        "lines": [
          "function initializeSearch() {",
          "  const input = document.getElementById(\"header-search-input\");",
          "  const panel = document.getElementById(\"search-results\");",
          "  input.disabled = false;",
          "  input.addEventListener(\"focus\", () => {",
          "    // Warm the index on focus, not on page load: the library page stays as",
          "    // fast as it was for anyone who never searches.",
          "    void loadSearchIndex(searchSemester()).catch(() => {});",
          "  });",
          "",
          "  input.addEventListener(\"input\", () => {",
          "    cancelSearch();",
          "    panel.replaceChildren();",
          "    const value = input.value.trim();",
          "    if (!searchWords(value).length) {",
          "      closeSearch();",
          "      return;",
          "    }",
          "    SEARCH.timer = setTimeout(() => void runSearch(value), 180);",
          "  });"
        ]
      },
      {
        "type": "p",
        "text": "The index is warmed when the box is focused, not when the page loads, so a page nobody searches stays as light as it was. Typing cancels the previous search, clears the panel, and waits 180 milliseconds before running, which is the difference between one request and eight."
      },
      {
        "type": "code",
        "file": "js/search.js · lines 360-396",
        "lines": [
          "async function runSearch(query) {",
          "  const panel = document.getElementById(\"search-results\");",
          "  const words = searchWords(query);",
          "  SEARCH.query = query;",
          "  if (!panel || !words.length) {",
          "    closeSearch();",
          "    return;",
          "  }",
          "  cancelSearch();",
          "  const run = SEARCH.run;",
          "  SEARCH.controller = new AbortController();",
          "  panel.hidden = false;",
          "  panel.replaceChildren(Object.assign(document.createElement(\"p\"), { className: \"search-empty\", textContent: \"Searching…\" }));",
          "  document.getElementById(\"header-search-input\")?.setAttribute(\"aria-expanded\", \"true\");",
          "",
          "  const queue = SEARCH.scope === \"all\" ? [...websiteSemesters] : [searchSemester()];",
          "  const indexes = [];",
          "  const failed = [];",
          "  async function worker() {",
          "    while (queue.length && run === SEARCH.run) {",
          "      const semester = queue.shift();",
          "      try { indexes.push(await loadSearchIndex(semester)); }",
          "      catch { failed.push(semester); }",
          "    }",
          "  }",
          "  await Promise.all(Array.from({ length: Math.min(3, queue.length) }, worker));",
          "  indexes.sort((a, b) => a.semester.localeCompare(b.semester));",
          "  if (run !== SEARCH.run) return;",
          "",
          "  const lectures = indexes.flatMap((index) => rankLectures(index, query, 8)).sort((a, b) => b.score - a.score);",
          "  const mcqs = indexes.flatMap((index) => rankMcqs(index, query, 4)).sort((a, b) => b.score - a.score);",
          "  const results = [...lectures.slice(0, 8), ...mcqs.slice(0, 2)].sort((a, b) => b.score - a.score);",
          "  SEARCH.results = results;",
          "  SEARCH.active = -1;",
          "  renderSearch(failed, indexes.length);",
          "  await applyPassages(results, words, SEARCH.controller.signal);",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "runSearch is where the run counter earns its keep. It captures the number, and after every await it compares, so a slower older search cannot draw over a newer one. Three workers load the indexes in parallel. Eight passages and two questions are kept, then rendered, and only then are passages fetched for the top five."
      },
      {
        "type": "code",
        "file": "js/search.js · lines 328-358",
        "lines": [
          "function applyPassages(results, words, signal) {",
          "  // Fetch the lectures that scored highest, in parallel, and pull one passage",
          "  // out of each. A lecture that fails to load keeps its title and no passage.",
          "  const seen = new Set();",
          "  const targets = [];",
          "  for (const result of results) {",
          "    if (result.kind !== \"passage\" || seen.has(result.lecture.id)) continue;",
          "    if (result.lecture.blocks > 1500) continue; // Retain its title link.",
          "    seen.add(result.lecture.id);",
          "    targets.push(result);",
          "    if (targets.length === 5) break;",
          "  }",
          "  return Promise.all(targets.map(async (result) => {",
          "    try {",
          "      const blocks = await lectureBlocks(result.semester, result.lecture.id, signal);",
          "      const best = bestBlock(blocks, words, result.lecture);",
          "      if (best) {",
          "        result.index = best.index;",
          "        result.block = best.block;",
          "        result.text = best.text;",
          "        if (signal.aborted) return;",
          "        const link = document.querySelectorAll(\".search-result\")[results.indexOf(result)];",
          "        link.href = resultLink(result);",
          "        link.querySelector(\".search-kind\").textContent = resultLabel(result);",
          "        link.querySelector(\".search-passage\").replaceChildren(...snippetNodes(best.text, words));",
          "      }",
          "    } catch {",
          "      // Leave the result without a passage; the link still opens the lecture.",
          "    }",
          "  }));",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "applyPassages fetches the highest ranked lectures in parallel and rewrites the link it already drew, rather than re-rendering the list. A lecture over 1,500 blocks is left with its title and no passage, because pulling a lecture that size to show one paragraph costs more than it gives. A lecture that fails to load keeps its link, which is why the comment says a snippet enhances a link that already works."
      },
      {
        "type": "h",
        "text": "What this lesson leaves for later"
      },
      {
        "type": "p",
        "text": "Two neighbours are outside this file. scripts/build-search-index.mjs is the generator, 218 lines, and it is where the glyph learning lives: a PDF font can store pituitary as a run of private-use characters, so the builder tries all 26 letters and keeps the mapping that turns the most broken words into words the rest of the corpus already uses. And searchWords, escapeRegExp and searchText, which this file calls on every keystroke, are in js/content-utils.js: the token pattern, the stop words, and the rule for turning a block into text."
      },
      {
        "type": "check",
        "items": [
          "Say what the index stores and what it deliberately does not store.",
          "Say why the terms are sorted, and what a prefix costs because of it.",
          "Say what the two numbers in a posting are for.",
          "Say the three measures scoreBlock compares, and why coverage comes first.",
          "Say why a lecture with more than 1,500 blocks gets no passage."
        ]
      },
      {
        "type": "note",
        "text": "Source: js/search.js at rxflow f776a60, every excerpt cut by line number, not retyped. Re-checked on 16 Dec at 1f18635: every range still matches."
      }
    ]
  },
  {
    "id": "lesson-9",
    "day": 9,
    "date": "17 Dec 2026",
    "title": "mcq-sets.js: how a file name becomes a row you can study from",
    "tagline": "Seven thousand seven hundred questions, a hundred and forty-four rows, and a naming rule that reads the source file instead of asking anyone to tag it.",
    "blocks": [
      {
        "type": "note",
        "text": "The video for this lesson is coming, and it will be added to this same page when it is ready."
      },
      {
        "type": "p",
        "text": "js/mcq-sets.js is 370 lines and it does one job: it turns a source file name into a row you can study from. Seven thousand seven hundred and one questions in the banks become 144 rows, each reading Subject · Topic with a chip that says what kind of set it is. Nobody tags a set by hand. The name of the file the questions came from is the data."
      },
      {
        "type": "note",
        "text": "The whole idea in one sentence: a set's name is a file name, and this file is the set of rules that turns that name into a subject, a topic, a kind and a year, consistently enough that two files naming the same set become one row."
      },
      {
        "type": "h",
        "text": "What a row is"
      },
      {
        "type": "p",
        "text": "A row is a label and a chip. The label is Subject · Topic, the chip is the kind, and the kind also decides the order the rows appear in, so the file starts with the two tables that define them."
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 10-18",
        "lines": [
          "const SET_KIND_ORDER = [\"high-yield\", \"past\", \"practice\", \"bank\", \"training\", \"other\"];",
          "const SET_KIND_LABEL = {",
          "  \"high-yield\": \"High-yield\",",
          "  past: \"Past exam\",",
          "  practice: \"Practice\",",
          "  bank: \"Bank\",",
          "  training: \"Training\",",
          "  other: \"\",",
          "};"
        ]
      },
      {
        "type": "p",
        "text": "Six kinds in a fixed order, and a label for five of them. other has no label, which is why a set that could not be read shows no chip at all rather than a chip that says other. In the current banks the questions fall out like this: 2,292 practice, 1,753 past, 1,359 training, 1,353 high-yield, 941 bank, and 3 other."
      },
      {
        "type": "h",
        "text": "Step 1. Clean the name before reading it"
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 119-129",
        "lines": [
          "function setCleanName(raw) {",
          "  const text = String(raw ?? \"\")",
          "    .replace(/\\.(pdf|docx?|md|txt|jpe?g|png|webp)$/i, \"\")",
          "    .replace(/_/g, \" \")",
          "    .replace(/\\s+/g, \" \")",
          "    .trim();",
          "  // The Arabic sets are named \"<module> / <label>\"; the module is already the",
          "  // panel, so only the label names the set.",
          "  const folder = /[\\u0600-\\u06FF]/.test(text) && text.includes(\" / \");",
          "  return folder ? text.split(\" / \").pop().trim() : text;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "A file extension goes, underscores become spaces, whitespace collapses. The last rule is about the Arabic sets, which are named module slash label: the module is already the panel the row sits in, so only the label names the set. Everything after this function is working on a sentence rather than a file name."
      },
      {
        "type": "h",
        "text": "Step 2. One form for Arabic"
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 131-139",
        "lines": [
          "// Arabic writes the same letter several ways; matching one spelling misses the",
          "// others, so the text and the phrase table are compared in one form.",
          "function setArabicForm(text) {",
          "  return text",
          "    .replace(/[\\u0653\\u0654\\u0655]/g, \"\")",
          "    .replace(/[أإآ]/g, \"ا\")",
          "    .replace(/[ىئ]/g, \"ي\")",
          "    .replace(/ة/g, \"ه\");",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "Arabic writes the same letter several ways: alef with a hamza above, below or none, alef maqsura against ya, ta marbuta against ha. Matching one spelling would miss the others, so the text and the phrase table are both pushed into one form before they are compared. It is the same class of problem as the symbol-font glyphs in the index builder, solved the other way round: normalise first, then match."
      },
      {
        "type": "p",
        "text": "The phrases themselves are a table of Arabic to English, longest first, so the longer phrase is matched before the single word inside it."
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 75-92",
        "lines": [
          "const SET_ARABIC_PHRASES = [",
          "  [\"امتحانات سنين فاتت\", \"Past exams\", \"past\"],",
          "  [\"امتحان سنين فاتت\", \"Past exams\", \"past\"],",
          "  [\"باست عملي ونظري\", \"Past practical and theoretical\", \"past\"],",
          "  [\"مهمه بيجي منها\", \"Commonly asked\", \"high-yield\"],",
          "  [\"مهم بيجي منها\", \"Commonly asked\", \"high-yield\"],",
          "  [\"مهمه بتتكرر\", \"Repeated\", \"high-yield\"],",
          "  [\"مهمه بتتتكرر\", \"Repeated\", \"high-yield\"],",
          "  [\"أسئلة جامعة\", \"University questions\", \"\"],",
          "  [\"اسئلة جامعة\", \"University questions\", \"\"],",
          "  [\"ميدات سابقة\", \"Previous midterms\", \"\"],",
          "  [\"مهمه جدا\", \"Very important\", \"high-yield\"],",
          "  [\"مهم جدا\", \"Very important\", \"high-yield\"],",
          "  [\"سنين فاتت\", \"Past exams\", \"past\"],",
          "  [\"امتحانات\", \"Exams\", \"past\"],",
          "  [\"امتحان\", \"Exam\", \"past\"],",
          "  [\"مهمه\", \"Important\", \"high-yield\"],",
          "  [\"مهم\", \"Important\", \"high-yield\"],"
        ]
      },
      {
        "type": "p",
        "text": "Each row is a phrase, what it means, and optionally the kind it implies. A phrase that names the kind of set carries it, so the chip and the label cannot disagree."
      },
      {
        "type": "h",
        "text": "Step 3. The kind comes from the words"
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 141-151",
        "lines": [
          "function setKindOf(text) {",
          "  const lower = text.toLowerCase();",
          "  // A trial or formative paper is practice, not a past exam.",
          "  if (/trial|formative/.test(lower)) return \"practice\";",
          "  if (/training|تدريب/.test(lower)) return \"training\";",
          "  if (/👑|past\\s*exam|past\\s*paper|\\bfinal ex\\b|\\bmidterm ex\\b|\\bex\\s*20\\d{2}/.test(lower)) return \"past\";",
          "  if (/\\bbank\\b|بنك/.test(lower)) return \"bank\";",
          "  if (/⭐|high.?yield|important|\\bimp\\b|مهم/.test(lower)) return \"high-yield\";",
          "  if (/\\bexams?\\b/.test(lower)) return \"past\";",
          "  return \"practice\";",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "Read it in order, because the order is the policy. A trial or a formative paper is practice, not a past exam, and that rule comes first for exactly that reason. Training next. Then the past-exam signals, including the crown the uploads use and the form ex 2024. Then bank. Then high-yield, which includes the star and the word important in either language. A bare exam word is past. Anything else is practice."
      },
      {
        "type": "h",
        "text": "Step 4. The topic is what is left after the noise"
      },
      {
        "type": "p",
        "text": "Most of the file is one question: which words in a name say what the set is about, and which are scaffolding. The scaffolding is built from every other table in the file, sorted longest first, so physiology is taken before physio."
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 164-193",
        "lines": [
          "function setLetters(token) {",
          "  return token.toLowerCase().replace(/[^a-z]/g, \"\");",
          "}",
          "",
          "// A token made only of subject words, module codes and stop words says nothing",
          "// about the topic: \"Physio.msk-2\" and \"Pharmacology\" both go.",
          "function setTokenIsNoise(token) {",
          "  if (token === \"&\" || token === \"/\") return false;",
          "  if (!/[\\p{L}\\p{N}]/u.test(token)) return true;",
          "  if (SET_CODE_NUMBER.test(token)) return true;",
          "  const core = setLetters(token);",
          "  // A word in another script (Arabic) is a topic word, not noise.",
          "  if (!core) return !/\\p{L}/u.test(token);",
          "  if (SET_SUBJECT_WORDS.has(core) || SET_STOP_WORDS.has(core) || SET_STAGE_WORDS.has(core)) return true;",
          "  if (SET_CODE_WORDS.has(core)) return true;",
          "  if (/^l\\d+$/.test(core)) return true;",
          "  let rest = core;",
          "  let changed = true;",
          "  while (rest && changed) {",
          "    changed = false;",
          "    for (const part of SET_NOISE_PARTS) {",
          "      if (rest.startsWith(part)) {",
          "        rest = rest.slice(part.length);",
          "        changed = true;",
          "        break;",
          "      }",
          "    }",
          "  }",
          "  return rest === \"\";",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "A token is noise when it is a module code like MSK, a code with a number like msk101-1, a subject word, a stop word, a stage word, or a run of those glued together. That last case is the reason for the loop: Physio.msk-2 reduces to nothing once physiology and msk are stripped, so it never becomes a topic. A word in Arabic is never noise, because a script that is not Latin is carrying content."
      },
      {
        "type": "p",
        "text": "Then the name is walked once and every token is sorted into a bucket: subject, stage, the name of a doctor, or a topic word."
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 199-227",
        "lines": [
          "  const tokens = cleaned.split(/\\s+/).filter(Boolean);",
          "  const arabicWords = [];",
          "  const latinWords = [];",
          "  const stages = [];",
          "  let subject = \"\";",
          "  for (const token of tokens) {",
          "    if (/^\\d/.test(token)) {",
          "      // Keep the set's own year on a past exam, drop counts and upload stamps.",
          "      if (kind === \"past\" && Number(token) === year) latinWords.push(String(year));",
          "      continue;",
          "    }",
          "    const core = setLetters(token);",
          "    if (SET_SUBJECT_LABELS[core]) {",
          "      subject = subject || SET_SUBJECT_LABELS[core];",
          "      continue;",
          "    }",
          "    if (SET_STAGE_WORDS.has(core)) {",
          "      if (!stages.includes(core)) stages.push(core);",
          "      continue;",
          "    }",
          "    if (setTokenIsNoise(token)) continue;",
          "    // \"m.shaker\" is a name written with an initial; every part of it is one.",
          "    const nameParts = token.toLowerCase().split(/[^a-z]+/).filter(Boolean);",
          "    if (SET_NAME_WORDS.has(core) || (nameParts.length && nameParts.every(part => part.length === 1 || SET_NAME_WORDS.has(part)))) continue;",
          "    if (/^[a-z]$/i.test(token)) continue;",
          "    const word = token.replace(/^[-.,;:]+|[-.,;:]+$/g, \"\");",
          "    if (/[\\u0600-\\u06FF]/.test(word)) arabicWords.push(word);",
          "    else latinWords.push(word);",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "Numbers are dropped unless they are the year of a past exam, which is kept because it is part of what the set is. A subject word sets the row's subject if the panel has none. Stage words are collected rather than printed. Doctor names go: abdelaziz, helal, shaker and the rest say where the set came from, not what it is about. And a name written in both scripts keeps the script that carries more of it."
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 228-255",
        "lines": [
          "  // A name written in two scripts (\"فارما ... - Previous midterm questions\")",
          "  // keeps the script that carries more of the name.",
          "  const words = arabicWords.length && arabicWords.length >= latinWords.length ? arabicWords : latinWords;",
          "  // \"Final exam questions\" reads as \"Final\", not \"Final exam\".",
          "  const stage = stages.find(name => /^(final|midterm|mid|paper|papers)$/.test(name)) ?? stages[0] ?? \"\";",
          "  const stageLabel = stage ? SET_STAGE_LABELS[stage] : \"\";",
          "  const kept = words.filter(word => !SET_STAGE_WORDS.has(setLetters(word)));",
          "  const seen = new Set();",
          "  const unique = [];",
          "  const arabicTopic = kept.some(word => /[\\u0600-\\u06FF]/.test(word));",
          "  if (stageLabel && !arabicTopic) unique.push(stageLabel);",
          "  for (const word of kept) {",
          "    const key = word.toLowerCase();",
          "    if (seen.has(key)) continue;",
          "    seen.add(key);",
          "    unique.push(word);",
          "  }",
          "  const topic = unique.join(\" \")",
          "    .replace(/\\s+/g, \" \")",
          "    .replace(/^[&/]+\\s*|\\s*[&/]+$/g, \"\")",
          "    .replace(/\\s+(and|or|with)$/i, \"\")",
          "    .trim();",
          "  const spaced = topic.replace(/\\b([a-z])\\.\\s*(\\S)/gi, (all, initial, next) => `${initial.toUpperCase()}. ${next.toUpperCase()}`);",
          "  return {",
          "    topic: spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : \"\",",
          "    subject,",
          "  };",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "The last part is presentation. A stage word becomes its label and leads the topic, so Final exam questions reads as Final. Duplicates go, a trailing and or with goes, and an initial in a name is capitalised properly. Then the topic is title-cased and returned with the subject."
      },
      {
        "type": "h",
        "text": "Step 5. The whole read, with the special cases"
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 259-265",
        "lines": [
          "function describeSetName(raw) {",
          "  const cacheKey = String(raw ?? \"\");",
          "  if (SET_NAME_CACHE.has(cacheKey)) return SET_NAME_CACHE.get(cacheKey);",
          "  const set = readSetName(cacheKey);",
          "  SET_NAME_CACHE.set(cacheKey, set);",
          "  return set;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "describeSetName is a cache in front of readSetName. The same file name is read once per page load, which matters because 7,698 of the 7,701 questions carry a source file and a panel groups hundreds of them."
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 267-295",
        "lines": [
          "function readSetName(raw) {",
          "  const override = SET_SOURCE_OVERRIDES[String(raw ?? \"\").trim()];",
          "  const original = setCleanName(override?.name ?? raw);",
          "  if (!original) return { kind: \"other\", topic: \"\", year: null, subject: \"\" };",
          "  const index = (String(raw ?? \"\").match(/\\((\\d+)\\)/) ?? [])[1] ?? \"\";",
          "  // Arabic phrases become their English meaning before anything else, so the",
          "  // rest of the naming works on one language.",
          "  let text = setArabicForm(original);",
          "  let arabicLabel = \"\";",
          "  let arabicKind = \"\";",
          "  for (const [phrase, english, kind] of SET_ARABIC_PHRASES) {",
          "    if (!text.includes(phrase)) continue;",
          "    text = text.split(phrase).join(english ? ` ${english} ` : \" \");",
          "    if (english && !arabicLabel) arabicLabel = english;",
          "    if (kind && !arabicKind) arabicKind = kind;",
          "  }",
          "  text = text.replace(/\\s+/g, \" \").trim();",
          "  const kind = arabicKind || setKindOf(text) || setKindOf(original);",
          "  const year = setYearOf(original);",
          "  if (override?.topic) return { kind, topic: override.topic, year, subject: setSubjectOf(text) };",
          "  // Every \"Final question bank\" file is one bank, not one row per PDF.",
          "  if (kind === \"bank\") {",
          "    return {",
          "      kind,",
          "      topic: /\\bfinal\\b/i.test(text) ? \"Final question bank\" : \"Question bank\",",
          "      year,",
          "      subject: setSubjectOf(text),",
          "    };",
          "  }"
        ]
      },
      {
        "type": "p",
        "text": "Inside, the override comes first: one upload has no readable name at all, so its kind and topic are given by hand, with the comment explaining which file it is. Then the Arabic phrases are translated before anything else, so the rest of the naming works in one language. The kind comes from the Arabic phrase if it named one, otherwise from the text, otherwise from the raw name. A question bank is special-cased so that every Final question bank file is one row rather than one row per PDF."
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 296-311",
        "lines": [
          "  const fromText = setEnglishTopic(text, year, kind);",
          "  let topic = fromText.topic;",
          "  // An Arabic label beats a bare stage word left in the English part: the set",
          "  // says \"past exams\" and the file only adds \"Metabolism\".",
          "  if (arabicLabel && (!topic || /^(exam|midterm|final|paper)$/i.test(topic))) {",
          "    topic = [arabicLabel, index].filter(Boolean).join(\" \");",
          "  } else if (kind === \"past\" && /^(exam|paper)$/i.test(topic)) {",
          "    topic = \"Past exams\";",
          "  }",
          "  if (topic) return { kind, topic, year, subject: fromText.subject };",
          "  if (!/[\\p{L}]/u.test(text)) return { kind: \"other\", topic: \"Unnamed source\", year, subject: fromText.subject };",
          "  // Nothing but a name was left, so the row says what kind of set it is.",
          "  const fallback = { past: \"Past paper\", practice: \"Practice set\", training: \"Training set\", bank: \"Question bank\", \"high-yield\": \"Important questions\" }[kind] ?? \"Set\";",
          "  const labelled = kind === \"past\" && year ? `${fallback} ${year}` : fallback;",
          "  return { kind, topic: labelled, year, subject: fromText.subject };",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "The rest is judgement, written down. An Arabic label beats a bare stage word left in the English part. A past exam whose topic came out as exam becomes Past exams. If nothing readable is left, the row says what kind of set it is: Past paper 2024, Practice set, Training set, Question bank, Important questions. A row that says Practice set is not a failure, it is the honest answer for a file named practice questions."
      },
      {
        "type": "h",
        "text": "Step 6. One question's set, and one row per set"
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 323-344",
        "lines": [
          "function describeQuestionSet(question, fallbackSubject = \"\") {",
          "  const subtopic = typeof question?.subtopic === \"string\" ? question.subtopic.trim() : \"\";",
          "  const source = (question?.sources ?? []).find(src => typeof src?.file === \"string\" && src.file.trim())?.file ?? \"\";",
          "  const fromSubtopic = subtopic ? describeSetName(subtopic) : null;",
          "  const fromSource = source ? describeSetName(source) : null;",
          "  const set = (fromSubtopic && fromSubtopic.topic ? fromSubtopic : fromSource ?? fromSubtopic) ??",
          "    { kind: \"other\", topic: \"Set\", year: null, subject: \"\" };",
          "  // The panel's subject covers a subject panel, and the source name covers the",
          "  // module-level panel where the questions carry no lecture subject.",
          "  const subject = fallbackSubject || set.subject || \"\";",
          "  // Sets that read the same inside one subject are one row: two files that both",
          "  // name themselves \"Midterm\" are the same set to study from.",
          "  const topic = set.topic.toLowerCase() === \"training\" ? \"Training set\" : set.topic;",
          "  return {",
          "    kind: set.kind,",
          "    topic,",
          "    year: set.year,",
          "    subject,",
          "    // Only a past exam is told apart by its year; other kinds merge by name.",
          "    key: `${subject}|${set.kind}|${set.kind === \"past\" ? set.year ?? \"\" : \"\"}|${topic.toLowerCase()}`,",
          "  };",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "describeQuestionSet is what the practice panel calls, once per question. It prefers the question's own subtopic when that names the collection, and falls back to the source file. The subject comes from the panel first, then from the name. And the key is the important line: subject, kind, the year only when the kind is past, and the topic in lower case. Two files that both name themselves Midterm in the same subject are one row, because to a student they are the same set to study from. A past exam is the one kind told apart by its year."
      },
      {
        "type": "h",
        "text": "Step 7. The label, the chip, and the order"
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 346-354",
        "lines": [
          "function setChipLabel(kind, year) {",
          "  const label = SET_KIND_LABEL[kind] ?? \"\";",
          "  if (!label) return \"\";",
          "  return kind === \"past\" && year ? `${label} ${year}` : label;",
          "}",
          "",
          "function setLabel(subject, topic) {",
          "  return subject && topic ? `${subject} · ${topic}` : topic || subject || \"\";",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "Two small functions with one rule between them: a chip only exists if the kind has a label, and a past exam's chip carries its year. The label joins subject and topic with a middle dot, and falls back to whichever one exists."
      },
      {
        "type": "code",
        "file": "js/mcq-sets.js · lines 356-370",
        "lines": [
          "// High-yield first, then past exams newest to oldest, then topic practice A to Z,",
          "// then banks and training sets, and anything unnamed last.",
          "function compareSets(first, second) {",
          "  const firstOrder = SET_KIND_ORDER.indexOf(first.kind);",
          "  const secondOrder = SET_KIND_ORDER.indexOf(second.kind);",
          "  if (firstOrder !== secondOrder) return firstOrder - secondOrder;",
          "  if (first.kind === \"past\" && first.year !== second.year) {",
          "    if (!first.year) return 1;",
          "    if (!second.year) return -1;",
          "    return second.year - first.year;",
          "  }",
          "  const byTopic = String(first.topic).localeCompare(String(second.topic), \"en\", { sensitivity: \"base\" });",
          "  if (byTopic) return byTopic;",
          "  return second.questions.length - first.questions.length;",
          "}"
        ]
      },
      {
        "type": "p",
        "text": "The sort is the last decision and the most visible one. High-yield first, then past exams newest to oldest with the yearless ones last, then practice A to Z, then banks and training, then anything unnamed. Within one kind and one name the bigger set wins, because if two rows read the same, the one with more questions is the one you want."
      },
      {
        "type": "h",
        "text": "What this lesson leaves for later"
      },
      {
        "type": "p",
        "text": "The panel that draws these rows is the practice list lesson 7 taught: groupCollections calls describeQuestionSet for every question and groups by the key this file returns, and createCollectionRow draws the label and the chip. So this file decides what a row says, and that one decides where it sits."
      },
      {
        "type": "check",
        "items": [
          "Say what a row's label is made of, and where each part comes from.",
          "Say why the kind is decided before the topic, and what changes if it is not.",
          "Say what makes a token noise, and give one name that reduces to nothing.",
          "Say why the row key includes the year only for a past exam.",
          "Say what the sort puts first and what it does with two rows that read the same."
        ]
      },
      {
        "type": "note",
        "text": "Source: js/mcq-sets.js at rxflow 1f18635, every excerpt cut by line number, not retyped. Re-checked on 17 Dec at a629546: the file is unchanged, so every range still matches."
      }
    ]
  },
  {
    "id": "lesson-10",
    "day": 10,
    "date": "18 Dec 2026",
    "title": "content-utils.js: the rules search, cards and saved answers all share",
    "tagline": "Seventy-seven stopwords, five patterns the extraction left behind, and one hash that keeps a saved answer attached to its question.",
    "blocks": [
      {
        "type": "note",
        "text": "The video for this lesson is coming, and it will be added to this same page when it is ready."
      },
      {
        "type": "p",
        "text": "js/content-utils.js is 101 lines with no DOM, no fetch and no state. Two tables, three constants and seven functions, and seven of the site's seventeen pages load it. js/search.js, js/practice.js, js/module-practice.js and js/lecture.js call into it as globals. Every lesson so far has been a page that draws something. This is the file those pages share."
      },
      {
        "type": "h",
        "text": "Seventy-seven words a search throws away"
      },
      {
        "type": "p",
        "text": "The first table is a stopword list. Nothing in it carries meaning in a search: they are the words that appear in every sentence, so a query made of them matches everything and ranks nothing."
      },
      {
        "file": "js/content-utils.js · lines 1-11",
        "lines": [
          "const SEARCH_STOP = new Set([",
          "  \"the\", \"of\", \"and\", \"for\", \"with\", \"are\", \"was\", \"were\", \"has\", \"have\",",
          "  \"not\", \"but\", \"which\", \"can\", \"may\", \"been\", \"their\", \"there\", \"these\",",
          "  \"those\", \"you\", \"your\", \"our\", \"they\", \"them\", \"than\", \"then\", \"also\",",
          "  \"more\", \"most\", \"such\", \"when\", \"where\", \"how\", \"who\", \"what\", \"all\",",
          "  \"any\", \"each\", \"other\", \"into\", \"over\", \"under\", \"between\", \"during\",",
          "  \"within\", \"after\", \"before\", \"above\", \"below\", \"out\", \"up\", \"down\",",
          "  \"only\", \"same\", \"some\", \"very\", \"its\", \"this\", \"that\", \"from\", \"will\",",
          "  \"would\", \"should\", \"could\", \"does\", \"did\", \"one\", \"two\", \"use\", \"used\",",
          "  \"using\", \"might\", \"must\", \"per\", \"via\", \"etc\",",
          "]);"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "Seventy-seven words in eleven lines. I ran the file against a real question from the banks: searchWords(\"What is the treatment of osteomyelitis in children?\") returns three terms, treatment, osteomyelitis and children. what, is, the, of and in are gone, three of them because they are in this set and two because they are shorter than three letters."
      },
      {
        "type": "h",
        "text": "Five lines that are navigation, not content"
      },
      {
        "type": "p",
        "text": "The second table is the opposite problem: text the extraction left in the lecture files that is not lecture text at all. A line like \"Slide 12 · Original PowerPoint\" would be indexed like prose and would win searches, because it repeats in every lecture that came from a deck."
      },
      {
        "file": "js/content-utils.js · lines 13-22",
        "lines": [
          "// Lines the extraction left behind. They are navigation, not content, and",
          "// they would otherwise win searches: there are 3,708 slide markers alone,",
          "// all of them in 402.",
          "const SKIP = [",
          "  /^Slide \\d+ · Original PowerPoint$/i,",
          "  /^No extractable slide text/i,",
          "  /^Contains \\d+ visual element/i,",
          "  /^Page \\d+$/i,",
          "  /^Original extraction/i,",
          "];"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "The comment in the file claims 3,708 slide markers. I checked that against the repo rather than trusting it: the pattern matches exactly 3,708 lines across the whole content tree, every one of them under content/402. The other four patterns cover the empty extraction notices and the page numbers."
      },
      {
        "type": "h",
        "text": "What counts as a word"
      },
      {
        "file": "js/content-utils.js · lines 24-24",
        "lines": [
          "const WORDS = /[a-z0-9\\u0600-\\u06ff\\u0370-\\u03ff]{3,}/g;"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "Three characters or more, and three alphabets: Latin letters and digits, the Arabic block, and the Greek block. That is why is and in never become search terms even though only one of them is in the stopword set. I ran a six-word Arabic question through it, the one that asks what the treatment of osteomyelitis is, and four terms came back: the two two-letter words were dropped by the length rule, not by the stopword list."
      },
      {
        "type": "h",
        "text": "questionKey: what a saved answer hangs on"
      },
      {
        "type": "p",
        "text": "Now the functions. The first one gives every question a stable identity, and the comment above it says why: the key has to survive an option being cleaned up and the bank being reordered, because it is what a saved answer is filed under."
      },
      {
        "file": "js/content-utils.js · lines 26-36",
        "lines": [
          "// Stable keys survive option cleanup and bank reordering.",
          "function questionKey(question) {",
          "  if (question.id) return question.id;",
          "  const text = String(question.question ?? \"\");",
          "  let hash = 0x811c9dc5;",
          "  for (let index = 0; index < text.length; index += 1) {",
          "    hash ^= text.charCodeAt(index);",
          "    hash = Math.imul(hash, 0x01000193) >>> 0;",
          "  }",
          "  return `q${hash.toString(16).padStart(8, \"0\")}`;",
          "}"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "If the question already has an id, that is the key, and the banks are full of hand-written ones like msk1022_bone05_001. If it has none, the text of the question is hashed with FNV-1a: a 32-bit starting value, an xor and a multiply for every character, Math.imul to keep the multiply inside 32 bits, then the result written as eight hex characters. The osteomyelitis question above, with no id, becomes qacfc2ab8. The same text always produces the same key, so a saved answer survives a reload, and two different questions almost never collide."
      },
      {
        "type": "h",
        "text": "searchWords: the same rules, applied to a query"
      },
      {
        "file": "js/content-utils.js · lines 38-48",
        "lines": [
          "function searchWords(text) {",
          "  const out = [];",
          "  const lower = text.toLowerCase();",
          "  WORDS.lastIndex = 0;",
          "  let match;",
          "  while ((match = WORDS.exec(lower))) {",
          "    const word = match[0];",
          "    if (!SEARCH_STOP.has(word)) out.push(word);",
          "  }",
          "  return out;",
          "}"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "The query goes through the same word pattern and the same stopword set as the document, which is the only way the two sides can be compared. The line that matters is WORDS.lastIndex = 0: WORDS is a single regular expression with the g flag defined at the top of the file, and a global regex remembers where it stopped. Without that reset, the second call would start in the middle of the string and quietly drop the first words of the query."
      },
      {
        "type": "h",
        "text": "blockText: the prose in a block, not its shape"
      },
      {
        "type": "p",
        "text": "A lecture block is an object with a type and a payload, and the search index needs the words a reader would see, not the object. This function walks the shapes the lecture files actually use."
      },
      {
        "file": "js/content-utils.js · lines 50-68",
        "lines": [
          "// A block's own text, without the fields that are not prose.",
          "function blockText(block) {",
          "  const parts = [];",
          "  for (const key of [\"text\", \"summary\", \"title\", \"caption\"]) {",
          "    if (typeof block[key] === \"string\") parts.push(block[key]);",
          "  }",
          "  if (Array.isArray(block.items)) {",
          "    for (const item of block.items) if (typeof item === \"string\") parts.push(item);",
          "  }",
          "  if (Array.isArray(block.nested)) {",
          "    for (const group of block.nested) {",
          "      if (Array.isArray(group)) parts.push(...group.filter((x) => typeof x === \"string\"));",
          "    }",
          "  }",
          "  for (const values of [block.columns, ...(block.rows ?? [])]) {",
          "    if (Array.isArray(values)) parts.push(...values.map(String));",
          "  }",
          "  return parts.join(\" \");",
          "}"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "Four named string fields first, then the items of a list, then the nested groups inside a list, then table columns and every row, stringified. Everything else is dropped. A small block with a text, a title and two items gives back \"Intro T one two\". The obvious shortcut, JSON.stringify on the block, would have put the field names and the braces into the index, and every search for table would match every block that has one."
      },
      {
        "type": "h",
        "text": "Two small guards"
      },
      {
        "file": "js/content-utils.js · lines 70-72",
        "lines": [
          "function escapeRegExp(value) {",
          "  return value.replace(/[.*+?^${}()|[\\]\\\\]/g, \"\\\\$&\");",
          "}"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "Thirteen characters that mean something in a regular expression, escaped so they can be used literally. This is the one function in the file that is not exported at the bottom, and it does not need to be: js/lecture.js builds its highlight pattern with it at line 368, and js/search.js uses it twice to mark a match inside a snippet."
      },
      {
        "file": "js/content-utils.js · lines 74-80",
        "lines": [
          "function searchText(block, glyphs) {",
          "  if (block.type === \"details\" || block.type === \"source\") return \"\";",
          "  const text = blockText(block).trim();",
          "  if (!text || SKIP.some(pattern => pattern.test(text))) return \"\";",
          "  if (!glyphs?.size) return text;",
          "  return Array.from(text, ch => glyphs.get(ch) ?? ch).join(\"\");",
          "}"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "searchText is the gate the index goes through. Two block types are skipped outright, details and source, because a collapsed panel and a citation are not what someone is searching for. Empty text is dropped, and so is anything matching the five skip patterns. Then the glyph map is applied: Arabic presentation forms in the lecture files are mapped back to ordinary letters, so a word typed on a normal keyboard matches the same word copied out of a PDF."
      },
      {
        "type": "h",
        "text": "resolvePlacements: one question in two seats"
      },
      {
        "type": "p",
        "text": "Some exams repeat a question with the options in a different order. Storing it twice would mean two copies that can drift, so the second copy points at the first and only keeps what is different about its placement."
      },
      {
        "file": "js/content-utils.js · lines 84-93",
        "lines": [
          "function resolvePlacements(bank) {",
          "  const originals = new Map(bank.map(q => [q.id, q]));",
          "  return bank.map(q => {",
          "    if (!q.sameQuestionAs) return q;",
          "    const source = originals.get(q.sameQuestionAs);",
          "    const order = q.optionOrder ?? source.options.map(option => option.id);",
          "    const options = order.map((letter, index) => ({",
          "      id: source.options[index].id,",
          "      text: source.options.find(option => option.id === letter).text",
          "    }));"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "Thirteen questions in the banks carry that pointer, two in semester 102 and eleven in 201, and the eleven in 201 also carry an optionOrder, which is the order their options appear in that exam. The originals map is built from the whole bank before the loop runs, so a question can point at one that comes later in the file. With no optionOrder, the source's own order is used."
      },
      {
        "file": "js/content-utils.js · lines 94-98",
        "lines": [
          "    return {",
          "      ...q, question: source.question, options,",
          "      correctOptionId: options[order.indexOf(source.correctOptionId)].id",
          "    };",
          "  });"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "The returned object takes the question text and the rebuilt options from the source, and keeps everything else about the placement. The last line is the one that would be easy to get wrong: the correct answer is stored by option id, and the ids no longer line up once the order changes, so it is looked up in the new order before it is written. In a three-option example where the source answer is B, a placement with the order C, A, B comes back with correctOptionId C."
      },
      {
        "type": "h",
        "text": "The last line"
      },
      {
        "file": "js/content-utils.js · lines 101-101",
        "lines": [
          "if (typeof module !== \"undefined\") module.exports = { resolvePlacements, searchWords, questionKey, searchText, blockText };"
        ],
        "type": "code"
      },
      {
        "type": "p",
        "text": "Five names exported, and only when module exists, which is how a Node script can require this file for a test. In the browser there is no module, the guard is false, and the functions are plain globals, which is exactly how the other files reach them."
      },
      {
        "type": "check",
        "items": [
          "77 stopwords, and a query keeps only its long meaningful words",
          "5 skip patterns, and 3,708 slide markers they catch, all in 402",
          "3 characters minimum, Latin, Arabic and Greek",
          "FNV-1a over the question text when there is no id: qacfc2ab8",
          "lastIndex reset, or a global regex eats the start of the next query",
          "details and source blocks never reach the index",
          "13 placements share a question, 11 of them with a reordered option list"
        ]
      },
      {
        "type": "note",
        "text": "Source: js/content-utils.js at rxflow a629546, every excerpt cut by line number, not retyped."
      }
    ]
  }
];
