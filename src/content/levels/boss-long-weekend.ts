import type { Level } from '../../engine/types'

export const bossLongWeekend: Level = {
  id: '3.4',
  moduleId: 3,
  boss: true,
  title: 'The Long Weekend',
  summary: 'Friday, 17:10. A warning, a half-finished attack and three days with almost no staff.',
  minutes: 12,
  requires: ['3.3'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Friday, 17:10',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '17:10  mira   Monday is a holiday. Half of IT has already left.',
            '17:12  mira   A partner warns us: a gang is hitting machine builders.',
            '17:12  mira   They come in through file transfer servers.',
            '17:13  jonas  Do we have one of those?',
            '17:14  mira   We do.',
          ],
        },
        { kind: 'p', text: 'Attackers like weekends, because fewer people are watching. You have until about 19:00, when the last administrator goes home. All companies and events are invented.' },
      ],
    },
    {
      id: 'evidence', type: 'sim', phase: 'attack', title: 'What have we seen?',
      intro: [{ kind: 'p', text: 'Five records from the last two days. Decide which belong to one attack, and how far it got.' }],
      sim: {
        kind: 'triage',
        label: 'Records',
        buckets: [{ id: 'none', label: 'Unrelated' }, { id: 'entry', label: 'The way in' }, { id: 'inside', label: 'Moving inside' }],
        items: [
          { id: 'upload', title: 'Unknown file on the transfer server', facts: [{ label: 'time', value: 'Thursday 02:14' }, { label: 'file', value: 'help.aspx, not part of the software' }, { label: 'uploaded from', value: '203.0.113.91' }, { label: 'login', value: 'none' }], answer: 'entry', why: 'A file that nobody installed, placed without a login. The attacker used a flaw in the server.', nudge: 'How could someone upload a file without logging in?' },
          { id: 'printer', title: 'Printer reports 30 failed print jobs', facts: [{ label: 'time', value: 'Thursday 09:40' }, { label: 'device', value: 'printer, second floor' }, { label: 'reason', value: 'paper tray empty' }], answer: 'none', why: 'Strange things happen every day. Not each one is an attack.', nudge: 'Read the reason.' },
          { id: 'login', title: 'Transfer server signs in to the file server', facts: [{ label: 'time', value: 'Thursday 23:52' }, { label: 'account', value: 'svc-backup' }, { label: 'usual', value: 'this account never signs in from there' }], answer: 'inside', why: 'From one server to the next, with a borrowed account. This is [[lateral-movement|lateral movement]].', nudge: 'Where does the sign-in start, and where does it go?' },
          { id: 'ddos', title: 'Website slow for ten minutes', facts: [{ label: 'time', value: 'Thursday 12:05' }, { label: 'reason', value: 'newsletter sent to 9,000 customers at 12:00' }], answer: 'none', why: 'Many visitors at once, for a good reason. The time matches the newsletter.', nudge: 'What happened five minutes earlier?' },
          { id: 'tool', title: 'Program lists all computers in the network', facts: [{ label: 'time', value: 'Friday 03:20' }, { label: 'started on', value: 'file server' }, { label: 'started by', value: 'svc-backup' }], answer: 'inside', why: 'The attacker is drawing a map. ATT&CK calls this tactic Discovery. Encryption often comes later, when they know where everything is.', nudge: 'Compare the account with the other records.' },
        ],
      },
      hints: ['Look for things that repeat: the same server, the same account, the same time of day.'],
    },
    {
      id: 'actor', type: 'choice', phase: 'understand', title: 'Who and what next?',
      intro: [{ kind: 'p', text: 'The partner says: this gang encrypts files on the last evening before a weekend and then asks for money.' }],
      prompt: 'What is the most useful conclusion?',
      options: [
        { id: 'state', text: 'It is probably a state, because they were so quiet', correct: false, feedback: 'Everyone who wants to succeed is quiet at first. The warning, the way in and the timing fit a criminal gang.' },
        { id: 'tonight', text: 'It is probably about money, and the next step could come tonight', correct: true, feedback: 'You do not need their names. The likely goal and timing tell you how much time you have.' },
        { id: 'over', text: 'It is over, because nothing happened today', correct: false, feedback: 'No new alert is not the same as no attacker. They still have an account and a map.' },
      ],
    },
    {
      id: 'flaw', type: 'choice', phase: 'understand', title: 'The flaw behind it',
      intro: [{ kind: 'facts', title: 'transfer server, invented flaw', rows: [{ label: 'CVSS', value: '8.2, high' }, { label: 'EPSS', value: '88%' }, { label: 'KEV', value: 'yes, since Wednesday' }, { label: 'update', value: 'available since Tuesday' }] }],
      prompt: 'IT says: “We install the update at 18:00, then the problem is solved.” What do you reply?',
      options: [
        { id: 'right', text: '“Right, then the attacker is locked out.”', correct: false, feedback: 'They already have an account and access to the file server. They no longer need the flaw.' },
        { id: 'low', text: '“It can wait until Tuesday, it is not even critical.”', correct: false, feedback: 'The flaw is being used in real attacks, also here. The label “high” is no reason to wait.' },
        { id: 'both', text: '“We need the update, but the attacker is already past that door.”', correct: true, feedback: 'The update stops the next visitor. The current one has to be removed separately.' },
      ],
    },
    {
      id: 'contain', type: 'order', phase: 'defend', title: 'Two hours left',
      prompt: 'Put the measures in the order you would start them.',
      items: [
        { id: 'isolate', text: 'Disconnect the transfer server and the file server from the network', why: 'It stops the attacker from moving on, and it buys you time. The machines keep running, so traces survive.' },
        { id: 'account', text: 'Lock the account svc-backup and end its sessions', why: 'Now the borrowed key no longer works on any other computer.' },
        { id: 'search', text: 'Search other computers for the same account, address and file', why: 'You need to know how far they got before you can call anything clean.' },
        { id: 'rebuild', text: 'Rebuild both servers with the update installed, then reconnect them', why: 'Only at the end. A system that may still hide a back door is not repaired by an update.' },
      ],
      hints: ['First stop the movement, then take the key, then look for more, then repair.'],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: '18:40',
      intro: [{ kind: 'p', text: 'Both servers are disconnected and the account is locked. You found no further traces, but you have checked only a third of the computers. The [[offline-backup|offline backup]] is from last night. The administrator wants to go home.' }],
      prompt: 'What do you recommend for the weekend?',
      options: [
        { id: 'team', text: 'A small on-call team that finishes the search, clear rules for switching off more systems, and a call to management now', verdict: 'strong', feedback: 'The search is not finished, so somebody has to watch. Clear rules mean that nobody has to ask for permission at 3 in the morning.' },
        { id: 'home', text: 'Everyone goes home. The important part is done', verdict: 'weak', feedback: 'Two thirds of the computers are unchecked, and this gang works on weekends.' },
        { id: 'all', text: 'Switch off the whole company until Tuesday', verdict: 'workable', feedback: 'Safe, and on a holiday weekend cheaper than usual. But without a finished search you would face the same question on Tuesday.' },
        { id: 'pay', text: 'Contact the gang and ask about their price', verdict: 'weak', feedback: 'Nothing is encrypted and you have a backup. You would only tell them that you are worried.' },
      ],
    },
  ],
  review: [
    {
      id: 'patch', prompt: 'You close a flaw that an attacker used last week. Are you done?',
      options: [
        { id: 'yes', correct: false, text: 'Yes, the way in is closed' },
        { id: 'no', correct: true, text: 'No, they may still have accounts or back doors' },
        { id: 'wait', correct: false, text: 'Yes, if nothing happens for a day' },
      ],
      explain: 'The update stops the next attacker. The current one must be found and removed.',
    },
    {
      id: 'isolate', prompt: 'Why disconnect a hacked server instead of switching it off?',
      options: [
        { id: 'trace', correct: true, text: 'The spread stops and traces in memory survive' },
        { id: 'power', correct: false, text: 'Restarting would take too long' },
        { id: 'law', correct: false, text: 'Switching off is forbidden after an attack' },
      ],
      explain: 'Memory is lost when the power goes. If you cannot disconnect it quickly, switching off is still better than doing nothing.',
    },
  ],
  takeaways: [
    'Look for what repeats: the same account, address or time links single records to one attack.',
    'You do not need the attacker’s name. Goal and timing are enough to act.',
    'Contain first, then remove access, then search, then rebuild.',
  ],
  sources: ['attack-tactics', 'kill-chain', 'cvss-guide', 'kev', 'epss', 'cisa-ransomware'],
  practice: [{ label: 'CISA: #StopRansomware Guide', url: 'https://www.cisa.gov/stopransomware/ransomware-guide' }],
}
