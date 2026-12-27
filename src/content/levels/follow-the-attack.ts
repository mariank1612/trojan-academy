import type { Level } from '../../engine/types'

export const followTheAttack: Level = {
  id: '3.2',
  moduleId: 3,
  title: 'Follow the Attack',
  summary: 'An attack is a chain of steps. Put the pieces in order and find the best place to break it.',
  minutes: 12,
  requires: ['3.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Seven notes on a desk',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '08:20  mira   A partner company was hacked last month.',
            '08:21  mira   They sent us their notes, so we can learn from it.',
            '08:21  mira   No order, no dates. Typical.',
            '08:22  mira   Rebuild the story. Then tell me where we would have stopped it.',
          ],
        },
        { kind: 'p', text: 'In films, a hacker types for ten seconds and is in. In reality an attack has many steps, and each one can fail. The [[kill-chain|Cyber Kill Chain]] describes them in seven stages. It was published by the defence company Lockheed Martin.' },
        { kind: 'p', text: 'That is good news. The attacker has to succeed at every step. You only have to break one.' },
      ],
    },
    {
      id: 'chain', type: 'order', phase: 'attack', title: 'Rebuild the chain',
      prompt: 'Put the notes from the partner company in order.',
      items: [
        { id: 'recon', text: 'The attacker reads job ads and finds the names of the finance team', why: 'Stage 1, reconnaissance: collecting information. Often nobody can notice it.' },
        { id: 'weapon', text: 'They prepare a document with hidden malicious code', why: 'Stage 2, weaponization: building the tool. It happens on their side, out of your sight.' },
        { id: 'delivery', text: 'An email with the document arrives in the finance team', why: 'Stage 3, delivery: the first step that touches you.' },
        { id: 'exploit', text: 'Someone opens the document and the code runs', why: 'Stage 4, exploitation: a weakness is used, in software or in human attention.' },
        { id: 'install', text: 'The code installs a hidden program that starts with the computer', why: 'Stage 5, installation: now the attacker survives a restart.' },
        { id: 'c2', text: 'The hidden program asks a server on the internet for orders', why: 'Stage 6, command and control: the attacker steers from outside.' },
        { id: 'action', text: 'Contracts are copied and sent out', why: 'Stage 7, actions on objectives: what it was all about.' },
      ],
      hints: ['First comes everything the attacker does at home, without touching the company.', 'The program must be installed before it can call for orders.'],
    },
    {
      id: 'attack-framework', type: 'match', phase: 'understand', title: 'A shared language',
      intro: [
        { kind: 'p', text: 'Seven stages are a good overview, but coarse. [[mitre-attack|MITRE ATT&CK]] is a free, public collection of methods seen in real attacks. It sorts them by the attacker’s goal, called a tactic. The version for company networks has 15 tactics (version 20.2, October 2026).' },
        { kind: 'p', text: 'It is not a fixed order. Attackers skip tactics, repeat them and jump back.' },
      ],
      prompt: 'Match each tactic to an example.',
      pairs: [
        { id: 'initial', left: 'Initial Access', right: 'A stolen password opens the remote portal', why: 'The attacker is trying to get into your network.' },
        { id: 'persist', left: 'Persistence', right: 'A new hidden account, in case the first one is closed', why: 'The attacker wants to stay, even after a restart or a password change.' },
        { id: 'cred', left: 'Credential Access', right: 'Reading saved passwords from a computer', why: 'With more accounts, more doors open.' },
        { id: 'lateral', left: 'Lateral Movement', right: 'From the office computer to the file server', why: '[[lateral-movement|Lateral movement]] means moving through the network towards something valuable.' },
        { id: 'exfil', left: 'Exfiltration', right: 'Files leave the company at 3 in the morning', why: 'Stealing data means getting it out. That often leaves traces in network logs.' },
      ],
    },
    {
      id: 'logs', type: 'sim', phase: 'defend', title: 'How far did they get?',
      intro: [{ kind: 'p', text: 'New alerts from our own network, all invented. Decide how far the attacker got in each case. The later the stage, the more urgent the alert.' }],
      sim: {
        kind: 'triage',
        label: 'Alerts',
        buckets: [{ id: 'early', label: 'Before entry' }, { id: 'in', label: 'Foothold inside' }, { id: 'late', label: 'Reaching the goal' }],
        items: [
          { id: 'mail', title: 'Email with malicious attachment', facts: [{ label: 'recipient', value: 'accounting' }, { label: 'mail filter', value: 'blocked, not delivered' }], answer: 'early', why: 'The delivery failed. Note the sender and check if others got the same email.', nudge: 'Did anything reach a person?' },
          { id: 'beacon', title: 'Office computer calls the same address every 60 seconds', facts: [{ label: 'device', value: 'PC-0417, reception' }, { label: 'target', value: '203.0.113.50, unknown' }, { label: 'since', value: 'yesterday 16:10' }], answer: 'in', why: 'So regular is rarely a human. It looks like a program that asks for orders. Someone may have a foothold on this computer.', nudge: 'Would a person do anything exactly every 60 seconds?' },
          { id: 'upload', title: '38 GB sent to an unknown server at 03:20', facts: [{ label: 'source', value: 'file server, folder “contracts”' }, { label: 'usual at this hour', value: 'under 1 GB' }], answer: 'late', why: 'Data is probably leaving right now. This alert goes first, before all others.', nudge: 'Which way does the data flow, and from where?' },
          { id: 'scan', title: 'Hundreds of requests for pages that do not exist', facts: [{ label: 'target', value: 'public website' }, { label: 'answers', value: 'all 404' }], answer: 'early', why: 'Someone looks around from outside. Common and not urgent.', nudge: 'Is the person inside or outside?' },
          { id: 'admin', title: 'New administrator account created', facts: [{ label: 'created by', value: 'account of a trainee' }, { label: 'request on file', value: 'none' }, { label: 'time', value: 'Sunday, 23:48' }], answer: 'in', why: 'A trainee account should not be able to do this. Someone is inside and prepares to stay.', nudge: 'Who could need a second account, and why on a Sunday night?' },
        ],
      },
      hints: ['Three questions help: is it still outside, is something running inside, or is data already moving?'],
    },
    {
      id: 'break', type: 'choice', phase: 'defend', title: 'Break the chain',
      prompt: 'Why do defenders not rely on one very good email filter?',
      options: [
        { id: 'illegal', text: 'Because strict filters are not allowed', correct: false, feedback: 'They are allowed and useful. That is not the reason.' },
        { id: 'layers', text: 'Because some emails get through, and then the later steps must be stopped too', correct: true, feedback: 'This is called [[defence-in-depth|defence in depth]]. Several imperfect layers beat one that must be perfect.' },
        { id: 'slow', text: 'Because filters slow down email too much', correct: false, feedback: 'The delay is small. The problem is what happens after a miss.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'One alert, one hour',
      intro: [{ kind: 'p', text: 'It is 03:35. The file server is still sending data to the unknown address. The night shift in the factory needs this server to look up work plans.' }],
      prompt: 'You are on call and alone. What do you do?',
      options: [
        { id: 'watch', text: 'Watch the transfer until morning, to learn more about the attacker', verdict: 'weak', feedback: 'You would learn something, and pay for it with more stolen contracts.' },
        { id: 'cut', text: 'Block the server’s connection to the internet, keep it running, and wake Mira', verdict: 'strong', feedback: 'The leak stops, the factory keeps its work plans, and evidence in memory survives. And you do not decide alone.' },
        { id: 'off', text: 'Switch the server off at once', verdict: 'workable', feedback: 'The leak stops. But the factory stops too, and traces in memory are lost. Good if you cannot cut the connection.' },
        { id: 'delete', text: 'Delete the “contracts” folder, so nothing more can leave', verdict: 'weak', feedback: 'You would finish the attacker’s work and destroy evidence.' },
      ],
    },
  ],
  review: [
    {
      id: 'stage', prompt: 'A computer contacts an unknown server exactly every minute, day and night. What does this suggest?',
      options: [
        { id: 'c2', correct: true, text: 'A hidden program that asks for orders' },
        { id: 'recon', correct: false, text: 'An attacker who is still looking for a way in' },
        { id: 'user', correct: false, text: 'An employee who works long hours' },
      ],
      explain: 'Such regular calls point to command and control. The attacker already has a foothold. Some normal programs do this too, so check the target.',
    },
    {
      id: 'attack', prompt: 'What is MITRE ATT&CK?',
      options: [
        { id: 'tool', correct: false, text: 'A program that attacks networks' },
        { id: 'law', correct: false, text: 'A law about reporting attacks' },
        { id: 'kb', correct: true, text: 'A public collection of real attack methods' },
      ],
      explain: 'It gives defenders a shared language: which goals attackers have and how they reach them.',
    },
  ],
  takeaways: [
    'An attack is a chain. Breaking one link can be enough.',
    'The later the stage, the more urgent the alert.',
    'Stop the damage in the least destructive way, and keep the evidence.',
  ],
  sources: ['kill-chain', 'attack-tactics', 'attack-versions'],
  practice: [
    { label: 'MITRE ATT&CK: Enterprise tactics', url: 'https://attack.mitre.org/tactics/enterprise/' },
    { label: 'TryHackMe: Cyber Kill Chain', url: 'https://tryhackme.com/room/cyberkillchainzmt' },
  ],
}
