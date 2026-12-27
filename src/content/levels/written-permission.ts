import type { Level } from '../../engine/types'

export const writtenPermission: Level = {
  id: '13.1',
  moduleId: 13,
  title: 'Written Permission',
  summary: 'You hire people to break in. Decide what they may touch, before they start.',
  minutes: 11,
  requires: ['8.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Friendly burglars',
      intro: [
        { kind: 'p', text: 'A [[penetration-test|penetration test]], short pentest, is an ordered attack: specialists try to break in with the tools of real attackers and then report how they did it.' },
        { kind: 'log', title: 'security team chat', lines: ['10:30  mira   The testers start on Monday.', '10:30  mira   Their contract has one page missing.', '10:31  mira   The one that says what they may attack.'] },
        { kind: 'p', text: 'You write this page today. Without it, the same work would be a crime.' },
      ],
    },
    {
      id: 'legal', type: 'choice', phase: 'briefing', title: 'The thin line',
      intro: [
        { kind: 'p', text: 'In Germany, Section 202a of the Criminal Code punishes getting unauthorised access to specially protected data by overcoming the protection. It provides for up to three years in prison or a fine. Many countries have similar laws.' },
        { kind: 'note', text: 'This is a simplified explanation and not legal advice.' },
      ],
      prompt: 'Who is protected by a good purpose alone?',
      options: [
        { id: 'helper', text: 'Someone who breaks in without asking, but reports the hole afterwards', correct: false, feedback: 'The law asks if the access was authorised. Good intentions may count later, in court. You do not want to get there.' },
        { id: 'employee', text: 'An employee who tests the company’s systems out of curiosity', correct: false, feedback: 'Working there is not a permission to attack. Employees need an order as well.' },
        { id: 'nobody', text: 'Nobody. Permission makes the difference, not the purpose', correct: true, feedback: 'It has to come from someone who may give it, before the start, and in writing. This also applies to you, whatever you learn here.' },
      ],
    },
    {
      id: 'scope', type: 'sim', phase: 'attack', title: 'What may be attacked?',
      intro: [{ kind: 'p', text: 'The list of allowed targets is called the [[scope|scope]]. The order: “Test how safe our customer portal is.” Sort the possible targets.' }],
      sim: {
        kind: 'triage',
        label: 'Targets',
        buckets: [{ id: 'in', label: 'In scope' }, { id: 'out', label: 'Out of scope' }, { id: 'ask', label: 'Needs another permission first' }],
        items: [
          { id: 'portal', title: 'Customer portal, test copy', facts: [{ label: 'owner', value: 'Torvane Works' }, { label: 'data', value: 'invented customers' }], answer: 'in', why: 'Exactly what the order is about, and nothing can break for real customers.', nudge: 'Does this answer the question in the order?' },
          { id: 'api', title: 'The server the portal gets its data from', facts: [{ label: 'owner', value: 'Torvane Works' }, { label: 'system', value: 'separate test server' }], answer: 'in', why: 'Portal and data source belong together. Testing only the surface would miss flaws like the one in level 8.1.', nudge: 'Where did the flaw with the foreign customer data sit?' },
          { id: 'hoster', title: 'The hosting company’s systems underneath', facts: [{ label: 'owner', value: 'the hosting company' }, { label: 'contract', value: 'tests only after agreement' }], answer: 'ask', why: 'You cannot give permission for something that belongs to others. Ask the owner first.', nudge: 'Whose property is this?' },
          { id: 'payment', title: 'The payment page', facts: [{ label: 'owner', value: 'a payment service' }, { label: 'look', value: 'seems to be part of our portal' }], answer: 'ask', why: 'It looks like yours, but it is not. Many websites are put together from services of several companies.', nudge: 'Look at the owner, not at the look.' },
          { id: 'machines', title: 'Control of the machines in hall 2', facts: [{ label: 'owner', value: 'Torvane Works' }, { label: 'state', value: 'in operation, people working next to it' }], answer: 'out', why: 'It has nothing to do with the order, and a test could injure people. Machines need their own test, with their own plan.', nudge: 'What happens if something goes wrong here?' },
          { id: 'staff', title: 'Private social media accounts of our staff', facts: [{ label: 'owner', value: 'the employees' }], answer: 'out', why: 'Private is private. The company cannot allow it.', nudge: 'May the company decide about this at all?' },
        ],
      },
      hints: ['Two questions for each target: does it belong to the order, and who owns it?'],
    },
    {
      id: 'rules', type: 'match', phase: 'understand', title: 'The rules of the game',
      intro: [{ kind: 'p', text: 'Besides the scope, the testers need rules: the [[rules-of-engagement|rules of engagement]].' }],
      prompt: 'Match each rule to the problem it prevents.',
      pairs: [
        { id: 'time', left: 'Tests on weekdays, 8:00 to 18:00', right: 'Something breaks and nobody is there', why: 'A real attacker comes at night. For a first test, having someone there is more important.' },
        { id: 'contact', left: 'Emergency number on both sides', right: 'The test must be stopped, and nobody knows how', why: 'Both sides may call at any time. Stopping needs no reason.' },
        { id: 'data', left: 'Look at real data only as far as needed, copy nothing', right: 'The test itself becomes a data breach', why: 'One record is enough as proof. Not the whole table.' },
        { id: 'dos', left: 'No overload attacks', right: 'The test takes the service down', why: 'That a server breaks down under enough load is no news.' },
        { id: 'delete', left: 'Hand over and delete all results after the project', right: 'A list of your weaknesses lies around somewhere', why: 'The report is a manual for burglars. Treat it like that.' },
      ],
    },
    {
      id: 'knowledge', type: 'choice', phase: 'understand', title: 'How much do they know?',
      intro: [
        { kind: 'facts', title: 'three ways to test', rows: [{ label: 'Black box', value: 'testers know nothing, like a stranger' }, { label: 'Grey box', value: 'they get a normal account and some information' }, { label: 'White box', value: 'they see everything, also the program code' }] },
        { kind: 'p', text: 'You have ten test days. The question is whether customers can see each other’s data.' },
      ],
      prompt: 'Which way fits best?',
      options: [
        { id: 'black', text: 'Black box, because it is the most realistic', correct: false, feedback: 'They would spend several paid days finding out things you could simply tell them. And without an account they never see the inside.' },
        { id: 'grey', text: 'Grey box, with two customer accounts', correct: true, feedback: 'With two accounts they can check at once if one can see the data of the other. The time goes into the actual question.' },
        { id: 'white', text: 'It makes no difference', correct: false, feedback: 'It decides what ten days are spent on. Choose the way by the question.' },
      ],
    },
    {
      id: 'expect', type: 'choice', phase: 'defend', title: 'What a pentest cannot do',
      intro: [{ kind: 'p', text: 'The head of sales is happy: “After the test we can tell customers that our portal is secure.”' }],
      prompt: 'What do you say?',
      options: [
        { id: 'yes', text: '“Yes, if they find nothing.”', correct: false, feedback: 'It would only mean that these people found nothing in ten days, in this scope.' },
        { id: 'snapshot', text: '“It is a snapshot. It shows how well our daily work on security functions.”', correct: true, feedback: 'The British NCSC compares it with a financial audit: the accounting has to be right every day, the auditor only checks. A pentest does not replace updates, checks and training.' },
        { id: 'no', text: '“No, pentests are useless.”', correct: false, feedback: 'They show how small weaknesses combine into a big one. Tools alone rarely do that.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'Day three',
      intro: [{ kind: 'p', text: 'The testers call: “From the portal we could get into your accounting server. It is not on the list. Shall we go on? We are curious how far it goes.”' }],
      prompt: 'What do you answer?',
      options: [
        { id: 'go', text: '“Sure, go on, you are already in.”', verdict: 'weak', feedback: 'You would be giving away a permission that may not be yours to give. And accounting could break down before payday.' },
        { id: 'stop', text: '“Stop there and write down how you got that far. I will talk to the owner of the server, and we extend the scope in writing if they agree.”', verdict: 'strong', feedback: 'The way there is already an important result. Everything else gets a clear permission, and the testers stay on the safe side of the law.' },
        { id: 'never', text: '“Stop there. It is not in the scope, leave it out of the report.”', verdict: 'weak', feedback: 'Stopping is right, keeping quiet is not. A real attacker would not care about your list, so you have to know about this way.' },
        { id: 'look', text: '“Stop there, note it in the report, and we take care of it in the next test.”', verdict: 'workable', feedback: 'Clean and safe. But the open way should be closed now, not looked at again next year.' },
      ],
    },
  ],
  review: [
    {
      id: 'line', prompt: 'What separates a pentest from a crime?',
      options: [
        { id: 'tools', correct: false, text: 'The tools that are used' },
        { id: 'permit', correct: true, text: 'Permission from the owner, before the start' },
        { id: 'report', correct: false, text: 'That a report is written in the end' },
      ],
      explain: 'Tools and methods are the same. Permission has to come from someone who may give it, and before the first attack.',
    },
    {
      id: 'owner', prompt: 'Your website contains a payment page of another company. May your testers attack it?',
      options: [
        { id: 'yes', correct: false, text: 'Yes, it is on our website' },
        { id: 'small', correct: false, text: 'Yes, if they are careful' },
        { id: 'ask', correct: true, text: 'Only if the other company agrees' },
      ],
      explain: 'You can only allow attacks on what is yours. For the rest you need the permission of the owner.',
    },
  ],
  takeaways: [
    'Permission makes the difference between a test and a crime, not the purpose.',
    'The scope says what may be attacked. The rules say how.',
    'A pentest is a snapshot. It checks your security work, it does not replace it.',
  ],
  sources: ['nist-115', 'ncsc-pentest', 'stgb-202a', 'owasp-wstg'],
  practice: [{ label: 'TryHackMe: Pentesting Fundamentals', url: 'https://tryhackme.com/room/pentestingfundamentals' }],
}
