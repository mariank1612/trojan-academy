import type { Level } from '../../engine/types'

export const readingTheReport: Level = {
  id: '13.2',
  moduleId: 13,
  title: 'Reading the Report',
  summary: 'Sixty pages, five findings and three colours. Find out what the test really tells you.',
  minutes: 11,
  requires: ['13.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Sixty pages',
      intro: [
        { kind: 'log', title: 'security team chat', lines: ['08:45  mira   The report of the testers is here. 60 pages.', '08:46  mira   Management will read one of them.', '08:46  mira   Help me decide which one.'] },
        { kind: 'p', text: 'The break-in is the exciting part of a pentest. The report is the part you pay for. If nobody understands it, nothing changes.' },
      ],
    },
    {
      id: 'process', type: 'order', phase: 'attack', title: 'How the testers worked',
      prompt: 'Put the phases of the test in order.',
      items: [
        { id: 'plan', text: 'Agree on scope, rules and contacts', why: 'You did this in the last level. Nothing starts without it.' },
        { id: 'recon', text: 'Collect information about the target', why: 'Which addresses, which software, which names? Much of it is public.' },
        { id: 'find', text: 'Look for weaknesses', why: 'Tools find the known ones. People find the ones in the logic, like a missing check.' },
        { id: 'exploit', text: 'Use weaknesses carefully, to prove the damage', why: 'It separates “could be a problem” from “is a problem”.' },
        { id: 'report', text: 'Clean up and write the report', why: 'Test accounts and tools must be removed. Forgotten ones are new holes.' },
        { id: 'retest', text: 'Check after the repair if the holes are really closed', why: 'The retest is often forgotten in the contract. Ask for it beforehand.' },
      ],
      hints: ['First know, then search, then prove.'],
    },
    {
      id: 'findings', type: 'sim', phase: 'attack', title: 'Five findings',
      intro: [{ kind: 'p', text: 'The testers have given every finding a technical rating. You know the company. How urgent is it for you?' }],
      sim: {
        kind: 'triage',
        label: 'Findings',
        buckets: [{ id: 'now', label: 'This week' }, { id: 'plan', label: 'Plan it' }, { id: 'accept', label: 'Accept and write down' }],
        items: [
          { id: 'reset', title: 'Password reset works with a guessable number', facts: [{ label: 'rating', value: 'high' }, { label: 'reachable', value: 'from the internet' }, { label: 'proof', value: 'foreign account taken over in 20 minutes' }], answer: 'now', why: 'Proven, reachable from everywhere, and it hits customer accounts.', nudge: 'What did the testers prove, and from where?' },
          { id: 'legacy', title: 'Old software on the measuring station', facts: [{ label: 'rating', value: 'critical' }, { label: 'reachable', value: 'not connected to any network' }, { label: 'location', value: 'locked room' }, { label: 'replacement', value: 'is ordered, arrives in March' }], answer: 'accept', why: 'The rating looks at the software, not at the locked room. The remaining risk is small and ends in March. Write down who decided it and until when.', nudge: 'How would an attacker get there?' },
          { id: 'chain', title: 'Test account with the password “test”', facts: [{ label: 'rating', value: 'medium' }, { label: 'reachable', value: 'from the internet' }, { label: 'note', value: 'was the first step on the way to the accounting server' }], answer: 'now', why: 'Medium alone, but the beginning of the chain. And it is closed in five minutes.', nudge: 'Read the note. What came after it?' },
          { id: 'tls', title: 'Internal site still accepts an old encryption', facts: [{ label: 'rating', value: 'medium' }, { label: 'reachable', value: 'only in the office network' }, { label: 'effort', value: '1 day, with the next update in April' }], answer: 'plan', why: 'It should be done, but nobody has to work at night for it. A fixed date is enough.', nudge: 'Who could use this, and how likely is it?' },
          { id: 'logs', title: 'Nobody noticed the test', facts: [{ label: 'rating', value: 'information' }, { label: 'detail', value: '9 days, 3 servers, no alarm' }, { label: 'effort', value: 'several weeks' }], answer: 'plan', why: 'Perhaps the most important sentence in the report, although it has the lowest rating. It cannot be fixed in a week, but it needs an owner and a date.', nudge: 'Several weeks of work. Does it fit into this week?' },
        ],
      },
      hints: ['The rating is a beginning. Add: reachable for whom, proven or not, part of a chain?'],
    },
    {
      id: 'colours', type: 'match', phase: 'understand', title: 'Red, blue, purple',
      intro: [{ kind: 'p', text: 'The last finding raises a question: who checks whether we would notice an attack? There are teams for that, named by colours.' }],
      prompt: 'Match each name to its task.',
      pairs: [
        { id: 'red', left: 'Red team', right: 'Plays a real attacker with a goal, usually unannounced', why: 'A [[red-team|red team]] does not look for all weaknesses. It looks for one way to the goal and tests if anyone notices.' },
        { id: 'blue', left: 'Blue team', right: 'Defends: watches, detects and responds', why: 'The [[blue-team|blue team]] works every day, not just during exercises.' },
        { id: 'purple', left: 'Purple team', right: 'Attackers and defenders practise together, step by step', why: 'In a [[purple-team|purple team]] exercise, the attacker shows a step, and the defender checks if it is visible. You learn the fastest this way.' },
        { id: 'pentest', left: 'Pentest team', right: 'Looks for as many weaknesses as possible in a fixed scope', why: 'Good for one system. It does not automatically test your alarms.' },
      ],
    },
    {
      id: 'which-test', type: 'choice', phase: 'understand', title: 'What next?',
      intro: [{ kind: 'p', text: 'Nobody noticed the testers for nine days. An agency now offers a big, secret red team operation for 80,000 euros.' }],
      prompt: 'Is this the right next step?',
      options: [
        { id: 'yes', text: 'Yes, the more realistic, the better', correct: false, feedback: 'You already know the result: nobody would notice. 80,000 euros is a lot for something you have just learned for free.' },
        { id: 'purple', text: 'Not yet. First build up detection and practise with a purple team', correct: true, feedback: 'You first need alarms that can be tested. A red team is worthwhile once you believe that you would notice it.' },
        { id: 'never', text: 'No, one test per year is enough', correct: false, feedback: 'The number does not matter so much. What matters is that you learn something from each test and change it.' },
      ],
    },
    {
      id: 'summary', type: 'choice', phase: 'defend', title: 'One page for management',
      intro: [{ kind: 'p', text: 'Management has five minutes and has to approve money.' }],
      prompt: 'Which sentence belongs at the top?',
      options: [
        { id: 'tech', text: '“The reset token has insufficient entropy, the CVSS score is 8.1.”', correct: false, feedback: 'Right for the developers. Management cannot decide anything with it.' },
        { id: 'fear', text: '“We were hacked completely, a catastrophe is only a matter of time.”', correct: false, feedback: 'Fear works once. The second time, nobody listens.' },
        { id: 'business', text: '“A stranger could take over customer accounts within 20 minutes. Closing this takes two days, and we need your approval for it today.”', correct: true, feedback: 'What can happen, how easily, what it costs, and what you need from them. That is what a decision needs.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'A wish from sales',
      intro: [{ kind: 'p', text: 'A big customer wants to see the pentest report before signing. Sales asks: “Can we send it? And can the testers take out the bad findings first?”' }],
      prompt: 'What do you suggest?',
      options: [
        { id: 'all', text: 'Send the whole report. Honesty builds trust', verdict: 'weak', feedback: 'It describes open holes in detail. You lose control over it with the first forwarded email.' },
        { id: 'letter', text: 'Send a short confirmation by the testers: scope, date, number of findings and what has been fixed. Show details only in a conversation', verdict: 'strong', feedback: 'Honest without handing out a manual. Many testers offer such a letter. The date and scope show what was tested, and what was not.' },
        { id: 'clean', text: 'Let the testers take out the bad findings', verdict: 'weak', feedback: 'That would be deceiving the customer. Good testers would refuse.' },
        { id: 'refuse', text: 'Send nothing, the report is confidential', verdict: 'workable', feedback: 'It protects you, but the customer has a fair question. Between “everything” and “nothing” there is a good middle.' },
      ],
    },
  ],
  review: [
    {
      id: 'purple', prompt: 'What is a purple team exercise for?',
      options: [
        { id: 'learn', correct: true, text: 'Attackers and defenders learn together' },
        { id: 'secret', correct: false, text: 'A secret attack on the company' },
        { id: 'law', correct: false, text: 'Checking the contracts' },
      ],
      explain: 'Each attack step is shown and discussed. The defenders see at once whether they would have noticed it.',
    },
    {
      id: 'rating', prompt: 'A finding is rated “medium”. When is it still urgent?',
      options: [
        { id: 'long', correct: false, text: 'When the description is long' },
        { id: 'chain', correct: true, text: 'When it is the first step of a proven chain' },
        { id: 'never', correct: false, text: 'Never, critical findings always come first' },
      ],
      explain: 'Ratings look at single findings. Attackers combine them. Whoever breaks the first link stops the whole chain.',
    },
  ],
  takeaways: [
    'The rating in a report is a beginning. Your knowledge of the company makes a priority out of it.',
    'Red attacks, blue defends, purple means learning together.',
    'Tell management what can happen, how easily, and what you need from them.',
  ],
  sources: ['nist-115', 'ncsc-pentest', 'nist-red-team', 'cvss-guide'],
  practice: [{ label: 'OWASP Web Security Testing Guide', url: 'https://owasp.org/www-project-web-security-testing-guide/' }],
}
