import type { Level } from '../../engine/types'

export const lockedOut: Level = {
  id: '11.2',
  moduleId: 11,
  title: 'Locked Out',
  summary: 'Watch ransomware run through a network, then rebuild the network so that it gets stuck.',
  minutes: 12,
  requires: ['11.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'A drill with bad news',
      intro: [
        { kind: 'p', text: 'A company nearby has stood still for two weeks. [[ransomware|Ransomware]] had encrypted its files, and the backups too. Mira wants to know: how would we do?' },
        { kind: 'log', title: 'security team chat', lines: ['11:00  mira   I built a model of our network.', '11:00  mira   Let one office computer get infected.', '11:01  mira   Then tell me what is left.'] },
        { kind: 'note', text: 'The model is simple on purpose: the infection crosses every open connection. Real attackers need weaknesses or stolen accounts for each step. Sadly, they often find them.' },
      ],
    },
    {
      id: 'map', type: 'sim', phase: 'attack', title: 'Let it run',
      intro: [{ kind: 'p', text: 'First watch the network as it is. Then close connections until the important parts survive. But the company must still be able to work.' }],
      sim: {
        kind: 'network-map',
        nodes: [
          { id: 'mail', label: 'Mail', x: 54, y: 30 },
          { id: 'office', label: 'Office PCs', x: 54, y: 125 },
          { id: 'files', label: 'Files', x: 160, y: 55 },
          { id: 'backup', label: 'Backup', x: 266, y: 30 },
          { id: 'orders', label: 'Orders', x: 160, y: 215 },
          { id: 'machines', label: 'Machines', x: 266, y: 125 },
        ],
        links: [
          { id: 'office-mail', from: 'office', to: 'mail', use: 'Email, all day long', needed: 'without email, customers cannot reach us.' },
          { id: 'office-files', from: 'office', to: 'files', use: 'Shared documents, all day long', needed: 'the office cannot open its documents.' },
          { id: 'files-backup', from: 'files', to: 'backup', use: 'Backup drive, always connected. The copy itself takes one hour a day' },
          { id: 'office-machines', from: 'office', to: 'machines', use: 'Shortcut for a technician, used twice a year' },
          { id: 'office-orders', from: 'office', to: 'orders', use: 'Someone looks up the order list. A daily export would do' },
          { id: 'files-orders', from: 'files', to: 'orders', use: 'Old copy job. Nobody remembers what for' },
          { id: 'orders-machines', from: 'orders', to: 'machines', use: 'Sends work to the machines, every minute', needed: 'the machines get no work and stop.' },
        ],
        start: 'office',
        protect: ['backup', 'orders', 'machines'],
        goal: 'Save backup, orders and machines without stopping the daily work.',
        watched: 'Everything is gone, even the backup. One click in the office was enough, because every part could reach every other part. Such a network is called flat.',
        explain: 'The office, mail and files are still lost, and that hurts. But production runs, and the backup is safe, so the files can come back. Dividing a network like this is [[segmentation|segmentation]].',
      },
      hints: ['Read what each connection is used for. Some are only convenient.', 'The infection also takes detours. Look for a second way to the orders.'],
    },
    {
      id: 'course', type: 'order', phase: 'understand', title: 'Before the ransom note',
      intro: [{ kind: 'p', text: 'The encryption is the last act. By then, attackers have often been inside for days or longer. Every step before it is a chance to notice them.' }],
      prompt: 'Put a typical attack in order.',
      items: [
        { id: 'in', text: 'They get in, for example with a stolen password', why: 'Phishing, stolen accounts and unpatched systems on the internet are typical ways in.' },
        { id: 'move', text: 'They move from computer to computer and gain more rights', why: 'This is [[lateral-movement|lateral movement]]. The goal is usually an administrator account.' },
        { id: 'steal', text: 'They copy valuable data to the outside', why: 'Large amounts of data leaving at night are a strong warning sign.' },
        { id: 'backup', text: 'They delete the backups they can reach', why: 'MITRE ATT&CK lists this as its own technique: Inhibit System Recovery. No backup means more pressure to pay.' },
        { id: 'encrypt', text: 'They encrypt everything at once, often at night or at the weekend', why: 'Now they want to be seen. The ransom note appears.' },
      ],
      hints: ['What would they destroy first, so that you cannot simply repair the damage?'],
    },
    {
      id: 'extortion', type: 'choice', phase: 'understand', title: 'The second threat',
      intro: [{ kind: 'p', text: 'The company nearby later had a stroke of luck: one old backup had survived. The attackers answered: “Then we will publish your data.”' }],
      prompt: 'Why does a backup not help against this?',
      options: [
        { id: 'old', text: 'Because the backup was too old', correct: false, feedback: 'Even a perfect backup from today would not change it.' },
        { id: 'conf', text: 'Because a backup brings data back, but does not make a copy in foreign hands disappear', correct: true, feedback: 'Two threats at once: [[double-extortion|double extortion]]. The backup saves availability. Confidentiality has to be protected earlier, before the data leaves.' },
        { id: 'enc', text: 'Because the attackers can encrypt the backup again', correct: false, feedback: 'Possible if it is connected. But the threat here is a different one.' },
      ],
    },
    {
      id: 'backups', type: 'sim', phase: 'defend', title: 'Which backup survives?',
      intro: [{ kind: 'p', text: 'The attackers have an administrator account and three weeks of time. Judge the backups.' }],
      sim: {
        kind: 'triage',
        label: 'Backups',
        buckets: [{ id: 'safe', label: 'Would help us' }, { id: 'lost', label: 'Would be lost' }, { id: 'unknown', label: 'Nobody can say' }],
        items: [
          { id: 'usb', title: 'Drive in the locker, changed every week', facts: [{ label: 'connected', value: 'only while copying' }, { label: 'last test', value: 'restored in May, took 9 hours' }, { label: 'versions', value: 'the last 8 weeks' }], answer: 'safe', why: 'An [[offline-backup|offline backup]], tested, with old versions. The old ones matter: the newest may already contain the attacker’s tools.', nudge: 'Can the administrator account reach the locker?' },
          { id: 'share', title: 'Copy on a second file server', facts: [{ label: 'connected', value: 'always' }, { label: 'access', value: 'all administrators' }], answer: 'lost', why: 'Whoever has the administrator account deletes this copy too.', nudge: 'What can the attackers do with their account?' },
          { id: 'sync', title: 'Folder synchronised with the cloud', facts: [{ label: 'changes', value: 'copied within seconds' }, { label: 'old versions', value: 'switched off' }], answer: 'lost', why: 'Synchronising is not a backup. The encrypted files replace the good ones within seconds. With old versions switched on, it would look better.', nudge: 'What does the cloud do when a file changes?' },
          { id: 'cloud', title: 'Cloud storage that allows no deleting for 30 days', facts: [{ label: 'access', value: 'separate account, with a passkey' }, { label: 'last test', value: 'restored in September' }], answer: 'safe', why: 'Not even an administrator can delete here before the time is over. And the company account does not open it.', nudge: 'Who could delete these copies, and when?' },
          { id: 'tape', title: 'Tapes in the bank vault', facts: [{ label: 'connected', value: 'never' }, { label: 'last test', value: 'nobody knows' }, { label: 'device to read them', value: 'being looked for' }], answer: 'unknown', why: 'Safe from attackers, but perhaps also from you. A backup that was never restored is only a hope.', nudge: 'The tapes are safe. Can you read them?' },
        ],
      },
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'Money for one thing',
      intro: [{ kind: 'p', text: 'After your drill, management gives you 40,000 euros. At the moment, the only backup is the drive that is always connected. A restore has never been tested.' }],
      prompt: 'What do you spend it on first?',
      options: [
        { id: 'insurance', text: 'An insurance against cyberattacks', verdict: 'weak', feedback: 'It can pay bills, but it brings no data back. And insurers usually ask about your backups first.' },
        { id: 'backup', text: 'A separate backup nobody can delete, plus a restore test twice a year. The rest goes into separating the machines', verdict: 'strong', feedback: 'It decides whether an attack costs days or the company. The test shows how long it really takes, and the separation keeps production alive.' },
        { id: 'edr', text: 'Better detection on all computers', verdict: 'workable', feedback: 'Very useful, and a good second step. But if detection fails once, you still stand there without data.' },
        { id: 'ransom', text: 'Keep it in reserve, in case a ransom is demanded', verdict: 'weak', feedback: 'You would save for the attackers. There is no guarantee that paying helps, and the network would stay as open as it is.' },
      ],
    },
  ],
  review: [
    {
      id: 'sync', prompt: 'Why is a synchronised cloud folder without old versions not a backup?',
      options: [
        { id: 'slow', correct: false, text: 'It is too slow' },
        { id: 'copy', correct: true, text: 'It copies the damage as well' },
        { id: 'foreign', correct: false, text: 'The data is stored by another company' },
      ],
      explain: 'Encrypted files count as changed files, so they replace the good ones. A backup keeps older versions out of reach.',
    },
    {
      id: 'double', prompt: 'What does double extortion mean?',
      options: [
        { id: 'both', correct: true, text: 'Data is encrypted, and publishing it is threatened' },
        { id: 'twice', correct: false, text: 'The ransom doubles every day' },
        { id: 'two', correct: false, text: 'Two groups attack at the same time' },
      ],
      explain: 'The first threat hits availability, the second confidentiality. A backup only answers the first.',
    },
  ],
  takeaways: [
    'In a flat network, one click can cost everything. Segmentation limits the damage.',
    'A backup counts if attackers cannot delete it and you have tested the restore.',
    'Encryption comes last. The days before are the chance to notice the attackers.',
  ],
  sources: ['ncsc-malware', 'bsi-ransomware', 'attack-encrypt', 'attack-recovery', 'cisa-ransomware'],
  practice: [{ label: 'No More Ransom: advice and free decryption tools', url: 'https://www.nomoreransom.org/en/index.html' }],
}
