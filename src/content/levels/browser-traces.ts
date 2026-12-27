import type { Level } from '../../engine/types'

export const browserTraces: Level = {
  id: '1.2',
  moduleId: 1,
  title: 'Browser Traces',
  summary: 'Open the developer tools and find what a website reveals by accident.',
  minutes: 12,
  requires: ['1.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Look behind the page',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '09:10  mira   The new supplier portal goes live on Friday.',
            '09:10  mira   It looks clean. I do not trust “looks clean”.',
            '09:11  mira   Check what it sends to a normal visitor’s browser.',
            '09:12  mira   No special tools. Just what everyone already has.',
          ],
        },
        { kind: 'p', text: 'Every major browser includes [[devtools|developer tools]]. They show the code of a page, every request it makes and everything it stores. On most computers the F12 key opens them.' },
        { kind: 'p', text: 'Using them on a page is not hacking. The data has already been sent to you. That is exactly the point: whatever reaches the browser, the visitor can read.' },
      ],
    },
    {
      id: 'panels', type: 'match', phase: 'briefing', title: 'Three panels to know',
      intro: [{ kind: 'p', text: 'Developer tools have many panels. Three are enough for a first check.' }],
      prompt: 'Which panel answers which question?',
      pairs: [
        { id: 'elements', left: 'Elements', right: 'What is in the page’s code, even if I cannot see it?', why: 'Elements shows the HTML, the code that describes the page. This includes comments and hidden fields.' },
        { id: 'network', left: 'Network', right: 'What did the server really send?', why: 'Network lists each request with its headers and content.' },
        { id: 'storage', left: 'Storage', right: 'What does the site keep in my browser?', why: 'Storage shows cookies and [[local-storage|local storage]]. Some browsers call this panel “Application”.' },
      ],
    },
    {
      id: 'investigate', type: 'sim', phase: 'attack', title: 'Inspect the supplier portal',
      intro: [
        { kind: 'p', text: 'You are signed in with a test supplier account. The visible page is on top, the developer tools are below. Tap a row to open it. Flag what a stranger should not learn, or what makes an attack easier.' },
        { kind: 'note', text: 'Not everything technical is a problem. A wrong flag costs 5 points, because false alarms cost real teams time.' },
        { kind: 'p', text: 'The portal loads its data from an [[api|API]], an address made for programs instead of people.' },
      ],
      sim: {
        kind: 'devtools',
        url: 'https://suppliers.torvane.example/profile',
        page: {
          heading: 'Supplier profile',
          rows: [{ label: 'Supplier', value: 'Test Supplier 01' }, { label: 'Status', value: 'Approved' }, { label: 'Contact', value: 'orders@supplier01.example' }],
          footer: 'Questions? Contact Torvane purchasing.',
        },
        elements: [
          { id: 'el-title', indent: 0, code: '<title>Supplier profile</title>', harmless: 'The page title is meant to be public.' },
          { id: 'el-comment', indent: 0, code: '<!-- TODO: remove /export-old before launch, has no login -->', finding: { title: 'Comment reveals an unprotected page', why: 'Visitors do not see comments on the page, but they receive them. This one names a path and says that it needs no login. That is an invitation.' } },
          { id: 'el-form', indent: 0, code: '<form action="/profile" method="post">', harmless: 'The browser must know where to send the form. This is normal.' },
          { id: 'el-csrf', indent: 1, code: '<input type="hidden" name="csrf_token" value="demo-51c0">', harmless: 'This hidden value is a protection. It lets the server check that a form really came from its own page. It belongs here.' },
          { id: 'el-email', indent: 1, code: '<input name="contact" value="orders@supplier01.example">', harmless: 'This is the supplier’s own contact address, which the page shows anyway.' },
        ],
        network: [
          {
            id: 'net-page', method: 'GET', path: '/profile', status: 200, type: 'html',
            requestHeaders: ['Host: suppliers.torvane.example', 'Cookie: session=demo-8f2a'],
            responseHeaders: ['Content-Type: text/html', 'Cache-Control: no-store'], body: '',
            harmless: 'A normal page load. `no-store` even tells the browser not to keep a copy, which is good for personal pages.',
          },
          {
            id: 'net-css', method: 'GET', path: '/style.css', status: 304, type: 'css',
            requestHeaders: ['Host: suppliers.torvane.example'], responseHeaders: ['Cache-Control: max-age=86400'], body: '',
            harmless: '304 means “not modified”. The browser reuses its saved copy of the design file.',
          },
          {
            id: 'net-api', method: 'GET', path: '/api/supplier/me', status: 200, type: 'json',
            requestHeaders: ['Host: suppliers.torvane.example', 'Cookie: session=demo-8f2a'],
            responseHeaders: ['Content-Type: application/json'],
            body: '{\n  "name": "Test Supplier 01",\n  "status": "approved",\n  "contact": "orders@supplier01.example",\n  "internal_rating": "C",\n  "max_price_we_accept": 48000,\n  "note": "Weak negotiator, push harder"\n}',
            finding: { title: 'API sends more than the page shows', why: 'Compare this with the visible page. The last three fields are internal. Not showing them on the page does not help, because the browser has already received them.' },
          },
          {
            id: 'net-logo', method: 'GET', path: '/logo.svg', status: 200, type: 'image',
            requestHeaders: ['Host: suppliers.torvane.example'], responseHeaders: ['Content-Type: image/svg+xml'], body: '',
            harmless: 'A logo. Everyone may see it.',
          },
        ],
        storage: [
          { id: 'st-session', area: 'Cookies', name: 'session', value: 'demo-8f2a', flags: 'HttpOnly: no / Secure: no / SameSite: Lax', finding: { title: 'Session cookie is poorly protected', why: 'This cookie proves who you are. Without [[httponly|HttpOnly]], a script on the page can read it. Without the [[secure-flag|Secure flag]], it can travel over an unencrypted connection.' } },
          { id: 'st-lang', area: 'Cookies', name: 'language', value: 'en', flags: 'HttpOnly: no / Secure: yes / SameSite: Lax', harmless: 'A language setting proves nothing about you. If someone reads it, nothing is lost.' },
          { id: 'st-theme', area: 'Local storage', name: 'theme', value: 'light', flags: 'Readable by any script on this site', harmless: 'A display setting. Local storage is fine for this.' },
          { id: 'st-token', area: 'Local storage', name: 'api_token', value: 'demo-token-not-real', flags: 'Readable by any script on this site', finding: { title: 'Access token in local storage', why: 'A token works like a key. Any script on the site can read local storage, and it stays there after the browser is closed. OWASP advises against keeping session identifiers there.' } },
        ],
      },
      hints: [
        'Compare what the page shows with what the server sent. Is it the same amount of information?',
        'There is at least one finding in every panel. Read text that was written for developers, not visitors.',
        'In Storage, ask for each entry: if a stranger had this value, could they act as you?',
      ],
    },
    {
      id: 'why-script', type: 'text', phase: 'understand', title: 'Why the browser is not a safe place',
      intro: [
        { kind: 'p', text: 'The server belongs to Torvane. The browser belongs to the visitor. Everything sent across that line is out of your control: code, comments, data and settings.' },
        { kind: 'p', text: 'Stored data has a second problem. In an attack called [[xss|cross-site scripting (XSS)]], someone gets their own script to run inside your page. It can then read what the page can read, including local storage and cookies without HttpOnly.' },
        {
          kind: 'facts', title: 'can a script on the page read it?', rows: [{ label: 'cookie, HttpOnly', value: 'no' }, { label: 'cookie, no HttpOnly', value: 'yes' }, { label: 'local storage', value: 'yes' }],
        },
        { kind: 'note', text: 'HttpOnly does not stop XSS itself. It only keeps the script from copying the cookie. The script can still act inside the open page.' },
      ],
    },
    {
      id: 'hidden', type: 'choice', phase: 'understand', title: 'Hidden is not protected',
      intro: [{ kind: 'p', text: 'The developer answers your first message: “The internal rating is not visible. We hide that field on the page.”' }],
      prompt: 'What is the problem with this answer?',
      options: [
        { id: 'sent', text: 'The data was already sent, so the visitor has it', correct: true, feedback: 'Hiding is a design choice. Protection means the server does not send it.' },
        { id: 'css', text: 'The field was hidden with the wrong technique', correct: false, feedback: 'No technique in the browser helps, because the visitor controls the browser.' },
        { id: 'https', text: 'The connection is not encrypted', correct: false, feedback: 'The address starts with https, so it is encrypted. Encryption protects data on its way. It does not hide data from the person who receives it.' },
      ],
    },
    {
      id: 'fixes', type: 'match', phase: 'defend', title: 'Fix each trace',
      intro: [{ kind: 'p', text: 'One idea covers several of these: [[data-minimisation|data minimisation]]. What never leaves the server cannot leak from the browser.' }],
      prompt: 'Match each finding to the fix that removes the cause.',
      pairs: [
        { id: 'comment', left: 'Comment names an unprotected page', right: 'Remove the page or require a login, then clean up the comment', why: 'Deleting only the comment would leave the open page online. The page is the real problem.' },
        { id: 'api', left: 'API sends internal fields', right: 'Let the server send only a fixed list of allowed fields', why: 'With a list of allowed fields, a new internal field stays private unless someone decides to share it.' },
        { id: 'cookie', left: 'Session cookie without protection', right: 'Turn on HttpOnly and Secure', why: 'Usually a small change in the server settings.' },
        { id: 'token', left: 'Token in local storage', right: 'Cancel the token and use a protected session cookie', why: 'The old token may already have been copied, so it must stop working.' },
      ],
      hints: ['Ask what is left if only the visible trace is removed. The right fix removes the cause.'],
    },
    {
      id: 'prevent', type: 'choice', phase: 'defend', title: 'Stop it from coming back',
      intro: [{ kind: 'p', text: '[[owasp|OWASP]] publishes a well-known list of the most important web risks. Mistakes in settings, such as missing cookie flags, are number two in its 2025 list: security misconfiguration.' }],
      prompt: 'Which measure prevents most of these findings in the next project?',
      options: [
        { id: 'auto', text: 'Safe default settings for all projects, plus an automatic check before each release', correct: true, feedback: 'OWASP recommends a repeatable setup process and automated checks. People forget things under time pressure, a check does not.' },
        { id: 'mail', text: 'An email that reminds developers to be careful', correct: false, feedback: 'Cheap, but it depends on everybody remembering it on a busy day.' },
        { id: 'block', text: 'A script that blocks the F12 key', correct: false, feedback: 'The visitor controls the browser and can get around this in seconds. The data would still be sent.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'What must be fixed first?',
      intro: [
        { kind: 'p', text: 'It is Wednesday. The portal goes live on Friday with 140 suppliers. The team can do about one day of work before then.' },
        { kind: 'facts', title: 'estimated effort', rows: [{ label: 'Old export page without login', value: '1 hour' }, { label: 'Cookie flags', value: '1 hour' }, { label: 'API sends internal fields', value: '4 hours' }, { label: 'Replace token in local storage', value: '3 days' }] },
        { kind: 'p', text: 'You looked at the old export page with the team. It returns the full supplier list, including bank details.' },
      ],
      prompt: 'What do you recommend?',
      options: [
        { id: 'all', text: 'Move the launch until all four points are fixed', verdict: 'workable', feedback: 'Safe, but expensive. Three of the four points fit into the time left. A delay is right only if the remaining risk is too high to accept, even for a short time.' },
        { id: 'plan', text: 'Fix export page, cookie flags and API now. Shorten the token’s lifetime and replace it with a fixed date and a named owner', verdict: 'strong', feedback: 'The worst problem goes first: bank details open to anyone. The quick fixes fit into about six hours. The token risk is smaller for now, because it needs a second flaw such as XSS. It is reduced, written down and owned by someone.' },
        { id: 'token', text: 'Start with the token, because it is the most work', verdict: 'weak', feedback: 'Effort is not the same as risk. The export page would stay open to everyone, and the token would still not be ready on Friday.' },
        { id: 'launch', text: 'Launch first and collect the findings for the next version', verdict: 'weak', feedback: 'Bank details would be open to anyone who reads one comment. The fix takes an hour.' },
      ],
    },
  ],
  review: [
    {
      id: 'storage', prompt: 'What is the main worry about keeping secret keys in local storage?',
      options: [
        { id: 'script', correct: true, text: 'Any script running on that site can read them' },
        { id: 'slow', correct: false, text: 'The website becomes slow' },
        { id: 'lost', correct: false, text: 'They disappear when the tab is closed' },
      ],
      explain: 'Local storage has no protection against scripts on the same site.',
    },
    {
      id: 'visible', prompt: 'Which part of a website can a visitor always read?',
      options: [
        { id: 'browser', correct: true, text: 'Everything that is sent to their browser' },
        { id: 'shown', correct: false, text: 'Only what is visible on the page' },
        { id: 'none', correct: false, text: 'Nothing, if the site uses HTTPS' },
      ],
      explain: 'HTTPS protects data on the way. At the end it still arrives in the visitor’s browser, hidden or not.',
    },
  ],
  takeaways: [
    'Everything sent to the browser belongs to the visitor, even if the page hides it.',
    'Protect session cookies with HttpOnly and Secure. Keep keys out of local storage.',
    'Fix the cause, not only the visible trace. Put easy access to serious data first.',
  ],
  sources: ['mdn-cookies', 'owasp-html5', 'owasp-a02'],
  practice: [
    { label: 'MDN: What are browser developer tools?', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Tools_and_setup/What_are_browser_developer_tools' },
    { label: 'PortSwigger Web Security Academy: Information disclosure', url: 'https://portswigger.net/web-security/information-disclosure' },
  ],
}
