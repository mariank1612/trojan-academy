import type { Level } from '../../engine/types'

export const whichHoleFirst: Level = {
  id: '3.3',
  moduleId: 3,
  title: 'Which Hole First?',
  summary: 'Every week brings new software flaws with scary numbers. Learn what the numbers say, and what they do not.',
  minutes: 11,
  requires: ['3.2'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'A list with 214 lines',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '09:30  mira   The scanner found 214 known flaws in our systems.',
            '09:31  jonas  Then fix 214 flaws?',
            '09:31  mira   IT can manage about ten this week.',
            '09:32  mira   Somebody has to choose the ten.',
          ],
        },
        { kind: 'p', text: 'A [[vulnerability|vulnerability]] is a weakness that someone can use to do harm. Publicly known ones get a number that everyone uses, such as CVE-2026-12345. [[cve|CVE]] is the public list of these numbers.' },
      ],
    },
    {
      id: 'numbers', type: 'match', phase: 'briefing', title: 'Four names on every list',
      prompt: 'Match each name to the question it answers.',
      pairs: [
        { id: 'cve', left: 'CVE', right: 'Which flaw are we talking about?', why: 'Just a name tag. It does not say how bad the flaw is.' },
        { id: 'cvss', left: 'CVSS', right: 'How severe is the flaw by itself?', why: '[[cvss|CVSS]] gives 0 to 10. From 9.0 it is called critical.' },
        { id: 'epss', left: 'EPSS', right: 'How likely is an attack in the next 30 days?', why: '[[epss|EPSS]] is an estimate from a model, updated every day.' },
        { id: 'kev', left: 'KEV', right: 'Is it already being used in real attacks?', why: '[[kev|KEV]] is a list kept by the US agency CISA. What is on it has been used for real.' },
      ],
    },
    {
      id: 'attacker', type: 'choice', phase: 'attack', title: 'Think like the attacker',
      intro: [
        { kind: 'p', text: 'You are a criminal who wants to earn money quickly. You have found two flaws at the same company. Both flaws are invented.' },
        { kind: 'facts', title: 'flaw A', rows: [{ label: 'severity (CVSS)', value: '9.8, critical' }, { label: 'where', value: 'test computer, no network connection' }, { label: 'ready-made attack', value: 'none known' }] },
        { kind: 'facts', title: 'flaw B', rows: [{ label: 'severity (CVSS)', value: '7.5, high' }, { label: 'where', value: 'remote access server, open to the internet' }, { label: 'ready-made attack', value: 'free download' }] },
      ],
      prompt: 'Which one do you use?',
      options: [
        { id: 'a', text: 'Flaw A, because the number is higher', correct: false, feedback: 'You cannot reach that computer. The severity of a flaw is worth nothing without a way to it.' },
        { id: 'b', text: 'Flaw B, because you can reach it and the tool exists', correct: true, feedback: 'Attackers choose what works. That is why the higher number is not always the bigger risk.' },
        { id: 'both', text: 'Both at the same time, to be sure', correct: false, feedback: 'Flaw A needs access to a separate computer. That is effort without extra gain.' },
      ],
    },
    {
      id: 'severity', type: 'choice', phase: 'understand', title: 'Severity is not risk',
      intro: [
        { kind: 'p', text: 'The CVSS base score looks at the flaw alone and assumes a reasonable worst case. It is the same for every company in the world. It cannot know if you use the affected function, or if the system is behind three doors.' },
        { kind: 'p', text: 'The official user guide says the base score measures severity and should not be used alone to judge risk.' },
      ],
      prompt: 'What do you have to add yourself?',
      options: [
        { id: 'context', text: 'Where the system is, who can reach it and what depends on it', correct: true, feedback: 'Severity comes from the list. The context comes from you. Only both together give the [[risk|risk]].' },
        { id: 'math', text: 'Nothing, the number already includes everything', correct: false, feedback: 'The number does not know your company.' },
        { id: 'news', text: 'How often the flaw is in the news', correct: false, feedback: 'News shows attention. A dull flaw in the right place can be worse.' },
      ],
    },
    {
      id: 'sort', type: 'sim', phase: 'defend', title: 'Choose the order',
      intro: [{ kind: 'p', text: 'Six flaws from the list, all invented. The EPSS value is the estimated chance of an attack within 30 days.' }],
      sim: {
        kind: 'triage',
        label: 'Findings',
        buckets: [{ id: 'now', label: 'Fix now' }, { id: 'plan', label: 'Next maintenance' }, { id: 'later', label: 'Can wait' }],
        items: [
          { id: 'vpn', title: 'Remote access server', facts: [{ label: 'CVSS', value: '8.8, high' }, { label: 'EPSS', value: '91%' }, { label: 'KEV', value: 'yes, used in real attacks' }, { label: 'reachable from', value: 'the internet' }], answer: 'now', why: 'Used in real attacks and open to the internet. Attackers may be trying it right now.', nudge: 'Who can reach it, and is anyone using this flaw?' },
          { id: 'lab', title: 'Measuring computer in the lab', facts: [{ label: 'CVSS', value: '9.8, critical' }, { label: 'EPSS', value: '0.4%' }, { label: 'KEV', value: 'no' }, { label: 'reachable from', value: 'nowhere, no network' }], answer: 'later', why: 'The highest number on the list and one of the smallest risks. Write down why it waits, and check again if the computer is ever connected.', nudge: 'How would an attacker get there?' },
          { id: 'mail', title: 'Email server', facts: [{ label: 'CVSS', value: '7.2, high' }, { label: 'EPSS', value: '64%' }, { label: 'KEV', value: 'yes, used in real attacks' }, { label: 'reachable from', value: 'the internet' }], answer: 'now', why: 'The number is the second lowest here. But the flaw is being used, and the server faces the internet.', nudge: 'Do not stop at the severity. Look at KEV.' },
          { id: 'hr', title: 'HR software', facts: [{ label: 'CVSS', value: '8.1, high' }, { label: 'EPSS', value: '3%' }, { label: 'KEV', value: 'no' }, { label: 'reachable from', value: 'office network only' }], answer: 'plan', why: 'Sensitive data, but only reachable from inside and no known attacks. The next planned date is fine.', nudge: 'Serious, but is it urgent?' },
          { id: 'printer', title: 'Printer in the hallway', facts: [{ label: 'CVSS', value: '4.3, medium' }, { label: 'EPSS', value: '0.2%' }, { label: 'KEV', value: 'no' }, { label: 'reachable from', value: 'office network only' }], answer: 'later', why: 'Little harm, hardly any chance of attack. It goes to the end of the list, not off the list.', nudge: 'What is the worst that could happen, and how likely is it?' },
          { id: 'erp', title: 'Order system', facts: [{ label: 'CVSS', value: '8.6, high' }, { label: 'EPSS', value: '6%' }, { label: 'KEV', value: 'no' }, { label: 'reachable from', value: 'office network only' }, { label: 'if it stops', value: 'no deliveries' }], answer: 'plan', why: 'Too important to ignore and too important to change in a hurry. Test the update first, then install it on the planned date.', nudge: 'What would a rushed update risk here?' },
        ],
      },
      hints: ['Two questions decide most cases: is it used in real attacks, and can the attacker reach it?'],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'The update that hurts',
      intro: [{ kind: 'p', text: 'The remote access server needs its update now. It takes two hours. During that time 60 service technicians cannot work from outside. The head of service says: “Not today. Do it on Sunday.” Today is Tuesday.' }],
      prompt: 'What do you suggest?',
      options: [
        { id: 'sunday', text: 'Agree to Sunday. The business comes first', verdict: 'weak', feedback: 'The flaw is used in real attacks and the server is open to everyone. Five days is a long time for that.' },
        { id: 'tonight', text: 'Update tonight at 20:00, tell the technicians now, and check the logs for signs that someone was already inside', verdict: 'strong', feedback: 'A few hours of risk instead of five days, and little lost work. Checking the logs matters, because an update does not remove an attacker who is already in.' },
        { id: 'now', text: 'Update right now, without discussion', verdict: 'workable', feedback: 'The risk is gone quickly. But 60 people stand still without warning, and next time they will help you less.' },
        { id: 'risk', text: 'Let the head of service sign that they take the risk', verdict: 'weak', feedback: 'A signature does not stop an attack. It only settles who gets blamed.' },
      ],
    },
  ],
  review: [
    {
      id: 'severity', prompt: 'A flaw has a CVSS base score of 9.8. What do you know?',
      options: [
        { id: 'now', correct: false, text: 'It must be fixed before all others' },
        { id: 'used', correct: false, text: 'It is already used in real attacks' },
        { id: 'sev', correct: true, text: 'It is severe by itself, but not how risky it is for you' },
      ],
      explain: 'The base score does not know your systems. Reachability and real attacks matter at least as much.',
    },
    {
      id: 'kev', prompt: 'Which fact makes a flaw most urgent?',
      options: [
        { id: 'kev', correct: true, text: 'It is used in real attacks, and your system is open to the internet' },
        { id: 'new', correct: false, text: 'It was published yesterday' },
        { id: 'many', correct: false, text: 'Many newspapers write about it' },
      ],
      explain: 'Proven use plus easy access: attackers can and do use it.',
    },
  ],
  takeaways: [
    'CVE names a flaw, CVSS rates its severity, EPSS estimates the chance, KEV shows real use.',
    'Severity is not risk. You have to add where the system is and what depends on it.',
    'An update closes the door. It does not remove someone who is already inside.',
  ],
  sources: ['cvss', 'cvss-guide', 'epss', 'kev', 'cve'],
  practice: [
    { label: 'FIRST: CVSS 4.0 calculator', url: 'https://www.first.org/cvss/calculator/4.0' },
    { label: 'FIRST: Exploit Prediction Scoring System', url: 'https://www.first.org/epss/' },
  ],
}
