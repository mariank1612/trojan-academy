import type { Level } from '../../engine/types'

export const signedAndSealed: Level = {
  id: '6.2',
  moduleId: 6,
  title: 'Signed and Sealed',
  summary: 'How do you know who made something? About signatures, certificates and a computer that does not exist yet.',
  minutes: 11,
  requires: ['6.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'The perfect forgery',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '09:05  mira   Nice work with the fingerprint.',
            '09:06  mira   Next question. What if the maker’s website is hacked?',
            '09:06  mira   The attacker swaps the file and the fingerprint.',
            '09:07  jonas  Then both match.',
            '09:08  mira   And both are wrong.',
          ],
        },
        { kind: 'p', text: 'A hash proves that something is unchanged. It does not say who made it. For that you need a [[digital-signature|digital signature]]: a fingerprint, sealed with a private key.' },
        { kind: 'p', text: 'Only the owner of the private key can create the seal. Everyone can check it with the public key.' },
      ],
    },
    {
      id: 'sign', type: 'order', phase: 'briefing', title: 'From maker to machine',
      prompt: 'Put the way of a signed update in order.',
      items: [
        { id: 'hash', text: 'The maker computes the hash of the update', why: 'A short fingerprint is quicker to sign than the whole file.' },
        { id: 'seal', text: 'The maker signs the hash with their private key', why: 'Nobody else has this key, so nobody else can create this signature.' },
        { id: 'send', text: 'Update and signature travel to the pump', why: 'The way itself may be unsafe. That is no problem now.' },
        { id: 'check', text: 'The pump checks the signature with the maker’s public key', why: 'If the file or the signature was changed, the check fails.' },
        { id: 'install', text: 'The pump installs the update', why: 'Only after the check. A device that skips it accepts everything.' },
      ],
    },
    {
      id: 'forge', type: 'sim', phase: 'attack', title: 'Try to smuggle something in',
      intro: [{ kind: 'p', text: 'You are the attacker. You control the download server, but not the maker’s private key. The pump checks signatures. Predict what the pump does.' }],
      sim: {
        kind: 'triage',
        label: 'Attempts',
        buckets: [{ id: 'accept', label: 'Pump accepts' }, { id: 'refuse', label: 'Pump refuses' }],
        items: [
          { id: 'swap', title: 'Harmful file, old signature kept', facts: [{ label: 'file', value: 'changed' }, { label: 'signature', value: 'real, but for the old file' }], answer: 'refuse', why: 'The signature belongs to another fingerprint. The check fails.', nudge: 'What was signed, and what arrives?' },
          { id: 'own', title: 'Harmful file, signed with your own key', facts: [{ label: 'file', value: 'changed' }, { label: 'signature', value: 'valid, but made with your key' }], answer: 'refuse', why: 'The pump only knows the maker’s public key. Your seal does not fit.', nudge: 'Whose public key does the pump have?' },
          { id: 'none', title: 'Harmful file, no signature', facts: [{ label: 'file', value: 'changed' }, { label: 'signature', value: 'missing' }], answer: 'refuse', why: 'A careful device refuses files without a signature. This is a setting that is worth checking.', nudge: 'The pump checks signatures. What if there is none?' },
          { id: 'old', title: 'An older real version with a known flaw', facts: [{ label: 'file', value: 'unchanged, two years old' }, { label: 'signature', value: 'real, from the maker' }, { label: 'version check', value: 'none' }], answer: 'accept', why: 'Everything is real, just old. A signature does not say “current” or “safe”. Good devices also refuse older versions.', nudge: 'Is anything about this file fake?' },
          { id: 'stolen', title: 'Harmful file, signed with the maker’s stolen key', facts: [{ label: 'file', value: 'harmful' }, { label: 'signature', value: 'made with the maker’s private key' }], answer: 'accept', why: 'The worst case. For the pump, you are the maker now. That is why signing keys are kept so carefully.', nudge: 'Can the pump see who holds the key?' },
        ],
      },
      hints: ['The pump only asks: does this signature fit this file and the maker’s public key?'],
    },
    {
      id: 'chain', type: 'match', phase: 'understand', title: 'Who vouches for whom?',
      intro: [
        { kind: 'p', text: 'How does your browser know the public key of a website it has never visited? The site shows a [[certificate|certificate]]: a statement “this public key belongs to this name”, signed by a [[certificate-authority|certificate authority]].' },
        { kind: 'p', text: 'Your device comes with a list of authorities it trusts. That is where the chain begins.' },
      ],
      prompt: 'Match each browser message to its meaning.',
      pairs: [
        { id: 'expired', left: 'Certificate has expired', right: 'Nobody renewed it in time', why: 'Often just carelessness. But the check is there for a reason, so do not simply click it away.' },
        { id: 'name', left: 'Name does not match', right: 'This certificate belongs to another site', why: 'You know this from “The Wrong Turn”. Stop here.' },
        { id: 'issuer', left: 'Unknown issuer', right: 'Nobody your device trusts has signed this', why: 'It may be a home-made certificate or someone who is reading along.' },
      ],
    },
    {
      id: 'quantum', type: 'choice', phase: 'understand', title: 'Store now, open later',
      intro: [
        { kind: 'p', text: 'Large quantum computers could one day break the key pairs used today. No such computer is publicly known. But someone can copy encrypted data now and wait. This is called [[harvest-now|harvest now, decrypt later]].' },
        { kind: 'p', text: 'The answer is [[post-quantum|post-quantum cryptography]]: new methods for normal computers. NIST published the first three standards in August 2024, among them ML-KEM for agreeing on keys. It plans to remove the vulnerable methods from its standards by 2035, and much earlier for systems with high risk.' },
      ],
      prompt: 'For which data is this most urgent?',
      options: [
        { id: 'menu', text: 'The canteen menu for next week', correct: false, feedback: 'In ten years nobody will care.' },
        { id: 'design', text: 'Design files that must stay secret for 20 years', correct: true, feedback: 'What counts is how long the secret must last, not how important it feels today.' },
        { id: 'code', text: 'A login code that is valid for 30 seconds', correct: false, feedback: 'By the time anybody can decrypt it, it is long worthless.' },
      ],
      hints: ['Compare how long each secret matters.'],
    },
    {
      id: 'renewal', type: 'choice', phase: 'defend', title: 'Shorter and shorter',
      intro: [{ kind: 'p', text: 'Certificates for public websites could be valid for up to 398 days. Browser makers and authorities have agreed to shorten this in steps, down to 47 days in 2029. Torvane Works has 60 certificates. Today, Jonas renews them by hand, with a list.' }],
      prompt: 'What follows from this?',
      options: [
        { id: 'auto', text: 'Renewal must run automatically, with an alert if it fails', correct: true, feedback: '60 certificates every few weeks: no human does that without mistakes. An expired certificate stops a service like an attack would.' },
        { id: 'more', text: 'Jonas needs a second list and a reminder', correct: false, feedback: 'That works for one year. Then the renewals come in every working day.' },
        { id: 'none', text: 'Use fewer encrypted websites', correct: false, feedback: 'Then everybody on the way could read and change the content.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'What to do about quantum computers?',
      intro: [{ kind: 'p', text: 'A sales person offers a “quantum-safe firewall” for 90,000 euros. Management wants your opinion. Some of our design files must stay secret for 20 years.' }],
      prompt: 'What do you recommend?',
      options: [
        { id: 'buy', text: 'Buy it, better safe than sorry', verdict: 'weak', feedback: 'One box does not protect the many places where we use encryption. And nobody has checked yet where those are.' },
        { id: 'ignore', text: 'Ignore the topic until such a computer exists', verdict: 'weak', feedback: 'For data that must stay secret for 20 years, that may be too late. Copies made today can be opened later.' },
        { id: 'inventory', text: 'List where we use encryption and how long the data must stay secret. Ask suppliers for their plans, and begin with the 20-year files', verdict: 'strong', feedback: 'It costs little and is useful anyway. Most of the change will come through normal updates, if you know where to ask.' },
        { id: 'all', text: 'Change everything to the new methods this year', verdict: 'workable', feedback: 'The direction is right. But many products do not support them yet, and a hurry in encryption leads to mistakes.' },
      ],
    },
  ],
  review: [
    {
      id: 'sig', prompt: 'What does a valid digital signature on a program prove?',
      options: [
        { id: 'safe', correct: false, text: 'The program has no flaws' },
        { id: 'who', correct: true, text: 'It comes from the owner of the key and was not changed' },
        { id: 'secret', correct: false, text: 'Nobody else can read the program' },
      ],
      explain: 'Origin and integrity, no more. Old versions with flaws have valid signatures too.',
    },
    {
      id: 'harvest', prompt: 'Why do quantum computers matter for data you send today?',
      options: [
        { id: 'store', correct: true, text: 'Someone can store it now and decrypt it later' },
        { id: 'now', correct: false, text: 'They already read all encrypted traffic' },
        { id: 'hash', correct: false, text: 'They delete encrypted data' },
      ],
      explain: 'It matters most for data that must stay secret for many years.',
    },
  ],
  takeaways: [
    'A hash says “unchanged”. A signature says “unchanged, and from this sender”.',
    'A signature does not say “safe” or “current”.',
    'Start quantum planning with a list: where do we encrypt, and how long must it stay secret?',
  ],
  sources: ['rfc5280', 'rfc9846', 'cab-47', 'nist-pqc', 'nist-pqc-news', 'nist-glossary'],
  practice: [
    { label: 'NIST: Post-quantum cryptography project', url: 'https://csrc.nist.gov/projects/post-quantum-cryptography' },
    { label: 'TryHackMe: Public Key Cryptography Basics', url: 'https://tryhackme.com/room/publickeycrypto' },
  ],
}
