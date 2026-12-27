import type { Level } from '../../engine/types'

export const bossOutOfBounds: Level = {
  id: '13.3',
  moduleId: 13,
  boss: true,
  title: 'Out of Bounds',
  summary: 'The testers have been at work since Monday. On Wednesday, something happens that is not in their plan.',
  minutes: 12,
  requires: ['13.2'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Wednesday, 02:20',
      intro: [
        { kind: 'log', title: 'alarm on your phone', lines: ['02:20  ALARM  many failed sign-ins on the customer portal', '02:24  ALARM  new administrator account "helper2"', '02:25  note   pentest running this week, please ignore alarms'] },
        { kind: 'p', text: 'The note comes from you. You wrote it on Monday, so that nobody panics. Now you are not so sure anymore.' },
        { kind: 'facts', title: 'from the rules of engagement', rows: [{ label: 'Scope', value: 'customer portal, test copy' }, { label: 'Times', value: 'weekdays, 8:00 to 18:00' }, { label: 'Testers come from', value: '192.0.2.200' }, { label: 'Emergency number', value: 'staffed day and night' }] },
      ],
    },
    {
      id: 'who', type: 'sim', phase: 'attack', title: 'Friend or foe?',
      intro: [{ kind: 'p', text: 'Compare the events with the rules. Who was it?' }],
      sim: {
        kind: 'triage',
        label: 'Events',
        buckets: [{ id: 'test', label: 'Fits the testers' }, { id: 'foreign', label: 'Somebody else' }],
        items: [
          { id: 'mon', title: 'Many strange requests to the parts search', facts: [{ label: 'when', value: 'Monday 10:12' }, { label: 'from', value: '192.0.2.200' }, { label: 'target', value: 'test copy' }], answer: 'test', why: 'Time, sender and target all fit.', nudge: 'Check time, sender and target.' },
          { id: 'tue', title: 'Portal opened with two test customers', facts: [{ label: 'when', value: 'Tuesday 14:30' }, { label: 'from', value: '192.0.2.200' }, { label: 'target', value: 'test copy' }], answer: 'test', why: 'Exactly the grey box test you ordered.', nudge: 'Which accounts did the testers get?' },
          { id: 'night', title: '4,000 failed sign-ins', facts: [{ label: 'when', value: 'Wednesday 02:11' }, { label: 'from', value: '203.0.113.9' }, { label: 'target', value: 'real portal' }], answer: 'foreign', why: 'Wrong time, wrong sender, wrong target. Three out of three.', nudge: 'Compare every line with the rules.' },
          { id: 'admin', title: 'New administrator “helper2”', facts: [{ label: 'when', value: 'Wednesday 02:24' }, { label: 'from', value: '203.0.113.9' }, { label: 'target', value: 'real portal' }], answer: 'foreign', why: 'Same sender as the sign-ins. Now someone has a lasting way in.', nudge: 'Where have you seen this address?' },
        ],
      },
    },
    {
      id: 'call', type: 'choice', phase: 'attack', title: 'Still a doubt',
      intro: [{ kind: 'p', text: 'It does not fit the testers. But perhaps they changed something and forgot to tell you.' }],
      prompt: 'What do you do at 02:30?',
      options: [
        { id: 'morning', text: 'Ask the testers at eight, nobody works now', correct: false, feedback: 'Five and a half hours for someone with an administrator account. That is a long night.' },
        { id: 'mail', text: 'Write them an email and wait for the answer', correct: false, feedback: 'Nobody reads email at half past two.' },
        { id: 'both', text: 'Call the emergency number, and lock “helper2” at the same time', correct: true, feedback: 'A locked account can be unlocked again in a minute. So you do not have to wait for certainty. And the number is there for exactly this night.' },
      ],
      hints: ['Which step can be undone easily, if you are wrong?'],
    },
    {
      id: 'result', type: 'text', phase: 'understand', title: '02:41',
      intro: [
        { kind: 'log', title: 'call with the testers', lines: ['02:38  testers  That is not us. We are asleep. Were asleep.', '02:39  testers  But we know the hole.', '02:39  testers  Found it yesterday at 17:30, on the test copy.', '02:40  testers  It was going to be in the report on Friday.'] },
        { kind: 'p', text: 'Two different things came together: a real attacker, and a serious finding that had been known for nine hours.' },
      ],
    },
    {
      id: 'lesson', type: 'choice', phase: 'understand', title: 'What was missing?',
      prompt: 'Which rule would have helped the most?',
      options: [
        { id: 'critical', text: 'Critical findings are reported at once, not only in the final report', correct: true, feedback: 'What testers find, others can find too. This rule belongs in every contract. You could have closed the hole on Tuesday evening.' },
        { id: 'shorter', text: 'Tests may take two days at most', correct: false, feedback: 'Then they might not have found the hole at all. The attacker would have.' },
        { id: 'night', text: 'Tests also take place at night', correct: false, feedback: 'Then you would have had even more trouble telling friend from foe.' },
      ],
    },
    {
      id: 'now', type: 'order', phase: 'defend', title: 'The rest of the night',
      intro: [{ kind: 'p', text: '“helper2” is locked. The hole is still open, and the real portal is running.' }],
      prompt: 'Put the next steps in order.',
      items: [
        { id: 'close', text: 'Take the affected function off the network', why: 'As long as the hole is open, the attacker creates “helper3”.' },
        { id: 'pause', text: 'Pause the pentest', why: 'From now on, every strange event is a real one. That makes the search much easier.' },
        { id: 'save', text: 'Save the logs and find out what the attacker saw', why: 'It decides whom you have to inform. Before anything is repaired or overwritten.' },
        { id: 'fix', text: 'Repair the hole and test the repair', why: 'The testers can check at once whether their attack still works.' },
        { id: 'resume', text: 'Go back online and continue the pentest with better rules', why: 'The test was not the problem. It is worth finishing.' },
      ],
      hints: ['First stop the attacker, then clear the view, then look.'],
    },
    {
      id: 'stranger', type: 'choice', phase: 'defend', title: 'An email from outside',
      intro: [
        { kind: 'log', title: 'Thursday, email to the info address', lines: ['"Hello, I am a student. I noticed on your website that', 'invoices of other customers can be opened. I looked at', 'one to be sure and stopped there. I did not know whom', 'to write to. Greetings, R."'] },
        { kind: 'p', text: 'R. had no permission. Sales wants to report R. to the police.' },
      ],
      prompt: 'What do you advise?',
      options: [
        { id: 'police', text: 'Report to the police, rules are rules', correct: false, feedback: 'The law may see it that way, a lawyer has to judge that. But the next person who finds something will then keep quiet, or sell it.' },
        { id: 'thank', text: 'Say thank you, check the hint, and publish how to report flaws in future', correct: true, feedback: 'The person looked at one record, stopped and told you. Many companies publish clear rules for this, and a contact in a small file called [[security-txt|security.txt]]. It then says what is allowed.' },
        { id: 'ignore', text: 'Do not answer, to be on the safe side', correct: false, feedback: 'Then you have an open hole, and someone who might tell others about it out of frustration.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'Friday, looking back',
      intro: [{ kind: 'p', text: 'The managing director is angry: “We pay people to attack us, and then we really get attacked. We should never do this again.”' }],
      prompt: 'What do you suggest?',
      options: [
        { id: 'stop', text: 'No more tests. They only cause unrest', verdict: 'weak', feedback: 'The hole was there before the test. Without the test, you would not have found it so fast in the night.' },
        { id: 'better', text: 'Keep testing, with three changes: critical findings at once, alarms never ignored but compared with the test plan, and a public contact for reports', verdict: 'strong', feedback: 'Each change answers something that really went wrong this week, and hardly costs anything. And you also name your own mistake, the note about ignoring alarms.' },
        { id: 'agency', text: 'Change the testers, they should have called', verdict: 'workable', feedback: 'A fair criticism. But your contract did not ask for it. With the same contract, the next team would do the same.' },
        { id: 'secret', text: 'Next time, tell nobody about the test, then the alarms stay on', verdict: 'weak', feedback: 'Then your team might fight the testers all night, and switch off the portal for nothing. At least a few people have to know.' },
      ],
    },
  ],
  review: [
    {
      id: 'critical', prompt: 'Testers find a critical hole on the second day of a two-week test. When should you hear about it?',
      options: [
        { id: 'end', correct: false, text: 'In the final report' },
        { id: 'now', correct: true, text: 'Immediately' },
        { id: 'meeting', correct: false, text: 'In the next weekly meeting' },
      ],
      explain: 'What testers find, attackers can find too. Agree on immediate reports before the test begins.',
    },
    {
      id: 'alarms', prompt: 'A pentest is running, and an alarm goes off. What is right?',
      options: [
        { id: 'ignore', correct: false, text: 'Ignore it until the test is over' },
        { id: 'stop', correct: false, text: 'Always stop the test' },
        { id: 'compare', correct: true, text: 'Compare time, sender and target with the test plan' },
      ],
      explain: 'Attackers do not take a break because you are testing. If it does not fit the plan, treat it as real.',
    },
  ],
  takeaways: [
    'A running test is no reason to ignore alarms. Compare them with the plan.',
    'Critical findings must be reported at once.',
    'Make it easy for strangers to report a flaw, before they need to.',
  ],
  sources: ['nist-115', 'ncsc-pentest', 'rfc9116', 'stgb-202a'],
  practice: [{ label: 'TryHackMe: Red Team Engagements', url: 'https://tryhackme.com/room/redteamengagements' }],
}
