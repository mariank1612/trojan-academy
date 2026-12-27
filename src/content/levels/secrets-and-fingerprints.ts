import type { Level } from '../../engine/types'

export const secretsAndFingerprints: Level = {
  id: '6.1',
  moduleId: 6,
  title: 'Secrets and Fingerprints',
  summary: 'Hashing and encryption are often mixed up. Learn which one hides something and which one proves something.',
  minutes: 11,
  requires: ['1.3'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'A file on a USB stick',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '14:10  jonas  A technician brings new software for our pumps.',
            '14:11  jonas  On a USB stick. He says it is “encrypted, so it is safe”.',
            '14:12  mira   Encrypted against what?',
            '14:13  mira   I want to know if anybody changed it.',
          ],
        },
        { kind: 'p', text: '[[encryption|Encryption]] makes data unreadable for everyone without the key. It can be reversed. A [[hash|hash]] is a short fingerprint of data. It cannot be reversed, but it shows if something was changed.' },
        { kind: 'p', text: 'You do not need any maths in this module. You only need to know which tool answers which question.' },
      ],
    },
    {
      id: 'fingerprint', type: 'sim', phase: 'attack', title: 'Change one character',
      intro: [{ kind: 'p', text: 'SHA-256 is a widely used method to compute hashes. The long values are shortened to their beginning and end. Those of the two sentences are real, so you could check them on your own computer.' }],
      sim: {
        kind: 'terminal',
        host: 'analyst workstation',
        commands: [
          { id: 'pay9', command: 'sha256 "Pay 900 euros"', output: ['d8fc65ad9890c5f1 ... 501a5ea909f399'] },
          { id: 'usb', command: 'sha256 pump-4.2-from-usb.bin', output: ['74d2df016b21408a ... 945ef22b38d123'] },
          { id: 'pay1', command: 'sha256 "Pay 100 euros"', output: ['b1dbc5c26491e67c ... 3955b46fe26f9d'] },
          { id: 'official', command: 'show official-hash pump-4.2', output: ['from the maker’s website, opened by us:', '8d35f90e79da7cd0 ... cb701f107bde1'] },
        ],
        goals: [
          { id: 'one', text: 'Compute the fingerprint of the original sentence: 100 euros.', command: 'pay1', explain: 'Any text, short or long, becomes a value of the same length: 64 characters.' },
          { id: 'two', text: 'Now the changed sentence. Only one digit is different.', command: 'pay9', explain: 'Nothing looks alike any more. Even the smallest change gives a completely different fingerprint.' },
          { id: 'usb', text: 'Compute the fingerprint of the file on the USB stick.', command: 'usb', explain: 'Now you have the fingerprint of what is really on the stick. By itself it says nothing. You need something to compare it with.' },
          { id: 'compare', text: 'Get the value that the maker published.', command: 'official', explain: 'It is different. The file on the stick is not the file the maker published. That can be a mistake or an attack. Either way: do not install it.' },
        ],
      },
      hints: ['Start with the sentence before anybody changed it.'],
    },
    {
      id: 'words', type: 'sim', phase: 'understand', title: 'Hide it or prove it?',
      intro: [{ kind: 'p', text: 'Choose the right tool for each task.' }],
      sim: {
        kind: 'triage',
        label: 'Tasks',
        buckets: [{ id: 'enc', label: 'Encrypt' }, { id: 'hash', label: 'Hash' }],
        items: [
          { id: 'laptop', title: 'A lost laptop must not reveal its files', facts: [{ label: 'needed later', value: 'yes, the owner wants to read the files' }], answer: 'enc', why: 'Strangers must not read it, but the owner must. Only encryption can be reversed with a key.', nudge: 'Does anybody need the original back?' },
          { id: 'login', title: 'A server must check passwords', facts: [{ label: 'needed later', value: 'no, only a comparison' }], answer: 'hash', why: 'The server never needs to know the password. It compares fingerprints. Use a slow method made for passwords.', nudge: 'Does the server really have to read the password?' },
          { id: 'backup', title: 'Check that a backup is still intact', facts: [{ label: 'question', value: 'has anything changed since last month?' }], answer: 'hash', why: 'Same fingerprint, same content. You do not have to compare terabytes by hand.', nudge: 'Is this about secrecy or about change?' },
          { id: 'mail', title: 'Send salary data to the tax adviser', facts: [{ label: 'needed later', value: 'yes, the adviser must read it' }], answer: 'enc', why: 'It has to be secret on the way and readable at the end.', nudge: 'Who must be able to read it, and who must not?' },
        ],
      },
    },
    {
      id: 'keys', type: 'match', phase: 'understand', title: 'One key or two',
      intro: [
        { kind: 'p', text: 'With [[symmetric-encryption|symmetric encryption]], the same key locks and unlocks. It is fast. But how do you get the key to the other person without someone copying it?' },
        { kind: 'p', text: '[[asymmetric-encryption|Asymmetric encryption]] solves this with a pair of keys. What one key locks, only the other one opens. You can give the public key to everyone. The private key stays with you.' },
      ],
      prompt: 'Match each situation to the right key.',
      pairs: [
        { id: 'pub', left: 'I want to send Lena a secret message', right: 'Lena’s public key', why: 'Everyone may lock with it. Only Lena can open it.' },
        { id: 'priv', left: 'Lena wants to read my message', right: 'Lena’s private key', why: 'It never leaves her. That is the whole trick.' },
        { id: 'sym', left: 'I want to encrypt my own hard drive', right: 'One key that locks and unlocks', why: 'Nothing has to be handed over, so the fast symmetric way is ideal.' },
        { id: 'mix', left: 'My browser opens a secure website', right: 'Key pairs to agree, then one shared key', why: '[[tls|TLS]] combines both: a safe start, then fast.' },
      ],
    },
    {
      id: 'limits', type: 'choice', phase: 'defend', title: 'What encryption does not do',
      prompt: 'The hard drives of all laptops are encrypted. What does this protect against?',
      options: [
        { id: 'phish', text: 'Against an attacker who signs in with a stolen password', correct: false, feedback: 'For a signed-in user, everything is unlocked. The attacker sees what the user sees.' },
        { id: 'theft', text: 'Against someone who steals a laptop that is switched off', correct: true, feedback: 'Without the key, the drive is useless. That is what it is for, and it does that well.' },
        { id: 'ransom', text: 'Against ransomware, because the files are already encrypted', correct: false, feedback: 'Ransomware simply encrypts them once more, with a key you do not have.' },
      ],
    },
    {
      id: 'keyplace', type: 'choice', phase: 'defend', title: 'Where is the key?',
      intro: [{ kind: 'log', title: 'notes on our backup', lines: ['data        encrypted, strong and modern method', 'location    backup server, folder /backup', 'key         backup server, folder /backup/key.txt'] }],
      prompt: 'How do you judge this?',
      options: [
        { id: 'good', text: 'Good, the method is modern', correct: false, feedback: 'The method is fine. But whoever finds the data also finds the key.' },
        { id: 'key', text: 'Nearly worthless, because the key lies next to the lock', correct: true, feedback: 'Attackers rarely break good encryption. They look for the key. Keep it somewhere else, with its own access rights.' },
        { id: 'method', text: 'Better to invent our own method that nobody knows', correct: false, feedback: 'Home-made methods almost always have flaws. Good ones are public and were tested by many experts for years.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'The technician is waiting',
      intro: [{ kind: 'p', text: 'The fingerprint does not match. The technician says: “It is probably just a newer version. Two pumps are down, I need to install it now.” Production loses about 4,000 euros per hour.' }],
      prompt: 'What do you do?',
      options: [
        { id: 'install', text: 'Install it. The pumps are more important', verdict: 'weak', feedback: 'You would put unknown software into machines that move real things. If it is harmful, two pumps are the smallest problem.' },
        { id: 'download', text: 'Load the software from the maker’s website yourself, compare the fingerprint, then install. Keep the stick for analysis', verdict: 'strong', feedback: 'That takes perhaps half an hour, and you know what you install. The stick shows later whether it was a mistake or an attack.' },
        { id: 'refuse', text: 'Send the technician away and wait for a written statement from the maker', verdict: 'workable', feedback: 'Safe, but it can take days. There is a quicker way to the same certainty.' },
        { id: 'virus', text: 'Check the stick with antivirus software and install it if nothing is found', verdict: 'weak', feedback: 'Antivirus software knows known threats. “Nothing found” does not explain why the file is different.' },
      ],
    },
  ],
  review: [
    {
      id: 'hash', prompt: 'Two files have the same SHA-256 hash. What does that tell you?',
      options: [
        { id: 'same', correct: true, text: 'Their content is the same' },
        { id: 'safe', correct: false, text: 'Both are free of viruses' },
        { id: 'secret', correct: false, text: 'Both are encrypted' },
      ],
      explain: 'A hash proves equality, nothing else. If the original is harmful, so is the copy. In practice, nobody has found two different files with the same SHA-256 hash.',
    },
    {
      id: 'public', prompt: 'You want to send someone a secret message with a key pair. Which key do you use?',
      options: [
        { id: 'mypriv', correct: false, text: 'Your own private key' },
        { id: 'theirpriv', correct: false, text: 'Their private key' },
        { id: 'theirpub', correct: true, text: 'Their public key' },
      ],
      explain: 'Everybody may lock with the public key. Only the owner of the private key can open it.',
    },
  ],
  takeaways: [
    'Encryption hides and can be reversed. A hash shows changes and cannot be reversed.',
    'Compare a fingerprint with one from a source you chose yourself.',
    'Attackers do not break good encryption. They look for the key.',
  ],
  sources: ['nist-hash', 'owasp-crypto', 'rfc9846', 'owasp-passwords'],
  practice: [{ label: 'TryHackMe: Hashing Basics', url: 'https://tryhackme.com/room/hashingbasics' }],
}
