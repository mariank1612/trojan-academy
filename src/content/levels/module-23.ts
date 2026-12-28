import type { Level } from '../../engine/types'

export const module23: Level[] = [
  {
    id: '23.1',
    moduleId: 23,
    title: 'The First Email',
    summary: 'Thursday morning. A small thing in accounting turns out to be the beginning of something big.',
    minutes: 12,
    requires: ['4.3', '11.3', '14.3', '15.3', '16.3', '17.3', '20.3'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Mira is on holiday',
        intro: [
          { kind: 'log', title: 'Thursday, 08:50', lines: ['mira    I am away for a week. You have the watch.', 'mira    You can do this.', '', '09:14  dana   I think I did something stupid.'] },
          { kind: 'p', text: 'In this finale you lead a complete incident on your own, from the first email to the report for management. Everything you have learned comes together. The story takes place over two levels.' },
        ],
      },
      {
        id: 'mail', type: 'sim', phase: 'attack', title: 'What did Dana see?',
        intro: [{ kind: 'p', text: 'Dana Reuter from accounting forwards an email to you, from yesterday. She signed in there, “but the page was empty”.' }],
        sim: {
          kind: 'triage', label: 'Parts of the email',
          buckets: [{ id: 'bad', label: 'Suspicious' }, { id: 'neutral', label: 'Proves nothing' }],
          items: [
            { id: 'sender', title: 'Sender: “Payroll”', facts: [{ label: 'real address', value: 'payroll@torvane-hr.example' }], answer: 'bad', why: 'Our domain is torvane.example. This one was registered by someone else.', nudge: 'Read the domain after the @.' },
            { id: 'name', title: 'Greeting: “Dear Dana Reuter”', facts: [{ label: 'where the name is public', value: 'career network' }], answer: 'neutral', why: 'Anyone can find a name. A correct greeting is no proof of honesty, and none of fraud.', nudge: 'Who knows the name?' },
            { id: 'pressure', title: '“Confirm by 18:00 today, otherwise no salary in December”', facts: [{ label: 'deadline', value: '3 hours' }], answer: 'bad', why: 'Fear and hurry. Payroll would never do this.', nudge: 'What feeling is this supposed to cause?' },
            { id: 'lock', title: 'The page had a padlock', facts: [{ label: 'certificate', value: 'valid for torvane-hr.example' }], answer: 'neutral', why: 'An encrypted line to a stranger. You have known this since your third level.', nudge: 'What does a padlock prove, and what does it not?' },
          ],
        },
      },
      {
        id: 'dana', type: 'choice', phase: 'attack', title: 'What do you say to Dana?',
        prompt: 'Dana is on the phone, close to tears.',
        options: [
          { id: 'blame', text: '“You had the training in October!”', correct: false, feedback: 'It is true and it helps nobody. The next person will hang up before telling you.' },
          { id: 'fine', text: '“Don’t worry, nothing will happen.”', correct: false, feedback: 'You do not know that. And you need details now.' },
          { id: 'thanks', text: '“Good that you called right away. Did you enter your password, and did you approve anything on your phone?”', correct: true, feedback: 'Thank first, then ask for exactly what you need. Answer: password yes, approval yes, yesterday at 15:20.' },
        ],
      },
      {
        id: 'logs', type: 'sim', phase: 'attack', title: 'Follow the trail',
        sim: {
          kind: 'terminal', host: 'log search',
          commands: [
            { id: 'login', command: 'search logins d.reuter --48h', output: ['Wed 15:20  web mail   203.0.113.90   new device, approved', 'Wed 15:41  VPN        203.0.113.90', 'Thu 08:02  office     own laptop'] },
            { id: 'files', command: 'search files d.reuter --48h', output: ['Wed 16:10  Accounting/IT-handover.docx   opened', '           contains: password of "svc-backup"'] },
            { id: 'svc', command: 'search logins svc-backup --48h', output: ['Wed 22:15  file server   from the VPN address of d.reuter', 'Wed 22:40  order server  from the file server', 'Thu 01:30  backup server from the file server'] },
            { id: 'out', command: 'search traffic --outgoing --48h', output: ['Thu 02:10  file server -> 203.0.113.90   38 GB'] },
            { id: 'coffee', command: 'search doors canteen', output: ['Thu 08:45  14 people'] },
          ],
          goals: [
            { id: 'when', text: 'Since when have they been in, and how?', command: 'login', explain: 'Since Wednesday, 15:20, with Dana’s password and her approval. 21 minutes later they were in the VPN.' },
            { id: 'more', text: 'How did they get a more powerful account?', command: 'files', explain: 'A password in a document. Accounting should never have had it, and it should not have been in a document at all.' },
            { id: 'where', text: 'Which systems have they reached with it?', command: 'svc', explain: 'File server, order server, backup server. You know this order: the next step would be encryption.' },
            { id: 'stolen', text: 'Has anything left the company?', command: 'out', explain: '38 GB, last night. Confidentiality has already been lost. Availability can still be saved.' },
          ],
        },
        hints: ['Account, document, second account, data. One follows from the other.'],
      },
      {
        id: 'phase', type: 'choice', phase: 'understand', title: 'Where are they in their plan?',
        prompt: 'It is 09:50. Access, more rights, further systems, data copied, backup server visited. Nothing is encrypted. What does this mean?',
        options: [
          { id: 'over', text: 'They have what they wanted. It is over', correct: false, feedback: 'Then they would not have visited the backup server.' },
          { id: 'soon', text: 'Encryption is probably the next step, perhaps tonight or at the weekend', correct: true, feedback: 'You have hours, not days. It is an assumption, but a well-founded one: act on it.' },
          { id: 'wait', text: 'We need more certainty before we do anything', correct: false, feedback: 'You will be certain when the red text is on the screens.' },
        ],
      },
      {
        id: 'contain', type: 'order', phase: 'defend', title: '09:55. Your orders',
        prompt: 'Put your instructions in order. The first ones should happen within minutes.',
        items: [
          { id: 'accounts', text: 'Lock d.reuter and svc-backup at the same time, end all sessions', why: 'Both together, so that they cannot switch from one to the other.' },
          { id: 'network', text: 'Close the VPN, separate the backup server and the hall from the rest', why: 'What is still intact must stay intact.' },
          { id: 'search', text: 'Look for further accounts and programs on the three servers', why: 'They had a whole night.' },
          { id: 'backup', text: 'Check whether the backups are complete', why: 'Everything that comes later depends on this answer.' },
          { id: 'crisis', text: 'Call the crisis team together, with facts on one page', why: 'Now you have something to say. If this were a big standstill already, it would come first.' },
        ],
        hints: ['First take away their hands, then protect what is valuable, then search.'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'The VPN',
        intro: [{ kind: 'p', text: '10:05. Closing the VPN affects 60 colleagues at home, and also the machine builder, who is repairing line 2 remotely at this moment. The repair takes another hour. The head of production: “You will wait until they are done!”' }],
        prompt: 'What do you do?',
        options: [
          { id: 'wait', text: 'Wait an hour, production is important', verdict: 'weak', feedback: 'In an hour, attackers with an administrator account can encrypt everything, including line 2.' },
          { id: 'all', text: 'Close everything at once, without exceptions', verdict: 'workable', feedback: 'You could defend this at any time. But the repair breaks off in the middle, and there was a middle way.' },
          { id: 'middle', text: 'Close the VPN for everyone now. The machine builder gets a separate access only to line 2 for one hour, watched by someone from production, after a call to a known number', verdict: 'strong', feedback: 'The big door is closed in a minute, the small one is guarded. And you have checked who is really on the other end.' },
          { id: 'ask', text: 'Let management decide', verdict: 'weak', feedback: 'Management is in a meeting until 11:00. For such minutes, the emergency plan gives you the authority.' },
        ],
      },
    ],
    review: [
      {
        id: 'both', prompt: 'Attackers are using two stolen accounts. Why do you lock both at the same time?',
        options: [
          { id: 'less', correct: false, text: 'It is less work' },
          { id: 'switch', correct: true, text: 'Otherwise they notice it and continue with the second one' },
          { id: 'rule', correct: false, text: 'The law requires it' },
        ],
        explain: 'A half-closed door warns the attacker without stopping them.',
      },
      {
        id: 'thanks', prompt: 'A colleague admits to having fallen for a fake email. What is your first reaction?',
        options: [
          { id: 'thank', correct: true, text: 'Thank them, and ask what exactly they entered' },
          { id: 'train', correct: false, text: 'Send them to a training course' },
          { id: 'boss', correct: false, text: 'Inform their boss' },
        ],
        explain: 'Quick reports are the best alarm system there is. Whoever is scolded stays silent next time.',
      },
    ],
    takeaways: [
      'Big incidents begin with a small call. Make sure that people like to call you.',
      'Read the attacker’s plan from their steps, and act before the last one.',
      'Close big doors quickly and leave small ones open under guard.',
    ],
    sources: ['ncsc-phishing', 'nist-61', 'attack-recovery', 'attack-mfa', 'ncsc-incident'],
    practice: [{ label: 'NCSC: Incident management', url: 'https://www.ncsc.gov.uk/collection/incident-management' }],
  },
  {
    id: '23.2',
    moduleId: 23,
    boss: true,
    title: 'The Report',
    summary: 'The fire is out. Now come the deadlines, the hard questions and one page for management.',
    minutes: 14,
    requires: ['23.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Thursday, 16:00',
        intro: [
          { kind: 'facts', title: 'state of things', rows: [{ label: 'Encrypted', value: 'nothing' }, { label: 'Accounts', value: '2 locked, 1 more found and locked' }, { label: 'Backup', value: 'complete and separated' }, { label: 'Production', value: 'running, line 2 repaired' }, { label: 'Stolen', value: '38 GB, content unknown so far' }] },
          { kind: 'p', text: 'You have stopped them before the last step. But 38 GB are gone, and several clocks are ticking.' },
        ],
      },
      {
        id: 'data', type: 'sim', phase: 'attack', title: 'What was in the 38 GB?',
        intro: [{ kind: 'p', text: 'You compare the traffic with the list of files that were read.' }],
        sim: {
          kind: 'triage', label: 'Stolen files',
          buckets: [{ id: 'people', label: 'Affects people: data protection' }, { id: 'contract', label: 'Affects partners: check contracts' }, { id: 'none', label: 'No action needed' }],
          items: [
            { id: 'pay', title: 'Payroll of 612 employees', facts: [{ label: 'content', value: 'name, address, bank account, tax number' }], answer: 'people', why: 'Sensitive and enough for identity theft. The risk for these people is high.', nudge: 'Who could be harmed with this?' },
            { id: 'draw', title: 'Drawings for the customer Nordwerk', facts: [{ label: 'contract', value: '“inform us within 24 hours”' }], answer: 'contract', why: 'The contract has its own clock, and it is shorter than the one of the GDPR.', nudge: 'Who do the drawings belong to?' },
            { id: 'brochure', title: 'Brochures of the last ten years', facts: [{ label: 'content', value: 'publicly available' }], answer: 'none', why: 'Everybody can download them. They were probably the largest part of the 38 GB.', nudge: 'Was it ever secret?' },
            { id: 'apply', title: '85 applications', facts: [{ label: 'content', value: 'CVs, some with health information' }], answer: 'people', why: 'These people do not even work for you, and trusted you anyway. Health information is specially protected.', nudge: 'Who could be harmed with this?' },
          ],
        },
      },
      {
        id: 'clocks', type: 'match', phase: 'attack', title: 'Four clocks',
        intro: [{ kind: 'p', text: 'You found out about it today at 09:14. The incident is significant for NIS2: you were close to a standstill, and there is considerable damage for others.' }],
        prompt: 'When is what due at the latest?',
        pairs: [
          { id: 'nis', left: 'Early warning under NIS2', right: 'Friday, 09:14', why: '24 hours after becoming aware. A few lines are enough.' },
          { id: 'gdpr', left: 'Report to the data protection authority', right: 'Sunday, 09:14', why: '72 hours, and the weekend counts. So better on Friday. The notification under NIS2 is also due by then.' },
          { id: 'cust', left: 'Nordwerk, if the drawings were found at 15:30', right: 'Friday, 15:30', why: 'By contract. The clock started when you knew that their data was included.' },
          { id: 'people', left: '612 employees and 85 applicants', right: 'Without undue delay, no fixed hour', why: 'High risk for them, so they have to know soon. They need to be able to watch their accounts.' },
        ],
        hints: ['24 hours, 72 hours, a contract, and a rule without a number.'],
      },
      {
        id: 'cause', type: 'order', phase: 'understand', title: 'Why, why, why?',
        intro: [{ kind: 'p', text: '“Dana clicked on a link” is not a cause, but a beginning. Tell the chain from the first gap to the last.' }],
        prompt: 'Put the gaps in the order in which they were used.',
        items: [
          { id: 'mfa', text: 'The second factor could be confirmed on a fake page', why: '[[passkey|Passkeys]] do not work on foreign pages. The click would have led nowhere.' },
          { id: 'device', text: 'The VPN accepted an unknown device', why: 'A second chance, missed.' },
          { id: 'doc', text: 'A document contained the password of a service account', why: 'It was the ladder from a normal account to a powerful one.' },
          { id: 'rights', text: 'The service account could reach three servers', why: 'It needed only the backup. [[least-privilege|Least privilege]] would have stopped them here.' },
          { id: 'alarm', text: '38 GB at night triggered no alarm', why: 'Dana’s call was the alarm. That was luck, and luck is not a plan.' },
        ],
        hints: ['Go along the path of the attackers: sign-in, network, more rights, further systems, theft.'],
      },
      {
        id: 'letter', type: 'choice', phase: 'defend', title: 'The letter to the employees',
        prompt: 'Which version do you send?',
        options: [
          { id: 'soft', text: '“There was a security event. Your data is important to us.”', correct: false, feedback: 'After reading it, nobody knows what has happened or what to do.' },
          { id: 'clear', text: '“On Thursday night, criminals copied your name, address, bank account and tax number. Watch your account, be suspicious of calls about it, and do not give out codes. Questions: this number, from 7 to 19.”', correct: true, feedback: 'What, when, what it means, what to do, whom to ask. The GDPR demands clear and plain language, and people deserve it.' },
          { id: 'law', text: '“Pursuant to Article 34 of Regulation (EU) 2016/679 we hereby notify you of a breach of the confidentiality…”', correct: false, feedback: 'Correct for lawyers, useless for the night shift.' },
        ],
      },
      {
        id: 'budget', type: 'sim', phase: 'defend', title: 'The measures',
        intro: [{ kind: 'p', text: 'Management wants to know what it costs to close this path. You get up to 120,000 euros. Four gaps have to be closed.' }],
        sim: {
          kind: 'budget', budget: 120000,
          risks: [
            { id: 'signin', label: 'Fake pages can steal sign-ins', note: 'The first step of the attack' },
            { id: 'device', label: 'Foreign devices can enter the VPN', note: 'The second step' },
            { id: 'service', label: 'Service accounts with too many rights, passwords in documents', note: 'The ladder' },
            { id: 'detect', label: 'Theft at night goes unnoticed', note: 'It was luck' },
          ],
          measures: [
            { id: 'passkey', label: 'Passkeys for everybody', note: 'With help on site', cost: 32000, covers: ['signin'] },
            { id: 'managed', label: 'Only company devices may connect', note: 'A setting plus 20 new laptops', cost: 24000, covers: ['device'] },
            { id: 'clean', label: 'Tidy up service accounts, protected storage for passwords', note: '30 working days', cost: 18000, covers: ['service'] },
            { id: 'watch', label: 'External watch around the clock', note: 'First year', cost: 42000, covers: ['detect'] },
            { id: 'poster', label: 'New posters “Think before you click”', note: 'For all corridors', cost: 6000, covers: [] },
            { id: 'platform', label: 'All-in-one security platform', note: '“Solves everything”, start in 14 months', cost: 98000, covers: ['device', 'detect'] },
          ],
          explain: '116,000 euros, four gaps, four measures you can explain in one sentence each. No posters: Dana did not think too little, the sign-in was too easy to steal.',
        },
        hints: ['The platform sounds good. What does it leave open, and what is left of the money?'],
      },
      {
        id: 'page', type: 'choice', phase: 'defend', title: 'One page',
        prompt: 'How does your report to management begin?',
        options: [
          { id: 'time', text: '“On Wednesday at 15:20:07, a sign-in from the address 203.0.113.90 took place…”', correct: false, feedback: 'The timeline belongs in the appendix. Management stops reading after three lines.' },
          { id: 'hero', text: '“Thanks to our excellent work, a catastrophe was prevented.”', correct: false, feedback: '697 people have just lost their data. This is the wrong moment for applause.' },
          { id: 'core', text: '“Criminals copied data of 697 people and drawings of a customer. Production never stopped. The way in is closed. We need 116,000 euros to keep it closed, and a decision today.”', correct: true, feedback: 'What happened, what did not, where you stand, what you need. Everything else is for those who want to read on.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'The last decision',
        intro: [{ kind: 'p', text: 'Friday, 11:00. An email arrives: “We have your payroll. 200,000 euros by Monday, or we publish it.” The managing director is pale: “If we pay, do we have to tell the employees at all?”' }],
        prompt: 'What do you answer?',
        options: [
          { id: 'pay', text: 'Pay and keep quiet. That protects the employees best', verdict: 'weak', feedback: 'It protects nobody. The data stays in the hands of criminals, the duty to inform remains, and now you have a secret that others know about.' },
          { id: 'tell', text: 'We inform the employees today, whether we pay or not. I advise against paying: nobody can check if the data is deleted. Police and lawyers are involved, and the decision is yours', verdict: 'strong', feedback: 'You separate the two questions, say clearly what is not negotiable, and leave the decision where it belongs. If everyone knows already, the threat also loses much of its power.' },
          { id: 'time', text: 'Negotiate over the weekend to gain time, inform on Monday', verdict: 'workable', feedback: 'Talking with the support of the police can make sense. But the employees should not have to wait for it: they could be protecting their accounts already.' },
          { id: 'ignore', text: 'Delete the email and do not answer', verdict: 'weak', feedback: 'It is evidence, and the police need it. Not paying is a decision, ignoring is none.' },
        ],
      },
    ],
    review: [
      {
        id: 'cause', prompt: '“An employee clicked on a link.” Why is this not enough as a cause?',
        options: [
          { id: 'rude', correct: false, text: 'It is impolite' },
          { id: 'chain', correct: true, text: 'It hides the gaps that turned one click into a big damage' },
          { id: 'proof', correct: false, text: 'It cannot be proven' },
        ],
        explain: 'Someone always clicks. What matters is what can happen after it.',
      },
      {
        id: 'inform', prompt: 'Does paying a ransom remove the duty to inform the people affected?',
        options: [
          { id: 'yes', correct: false, text: 'Yes, then the data is safe again' },
          { id: 'half', correct: false, text: 'Yes, if the attackers promise to delete it' },
          { id: 'no', correct: true, text: 'No, the data was in foreign hands, and nobody can check a promise' },
        ],
        explain: 'The breach has happened. People can only protect themselves if they know about it.',
      },
    ],
    takeaways: [
      'Know your clocks: contract, NIS2, GDPR. Weekends count.',
      'One click is never the whole cause. Close the chain, not the person.',
      'You do not need to be a hacker to stop an attack. You need to judge: what is happening, what matters most, what comes first.',
    ],
    sources: ['gdpr', 'nis2', 'nist-61', 'nist-csf', 'fido-passkeys', 'cisa-ransomware'],
    practice: [
      { label: 'TryHackMe: guided practice for beginners', url: 'https://tryhackme.com/' },
      { label: 'NIST: Cybersecurity Framework 2.0', url: 'https://www.nist.gov/cyberframework' },
    ],
  },
]
