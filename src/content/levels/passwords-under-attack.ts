import type { Level } from '../../engine/types'

export const passwordsUnderAttack: Level = {
  id: '5.1',
  moduleId: 5,
  title: 'Passwords Under Attack',
  summary: 'Try to crack passwords in a lab, and find out which old rules do more harm than good.',
  minutes: 12,
  requires: ['1.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'The rule from 2009',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '11:00  mira   Our password rule is from 2009.',
            '11:00  mira   8 characters, a number, a symbol, new every 90 days.',
            '11:01  jonas  Mine is Summer2026! Next one is Autumn2026!',
            '11:02  mira   Thank you, Jonas. That is exactly the problem.',
          ],
        },
        { kind: 'p', text: 'Attackers get at passwords in two ways. They try them at the login page, or they steal the list from the server and guess at home, with no one watching.' },
      ],
    },
    {
      id: 'lab', type: 'sim', phase: 'attack', title: 'The crack lab',
      intro: [
        { kind: 'p', text: 'You have a stolen list. A careful server does not store the password itself, but a [[hash|hash]]: a fingerprint that cannot be turned back. You can only guess, compute the hash of the guess and compare.' },
        { kind: 'note', text: 'The speeds are round example values: 100 billion guesses per second for a fast hash, 10,000 for a slow one. Real values depend on the hardware and settings. The first two passwords are counted as if attackers try known lists and patterns first.' },
      ],
      sim: {
        kind: 'password-lab',
        passwords: [
          { id: 'common', label: 'Summer2026!', note: 'follows the 2009 rule, on common lists', guesses: 1e6 },
          { id: 'pattern', label: 'Torvane-Pump7', note: 'company, product, number', guesses: 1e8 },
          { id: 'random8', label: 'k7#Rw2!z', note: '8 random characters', guesses: 95 ** 8 },
          { id: 'words6', label: 'otter-lamp-frozen-cello-ridge-mint', note: '6 random words from a list of 7,776', guesses: 7776 ** 6 },
        ],
        storages: [
          { id: 'plain', label: 'plain text', note: 'the password as typed', rate: 0 },
          { id: 'fast', label: 'fast hash', note: 'made for speed, like SHA-256', rate: 1e11 },
          { id: 'slow', label: 'slow hash', note: 'made for passwords, like Argon2id', rate: 1e4 },
        ],
        goals: [
          { id: 'plain', text: 'Show that even the best password is lost if the server stores it as plain text.', password: 'words6', storage: 'plain', explain: 'Nothing to guess, just read. Here only the company can protect its users.' },
          { id: 'eight', text: 'Test the short random password against a server with a fast hash.', password: 'random8', storage: 'fast', explain: 'Hours, not centuries. Eight characters were fine once. Computers got faster, people did not.' },
          { id: 'long', text: 'Find a password that holds for thousands of years even with a fast hash.', password: 'words6', storage: 'fast', explain: 'Length beats strange symbols, and words are easier to type. It only works if chance picks the words, not you.' },
          { id: 'slow', text: 'Check whether a slow hash can save a password that follows the 2009 rule.', password: 'common', storage: 'slow', explain: 'Hardly. It is among the first guesses, and then speed does not matter. Good storage and good passwords need each other.' },
        ],
      },
      hints: ['Read what stands under each password. How was it made?', 'For the third goal, look for length that comes from chance.'],
    },
    {
      id: 'methods', type: 'match', phase: 'understand', title: 'Three ways to guess',
      prompt: 'Match each attack to what it does.',
      pairs: [
        { id: 'brute', left: 'Brute force', right: 'Try all possibilities for one account', why: 'At a login page this is slow and gets noticed. With a stolen list, nobody notices.' },
        { id: 'spray', left: 'Password spraying', right: 'Try one common password on many accounts', why: '[[password-spraying|Spraying]] stays below the limit that would lock an account. In a large company somebody always has Summer2026!' },
        { id: 'stuff', left: 'Credential stuffing', right: 'Try stolen passwords from other websites', why: '[[credential-stuffing|Stuffing]] only works because people use the same password twice.' },
      ],
    },
    {
      id: 'salt', type: 'choice', phase: 'understand', title: 'A pinch of salt',
      intro: [{ kind: 'p', text: 'Two people have the same password. Without protection they would have the same hash. So servers add a [[salt|salt]]: some random characters, different for each account, before computing the hash.' }],
      prompt: 'What does the salt achieve?',
      options: [
        { id: 'secret', text: 'It is a second secret password', correct: false, feedback: 'The salt is stored right next to the hash. It does not have to be secret.' },
        { id: 'each', text: 'The attacker has to guess for each account separately', correct: true, feedback: 'Tables computed in advance become useless, and one hit no longer opens several accounts.' },
        { id: 'strong', text: 'It makes weak passwords strong', correct: false, feedback: 'Summer2026! remains one of the first guesses, with or without salt.' },
      ],
    },
    {
      id: 'policy', type: 'sim', phase: 'defend', title: 'Clean up the rule',
      intro: [{ kind: 'p', text: 'The US standards agency NIST rewrote its password rules, most recently in 2025. Decide what stays in our own rule.' }],
      sim: {
        kind: 'triage',
        label: 'Parts of the rule',
        buckets: [{ id: 'keep', label: 'Belongs in the rule' }, { id: 'drop', label: 'Remove it' }],
        items: [
          { id: 'length', title: 'At least 15 characters if there is only a password', facts: [{ label: 'reason given', value: 'length is what counts' }], answer: 'keep', why: 'NIST asks for at least 15 characters where the password is the only proof, and at least 8 together with a second factor.', nudge: 'What did the lab show?' },
          { id: 'symbols', title: 'Must contain a number and a symbol', facts: [{ label: 'reason given', value: 'more variety' }], answer: 'drop', why: 'It leads to Summer2026! Everybody puts the capital letter first and the symbol last. NIST no longer allows such rules.', nudge: 'How do people really follow this rule? Think of Jonas.' },
          { id: 'ninety', title: 'New password every 90 days', facts: [{ label: 'reason given', value: 'stolen ones expire' }], answer: 'drop', why: 'It leads to Autumn2026! NIST says: do not force regular changes. But do force one if there are signs that a password was stolen.', nudge: 'What comes after summer?' },
          { id: 'blocklist', title: 'Refuse passwords from known leaks', facts: [{ label: 'reason given', value: 'attackers try them first' }], answer: 'keep', why: 'NIST requires such a comparison with a list of common and leaked passwords. It stops the easiest guesses.', nudge: 'Which guesses come first in every attack?' },
          { id: 'manager', title: 'Allow password managers and pasting', facts: [{ label: 'reason given', value: 'nobody can remember 60 passwords' }], answer: 'keep', why: 'A [[password-manager|password manager]] gives each account its own long password. That ends credential stuffing. It also does not fill in your password on a fake domain.', nudge: 'How can one person have 60 different good passwords?' },
        ],
      },
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'A leak at another company',
      intro: [{ kind: 'p', text: 'An online shop for office supplies was hacked. Its password list is public. 61 of our employees had an account there with their work email address. The shop stored the passwords with a fast hash.' }],
      prompt: 'What do you do today?',
      options: [
        { id: 'nothing', text: 'Nothing, it was not our system', verdict: 'weak', feedback: 'Attackers will try exactly these passwords at our login page. That is credential stuffing.' },
        { id: 'all', text: 'All 900 employees must change their password today', verdict: 'workable', feedback: 'It covers the 61, but it disturbs 839 others and floods the help desk. The next warning will be taken less seriously.' },
        { id: 'target', text: 'Reset the 61 accounts, explain why, and check recent sign-ins for these accounts', verdict: 'strong', feedback: 'It fits the risk. And you look back as well, because the list may have been around for some time.' },
        { id: 'email', text: 'Send an email to all: please use good passwords', verdict: 'weak', feedback: 'It changes nothing about the 61 passwords that are public now.' },
      ],
    },
  ],
  review: [
    {
      id: 'reuse', prompt: 'Which attack fails when every account has its own password?',
      options: [
        { id: 'stuff', correct: true, text: 'Credential stuffing' },
        { id: 'phish', correct: false, text: 'Phishing' },
        { id: 'spray', correct: false, text: 'Password spraying' },
      ],
      explain: 'Stuffing tries passwords stolen elsewhere. Without reuse, they are worthless here.',
    },
    {
      id: 'change', prompt: 'When should people have to change their password?',
      options: [
        { id: 'ninety', correct: false, text: 'Every 90 days' },
        { id: 'signs', correct: true, text: 'When there are signs that it was stolen' },
        { id: 'never', correct: false, text: 'Never' },
      ],
      explain: 'Regular changes lead to simple patterns. NIST asks for a change only when there is evidence of theft.',
    },
  ],
  takeaways: [
    'Length and chance beat symbols and forced changes.',
    'Servers must store passwords with a slow hash and a salt, never as plain text.',
    'One password per account. A password manager makes that possible.',
  ],
  sources: ['nist-63b', 'owasp-passwords', 'attack-spraying'],
  practice: [
    { label: 'OWASP: Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html' },
    { label: 'PortSwigger: Authentication vulnerabilities', url: 'https://portswigger.net/web-security/authentication' },
  ],
}
