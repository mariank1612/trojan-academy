import type { Level } from '../../engine/types'

export const crossSiteScripting: Level = {
  id: '8.3',
  moduleId: 8,
  title: 'A Comment That Acts',
  summary: 'A note on a service ticket works in secret for whoever opens it. Find out how text turns into a program.',
  minutes: 11,
  requires: ['8.2'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Tickets closed by nobody',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '14:20  jonas  Three tickets were closed in my name.',
            '14:20  jonas  It was not me. I only read them.',
            '14:21  mira   Did you read one with a strange comment?',
            '14:22  jonas  One was empty. I thought that was odd.',
          ],
        },
        { kind: 'p', text: 'A web page is text with instructions. `<b>` tells the browser: make the following bold. `<script>` tells it: run the following as a program. The browser obeys whatever is in the page.' },
        { kind: 'p', text: 'So what happens if a visitor writes such instructions into a comment?' },
      ],
    },
    {
      id: 'lab', type: 'sim', phase: 'attack', title: 'Leave a comment',
      intro: [{ kind: 'p', text: 'You write the comment. Then Jonas opens the ticket. The scripts are only shown here, never run.' }],
      sim: {
        kind: 'input-lab',
        host: 'service.torvane.example (test copy)',
        field: 'Your comment', button: 'Save, then let Jonas open it', resultTitle: 'what happens on Jonas’ screen',
        inputs: [
          { id: 'plain', label: 'Normal text', value: 'Pump 12 is still leaking.' },
          { id: 'bold', label: 'Text with a formatting instruction', value: '<b>URGENT</b>' },
          { id: 'script', label: 'Text with a program', value: '<script>closeAllTickets()</script>' },
        ],
        versions: [
          {
            id: 'old', label: 'Today: comment goes into the page as it is', caption: 'What Jonas’ browser receives',
            template: '<div class="comment">{input}</div>',
            results: {
              plain: ['Jonas sees:   Pump 12 is still leaking.'],
              bold: ['Jonas sees:   URGENT   (in bold letters)'],
              script: ['Jonas sees:   (an empty comment)', '', 'In the background, signed in as Jonas:', 'POST /tickets/7/close    200', 'POST /tickets/8/close    200', 'POST /tickets/9/close    200'],
            },
          },
          {
            id: 'fixed', label: 'New: special characters are translated', caption: 'What Jonas’ browser receives', encode: true,
            template: '<div class="comment">{input}</div>',
            results: {
              plain: ['Jonas sees:   Pump 12 is still leaking.'],
              bold: ['Jonas sees:   <b>URGENT</b>'],
              script: ['Jonas sees:   <script>closeAllTickets()</script>', '', 'In the background: nothing'],
            },
          },
        ],
        goals: [
          { id: 'bold', text: 'Check gently: does the page obey instructions in a comment?', input: 'bold', version: 'old', explain: 'The word is bold, and the instruction itself is invisible. Harmless, but it proves that the browser takes the comment as part of the page.' },
          { id: 'script', text: 'Find out what happened to Jonas.', input: 'script', version: 'old', explain: 'The browser ran the program, with everything Jonas is allowed to do. He only opened a ticket. No password was stolen, none was needed.' },
          { id: 'fixed', text: 'Show that the new version stops the same comment.', input: 'script', version: 'fixed', explain: 'The `<` was translated into `&lt;`. The browser now shows the character instead of obeying it. Jonas sees strange text, and that is all.' },
        ],
      },
      hints: ['The first goal asks for a harmless instruction.'],
    },
    {
      id: 'where', type: 'choice', phase: 'understand', title: 'Who is attacked here?',
      intro: [{ kind: 'p', text: 'This is [[xss|cross-site scripting]], short XSS. In the OWASP Top 10:2025 it belongs to Injection, like the database attack.' }],
      prompt: 'What is the difference to SQL injection?',
      options: [
        { id: 'same', text: 'There is none, both attack the database', correct: false, feedback: 'The database only stored the comment. Nothing happened there.' },
        { id: 'visitor', text: 'The commands run in the browser of other visitors, not on the server', correct: true, feedback: 'Same mistake, other place. The victim is whoever opens the page, with their rights.' },
        { id: 'pc', text: 'The program takes over the visitor’s whole computer', correct: false, feedback: 'Normally not. It is limited to this one website. But there it can do what the visitor can do.' },
      ],
    },
    {
      id: 'types', type: 'match', phase: 'understand', title: 'How it reaches the victim',
      prompt: 'Match each case to its type.',
      pairs: [
        { id: 'stored', left: 'The program sits in a saved comment', right: 'Stored: hits everyone who opens the page', why: 'Usually the most dangerous type, because nobody has to be tricked.' },
        { id: 'reflected', left: 'The program sits in a link to the search page', right: 'Reflected: hits whoever follows the link', why: 'The page repeats the search word. The attacker still needs a victim who clicks.' },
        { id: 'dom', left: 'A script on the page itself inserts text carelessly', right: 'DOM-based: happens in the browser, the server may never see it', why: 'That makes it hard to find in server logs.' },
      ],
    },
    {
      id: 'layers', type: 'match', phase: 'defend', title: 'Four layers',
      prompt: 'Match each measure to what it does.',
      pairs: [
        { id: 'encode', left: 'Translate special characters when showing text', right: 'Text stays text: removes the cause', why: 'This is [[output-encoding|output encoding]]. Modern web frameworks do it by themselves, unless someone switches it off.' },
        { id: 'csp', left: 'Content Security Policy', right: 'Browser refuses programs that are not on the list', why: 'A [[csp|policy]] that the page sends along. A strong second layer. This game uses one too.' },
        { id: 'httponly', left: 'HttpOnly cookies', right: 'Programs cannot read the session cookie', why: '[[httponly|HttpOnly]] prevents the theft of the cookie. But in the lab the program did not steal anything, it simply acted.' },
        { id: 'confirm', left: 'Ask for the password again before critical actions', right: 'Silent actions in the background fail', why: 'It annoys if used too often. For payments and new administrators it is worth it.' },
      ],
    },
    {
      id: 'exception', type: 'choice', phase: 'defend', title: 'The wish for bold text',
      intro: [{ kind: 'p', text: 'The service team wants to write bold and in lists. A developer suggests: “Then we simply switch off the translation for comments and forbid the word script.”' }],
      prompt: 'What do you answer?',
      options: [
        { id: 'ok', text: 'Fine, without “script” nothing can happen', correct: false, feedback: 'There are many other ways to start a program in a page, for example through pictures. Lists of forbidden words always have gaps.' },
        { id: 'allow', text: 'Use a tested library that only lets a few harmless instructions through', correct: true, feedback: 'Allow what is known to be good, instead of forbidding what is known to be bad. And do not write it yourself.' },
        { id: 'never', text: 'Formatting is impossible for security reasons', correct: false, feedback: 'Too strict. If security only ever says no, people stop asking.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'How urgent is it?',
      intro: [
        { kind: 'facts', title: 'what you know', rows: [{ label: 'who can write comments', value: 'about 3,800 customers' }, { label: 'who reads them', value: 'service team, also two administrators' }, { label: 'seen so far', value: '1 comment, 3 closed tickets' }, { label: 'fix', value: 'ready tomorrow noon' }] },
        { kind: 'p', text: 'The developers say: “It is only a few closed tickets. We put it into the release next month.”' },
      ],
      prompt: 'What do you recommend?',
      options: [
        { id: 'month', text: 'Agree. The damage so far is small', verdict: 'weak', feedback: 'Do not judge by what this comment did. Judge by what the next one can do: act as an administrator.' },
        { id: 'contain', text: 'Show comments as plain text from now on, delete the harmful one after saving a copy, and release the fix tomorrow', verdict: 'strong', feedback: 'The risk ends today, the team keeps working, and the evidence is saved. Bold letters can wait a day.' },
        { id: 'tomorrow', text: 'Release the fix tomorrow, until then warn the team about strange comments', verdict: 'workable', feedback: 'The time is short, but the warning does not help: whoever sees the comment has already opened it.' },
        { id: 'customer', text: 'Lock the customer’s account, then it is solved', verdict: 'weak', feedback: 'The account may itself be stolen. And 3,799 others can write the same comment.' },
      ],
    },
  ],
  review: [
    {
      id: 'victim', prompt: 'Whose rights does a script from a harmful comment have?',
      options: [
        { id: 'author', correct: false, text: 'Those of the person who wrote it' },
        { id: 'reader', correct: true, text: 'Those of the person who opens the page' },
        { id: 'server', correct: false, text: 'Those of the server administrator' },
      ],
      explain: 'It runs in the reader’s browser, inside their session. That is why it becomes serious when administrators read along.',
    },
    {
      id: 'allow', prompt: 'Which is the better rule for text from strangers?',
      options: [
        { id: 'deny', correct: false, text: 'Forbid all dangerous words' },
        { id: 'trust', correct: false, text: 'Trust customers who are signed in' },
        { id: 'allow', correct: true, text: 'Allow only what is known to be harmless' },
      ],
      explain: 'Nobody can list all dangerous texts. The list of what you really need is short.',
    },
  ],
  takeaways: [
    'XSS turns text into a program that runs with the rights of the reader.',
    'Translate special characters when showing text. A Content Security Policy is the second layer.',
    'Judge a flaw by what it can do, not by what it has done so far.',
  ],
  sources: ['owasp-a05', 'owasp-xss', 'mdn-csp', 'cwe79'],
  practice: [{ label: 'PortSwigger: Cross-site scripting', url: 'https://portswigger.net/web-security/cross-site-scripting' }],
}
