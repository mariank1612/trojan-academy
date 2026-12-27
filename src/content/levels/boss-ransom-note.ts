import type { Level } from '../../engine/types'

export const bossRansomNote: Level = {
  id: '11.3',
  moduleId: 11,
  boss: true,
  title: 'The Ransom Note',
  summary: 'Sunday, 05:40. Files are being encrypted right now, and the first decision is yours.',
  minutes: 13,
  requires: ['11.2'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Sunday, 05:40',
      intro: [
        { kind: 'log', title: 'phone call from the night shift', lines: ['05:40  guard   The screens in the office all show a red text.', '05:41  guard   The machines in hall 2 are still running.', '05:41  guard   Shall I switch everything off?'] },
        { kind: 'log', title: 'the text on the screens', lines: ['YOUR FILES ARE LOCKED.', 'WE ALSO COPIED 300 GB OF YOUR DATA.', 'PAY 900,000 EURO WITHIN 72 HOURS.', 'DO NOT CALL THE POLICE.'] },
        { kind: 'p', text: 'Mira is on her way and needs 40 minutes. Until then it is you.' },
      ],
    },
    {
      id: 'first', type: 'choice', phase: 'attack', title: 'What do you tell the guard?',
      intro: [{ kind: 'p', text: 'Some computers are still being encrypted. The machines are connected to the office network through one cable, marked in yellow.' }],
      prompt: 'Your answer:',
      options: [
        { id: 'power', text: '“Switch everything off, the machines too.”', correct: false, feedback: 'Traces in the memory of the computers would be lost, and running machines should never be stopped blindly. If you cannot disconnect a computer, switching it off is the second choice.' },
        { id: 'unplug', text: '“Pull the yellow cable and the network cables in the office. Leave the computers on.”', correct: true, feedback: 'The spread stops, production goes on, and the traces are kept.' },
        { id: 'wait', text: '“Touch nothing until Mira is there.”', correct: false, feedback: 'In 40 minutes the encryption might be finished. This is the moment when minutes count.' },
      ],
      hints: ['What stops the spread without destroying traces?'],
    },
    {
      id: 'traces', type: 'sim', phase: 'attack', title: 'What happened before?',
      intro: [{ kind: 'p', text: 'You are connected to a log server that was not hit. Find out how far this goes.' }],
      sim: {
        kind: 'terminal',
        host: 'log-server, read only',
        commands: [
          { id: 'logins', command: 'logins --unusual', output: ['Tue 02:14  VPN   t.brandt   new country, no second factor', 'Wed 01:50  VPN   t.brandt   new country, no second factor', 'Thu 23:31  admin account "svc-print" used on 14 servers'] },
          { id: 'traffic', command: 'traffic --outgoing --top', output: ['Sat 01:10  file server -> 203.0.113.80   212 GB', 'Sat 03:40  file server -> 203.0.113.80    91 GB', 'normal night: below 2 GB'] },
          { id: 'backup', command: 'backup-status', output: ['server backup     deleted Sat 22:05 by svc-print', 'cloud, locked     last copy Sat 00:30, complete', 'cloud, locked     14 older copies, complete'] },
          { id: 'printers', command: 'printer-status', output: ['6 of 7 printers ready, 1 out of paper'] },
        ],
        goals: [
          { id: 'entry', text: 'Find out when and how they came in.', command: 'logins', explain: 'On Tuesday, with a stolen password and without a second factor. Later with an account that was meant for printers and had far too many rights.' },
          { id: 'stolen', text: 'Check whether they really copied data.', command: 'traffic', explain: 'About 300 GB went out on Saturday. Here the note tells the truth. So this is also about [[personal-data-breach|personal data]].' },
          { id: 'restore', text: 'Find out if there is anything to restore from.', command: 'backup', explain: 'They deleted the backup they could reach. The locked copies in the cloud are complete. You are in a much better position than the note wants you to think.' },
        ],
      },
      hints: ['Whoever comes in from outside has to sign in somewhere.'],
    },
    {
      id: 'which-copy', type: 'choice', phase: 'understand', title: 'Which copy?',
      intro: [{ kind: 'facts', title: 'locked copies in the cloud', rows: [{ label: 'Saturday 00:30', value: 'newest' }, { label: 'Wednesday 00:30', value: '4 days old' }, { label: 'Monday 00:30', value: '6 days old' }] }],
      prompt: 'From which copy do you restore the servers?',
      options: [
        { id: 'sat', text: 'Saturday, then we lose the least', correct: false, feedback: 'On Saturday the attackers had been inside for four days. Their backdoor might be in this copy. You can still take single documents from it, after checking them.' },
        { id: 'wed', text: 'Wednesday, before the admin account was used', correct: false, feedback: 'The first foreign sign-in was on Tuesday. What they did between then and Wednesday is not clear yet.' },
        { id: 'mon', text: 'Monday, before the first foreign sign-in', correct: true, feedback: 'The last copy that is clean as far as you know. Check it before use, and look in the logs whether there was anything before Tuesday.' },
      ],
      hints: ['When were the attackers in the network for the first time?'],
    },
    {
      id: 'recovery', type: 'order', phase: 'defend', title: 'The way back',
      prompt: 'Put the recovery in order.',
      items: [
        { id: 'contain', text: 'Separate infected systems and block the stolen accounts', why: 'As long as they are inside, every repair can be undone.' },
        { id: 'evidence', text: 'Save logs and copies of some infected computers', why: 'You need them for the investigation, the police and the insurance. After the reinstallation they are gone.' },
        { id: 'close', text: 'Close the way in: second factor for the VPN, new admin passwords', why: 'Otherwise they come back in through the same door.' },
        { id: 'rebuild', text: 'Set up servers from scratch and restore the clean copy', why: 'New instead of cleaned, because nobody can be sure to find every hiding place.' },
        { id: 'return', text: 'Connect system after system, most important first, and watch closely', why: 'Step by step, so that a mistake does not hit everything at once.' },
      ],
      hints: ['What gets lost when a computer is set up from scratch?', 'Close the door before you put the furniture back.'],
    },
    {
      id: 'myths', type: 'sim', phase: 'defend', title: 'Voices in the crisis room',
      intro: [{ kind: 'p', text: '08:30. Everybody has an opinion. Which sentences hold up?' }],
      sim: {
        kind: 'triage',
        label: 'Sentences',
        buckets: [{ id: 'true', label: 'Holds up' }, { id: 'false', label: 'Does not hold up' }],
        items: [
          { id: 'police', title: '“They wrote: no police. So we must not call them.”', facts: [{ label: 'said by', value: 'sales' }], answer: 'false', why: 'The attackers want you alone and nervous. Police and authorities can help, and in many countries there are duties to report.', nudge: 'Who benefits from this rule?' },
          { id: 'guarantee', title: '“If we pay, we will certainly get everything back.”', facts: [{ label: 'said by', value: 'finance' }], answer: 'false', why: 'The British NCSC says plainly: there is no guarantee. The computers remain infected, and you are more likely to be attacked again.', nudge: 'Who gives the guarantee?' },
          { id: 'deadline', title: '“The 72 hours of the attackers are not our most important deadline.”', facts: [{ label: 'said by', value: 'data protection officer' }], answer: 'true', why: 'With personal data, the GDPR has its own 72 hours: for the report to the authority. It starts when the company becomes aware of the breach.', nudge: 'Do you remember a legal deadline from another level?' },
          { id: 'tool', title: '“Perhaps there is a free tool to decrypt the files.”', facts: [{ label: 'said by', value: 'trainee' }], answer: 'true', why: 'For some ransomware there is. The project No More Ransom collects such tools. Not for all, but looking costs nothing.', nudge: 'Has anybody checked it?' },
        ],
      },
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'The question of the money',
      intro: [
        { kind: 'facts', title: '09:00, what you know', rows: [{ label: 'Production', value: 'runs, orders for 3 more days' }, { label: 'Restore of the servers', value: 'about 4 days' }, { label: 'Lost work', value: 'up to 5 days of data' }, { label: 'Stolen', value: '300 GB, also staff data' }, { label: 'Demand', value: '900,000 euros' }] },
        { kind: 'p', text: 'The managing director asks: “Shall we pay? What do you recommend?” The decision will be made by management, with lawyers and the police.' },
      ],
      prompt: 'Your recommendation:',
      options: [
        { id: 'pay', text: 'Pay, so that the data is not published', verdict: 'weak', feedback: 'You would buy a promise from criminals. Nobody can check if the copy is deleted. The people affected have to be thought of either way.' },
        { id: 'restore', text: 'Do not pay. Restore from Monday’s copy, inform police, authority and the people affected, and prepare a plan for paper work in production', verdict: 'strong', feedback: 'You have clean copies and three days of buffer for a four-day job. You name the gap and have a plan for it. The stolen data is treated as lost, which is honest and lets people protect themselves.' },
        { id: 'silent', text: 'Do not pay, restore quietly and tell nobody outside', verdict: 'weak', feedback: 'Staff data is in foreign hands. Silence can break the law, and it will look bad when the data appears.' },
        { id: 'negotiate', text: 'Start restoring, and let specialists talk to the attackers to gain time', verdict: 'workable', feedback: 'Some companies do this, with lawyers and police involved. But with good copies you gain little, and the reports to authority and people must not wait for it.' },
      ],
    },
  ],
  review: [
    {
      id: 'unplug', prompt: 'A computer is being encrypted right now. What is usually the best first step?',
      options: [
        { id: 'net', correct: true, text: 'Disconnect it from the network' },
        { id: 'off', correct: false, text: 'Start it again' },
        { id: 'pay', correct: false, text: 'Contact the attackers' },
      ],
      explain: 'It stops the spread and keeps the traces in memory. Switching off is the second choice if you cannot disconnect.',
    },
    {
      id: 'copy', prompt: 'Which backup is the right one after an attack?',
      options: [
        { id: 'new', correct: false, text: 'Always the newest' },
        { id: 'clean', correct: true, text: 'The newest one from before the attackers came in' },
        { id: 'old', correct: false, text: 'Always the oldest' },
      ],
      explain: 'A copy made while the attackers were inside may contain their backdoor. So first find out when they came.',
    },
  ],
  takeaways: [
    'First stop the spread, then save evidence, then rebuild. Close the way in before you restore.',
    'Restore from a time before the attackers came.',
    'Paying buys a promise. Good backups buy freedom of choice.',
  ],
  sources: ['cisa-ransomware', 'ncsc-malware', 'bsi-ransomware', 'nomoreransom', 'gdpr'],
  practice: [{ label: 'No More Ransom: Decryption tools', url: 'https://www.nomoreransom.org/en/decryption-tools.html' }],
}
