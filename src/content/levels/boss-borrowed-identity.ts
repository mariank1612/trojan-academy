import type { Level } from '../../engine/types'

export const bossBorrowedIdentity: Level = {
  id: '5.3',
  moduleId: 5,
  boss: true,
  title: 'The Borrowed Identity',
  summary: 'Every sign-in was correct. That is what makes it dangerous. Find the stranger among the colleagues.',
  minutes: 12,
  requires: ['5.2'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'No alarm at all',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '07:30  mira   A competitor offers a pump that looks like ours.',
            '07:31  mira   The drawings are only in our design archive.',
            '07:31  mira   No break-in. No malware. No alarm.',
            '07:32  mira   Just sign-ins. Every one with the right password.',
          ],
        },
        { kind: 'p', text: 'An attacker with a real account does not need to break anything. You cannot look for an attack here. You have to look for behaviour that does not fit the person.' },
      ],
    },
    {
      id: 'signins', type: 'sim', phase: 'attack', title: 'Read the sign-ins',
      intro: [{ kind: 'p', text: 'Six sign-ins from the last week. All of them were successful. All are invented.' }],
      sim: {
        kind: 'triage',
        label: 'Sign-ins',
        buckets: [{ id: 'ok', label: 'Fits the person' }, { id: 'bad', label: 'Suspicious' }],
        items: [
          { id: 'ines', title: 'Ines, Tuesday 08:02', facts: [{ label: 'from', value: 'office, own computer' }, { label: 'login', value: 'password and app' }, { label: 'opened', value: 'finance system' }], answer: 'ok', why: 'Time, place, device and task all match.', nudge: 'What would be unusual for her?' },
          { id: 'spray', title: 'Karim, Tuesday 03:14', facts: [{ label: 'from', value: '198.51.100.40' }, { label: 'before', value: '212 failed sign-ins on 212 different accounts from the same address' }, { label: 'login', value: 'password only, old email access' }, { label: 'opened', value: 'mailbox' }], answer: 'bad', why: 'One attempt per account, until one fits: [[password-spraying|password spraying]]. The old email access did not ask for a second factor.', nudge: 'What happened right before it?' },
          { id: 'lena', title: 'Lena, Wednesday 21:40', facts: [{ label: 'from', value: 'Lisbon, own laptop' }, { label: 'login', value: 'security key' }, { label: 'calendar', value: 'trade fair in Lisbon' }, { label: 'opened', value: 'presentation' }], answer: 'ok', why: 'Unusual place and time, but the calendar, the device and the key explain it. Unusual is not the same as dangerous.', nudge: 'Is there a simple explanation?' },
          { id: 'karim2', title: 'Karim, Thursday 02:47', facts: [{ label: 'from', value: '198.51.100.40' }, { label: 'login', value: 'password and app, app registered on Wednesday at 03:02' }, { label: 'opened', value: 'staff portal, file archive' }], answer: 'bad', why: 'The second factor worked, but the attacker had registered it. Whoever controls the mailbox can often confirm a new device.', nudge: 'When was the app registered, and by whom?' },
          { id: 'archive', title: 'svc-archive, Friday 03:05', facts: [{ label: 'type', value: 'service account' }, { label: 'started from', value: 'a session of Karim’s account' }, { label: 'usual', value: 'every day at 01:00, 40 files' }, { label: 'this time', value: '6,200 files' }], answer: 'bad', why: 'Wrong hour, wrong origin, 155 times the normal amount. Here the drawings left.', nudge: 'Compare the usual with this time.' },
          { id: 'jonas', title: 'Jonas, Friday 07:15', facts: [{ label: 'before', value: '3 failed attempts' }, { label: 'from', value: 'office, own computer' }, { label: 'calendar', value: 'first day after two weeks of holiday' }], answer: 'ok', why: 'Three typing errors after a holiday. Human, not hostile.', nudge: 'Would you remember your password after two weeks?' },
        ],
      },
      hints: ['Always compare with the normal case of this one person: time, place, device, amount.', 'One address appears more than once.'],
    },
    {
      id: 'story', type: 'order', phase: 'understand', title: 'Tell the story',
      prompt: 'Put together what happened.',
      items: [
        { id: 'spray', text: 'One common password is tried on 212 accounts and fits Karim’s', why: 'A list of leaked passwords would have refused this one.' },
        { id: 'legacy', text: 'The old email access lets the attacker in without a second factor', why: 'One forgotten side door is enough.' },
        { id: 'register', text: 'The attacker registers their own phone as second factor', why: 'Now they look like Karim, even to the strict systems.' },
        { id: 'archive', text: 'They find the archive account, which has far too many rights', why: 'From one person to a program with access to everything.' },
        { id: 'copy', text: '6,200 drawings are copied', why: 'The goal is reached, three days after the first sign-in.' },
      ],
    },
    {
      id: 'root', type: 'choice', phase: 'understand', title: 'The weakest point',
      prompt: 'A colleague says: “Karim had a bad password. Case closed.” What is missing?',
      options: [
        { id: 'nothing', text: 'Nothing, that was the cause', correct: false, feedback: 'With 900 people there is always one bad password. A system that breaks because of that is badly built.' },
        { id: 'system', text: 'The system allowed the password, had a side door and gave a program too many rights', correct: true, feedback: 'Three points where the attack could have stopped. All three are our job, not Karim’s.' },
        { id: 'attacker', text: 'The attacker was simply too good', correct: false, feedback: 'None of the steps was difficult. That is uncomfortable, but it means you can fix it.' },
      ],
    },
    {
      id: 'evict', type: 'order', phase: 'defend', title: 'Take the identity back',
      prompt: 'In which order do you act?',
      items: [
        { id: 'sessions', text: 'Lock both accounts and end all their sessions', why: 'Now the attacker is out, at least on this way.' },
        { id: 'factor', text: 'Remove the foreign phone and give Karim a new password', why: 'If the phone stayed registered, it could be used to confirm the next reset.' },
        { id: 'door', text: 'Switch off the old email access for everyone', why: 'Otherwise the next weak password opens the same door.' },
        { id: 'rights', text: 'Cut the rights of the archive account and set an alert for unusual amounts', why: 'So that the next stolen account finds less, and you notice it.' },
      ],
      hints: ['First out, then no way back in, then the side door, then the long-term work.'],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'What do you tell management?',
      intro: [{ kind: 'p', text: 'The drawings are gone. Nobody can bring them back. Management asks for one change that would make the biggest difference.' }],
      prompt: 'What do you recommend?',
      options: [
        { id: 'resistant', text: 'One login for all systems that resists phishing, no exceptions for old ones, starting with accounts that reach the archive', verdict: 'strong', feedback: 'It would have stopped the attack at the first step, and it closes side doors in general. Starting with the archive keeps it affordable.' },
        { id: 'monitor', text: 'A team that watches all sign-ins around the clock', verdict: 'workable', feedback: 'You would perhaps have noticed on Tuesday instead of a week later. But it is expensive and only reacts.' },
        { id: 'rotate', text: 'New passwords for everyone every month', verdict: 'weak', feedback: 'You know what happens then: Summer, Autumn, Winter. The next spraying would work even better.' },
        { id: 'fire', text: 'Consequences for Karim', verdict: 'weak', feedback: 'Karim is a victim. The password was allowed, and the side door was ours.' },
      ],
    },
  ],
  review: [
    {
      id: 'spray', prompt: 'One address fails once on each of 200 accounts. What is it?',
      options: [
        { id: 'typo', correct: false, text: '200 people with typing errors' },
        { id: 'brute', correct: false, text: 'Brute force on one account' },
        { id: 'spray', correct: true, text: 'Password spraying' },
      ],
      explain: 'One password on many accounts. Limits per account do not notice it, because each one sees only a single failure.',
    },
    {
      id: 'session', prompt: 'Why is a new password not enough after an account was taken over?',
      options: [
        { id: 'open', correct: true, text: 'Open sessions and foreign second factors may continue to work' },
        { id: 'slow', correct: false, text: 'New passwords only work the next day' },
        { id: 'known', correct: false, text: 'Attackers can calculate the new one from the old one' },
      ],
      explain: 'End the sessions, check registered devices, then set the new password.',
    },
  ],
  takeaways: [
    'A correct login is not proof of the right person. Compare it with what is normal.',
    'One old access without a second factor cancels out all the others.',
    'Fix the system, do not blame the person.',
  ],
  sources: ['attack-spraying', 'attack-mfa', 'nist-63b', 'nist-zero-trust', 'owasp-mfa'],
  practice: [{ label: 'MITRE ATT&CK: Password Spraying', url: 'https://attack.mitre.org/techniques/T1110/003/' }],
}
