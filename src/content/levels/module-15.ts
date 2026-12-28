import type { Level } from '../../engine/types'

export const module15: Level[] = [
  {
    id: '15.1',
    moduleId: 15,
    title: 'Reading the Traces',
    summary: 'A laptop, a server and a door each tell a part of the story. Put it together.',
    minutes: 12,
    requires: ['3.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Your first shift',
        intro: [
          { kind: 'p', text: 'You are allowed to sit in the [[soc|SOC]] for a week, the team that watches the systems. Its raw material are logs: lines in which computers write down what happened.' },
          { kind: 'log', title: 'security team chat', lines: ['13:02  mira   Someone downloaded the price list for 2027.', '13:02  mira   With the account of Eva Sommer.', '13:03  mira   Eva says: it was not me. I was at lunch.', '13:03  mira   Find out who is right.'] },
        ],
      },
      {
        id: 'logs', type: 'sim', phase: 'attack', title: 'Three witnesses',
        intro: [{ kind: 'p', text: 'Each system knows only its own part. Ask the right one for each question.' }],
        sim: {
          kind: 'terminal', host: 'log search',
          commands: [
            { id: 'file', command: 'search files "prices-2027"', output: ['12:31:08  e.sommer   opened     prices-2027.xlsx', '12:31:55  e.sommer   downloaded prices-2027.xlsx', 'from address 10.20.4.88'] },
            { id: 'dhcp', command: 'search address 10.20.4.88', output: ['12:24  address given to device "MEETING-3"', '       a shared computer in meeting room 3'] },
            { id: 'door', command: 'search doors e.sommer', output: ['12:02  e.sommer  main entrance  out', '12:58  e.sommer  main entrance  in'] },
            { id: 'login', command: 'search logins MEETING-3', output: ['09:01  e.sommer  signed in', '       no sign-out recorded', '       screen lock: switched off'] },
            { id: 'web', command: 'search web-traffic --top', output: ['video calls      61 %', 'software updates 22 %'] },
          ],
          goals: [
            { id: 'where', text: 'From which address was the file downloaded?', command: 'file', explain: 'Eva’s account, but the log does not show Eva. It shows an account and an address. Never confuse the two.' },
            { id: 'which', text: 'Which computer had this address?', command: 'dhcp', explain: 'Not Eva’s laptop, but a shared computer in a meeting room.' },
            { id: 'alibi', text: 'Was Eva in the building?', command: 'door', explain: 'Out from 12:02 to 12:58. The download was at 12:31. Her badge at least was outside.' },
            { id: 'how', text: 'How could someone use her account there?', command: 'login', explain: 'She signed in for a meeting at nine and forgot to sign out. The computer did not lock itself. Anybody who walked in was Eva.' },
          ],
        },
        hints: ['Follow the trail: file, address, device, person.'],
      },
      {
        id: 'conclude', type: 'choice', phase: 'understand', title: 'What do you know now?',
        prompt: 'Mira wants one sentence for the report. Which one is supported by the logs?',
        options: [
          { id: 'eva', text: 'Eva Sommer downloaded the price list', correct: false, feedback: 'The logs show her account, and speak against her being there.' },
          { id: 'someone', text: 'Someone used Eva’s open session in meeting room 3. We do not know who yet', correct: true, feedback: 'Exactly as much as you know, and not a word more. Next question: who was in room 3 at 12:31?' },
          { id: 'hacker', text: 'A hacker broke into Eva’s account', correct: false, feedback: 'Nobody broke anything. The session was open, and it was a computer inside the building.' },
        ],
      },
      {
        id: 'time', type: 'choice', phase: 'understand', title: 'Seven minutes',
        intro: [{ kind: 'p', text: 'You notice that the clock of the door system is 7 minutes slow.' }],
        prompt: 'Why does this matter?',
        options: [
          { id: 'no', text: 'It does not. Seven minutes is not much', correct: false, feedback: 'Here the result stays the same. In an attack where everything happens within two minutes, it would turn the story upside down.' },
          { id: 'order', text: 'The order of events from different systems can be wrong', correct: true, feedback: 'You put the story together by time. So all clocks in a company should follow the same source. It sounds dull and is worth gold in an emergency.' },
          { id: 'delete', text: 'The door log is worthless and has to be deleted', correct: false, feedback: 'You know the error, so you can calculate with it. Never delete logs during an investigation.' },
        ],
      },
      {
        id: 'which', type: 'match', phase: 'understand', title: 'Which log answers it?',
        prompt: 'Match each question to the log that can answer it.',
        pairs: [
          { id: 'auth', left: 'Did someone try many passwords?', right: 'Log of the sign-ins', why: 'Log successes too. A success after 400 failures is the interesting line.' },
          { id: 'dns', left: 'Did a computer ask for a suspicious website name?', right: 'DNS log', why: 'Almost every connection starts with a name. That makes the [[dns|DNS]] log a rich source.' },
          { id: 'edr', left: 'Which program started which other program?', right: 'Log of the endpoint protection', why: 'You know this chain from the [[edr|EDR]].' },
          { id: 'fw', left: 'Did a lot of data leave the network at night?', right: 'Log of the firewall', why: 'It knows sender, destination and amount, though usually not the content.' },
        ],
      },
      {
        id: 'collect', type: 'sim', phase: 'defend', title: 'Not everything can be stored',
        intro: [{ kind: 'p', text: 'Logs from all systems are collected in one place, the [[siem|SIEM]]. It searches them and raises alarms. But it costs money for each gigabyte. Choose sources so that you can answer all four questions. You have 60,000 euros per year.' }],
        sim: {
          kind: 'budget', budget: 60000,
          risks: [
            { id: 'accounts', label: 'Who signed in, when and from where?', note: 'Stolen accounts are a very common way in' },
            { id: 'programs', label: 'What did programs do on the computers?', note: 'Malware and hidden command windows' },
            { id: 'out', label: 'Did data leave the network?', note: 'Theft before the extortion' },
            { id: 'delete', label: 'Can an attacker delete the traces?', note: 'Attackers with administrator rights clean up' },
          ],
          measures: [
            { id: 'signin', label: 'Sign-ins of all accounts', note: 'Small amount of data', cost: 8000, covers: ['accounts'] },
            { id: 'edr', label: 'Alarms and program starts from the EDR', note: 'Medium amount', cost: 22000, covers: ['programs'] },
            { id: 'packets', label: 'Complete recording of all network traffic', note: 'Huge amount, mostly encrypted', cost: 55000, covers: ['out'] },
            { id: 'fw', label: 'Connection data of the firewall and DNS', note: 'Who, where to, how much', cost: 15000, covers: ['out'] },
            { id: 'printers', label: 'Everything the printers write', note: 'Lots of lines, few answers', cost: 9000, covers: [] },
            { id: 'separate', label: 'Separate storage that nobody can delete from', note: 'Kept for 12 months', cost: 12000, covers: ['delete'] },
          ],
          explain: 'You chose by question, not by amount. Who, where and how much is usually enough. The separate storage matters: logs that lie on the hacked server belong to the attacker.',
        },
        hints: ['Two sources answer the same question. One of them costs almost four times as much.'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Who was in room 3?',
        intro: [{ kind: 'p', text: 'Management is angry: “Read the emails of everyone who was in the building, and check the camera in the corridor. I want a name by tonight.”' }],
        prompt: 'What do you answer?',
        options: [
          { id: 'do', text: 'Do it. It is a serious case', verdict: 'weak', feedback: 'Reading everyone’s emails on suspicion is a massive intrusion, and it may be illegal. Then you have a second problem, bigger than a price list.' },
          { id: 'steps', text: 'First check the booking of room 3. Bring in data protection and the works council before looking at data about people, and only for the time around 12:31', verdict: 'strong', feedback: 'The mildest means first, and it may well be enough. Logs contain [[personal-data|personal data]]. Whoever watches others needs rules for it, and people who watch the watchers.' },
          { id: 'nothing', text: 'Refuse, because of data protection nothing is possible', verdict: 'workable', feedback: 'Data protection does not forbid investigations. It demands a reason, a limit and the mildest means. So there is more possible than nothing.' },
          { id: 'eva', text: 'Warn Eva formally. It was her account', verdict: 'weak', feedback: 'She made a mistake, but the computer without a screen lock was set up by IT. Punish this, and nobody will report mistakes any more.' },
        ],
      },
    ],
    review: [
      {
        id: 'account', prompt: 'A log says: “e.sommer downloaded a file.” What do you know for sure?',
        options: [
          { id: 'eva', correct: false, text: 'Eva Sommer did it' },
          { id: 'account', correct: true, text: 'Her account was used' },
          { id: 'hacked', correct: false, text: 'Her account was hacked' },
        ],
        explain: 'Logs know accounts, not people. To get to a person you need more witnesses.',
      },
      {
        id: 'separate', prompt: 'Why should logs also be stored on a separate system?',
        options: [
          { id: 'faster', correct: false, text: 'So that the servers run faster' },
          { id: 'law', correct: false, text: 'So that they can be published' },
          { id: 'erase', correct: true, text: 'So that an attacker cannot delete the traces' },
        ],
        explain: 'Whoever controls a server can also change its logs. A copy elsewhere stays honest.',
      },
    ],
    takeaways: [
      'Logs show accounts and devices, not people. Write down only what they really say.',
      'Collect logs by the questions you want to answer, and store them where attackers cannot delete them.',
      'Watching systems also means watching people. It needs a reason, limits and rules.',
    ],
    sources: ['nist-92', 'ncsc-logging', 'ncsc-soc', 'gdpr'],
    practice: [{ label: 'NCSC: Introduction to logging for security purposes', url: 'https://www.ncsc.gov.uk/guidance/introduction-logging-security-purposes' }],
  },
  {
    id: '15.2',
    moduleId: 15,
    title: 'Too Many Alarms',
    summary: 'Four hundred alarms per day, two people and one real attack. Learn to judge quickly.',
    minutes: 12,
    requires: ['15.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: '397 unread',
        intro: [
          { kind: 'log', title: 'SIEM, overview', lines: ['alarms today         397', 'looked at             58', 'real, last month       3', 'average time per alarm 6 minutes'] },
          { kind: 'p', text: 'A [[false-positive|false positive]] is an alarm without a real attack. Too many of them are dangerous, because people stop looking. An overlooked attack, a false negative, makes no noise at all.' },
        ],
      },
      {
        id: 'alarms', type: 'sim', phase: 'attack', title: 'Judge five alarms',
        intro: [{ kind: 'p', text: 'The question is always the same: is there a harmless explanation, and does it fit all the facts?' }],
        sim: {
          kind: 'triage', label: 'Alarms',
          buckets: [{ id: 'act', label: 'Act now' }, { id: 'ask', label: 'Check with one question' }, { id: 'close', label: 'Close, with a note' }],
          items: [
            { id: 'travel', title: 'Sign-in from Portugal', facts: [{ label: 'account', value: 'm.keller, sales' }, { label: 'device', value: 'own company laptop, second factor used' }, { label: 'calendar', value: 'trade fair in Lisbon, this week' }], answer: 'close', why: 'Known device, second factor, and a trade fair in the calendar. Everything fits. The note helps when the same alarm comes tomorrow.', nudge: 'Look into the calendar.' },
            { id: 'scan', title: 'One device contacts 200 others within a minute', facts: [{ label: 'device', value: 'the scanner for weaknesses' }, { label: 'time', value: 'Tuesday 02:00, as every week' }], answer: 'close', why: 'It is doing its job. Better: teach the rule that this one device may do this at this time.', nudge: 'What is this device for?' },
            { id: 'admin', title: 'New administrator account created', facts: [{ label: 'created by', value: 'j.brandt, IT' }, { label: 'time', value: 'today 11:40' }, { label: 'ticket', value: 'none found' }], answer: 'ask', why: 'Could be normal work without a ticket, could be an attacker in Jonas’s account. One call decides, on a number you already know.', nudge: 'Who could tell you in one minute if this is right?' },
            { id: 'mailrule', title: 'New rule in a mailbox', facts: [{ label: 'account', value: 'head of accounting' }, { label: 'rule', value: 'move emails with “invoice” to a hidden folder' }, { label: 'sign-in', value: 'unknown device, 03:10' }], answer: 'act', why: 'The classic preparation for payment fraud: the victim must not see the replies. Lock the sessions at once, then talk to accounting about open payments.', nudge: 'Who would want to hide invoices from accounting?' },
            { id: 'shadow', title: 'Backup copies are being deleted', facts: [{ label: 'server', value: 'file server' }, { label: 'account', value: 'svc-print' }, { label: 'severity', value: 'medium' }], answer: 'act', why: 'An account for printers deletes backups. This is one of the last steps before [[ransomware|ransomware]]. The label “medium” was given by a machine that does not know what it means.', nudge: 'What is this account for? And what do attackers do before they encrypt?' },
          ],
        },
        hints: ['Do not rely on the severity. Ask: who, what, when, and does it fit together?'],
      },
      {
        id: 'mistake', type: 'choice', phase: 'understand', title: 'The mathematics of false alarms',
        intro: [{ kind: 'p', text: 'A vendor promises: “Our tool recognises 99% of attacks, and only 1% of harmless events cause an alarm.” Your systems create 100,000 harmless events per day, and perhaps one attack.' }],
        prompt: 'What will your day look like?',
        options: [
          { id: 'calm', text: 'Calm, with one or two alarms', correct: false, feedback: '1% sounds small. But 1% of 100,000 is 1,000.' },
          { id: 'thousand', text: 'About 1,000 alarms, and one of them might be real', correct: true, feedback: 'Because attacks are so rare, even a good tool produces almost only false alarms. So ask vendors not for percentages, but for alarms per day in a network like yours.' },
          { id: 'unknown', text: 'You cannot say that in advance', correct: false, feedback: 'You can. Multiply the harmless events by the rate of false alarms.' },
        ],
      },
      {
        id: 'pyramid', type: 'order', phase: 'understand', title: 'What hurts attackers',
        intro: [{ kind: 'p', text: 'A trace that points to an attack is called an [[ioc|indicator of compromise]]. In 2013, David Bianco sorted such traces by how much it hurts attackers if you recognise them. He called it the Pyramid of Pain.' }],
        prompt: 'Sort from “easy to change” to “really painful”.',
        items: [
          { id: 'hash', text: 'The fingerprint of a file', why: 'One changed character, and the [[hash|hash]] is a different one. This costs the attacker a second.' },
          { id: 'ip', text: 'The IP address of a server', why: 'They rent another one.' },
          { id: 'domain', text: 'The name of a website', why: 'A new name costs a little money and needs registration.' },
          { id: 'tool', text: 'Their tools', why: 'They have to find, write or learn new ones. That takes time.' },
          { id: 'ttp', text: 'The way they work', why: 'If you recognise the method, they have to learn their job anew. This is why [[mitre-attack|MITRE ATT&CK]] collects methods, not addresses.' },
        ],
        hints: ['How long would you need to replace each of them?'],
      },
      {
        id: 'tlp', type: 'match', phase: 'defend', title: 'A warning from outside',
        intro: [{ kind: 'p', text: 'Companies and authorities warn each other. This is called [[threat-intelligence|threat intelligence]]. The [[tlp|Traffic Light Protocol]] says with whom you may share a warning.' }],
        prompt: 'Match each label to its rule.',
        pairs: [
          { id: 'red', left: 'TLP:RED', right: 'Only for the people who received it', why: 'Not even for your own colleagues who were not there.' },
          { id: 'strict', left: 'TLP:AMBER+STRICT', right: 'Only inside your own company, for those who need it', why: 'The addition STRICT takes away the customers.' },
          { id: 'amber', left: 'TLP:AMBER', right: 'Your company and its clients, for those who need it', why: 'So that customers can protect themselves as well.' },
          { id: 'green', left: 'TLP:GREEN', right: 'Your community, but not publicly', why: 'For example other companies in your industry, but no post on the web.' },
          { id: 'clear', left: 'TLP:CLEAR', right: 'Everyone, without limits', why: 'It used to be called WHITE.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: '397 is too many',
        intro: [{ kind: 'facts', title: 'the loudest rules', rows: [{ label: 'Sign-in from abroad', value: '160 per day, 1 real one last year' }, { label: 'Failed password', value: '120 per day, 0 real ones' }, { label: 'Backups deleted', value: '1 per month, 1 real one' }, { label: 'All others', value: '116 per day' }] }, { kind: 'p', text: 'Two people can look at about 100 alarms per day carefully.' }],
        prompt: 'What do you change?',
        options: [
          { id: 'hire', text: 'Hire four more people', verdict: 'workable', feedback: 'The alarms would be looked at. But good people do not stay long if they click away false alarms all day.' },
          { id: 'severity', text: 'Look only at alarms with the level “high”', verdict: 'weak', feedback: 'The deleted backups were “medium”. The levels come from the vendor, not from your company.' },
          { id: 'tune', text: 'Combine rules: abroad only with an unknown device, failed passwords only from many attempts on. Test the new rules with last year’s real cases', verdict: 'strong', feedback: 'Fewer alarms, but each of them says more. The test with real cases shows that you have not switched off the one that counts. This work is called tuning, and it never ends.' },
          { id: 'off', text: 'Switch off the two loudest rules', verdict: 'weak', feedback: 'Quiet at last, but the one real case from abroad would have gone unnoticed too.' },
        ],
      },
    ],
    review: [
      {
        id: 'rate', prompt: 'Why does even a good detector produce mostly false alarms?',
        options: [
          { id: 'rare', correct: true, text: 'Because real attacks are very rare compared to harmless events' },
          { id: 'bad', correct: false, text: 'Because the tools are badly programmed' },
          { id: 'old', correct: false, text: 'Because the logs are too old' },
        ],
        explain: 'One percent of 100,000 harmless events is 1,000 alarms. Ask vendors for alarms per day, not for percentages.',
      },
      {
        id: 'pain', prompt: 'What hurts attackers most if you recognise it?',
        options: [
          { id: 'ip', correct: false, text: 'Their IP address' },
          { id: 'way', correct: true, text: 'Their way of working' },
          { id: 'hash', correct: false, text: 'The fingerprint of their file' },
        ],
        explain: 'Addresses and files are replaced in minutes. Habits and methods are not.',
      },
    ],
    takeaways: [
      'Judge an alarm by whether a harmless explanation fits all the facts, not by its colour.',
      'Attacks are rare, so false alarms are normal. Good rules combine several signs.',
      'Recognising methods lasts longer than recognising addresses.',
    ],
    sources: ['ncsc-soc', 'ncsc-detection', 'pyramid', 'tlp', 'attack-tactics', 'attack-recovery'],
    practice: [{ label: 'MITRE ATT&CK: browse the techniques', url: 'https://attack.mitre.org/' }],
  },
  {
    id: '15.3',
    moduleId: 15,
    boss: true,
    title: 'Night Shift',
    summary: 'You are alone in the SOC. Several things happen at once, and one of them is meant to distract you.',
    minutes: 13,
    requires: ['15.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: '01:47',
        intro: [
          { kind: 'log', title: 'SIEM, live', lines: ['01:41  website: 40 times more visitors than usual', '01:44  website: slow', '01:46  sign-in: a.vogt, VPN, new device', '01:47  file server: many files read by a.vogt'] },
          { kind: 'p', text: 'Mira is on call. The [[playbook|playbook]], your list of steps for typical cases, says: “Wake up the person on call if production, customer data or an administrator account is in danger.”' },
        ],
      },
      {
        id: 'sort', type: 'sim', phase: 'attack', title: 'What burns?',
        sim: {
          kind: 'triage', label: 'Events of the last minutes',
          buckets: [{ id: 'first', label: 'First' }, { id: 'later', label: 'Later tonight' }, { id: 'none', label: 'Nothing to do' }],
          items: [
            { id: 'ddos', title: 'Website flooded with requests', facts: [{ label: 'effect', value: 'website slow, shop still works' }, { label: 'protection', value: 'provider filters automatically' }, { label: 'damage at night', value: 'small' }], answer: 'later', why: 'Loud, visible and annoying, but the provider is working on it. A [[ddos|DDoS attack]] can also be a distraction.', nudge: 'How big is the damage at two in the morning?' },
            { id: 'vogt', title: 'a.vogt reads thousands of files', facts: [{ label: 'role', value: 'development, access to all drawings' }, { label: 'device', value: 'never seen before' }, { label: 'usual hours', value: '8 to 17' }], answer: 'first', why: 'Quiet and dangerous. Every minute, more drawings leave the company.', nudge: 'What does not fit with this person?' },
            { id: 'patch', title: 'Server "erp-2" restarted', facts: [{ label: 'time', value: '01:30' }, { label: 'maintenance plan', value: 'erp-2, tonight 01:30' }], answer: 'none', why: 'Announced and on time. The maintenance plan saves you ten minutes of excitement.', nudge: 'Was it announced?' },
            { id: 'door', title: 'Emergency exit in hall 1 open', facts: [{ label: 'since', value: '01:15' }, { label: 'last week', value: 'also open twice, smokers' }], answer: 'later', why: 'Probably the smokers again. Ask the guard to have a look, but do not let it stop you now.', nudge: 'Can somebody else take a look?' },
          ],
        },
        hints: ['The loudest event is not automatically the most important one.'],
      },
      {
        id: 'dig', type: 'sim', phase: 'attack', title: 'Follow a.vogt',
        sim: {
          kind: 'terminal', host: 'log search',
          commands: [
            { id: 'login', command: 'search logins a.vogt --24h', output: ['17:20  office laptop   signed out', '01:39  second factor   requested, refused', '01:40  second factor   requested, refused', '01:42  second factor   requested, refused', '01:45  second factor   requested, APPROVED', '01:46  VPN   new device   203.0.113.61'] },
            { id: 'files', command: 'search files a.vogt --1h', output: ['folder "Drawings/Project Heron"   3,204 files read', 'folder "Contracts"                access denied, 6 times'] },
            { id: 'ip', command: 'search address 203.0.113.61', output: ['01:39  a.vogt', '01:41  k.lang   wrong password', '01:43  p.roth   wrong password'] },
            { id: 'news', command: 'search website-errors', output: ['error 503, too many requests, 9,120 times'] },
          ],
          goals: [
            { id: 'in', text: 'How did they get in?', command: 'login', explain: 'Password known, then requests to the phone until a sleepy finger pressed “approve”. You know this trick: [[mfa-fatigue|MFA fatigue]].' },
            { id: 'what', text: 'What have they reached?', command: 'files', explain: 'The drawings of one project. They were turned away from the contracts, because a.vogt has no rights there. Least privilege has just limited the damage.' },
            { id: 'more', text: 'Are they trying other accounts?', command: 'ip', explain: 'Two more, so far without success. The same address helps you to find everything that belongs together.' },
          ],
        },
        hints: ['Begin with the door, then the damage, then the neighbours.'],
      },
      {
        id: 'act', type: 'order', phase: 'understand', title: 'The next ten minutes',
        prompt: 'Put your actions in order.',
        items: [
          { id: 'session', text: 'End all sessions of a.vogt and lock the account', why: 'A new password alone is not enough. An open session would simply go on.' },
          { id: 'block', text: 'Block the address and look for other sign-ins from it', why: 'They can change the address, but it buys time and shows further victims.' },
          { id: 'call', text: 'Call Mira', why: 'The playbook demands it, and the most urgent action took one minute. If you are not allowed to lock accounts, call first.' },
          { id: 'ask', text: 'Reach a.vogt by phone', why: 'Did you approve a request? Without blame, or next time nobody will say it.' },
          { id: 'write', text: 'Write down what you did and when', why: 'Best done all along. In the morning, others have to continue from your notes.' },
        ],
        hints: ['Each minute costs drawings. What stops this first?'],
      },
      {
        id: 'handover', type: 'choice', phase: 'defend', title: 'The call',
        prompt: 'Mira answers sleepily. What do you say first?',
        options: [
          { id: 'story', text: '“So, at 01:41 the website became slow, and at first I thought…”', correct: false, feedback: 'After two minutes Mira still does not know why the phone rang.' },
          { id: 'panic', text: '“We are being hacked, you have to come immediately!”', correct: false, feedback: 'Urgent, but empty. What is affected, and what have you done already?' },
          { id: 'brief', text: '“Stolen account in development, 3,204 drawings read. The account is locked. I need you to decide about informing management.”', correct: true, feedback: 'What, how bad, what is done, what you need. Fifteen seconds.' },
        ],
      },
      {
        id: 'improve', type: 'match', phase: 'defend', title: 'What would have helped?',
        prompt: 'Match each problem of this night to an improvement.',
        pairs: [
          { id: 'fatigue', left: 'A sleepy tap on “approve”', right: 'Passkeys, or typing in a number shown on the screen', why: 'With both, a tap in half-sleep is no longer enough. [[passkey|Passkeys]] are the stronger solution.' },
          { id: 'device', left: 'A foreign device got into the VPN', right: 'Only registered devices may connect', why: 'Then password and approval together would still not have been enough.' },
          { id: 'speed', left: '3,204 files in a few minutes', right: 'An alarm when somebody reads far more than usual', why: 'A baseline, what is normal for this person, makes the unusual visible.' },
          { id: 'alone', left: 'One person for four events', right: 'Written steps, and someone on call', why: 'You had both tonight. That is why it went well.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: '02:20, Mira’s question',
        intro: [{ kind: 'p', text: 'The website is still slow. The drawings of Project Heron belong partly to a customer, and the contract says: “Inform us immediately if our data is affected.” Mira asks: “What do we do tonight, and what in the morning?”' }],
        prompt: 'Your suggestion:',
        options: [
          { id: 'morning', text: 'Everything in the morning. The account is locked', verdict: 'weak', feedback: 'The attacker tried other accounts. And “immediately” in a contract does not mean “after breakfast”.' },
          { id: 'balance', text: 'Tonight: check all sign-ins since midnight, save the logs, wake up management because of the contract. In the morning: inform the customer with facts, then the website', verdict: 'strong', feedback: 'You make sure that it is really over, keep the evidence and let the right people decide about the contract. The loud website can wait.' },
          { id: 'customer', text: 'Email the customer yourself right now', verdict: 'workable', feedback: 'Quick and honest, but this message belongs to management, with checked facts. It is their contract.' },
          { id: 'web', text: 'First get the website running again, customers see it', verdict: 'weak', feedback: 'This is exactly where a distraction is supposed to lead you.' },
        ],
      },
    ],
    review: [
      {
        id: 'session', prompt: 'An account was taken over. Why is a new password alone not enough?',
        options: [
          { id: 'guess', correct: false, text: 'The attacker will guess the new one' },
          { id: 'open', correct: true, text: 'Open sessions continue without a password' },
          { id: 'slow', correct: false, text: 'It takes a day until it works' },
        ],
        explain: 'Whoever is signed in stays signed in. So end all sessions as well.',
      },
      {
        id: 'loud', prompt: 'A flood of requests hits the website, and at the same time an account behaves strangely. What do you keep in mind?',
        options: [
          { id: 'distract', correct: true, text: 'The loud attack might be a distraction' },
          { id: 'web', correct: false, text: 'The website always comes first' },
          { id: 'same', correct: false, text: 'Both must have the same cause' },
        ],
        explain: 'Judge by possible damage, not by noise. You often cannot tell at first whether both belong together.',
      },
    ],
    takeaways: [
      'Loud is not the same as important. Ask what can be lost in the next minutes.',
      'Lock the account and end its sessions. A new password alone does not throw anyone out.',
      'Report in one breath: what, how bad, what is done, what you need.',
    ],
    sources: ['ncsc-soc', 'ncsc-detection', 'attack-mfa', 'ncsc-ddos', 'nist-61'],
    practice: [{ label: 'NCSC: Building a Security Operations Centre', url: 'https://www.ncsc.gov.uk/collection/building-a-security-operations-centre' }],
  },
]
