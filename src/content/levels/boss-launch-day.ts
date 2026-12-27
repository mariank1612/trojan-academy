import type { Level } from '../../engine/types'

export const bossLaunchDay: Level = {
  id: '8.4',
  moduleId: 8,
  boss: true,
  title: 'Launch Day',
  summary: 'The new customer shop goes live at 18:00. You have the findings, the logs and the last word on risk.',
  minutes: 13,
  requires: ['8.3'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Thursday, 13:00',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '13:00  mira   The new shop goes live tonight at 18:00.',
            '13:01  mira   Marketing has sent 9,000 invitations.',
            '13:02  mira   The test run finished an hour ago. Findings attached.',
            '13:03  mira   They want one word from you: go or no go.',
          ],
        },
        { kind: 'p', text: 'You cannot fix everything until six. You have to know which findings could really hurt somebody tonight.' },
      ],
    },
    {
      id: 'findings', type: 'sim', phase: 'attack', title: 'Name the weakness',
      intro: [{ kind: 'p', text: 'Sort the findings into groups from the OWASP Top 10:2025. The group tells the developers where to look.' }],
      sim: {
        kind: 'triage',
        label: 'Findings',
        buckets: [{ id: 'access', label: 'Broken access control' }, { id: 'inject', label: 'Injection' }, { id: 'config', label: 'Misconfiguration' }, { id: 'supply', label: 'Supply chain' }],
        items: [
          { id: 'invoice', title: 'Invoice of another customer opened', facts: [{ label: 'request', value: 'GET /invoices/5120' }, { label: 'signed in as', value: 'customer of invoice 5119' }, { label: 'answer', value: '200' }], answer: 'access', why: 'The server knew who asked, and did not check whose invoice it is.', nudge: 'Which question did the server forget to ask?' },
          { id: 'filter', title: 'Error when filtering by “3/4\' valve”', facts: [{ label: 'request', value: 'GET /parts?size=3/4\'' }, { label: 'answer', value: '500, “syntax error near…”' }], answer: 'inject', why: 'An apostrophe breaks the question to the database. You know what comes next.', nudge: 'What does the apostrophe do in SQL?' },
          { id: 'admin', title: 'Admin page with the factory password', facts: [{ label: 'page', value: '/admin' }, { label: 'login', value: 'admin / admin' }, { label: 'reachable from', value: 'the internet' }], answer: 'config', why: 'The software is fine. Nobody changed the setting. This is [[misconfiguration|security misconfiguration]], number 2 on the list.', nudge: 'Is this a mistake in the code or in the setup?' },
          { id: 'library', title: 'Program part from an unknown author', facts: [{ label: 'part', value: 'image-resizer-fast' }, { label: 'source', value: 'loaded automatically from the internet' }, { label: 'last change', value: 'yesterday, by a new owner' }], answer: 'supply', why: 'Foreign code runs in your shop with all its rights. Number 3 on the list: software supply chain failures.', nudge: 'Who wrote this code?' },
          { id: 'review', title: 'Product review shows a pop-up window', facts: [{ label: 'text of the review', value: '<script>alert("hello")</script>' }, { label: 'seen by', value: 'everyone who opens the product' }], answer: 'inject', why: 'Text from a visitor runs as a program: [[xss|XSS]]. The pop-up is harmless, the next text may not be.', nudge: 'Text turned into something else. Into what?' },
        ],
      },
    },
    {
      id: 'log', type: 'choice', phase: 'attack', title: '14:30, someone is early',
      intro: [
        { kind: 'log', title: 'access log of the new shop, not announced yet', lines: ['14:21  GET /parts?size=12            200', '14:21  GET /parts?size=12\'           500', '14:22  GET /parts?size=12\'--         200', '14:23  GET /parts?size=\' UNION ...    500', '14:23  GET /parts?size=\' UNION ...    500', '14:24  GET /parts?size=\' UNION ...    200   48,211 bytes', '14:25  (nothing more)'] },
        { kind: 'p', text: 'A normal answer from this page has about 2,000 bytes.' },
      ],
      prompt: 'What do these lines tell you?',
      options: [
        { id: 'test', text: 'Somebody tried an attack and gave up after the errors', correct: false, feedback: 'Look at the last request. It got 200 and a very large answer.' },
        { id: 'success', text: 'Somebody tested, adjusted and probably got data out', correct: true, feedback: 'The errors are the search for the right form. Then it worked: more than 20 times the normal amount. And then silence, because they had what they wanted.' },
        { id: 'bug', text: 'The filter has a bug that customers run into', correct: false, feedback: 'Customers do not type UNION. And the shop is not announced yet.' },
      ],
      hints: ['Compare status code and size of the last request with a normal one.'],
    },
    {
      id: 'chain', type: 'choice', phase: 'understand', title: 'Small plus small',
      intro: [{ kind: 'p', text: 'A developer says about the product reviews: “A pop-up window is a low risk.” The administrators of the shop check every new review in the browser.' }],
      prompt: 'Why do you rate it higher?',
      options: [
        { id: 'ugly', text: 'Because pop-ups annoy customers', correct: false, feedback: 'True, but that is not a security risk.' },
        { id: 'combine', text: 'Because a script in a review would run with the rights of an administrator', correct: true, feedback: 'Any customer could act as administrator that way. Attackers combine small findings into a big one, so look at who opens the page.' },
        { id: 'list', text: 'Because it is on the OWASP list', correct: false, feedback: 'The list helps to sort and learn. It does not know your shop.' },
      ],
    },
    {
      id: 'until-six', type: 'sim', phase: 'defend', title: 'What until 18:00?',
      intro: [{ kind: 'p', text: 'The developers can only do quick things until tonight. What must be done before anybody uses the shop?' }],
      sim: {
        kind: 'triage',
        label: 'Tasks',
        buckets: [{ id: 'before', label: 'Before launch' }, { id: 'after', label: 'After launch' }],
        items: [
          { id: 'invoices', title: 'Check the owner of each invoice', facts: [{ label: 'effort', value: '3 hours, plus tests' }, { label: 'without it', value: 'every customer can read all invoices' }], answer: 'before', why: 'With 9,000 invited people, somebody will notice within the hour. Personal data would be open.', nudge: 'What could a curious customer do in the first hour?' },
          { id: 'admin', title: 'New admin password, page only from the office', facts: [{ label: 'effort', value: '15 minutes' }, { label: 'without it', value: 'anyone can take over the shop' }], answer: 'before', why: 'The largest damage for the smallest effort. Do it first.', nudge: 'Compare effort and effect.' },
          { id: 'sql', title: 'Rebuild the parts filter', facts: [{ label: 'effort', value: '2 hours, or switch the filter off in 5 minutes' }, { label: 'without it', value: 'database can be read' }], answer: 'before', why: 'It is being attacked already. If the time is short, switch it off. A shop without a filter is still a shop.', nudge: 'Look at the log from 14:24 again.' },
          { id: 'font', title: 'Remove the version number from the footer', facts: [{ label: 'effort', value: '1 hour' }, { label: 'without it', value: 'attackers see which software runs here' }], answer: 'after', why: 'Nice to have. It gives a small hint but opens no door.', nudge: 'Can someone do harm with this alone?' },
          { id: 'headers', title: 'Add a Content Security Policy', facts: [{ label: 'effort', value: '2 days of careful testing' }, { label: 'without it', value: 'one layer less against scripts' }], answer: 'after', why: 'Valuable, but in a hurry it breaks pages. The reviews are switched to plain text tonight, that closes the cause.', nudge: 'Is it the cure or the second layer?' },
        ],
      },
      hints: ['Before: whatever lets a stranger get at data or control on the first evening.'],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: '16:10, go or no go?',
      intro: [{ kind: 'p', text: 'The admin page is safe, and the filter is switched off. The invoice check needs until 20:00. You do not yet know what was taken at 14:24. The test copy contained real data of 200 customers.' }],
      prompt: 'What do you say?',
      options: [
        { id: 'go', text: '“Go. Most of it is fixed, and the invitations are out.”', verdict: 'weak', feedback: 'Every customer could read all invoices for two hours. And a possible theft of data would be ignored.' },
        { id: 'nogo', text: '“No go until tomorrow, after the invoice check has been tested. And the attack from 14:24 is an incident: save the logs, inform the data protection officer now.”', verdict: 'strong', feedback: 'One day late is embarrassing but cheap. And you noticed the more important matter: data of 200 real people may be gone, whether the shop opens or not.' },
        { id: 'partly', text: '“Go, but without the invoice function. We look at the logs tomorrow.”', verdict: 'workable', feedback: 'Launching with fewer functions is a clever idea. But the possible theft cannot wait until tomorrow. A legal deadline may be running already.' },
        { id: 'cancel', text: '“Stop the project. The shop is unsafe.”', verdict: 'weak', feedback: 'Every new shop has findings. They were found before launch, so the process worked.' },
      ],
    },
  ],
  review: [
    {
      id: 'chain', prompt: 'When does a small flaw in product reviews become a big one?',
      options: [
        { id: 'many', correct: false, text: 'When there are many reviews' },
        { id: 'admin', correct: true, text: 'When administrators open the reviews' },
        { id: 'old', correct: false, text: 'When the reviews are old' },
      ],
      explain: 'A script has the rights of whoever opens the page. Always ask who the reader is.',
    },
    {
      id: 'bytes', prompt: 'A page suddenly answers a strange request with 20 times its normal size. What is the first thought?',
      options: [
        { id: 'leak', correct: true, text: 'Data may have been taken out' },
        { id: 'slow', correct: false, text: 'The server is overloaded' },
        { id: 'fine', correct: false, text: 'Status 200, so all is well' },
      ],
      explain: '200 only means that the server answered. The size shows how much it said.',
    },
  ],
  takeaways: [
    'Before a launch, ask: what could a stranger do on the first evening?',
    'Switching a function off is often the quickest safe repair.',
    'Never use real customer data in a test copy.',
  ],
  sources: ['owasp-top10', 'owasp-a01', 'owasp-a02', 'owasp-a05', 'gdpr'],
  practice: [{ label: 'PortSwigger: Web Security Academy', url: 'https://portswigger.net/web-security' }],
}
