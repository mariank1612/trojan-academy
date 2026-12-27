import type { Level } from '../../engine/types'

export const uninvitedProgram: Level = {
  id: '11.1',
  moduleId: 11,
  title: 'The Uninvited Program',
  summary: 'A computer in the office is a little slow. Find out what lives on it, and what it wants.',
  minutes: 11,
  requires: ['1.3'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Only a little slow',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '09:05  helpdesk  Lena\'s computer is slow since yesterday.',
            '09:05  helpdesk  She installed a free PDF converter.',
            '09:06  mira      From where?',
            '09:07  helpdesk  From an ad above the search results.',
          ],
        },
        { kind: 'p', text: '[[malware|Malware]] is software made to do harm. Most of it does not show a skull on the screen. It wants to stay unnoticed for as long as possible.' },
      ],
    },
    {
      id: 'investigate', type: 'sim', phase: 'attack', title: 'Look into Lena’s computer',
      intro: [{ kind: 'p', text: 'Tap a command to run it. Three questions matter for every infection: what is it, how does it survive, and whom does it talk to?' }],
      sim: {
        kind: 'terminal',
        host: 'lena-pc, remote session',
        commands: [
          { id: 'programs', command: 'programs --new', output: ['PdfMagic.exe       installed yesterday 16:42', 'pdfhelper.exe      installed yesterday 16:42', '                   publisher: unknown', '                   not shown to the user'] },
          { id: 'autostart', command: 'autostart', output: ['Mail program       at sign-in', 'Company VPN        at sign-in', 'pdfhelper.exe      at every start, hidden'] },
          { id: 'connections', command: 'connections', output: ['mail.torvane.example     443   normal', 'files.torvane.example    445   normal', '198.51.100.23            443   pdfhelper.exe, every 60 seconds'] },
          { id: 'opened', command: 'file-access pdfhelper.exe', output: ['read   browser: saved passwords', 'read   browser: session cookies', 'read   Documents\\tax.pdf'] },
          { id: 'disk', command: 'disk-space', output: ['C:   211 GB free of 512 GB'] },
        ],
        goals: [
          { id: 'what', text: 'Find out what arrived with the converter.', command: 'programs', explain: 'Two programs came at once, and one of them hides. Something useful outside, something harmful inside: that is a [[trojan|trojan]].' },
          { id: 'survive', text: 'Find out why a restart would not help.', command: 'autostart', explain: 'It starts again with the computer. Professionals call this persistence.' },
          { id: 'talk', text: 'Find out whom it talks to.', command: 'connections', explain: 'Every 60 seconds it asks an unknown computer for orders. This is [[command-and-control|command and control]]. So regular a rhythm rarely comes from a human.' },
          { id: 'took', text: 'Find out what it was interested in.', command: 'opened', explain: 'Saved passwords and session cookies. It is an [[infostealer|infostealer]]. With a stolen cookie, someone can be signed in as Lena without a password.' },
        ],
      },
      hints: ['Start with what is new on the computer.', 'A program that should run again after a restart needs an entry somewhere.'],
    },
    {
      id: 'families', type: 'match', phase: 'understand', title: 'Names for what you find',
      intro: [{ kind: 'p', text: 'Some names say how malware spreads, others say what it does. So one program can carry several names.' }],
      prompt: 'Match each name to its description.',
      pairs: [
        { id: 'virus', left: 'Virus', right: 'Attaches itself to other files and runs when they are opened', why: 'In everyday language, [[virus|virus]] means any malware. For professionals it is just this one type.' },
        { id: 'worm', left: 'Worm', right: 'Spreads through the network by itself, without any click', why: 'A [[worm|worm]] can be faster than any human reaction.' },
        { id: 'trojan', left: 'Trojan', right: 'Pretends to be something useful', why: 'The victim carries it inside. That is where the name of this academy comes from.' },
        { id: 'backdoor', left: 'Backdoor', right: 'Keeps a secret way in open', why: 'A [[backdoor|backdoor]] is why “we deleted the file” is often not the end.' },
        { id: 'ransomware', left: 'Ransomware', right: 'Encrypts data and demands money', why: 'The next level is all about it.' },
        { id: 'wiper', left: 'Wiper', right: 'Destroys data for good', why: 'A [[wiper|wiper]] can look like ransomware. But paying would bring nothing back.' },
      ],
    },
    {
      id: 'scanner', type: 'choice', phase: 'understand', title: 'The scanner said nothing',
      intro: [{ kind: 'p', text: 'Lena’s virus scanner reported nothing. It compares files with a list of known malware.' }],
      prompt: 'What is the most likely reason?',
      options: [
        { id: 'off', text: 'Virus scanners are useless', correct: false, feedback: 'They stop a great deal of known malware. They just do not see everything.' },
        { id: 'new', text: 'This version is new, so it is on no list yet', correct: true, feedback: 'Attackers change their files constantly. That is why modern tools also watch behaviour: a PDF converter that reads saved passwords is suspicious, known or not. Such tools are called [[edr|EDR]].' },
        { id: 'pdf', text: 'It only checks PDF files', correct: false, feedback: 'It checks all files, but only against what it knows.' },
      ],
    },
    {
      id: 'prevent', type: 'sim', phase: 'defend', title: 'What would have helped?',
      intro: [{ kind: 'p', text: 'Sort the ideas by the moment at which they work.' }],
      sim: {
        kind: 'triage',
        label: 'Ideas',
        buckets: [{ id: 'before', label: 'Stops it from starting' }, { id: 'during', label: 'Notices it running' }, { id: 'after', label: 'Limits the damage' }],
        items: [
          { id: 'allow', title: 'Only approved programs may start', facts: [{ label: 'price', value: 'someone must check requests quickly' }], answer: 'before', why: 'Very effective. It only works if Lena gets a good converter within a day. Otherwise she looks for a way around.', nudge: 'Would the converter have run at all?' },
          { id: 'admin', title: 'A software shop with checked programs', facts: [{ label: 'price', value: 'care for about 40 programs' }], answer: 'before', why: 'Lena needed a tool and found an ad. Give people a safe way to get what they need.', nudge: 'Where would Lena have got her converter then?' },
          { id: 'edr', title: 'Alarm when a new program reads saved passwords', facts: [{ label: 'price', value: 'licence, and someone who looks at alarms' }], answer: 'during', why: 'This watches what a program does, not what it is called.', nudge: 'The program is already active here.' },
          { id: 'rhythm', title: 'Alarm for connections in a fixed rhythm', facts: [{ label: 'price', value: 'some false alarms' }], answer: 'during', why: 'The call for orders is often the most visible part of an infection.', nudge: 'What did you see in the connections?' },
          { id: 'mfa', title: 'Passkeys, and sessions that end quickly', facts: [{ label: 'price', value: 'people sign in more often' }], answer: 'after', why: 'The malware still runs, but stolen passwords and cookies are worth much less.', nudge: 'The theft happened. What is the loot worth?' },
        ],
      },
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'And now?',
      intro: [{ kind: 'p', text: 'Lena works in purchasing. She has an important call with a supplier in 20 minutes. The helpdesk suggests: “We remove the converter and she can go on.”' }],
      prompt: 'What do you decide?',
      options: [
        { id: 'delete', text: 'Remove both programs, restart, let her work', verdict: 'weak', feedback: 'You cannot know what else was installed. And the stolen passwords are gone, whatever you delete on the computer.' },
        { id: 'isolate', text: 'Take the computer off the network, give her a spare one, end all her sessions and change her passwords. Then set the computer up from scratch', verdict: 'strong', feedback: 'You treat the computer and the stolen accounts. The second part is the one that is forgotten most often. And she can make her call.' },
        { id: 'password', text: 'Lena changes her passwords on this computer right away', verdict: 'weak', feedback: 'The infostealer is still running and reads the new passwords too. First a clean device, then new passwords.' },
        { id: 'reinstall', text: 'Take the computer off the network and set it up from scratch', verdict: 'workable', feedback: 'Good for the computer. But whoever has her cookies and passwords can still sign in, from anywhere.' },
      ],
    },
  ],
  review: [
    {
      id: 'worm', prompt: 'What makes a worm special?',
      options: [
        { id: 'self', correct: true, text: 'It spreads by itself, without a click' },
        { id: 'money', correct: false, text: 'It demands money' },
        { id: 'hide', correct: false, text: 'It hides inside a useful program' },
      ],
      explain: 'A worm needs no human help. That is why it can cross a whole network very fast.',
    },
    {
      id: 'stealer', prompt: 'An infostealer was removed from a computer. What is still missing?',
      options: [
        { id: 'nothing', correct: false, text: 'Nothing, the problem is solved' },
        { id: 'scan', correct: false, text: 'A second scan of the same computer' },
        { id: 'accounts', correct: true, text: 'End the sessions and change the passwords of the person' },
      ],
      explain: 'What was stolen stays stolen. The accounts need treatment too, from a clean device.',
    },
  ],
  takeaways: [
    'Ask three things about malware: what is it, how does it survive, whom does it talk to?',
    'Lists find known malware. Watching behaviour can also find new malware.',
    'Clean the computer and the accounts. Stolen passwords stay stolen.',
  ],
  sources: ['nist-malware', 'nist-worm', 'nist-virus', 'ncsc-malware'],
  practice: [{ label: 'TryHackMe: Intro to Malware Analysis', url: 'https://tryhackme.com/room/intromalwareanalysis' }],
}
