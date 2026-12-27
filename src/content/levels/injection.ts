import type { Level } from '../../engine/types'

export const injection: Level = {
  id: '8.2',
  moduleId: 8,
  title: 'The Talkative Database',
  summary: 'One apostrophe in a search field, and the database says more than it should.',
  minutes: 12,
  requires: ['8.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'A customer named O’Ring',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '10:14  jonas  Our spare parts search is broken.',
            '10:14  jonas  A customer looks for an O\'Ring and gets an error.',
            '10:15  jonas  With all other words it works.',
            '10:16  mira   Only with the apostrophe?',
            '10:16  mira   Drop everything else, please.',
          ],
        },
        { kind: 'p', text: 'Most websites keep their data in a database and ask it questions in a language called [[sql|SQL]]. A question might read: give me all parts whose name contains “seal”.' },
        { kind: 'note', text: 'The shop and its database are invented, and nothing here is really executed. On real systems, only test with written permission.' },
      ],
    },
    {
      id: 'lab', type: 'sim', phase: 'attack', title: 'Test the search field',
      intro: [{ kind: 'p', text: 'The server puts your text into its SQL question. Your part is marked. Watch what happens to the text around it. In SQL, an apostrophe ends a piece of text, and `--` means: ignore the rest.' }],
      sim: {
        kind: 'input-lab',
        host: 'parts.torvane.example (test copy)',
        field: 'Search field', button: 'Search', resultTitle: 'search result',
        inputs: [
          { id: 'seal', label: 'A normal word', value: 'seal' },
          { id: 'oring', label: 'A word with an apostrophe', value: 'O\'Ring' },
          { id: 'all', label: 'A condition that is always true', value: '\' OR 1=1 --' },
          { id: 'union', label: 'A second question', value: '\' UNION SELECT user, password FROM accounts --' },
        ],
        versions: [
          {
            id: 'old', label: 'Today: text is glued together', caption: 'What the database receives',
            template: 'SELECT name, price FROM parts\nWHERE public = 1 AND name LIKE \'%{input}%\'',
            results: {
              seal: ['Shaft seal 40 mm      12.90', 'Seal kit pump 12      38.00'],
              oring: ['ERROR: syntax error near "Ring"', 'in table "parts", file /srv/shop/search.php line 41'],
              all: ['Shaft seal 40 mm      12.90', 'Seal kit pump 12      38.00', 'Valve 21, prototype   not for sale', '... 1,204 more, also hidden ones'],
              union: ['admin                 $2b$10$Vx81...', 'support               $2b$10$0qLm...', 'jonas                 $2b$10$e9Tz...', '... all accounts'],
            },
          },
          {
            id: 'fixed', label: 'New: question and text are separate', caption: 'The fixed question, and the text sent separately',
            template: 'SELECT name, price FROM parts\nWHERE public = 1 AND name LIKE ?\n\n? = "%{input}%"',
            results: {
              seal: ['Shaft seal 40 mm      12.90', 'Seal kit pump 12      38.00'],
              oring: ['O\'Ring 12 mm          0.40'],
              all: ['No part with this name.'],
              union: ['No part with this name.'],
            },
          },
        ],
        goals: [
          { id: 'break', text: 'Repeat what the customer did.', input: 'oring', version: 'old', explain: 'The apostrophe ended the text too early. The database tried to read `Ring` as a command. That is the proof: input can become part of the question. The error also reveals file names.' },
          { id: 'all', text: 'Make the search show parts that are not public.', input: 'all', version: 'old', explain: '`1=1` is always true, so the condition fits every part. The `--` removes what was left over at the end.' },
          { id: 'union', text: 'Make the search reveal something that has nothing to do with parts.', input: 'union', version: 'old', explain: 'You attached a second question, and the shop answered it: names and password hashes of all accounts. The database did not break any rule. It did what it was asked.' },
          { id: 'fixed', text: 'Try the same attack on the new version.', input: 'union', version: 'fixed', explain: 'The question is fixed before your text arrives. Your text stays text, whatever it contains. And the O’Ring works too.' },
        ],
      },
      hints: ['The customer typed a perfectly normal product name.', 'The last goal needs the other server version, with the same input as before.'],
    },
    {
      id: 'why', type: 'choice', phase: 'understand', title: 'Name the mistake',
      intro: [{ kind: 'p', text: 'This is [[sql-injection|SQL injection]]. It belongs to the group Injection, number 5 in the [[owasp|OWASP]] Top 10:2025. The idea is the same for the whole group.' }],
      prompt: 'What is the real mistake?',
      options: [
        { id: 'apostrophe', text: 'Visitors are allowed to type apostrophes', correct: false, feedback: 'Then nobody could look for an O’Ring, and Ms O’Neill could not open an account. The apostrophe is innocent.' },
        { id: 'mix', text: 'Data from outside is mixed with commands', correct: true, feedback: 'The computer cannot tell anymore which part comes from the developer and which from a stranger. All injection attacks live from this.' },
        { id: 'public', text: 'The search is reachable from the internet', correct: false, feedback: 'It has to be. It is a shop.' },
      ],
    },
    {
      id: 'damage', type: 'match', phase: 'understand', title: 'How bad can it get?',
      intro: [{ kind: 'p', text: 'It depends on what the database account of the shop is allowed to do.' }],
      prompt: 'Match each permission to the possible damage.',
      pairs: [
        { id: 'read', left: 'May read the parts table only', right: 'Someone sees hidden products', why: 'Annoying, but limited. This is [[least-privilege|least privilege]] at work.' },
        { id: 'all', left: 'May read all tables', right: 'Customer data and password hashes leak', why: 'This is the case you just saw. Confidentiality is gone.' },
        { id: 'write', left: 'May change tables', right: 'Prices, orders and accounts can be changed', why: 'Now you can no longer trust any number in the shop. That hurts integrity.' },
        { id: 'admin', left: 'Is administrator of the database server', right: 'Everything can be deleted, perhaps the whole server taken over', why: 'A search field should never have this power. It happens anyway, because it was quicker to set up.' },
      ],
    },
    {
      id: 'fix', type: 'sim', phase: 'defend', title: 'Six suggestions',
      intro: [{ kind: 'p', text: 'The developers suggest measures. Separate the cure from what only helps in addition, and from what helps nobody.' }],
      sim: {
        kind: 'triage',
        label: 'Suggestions',
        buckets: [{ id: 'cure', label: 'Fixes the cause' }, { id: 'extra', label: 'Useful extra layer' }, { id: 'no', label: 'Does not help' }],
        items: [
          { id: 'prepared', title: 'Send question and text separately, everywhere', facts: [{ label: 'effort', value: 'about 70 places in the code' }], answer: 'cure', why: 'This is called a [[prepared-statement|prepared statement]]. OWASP names it first among the defences against SQL injection.', nudge: 'What did the new server version do?' },
          { id: 'button', title: 'Check the text in the browser before sending', facts: [{ label: 'effort', value: 'small' }], answer: 'no', why: 'You know this from level 1.1: anyone can send a request by hand. As protection it counts for nothing, though it is nice for typing errors.', nudge: 'Who controls the browser?' },
          { id: 'rights', title: 'The shop account may only read the tables it needs', facts: [{ label: 'effort', value: 'half a day' }], answer: 'extra', why: 'The flaw would remain, but the damage would be much smaller.', nudge: 'Does the flaw go away, or does it only hurt less?' },
          { id: 'waf', title: 'A filter in front of the server that stops known attack patterns', facts: [{ label: 'name', value: 'web application firewall' }], answer: 'extra', why: 'Good to gain time. But attack texts can be written in endless ways, so some will slip through.', nudge: 'Does it know every possible attack text?' },
          { id: 'error', title: 'Show visitors a short, neutral error message', facts: [{ label: 'today', value: 'file name, line and table are shown' }], answer: 'extra', why: 'It stops giving hints to attackers. The details belong in the internal log. The flaw itself stays.', nudge: 'What did the error message tell you?' },
        ],
      },
      hints: ['Ask for each: could the attack from the lab still work afterwards?'],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'Seventy places',
      intro: [{ kind: 'p', text: 'The search is only one of about 70 places that build SQL in this way. The clean rebuild takes three weeks. The shop brings in 15,000 euros a day.' }],
      prompt: 'What is your plan?',
      options: [
        { id: 'off', text: 'Shop offline for three weeks, until everything is clean', verdict: 'weak', feedback: 'That costs more than 300,000 euros. There is a safe way in between.' },
        { id: 'staged', text: 'Switch the search off today, cut the rights of the database account, check the logs for earlier attacks. Then fix the places, starting with those open to everyone', verdict: 'strong', feedback: 'The known hole is closed at once and other holes hurt less. The log check matters: the customer with the O’Ring was perhaps not the first.' },
        { id: 'filter', text: 'Put a filter in front and do the rebuild when there is time', verdict: 'workable', feedback: 'The filter buys days, not months. “When there is time” usually means never.' },
        { id: 'search', text: 'Repair the search. The other places have not been reported', verdict: 'weak', feedback: 'Same developers, same habit, same mistake. Attackers will not report the other 69.' },
      ],
    },
  ],
  review: [
    {
      id: 'cause', prompt: 'What makes SQL injection possible?',
      options: [
        { id: 'mix', correct: true, text: 'Text from visitors becomes part of a command' },
        { id: 'pw', correct: false, text: 'The database has a weak password' },
        { id: 'enc', correct: false, text: 'The connection is not encrypted' },
      ],
      explain: 'The database cannot tell the developer’s part from the stranger’s part. Keeping them separate removes the cause.',
    },
    {
      id: 'layer', prompt: 'A shop’s database account may only read product tables. What does that change about an injection flaw?',
      options: [
        { id: 'gone', correct: false, text: 'The flaw is gone' },
        { id: 'none', correct: false, text: 'Nothing at all' },
        { id: 'less', correct: true, text: 'The flaw stays, but the damage is limited' },
      ],
      explain: 'Least privilege is a second layer. It does not repair the first one, but it can save the day.',
    },
  ],
  takeaways: [
    'Injection means that data from outside is treated as a command.',
    'The cure is separation: send question and text on their own. Filters only help in addition.',
    'Where one place has this mistake, others usually have it too.',
  ],
  sources: ['owasp-a05', 'owasp-sqli', 'cwe89', 'owasp-errors'],
  practice: [{ label: 'PortSwigger: SQL injection', url: 'https://portswigger.net/web-security/sql-injection' }],
}
