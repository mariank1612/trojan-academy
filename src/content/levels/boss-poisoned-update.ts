import type { Level } from '../../engine/types'

export const bossPoisonedUpdate: Level = {
  id: '6.3',
  moduleId: 6,
  boss: true,
  title: 'The Poisoned Update',
  summary: 'An urgent update for 340 valves. Signed, encrypted, official. Something is still wrong.',
  minutes: 12,
  requires: ['6.2'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Wednesday, 13:20',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '13:20  jonas  Our valve supplier sent an urgent update.',
            '13:21  jonas  “Install today, serious flaw.” For all 340 valves.',
            '13:22  jonas  It comes over HTTPS, has a hash and a signature.',
            '13:23  mira   Three locks. Check each one before you believe it.',
          ],
        },
        { kind: 'p', text: 'It could really be urgent: valves with a serious flaw are dangerous. It could also be an attack through a supplier, a [[supply-chain|supply chain]] attack. All names and values are invented, apart from the hash method.' },
      ],
    },
    {
      id: 'evidence', type: 'sim', phase: 'attack', title: 'Test the locks',
      intro: [{ kind: 'p', text: 'We have the supplier’s public key since the first delivery in 2021. It has the short fingerprint `KEY-5F2A`.' }],
      sim: {
        kind: 'terminal',
        host: 'analyst workstation',
        commands: [
          { id: 'sig', command: 'signature valve-2.7.bin', output: ['signature   valid', 'made with   KEY-91C0', 'key created 6 days ago'] },
          { id: 'site', command: 'cert valve-updates.example', output: ['valid for   valve-updates.example', 'issued by   Example Trust CA', 'first seen  6 days ago'] },
          { id: 'phone', command: 'show supplier-notice 2.7', output: ['read out by the supplier, called on the known number:', 'version 2.7   released in March, not urgent', 'sha256        a16a3ad8882759dc ... f086a616a97099', 'signed with   KEY-5F2A'] },
          { id: 'hash', command: 'sha256 valve-2.7.bin', output: ['3998b70e4c9de43d ... cd5b215bf779c0e', 'same as in the email'] },
        ],
        goals: [
          { id: 'hash', text: 'Does the file match the hash from the email?', command: 'hash', explain: 'Yes. But whoever wrote the email also chose the hash. It only shows that nothing broke on the way.' },
          { id: 'site', text: 'Who is behind the encrypted download page?', command: 'site', explain: 'A valid certificate for a name that appeared six days ago. The line is encrypted, but to whom?' },
          { id: 'sig', text: 'Whose signature is on the file?', command: 'sig', explain: '“Valid” sounds good. But it was made with `KEY-91C0`, and we know `KEY-5F2A`. The signature fits the file, not the supplier.' },
          { id: 'truth', text: 'What does the supplier say, on a way that we chose?', command: 'phone', explain: 'Other hash, other key, no urgent update. The file is a forgery.' },
        ],
      },
      hints: ['Go through the locks in the order Jonas named them, then ask the supplier. The hash comes first.'],
    },
    {
      id: 'locks', type: 'match', phase: 'understand', title: 'What each lock really said',
      prompt: 'Match each lock to its true statement.',
      pairs: [
        { id: 'https', left: 'HTTPS', right: 'Nobody else read or changed the download on the way', why: 'True, and useless if the sender is the attacker.' },
        { id: 'hash', left: 'Hash from the email', right: 'The file arrived complete', why: 'A fingerprint is only worth as much as the source of the value you compare it with.' },
        { id: 'sig', left: 'Valid signature, unknown key', right: 'Someone signed this, but we do not know who', why: 'Always check with a key you already trust, not one that came along with the file.' },
      ],
    },
    {
      id: 'anchor', type: 'choice', phase: 'understand', title: 'The common mistake',
      prompt: 'What do all three locks have in common?',
      options: [
        { id: 'weak', text: 'The encryption was too weak', correct: false, feedback: 'All methods were good and worked correctly. They answered another question.' },
        { id: 'source', text: 'Everything needed to check them came from the sender', correct: true, feedback: 'Trust has to start somewhere outside the message: a known key, a known number, a source you chose yourself.' },
        { id: 'human', text: 'Jonas clicked too quickly', correct: false, feedback: 'He asked before he installed. That is exactly what you want.' },
      ],
    },
    {
      id: 'spread', type: 'sim', phase: 'defend', title: 'Which valves are affected?',
      intro: [{ kind: 'p', text: 'A colleague had already started this morning. Compare each group with the supplier’s value: `a16a3ad8882759dc ... f086a616a97099`.' }],
      sim: {
        kind: 'triage',
        label: 'Groups of valves',
        buckets: [{ id: 'clean', label: 'Leave running' }, { id: 'bad', label: 'Isolate and restore' }, { id: 'unknown', label: 'Check on site' }],
        items: [
          { id: 'hall1', title: 'Hall 1, 120 valves', facts: [{ label: 'version', value: '2.7' }, { label: 'sha256', value: 'a16a3ad8882759dc ... f086a616a97099' }], answer: 'clean', why: 'The same as the supplier’s value. These got the real update in spring.', nudge: 'Compare the beginning and the end.' },
          { id: 'hall2', title: 'Hall 2, 12 valves', facts: [{ label: 'version', value: '2.7' }, { label: 'sha256', value: '3998b70e4c9de43d ... cd5b215bf779c0e' }], answer: 'bad', why: 'The same version number, but the fingerprint of the forgery. A version number is only text. Anyone can write 2.7.', nudge: 'Do not trust the version number.' },
          { id: 'hall3', title: 'Hall 3, 200 valves', facts: [{ label: 'version', value: '2.6' }, { label: 'sha256', value: 'matches the supplier’s value for 2.6' }], answer: 'clean', why: 'Older, but genuine. The real update to 2.7 can wait for the next maintenance.', nudge: 'Old is not the same as forged.' },
          { id: 'yard', title: 'Pump house, 8 valves', facts: [{ label: 'version', value: 'no answer' }, { label: 'last contact', value: 'today, 11:50' }], answer: 'unknown', why: 'Silent since shortly before noon. It may be a cable or the forgery. Without data you do not guess. Someone has to go there.', nudge: 'Do you have enough data to decide?' },
        ],
      },
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'So that it does not happen again',
      intro: [{ kind: 'p', text: 'The 12 valves are restored, and nobody was hurt. The supplier says their customer list was stolen. How should updates be handled from now on?' }],
      prompt: 'What do you propose?',
      options: [
        { id: 'never', text: 'No more updates for machines', verdict: 'weak', feedback: 'Then real flaws stay open for ever. You would trade a rare risk for a certain one.' },
        { id: 'process', text: 'Machines only accept updates signed with the stored supplier key. Each update runs on one test valve first', verdict: 'strong', feedback: 'The first part works without anybody having to pay attention. The second one limits the damage if the supplier’s own key is ever stolen.' },
        { id: 'call', text: 'Call the supplier before every update', verdict: 'workable', feedback: 'It would have helped today. But it depends on people, every time, also in stressful weeks.' },
        { id: 'supplier', text: 'Change the supplier', verdict: 'weak', feedback: 'The next one can be attacked in the same way. The gap is that our valves accept any signature.' },
      ],
    },
  ],
  review: [
    {
      id: 'anchor', prompt: 'A download page shows a file and its hash. Both match. Why is this weak proof?',
      options: [
        { id: 'old', correct: false, text: 'Hashes expire after a few days' },
        { id: 'same', correct: true, text: 'An attacker who controls the page can change both' },
        { id: 'guess', correct: false, text: 'Hashes are easy to guess' },
      ],
      explain: 'The value you compare with must come from somewhere the attacker does not control.',
    },
    {
      id: 'key', prompt: 'A signature is “valid”. What do you check next?',
      options: [
        { id: 'whose', correct: true, text: 'Whether the key belongs to the sender you expect' },
        { id: 'size', correct: false, text: 'Whether the file is small enough' },
        { id: 'https', correct: false, text: 'Whether the page has a padlock' },
      ],
      explain: 'Anyone can create a key and sign with it. Valid only means that signature, file and key fit together.',
    },
  ],
  takeaways: [
    'Trust must begin outside the message: a known key, a known number.',
    '“Valid” and “encrypted” are answers. Ask what the question was.',
    'Let machines refuse unknown signatures, and test each update in one place first.',
  ],
  sources: ['nist-hash', 'rfc9846', 'rfc5280', 'nist-glossary'],
  practice: [{ label: 'CISA: Supply chain guidance (ICT)', url: 'https://www.cisa.gov/topics/information-communications-technology-supply-chain-security' }],
}
