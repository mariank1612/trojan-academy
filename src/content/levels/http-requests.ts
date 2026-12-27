import type { Level } from '../../engine/types'

export const httpRequests: Level = {
  id: '1.1',
  moduleId: 1,
  title: 'HTTP Requests',
  summary: 'Learn how a browser and a server talk, and read what the server answers.',
  minutes: 10,
  requires: [],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Your first day',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '08:02  mira   Welcome to Torvane Works.',
            '08:03  mira   We build pumps. We also run a web app for service tickets.',
            '08:03  mira   Something keeps asking it for pages that do not exist.',
            '08:04  mira   Before you can judge that, you need to read web traffic.',
            '08:05  mira   Start with the test copy. You cannot break anything there.',
          ],
        },
        { kind: 'p', text: 'Every time you open a web page, two programs talk. Your browser is the [[client|client]]: it asks. The [[server|server]] is a program on another computer: it answers.' },
        { kind: 'p', text: 'They use a shared set of rules called [[http|HTTP]]. The question is a [[request|request]]. The answer is a [[response|response]]. Most web attacks are just unusual requests, so this is where judging them begins.' },
      ],
    },
    {
      id: 'anatomy', type: 'match', phase: 'briefing', title: 'Read a request',
      intro: [
        { kind: 'code', title: 'one HTTP request', lines: ['POST /tickets HTTP/1.1', 'Host: service.torvane.example', 'Content-Type: application/json', '', '{"machine": "Pump 12", "problem": "Leaking seal"}'] },
        { kind: 'p', text: 'This is what the browser really sends: plain text in a fixed order. The [[method|method]] says what to do. The [[path|path]] says to which thing. A [[header|header]] adds extra information. The body carries data.' },
      ],
      prompt: 'Match each part to its job. Tap an item, then its match.',
      pairs: [
        { id: 'method', left: 'POST', right: 'The action the client wants', why: 'The method comes first. `POST` hands data to the server so it can process it.' },
        { id: 'path', left: '/tickets', right: 'The thing on the server it is about', why: 'The path names the target, a bit like a folder or a file name.' },
        { id: 'host', left: 'Host: service.torvane.example', right: 'Which website is meant', why: 'One server can run many websites. The `Host` header tells them apart.' },
        { id: 'body', left: '{"machine": "Pump 12", …}', right: 'The data being sent', why: 'The body comes after an empty line. Here it describes a new ticket.' },
      ],
      hints: ['The first line always has the same order: action, target, protocol version.'],
    },
    {
      id: 'build', type: 'sim', phase: 'attack', title: 'Talk to the server',
      intro: [
        { kind: 'p', text: 'A browser normally builds requests for you. An attacker builds them by hand, because the server accepts any request, not only those your browser would send. Try it yourself.' },
        { kind: 'p', text: 'The first line of each response holds the [[status-code|status code]], a three-digit result. Watch how it changes.' },
      ],
      sim: {
        kind: 'request-builder',
        host: 'service.torvane.example',
        methods: ['GET', 'POST', 'DELETE'],
        paths: ['/tickets', '/tickets/7', '/tickets/999', '/admin'],
        bodies: [{ id: 'ticket', label: 'New ticket data', content: '{"machine": "Pump 12", "problem": "Leaking seal"}' }],
        routes: [
          { method: 'GET', path: '/tickets', status: 200, headers: ['Content-Type: application/json'], body: '[\n  {"id": 6, "machine": "Pump 3"},\n  {"id": 7, "machine": "Valve 21"}\n]' },
          { method: 'POST', path: '/tickets', status: 201, needsBody: true, headers: ['Location: /tickets/8'], body: '{"id": 8, "machine": "Pump 12"}' },
          { method: 'GET', path: '/tickets/7', status: 200, headers: ['Content-Type: application/json'], body: '{\n  "id": 7,\n  "machine": "Valve 21",\n  "problem": "Does not close fully"\n}' },
          { method: 'GET', path: '/admin', status: 401, headers: ['WWW-Authenticate: Basic realm="admin"'], body: 'Sign in to continue.' },
        ],
        goals: [
          { id: 'list', text: 'Read the list of all tickets.', expect: { method: 'GET', path: '/tickets', status: 200 }, explain: '`200 OK` means the request succeeded. Reading does not change anything on the server.' },
          { id: 'one', text: 'Read a single ticket from that list.', expect: { method: 'GET', path: '/tickets/7', status: 200 }, explain: 'Same method, different path. The number in the path is the ID of one record. Remember this pattern: it matters later.' },
          { id: 'create', text: 'Create a new ticket.', expect: { method: 'POST', path: '/tickets', status: 201 }, explain: '`201 Created` means something new now exists. The `Location` header says where.' },
          { id: 'missing', text: 'Ask for something that does not exist.', expect: { status: 404 }, explain: '`404 Not Found`. The server found nothing at this path, or it does not want to say that something is there.' },
          { id: 'locked', text: 'Find a page that wants you to sign in.', expect: { status: 401 }, explain: '`401 Unauthorized`. The page exists, but the server does not know who you are.' },
        ],
      },
      hints: [
        'The method GET reads. The method POST sends data to be processed.',
        'Creating something needs three parts: the right method, the path of the list, and a body.',
        'For the last goal, look for the path that sounds like it is not meant for everyone.',
      ],
    },
    {
      id: 'codes', type: 'match', phase: 'understand', title: 'What the numbers tell you',
      intro: [
        { kind: 'p', text: 'The first digit already tells you most of it. 2xx: it worked. 3xx: look somewhere else. 4xx: the server sees a problem with the request. 5xx: the server itself failed.' },
        { kind: 'note', text: 'The name of 401 is misleading. “Unauthorized” really means “I do not know who you are”. Knowing you and still refusing is 403.' },
      ],
      prompt: 'Match each status code to its meaning.',
      pairs: [
        { id: 'c200', left: '200 OK', right: 'Here is what you asked for', why: 'The request succeeded.' },
        { id: 'c401', left: '401 Unauthorized', right: 'I do not know who you are', why: 'Valid sign-in data is missing.' },
        { id: 'c403', left: '403 Forbidden', right: 'I understood you, and the answer is no', why: 'The server understood the request but refuses it. If you are signed in, your rights are not enough.' },
        { id: 'c404', left: '404 Not Found', right: 'Nothing here, or I will not say', why: 'A server may also use 404 on purpose, to hide that a forbidden page exists.' },
        { id: 'c500', left: '500 Internal Server Error', right: 'Something broke on my side', why: 'Many of these in a row can be a fault, or someone sending input the app cannot handle.' },
      ],
    },
    {
      id: 'stateless', type: 'choice', phase: 'understand', title: 'A server with no memory',
      intro: [
        { kind: 'p', text: 'HTTP is [[stateless|stateless]]. Each request stands alone. The protocol does not remember that you signed in ten seconds ago.' },
        { kind: 'p', text: 'So the browser has to bring proof every time. Usually that is a [[cookie|cookie]]: a small piece of data from the server that the browser sends back with each request. It points to your [[session|session]], the server’s memory of who you are.' },
      ],
      prompt: 'Someone copies your session cookie and sends it with their own request. What does the server see?',
      options: [
        { id: 'you', text: 'A normal request from you', correct: true, feedback: 'In a simple setup the cookie is the only proof. That is why session cookies need protection. You will check that in the next level.' },
        { id: 'attack', text: 'An attack, because the computer is different', correct: false, feedback: 'HTTP alone has no such check. Some applications add one, but you cannot rely on it.' },
        { id: 'nothing', text: 'Nothing, because cookies only work in your browser', correct: false, feedback: 'A cookie is just text in a header. Any program can send it.' },
      ],
      hints: ['Ask what information the server really receives. Is there anything in it besides the cookie that proves who you are?'],
    },
    {
      id: 'defend-log', type: 'choice', phase: 'defend', title: 'Read the traffic log',
      intro: [
        { kind: 'p', text: 'Defenders read the same requests from the other side. The server writes one line for each. This is the pattern Mira was worried about.' },
        { kind: 'log', title: 'access log, 03:12 at night', lines: ['198.51.100.23  GET /admin        401', '198.51.100.23  GET /backup       404', '198.51.100.23  GET /old          404', '198.51.100.23  GET /test         404', '198.51.100.23  GET /config       404', '198.51.100.23  GET /tickets      200'] },
        { kind: 'p', text: 'The number on the left is the IP address, the network address the request came from.' },
      ],
      prompt: 'What does this log show best?',
      options: [
        { id: 'scan', text: 'Someone is trying out common paths to see what exists', correct: true, feedback: 'One address, many guesses, mostly 404. This is scanning. It happens to every public server all the time and is not yet a break-in.' },
        { id: 'broken', text: 'The website is broken, because there are so many errors', correct: false, feedback: 'A broken site would show 5xx codes or fail for many visitors. These are 4xx codes for one visitor who asks for things that were never there.' },
        { id: 'breach', text: 'The attacker is inside the admin area', correct: false, feedback: 'The admin page answered 401. The visitor was not let in.' },
      ],
      hints: ['Look at the status codes one by one. Which requests were really answered with content?'],
    },
    {
      id: 'defend-control', type: 'choice', phase: 'defend', title: 'What protects the server',
      intro: [{ kind: 'p', text: 'You built requests by hand, without the website’s buttons and forms. Keep that in mind here.' }],
      prompt: 'A developer says: “Nobody can delete tickets. We removed the delete button from the page.” What is your answer?',
      options: [
        { id: 'server', text: 'The server must refuse the delete request itself', correct: true, feedback: 'The page runs on the user’s side, so the user controls it. Only checks on the server count.' },
        { id: 'fine', text: 'That is enough, users can only click what they see', correct: false, feedback: 'You just sent requests without any button.' },
        { id: 'secret', text: 'Rename the path so nobody can guess it', correct: false, feedback: 'The log showed how people guess paths. A hidden path delays them, but it checks nothing.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'What do you report?',
      intro: [{ kind: 'p', text: 'It is 08:40. The scan from last night made about 300 requests in two minutes, then stopped. Apart from the public ticket list, it only got 401 and 404. Judge the [[risk|risk]]: how likely is harm, and how bad would it be?' }],
      prompt: 'Your manager asks what should happen now.',
      options: [
        { id: 'emergency', text: 'Take the ticket app offline until we know who it was', verdict: 'weak', feedback: 'This stops the service team’s work because of a very common event with no sign of damage. You will rarely find out who scanned you.' },
        { id: 'record', text: 'Note it as low risk, confirm that only intended pages answered, and set an alert for large bursts of 401 and 404', verdict: 'strong', feedback: 'It fits the evidence and costs under an hour. It also checks the one thing that matters: did something answer that should not have?' },
        { id: 'block', text: 'Block this IP address and close the case', verdict: 'workable', feedback: 'Quick and mostly harmless, but attackers change addresses easily. It also skips the question of whether something was exposed.' },
        { id: 'ignore', text: 'Nothing. Scans are normal', verdict: 'weak', feedback: 'Scans are normal, that part is right. But without a quick check you would miss the one request that did find something.' },
      ],
    },
  ],
  review: [
    {
      id: 'codes', prompt: 'A log shows one address asking for 300 pages. Every answer was 401 or 404. What do you know?',
      options: [
        { id: 'out', correct: true, text: 'Someone looked for open doors and found none' },
        { id: 'in', correct: false, text: 'Someone is inside and copies data' },
        { id: 'down', correct: false, text: 'The server is broken' },
      ],
      explain: '401 means “I do not know who you are”, 404 means “nothing here”. Nothing was handed out.',
    },
    {
      id: 'button', prompt: 'Why does removing a button from a web page not protect the function behind it?',
      options: [
        { id: 'hand', correct: true, text: 'Anyone can write the request by hand' },
        { id: 'cache', correct: false, text: 'Browsers keep old versions of the page' },
        { id: 'admin', correct: false, text: 'Administrators can still see the button' },
      ],
      explain: 'The page runs on the user’s side. Only a check on the server counts.',
    },
  ],
  takeaways: [
    'A request is plain text that anyone can write by hand. The page in the browser is not a barrier.',
    'Status codes tell you how far someone got. 401 and 403 mean stopped, 200 means answered.',
    'Scanning is common. Judge it by what answered, not by the number of attempts.',
  ],
  sources: ['rfc9110', 'mdn-cookies'],
  practice: [
    { label: 'MDN: Overview of HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview' },
    { label: 'TryHackMe: HTTP in Detail', url: 'https://tryhackme.com/room/httpindetail' },
  ],
}
