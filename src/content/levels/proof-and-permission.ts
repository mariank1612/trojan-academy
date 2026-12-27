import type { Level } from '../../engine/types'

export const proofAndPermission: Level = {
  id: '5.2',
  moduleId: 5,
  title: 'Proof and Permission',
  summary: 'Which second factor really stops a fake login page? And who still holds keys they no longer need?',
  minutes: 12,
  requires: ['5.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: '43 messages at night',
      intro: [
        {
          kind: 'log', title: 'phone of an employee, 02:10 to 02:31',
          lines: [
            '02:10  Sign-in request. Approve?   [No]',
            '02:11  Sign-in request. Approve?   [No]',
            '02:11  Sign-in request. Approve?   [No]',
            '... 39 more ...',
            '02:31  Sign-in request. Approve?   [Yes]',
          ],
        },
        { kind: 'p', text: '“I just wanted to sleep,” says the employee. The attacker had the password and kept asking until the answer was yes. This is called [[mfa-fatigue|MFA fatigue]].' },
        { kind: 'p', text: '[[mfa|Multi-factor authentication]] combines different kinds of proof: something you know, something you have, something you are. It is a big step forward. But not every second factor is equally strong.' },
      ],
    },
    {
      id: 'relay', type: 'order', phase: 'attack', title: 'How to steal a login code',
      intro: [{ kind: 'p', text: 'You are the attacker. Your victim uses a password and a six-digit code from an app. You run a fake login page in the middle.' }],
      prompt: 'Put the steps in order.',
      items: [
        { id: 'lure', text: 'The victim follows a link to your fake page', why: 'It looks like the real one, only the name in the address bar differs.' },
        { id: 'password', text: 'The victim types the password. You pass it on to the real page', why: 'Your program does this automatically, within a second.' },
        { id: 'ask', text: 'The real page asks for a code. You show the same question', why: 'The victim expects it. Nothing seems wrong.' },
        { id: 'code', text: 'The victim types the code. You pass it on before it expires', why: 'The code is valid, whoever types it. The real page cannot tell the difference.' },
        { id: 'session', text: 'You keep the session', why: 'You are signed in as the victim. The [[session|session]] is worth more than the password now.' },
      ],
      hints: ['You are only a messenger between the victim and the real page.'],
    },
    {
      id: 'passkey', type: 'choice', phase: 'understand', title: 'A key that knows its lock',
      intro: [
        { kind: 'p', text: 'A [[passkey|passkey]] works differently. Your device creates a pair of keys for exactly one website. The secret one never leaves your device or your password manager. You unlock it with a finger, your face or a PIN.' },
        { kind: 'p', text: 'At sign-in, the browser checks the name of the website and only offers the key that belongs to it.' },
      ],
      prompt: 'Why does the trick with the fake page fail here?',
      options: [
        { id: 'faster', text: 'Because passkeys are faster than the attacker', correct: false, feedback: 'Speed plays no role. The attacker in the middle would simply have nothing to pass on.' },
        { id: 'name', text: 'Because the key belongs to the real name, and the fake page has another one', correct: true, feedback: 'This is called [[phishing-resistant|phishing-resistant]]. You cannot give the key away by mistake, not even if you are completely fooled.' },
        { id: 'biometric', text: 'Because the fake page cannot copy your fingerprint', correct: false, feedback: 'The finger only unlocks the key on your device. It is never sent, so nobody has to copy it.' },
      ],
    },
    {
      id: 'factors', type: 'match', phase: 'understand', title: 'How strong is it?',
      prompt: 'Match each login method to its weak point.',
      pairs: [
        { id: 'only', left: 'Password only', right: 'Whoever knows it is in', why: 'Leaked, guessed or phished: one step is enough.' },
        { id: 'sms', left: 'Code by text message', right: 'Can be phished, and the phone number can be taken over', why: 'Still much better than no second factor.' },
        { id: 'push', left: 'Tap “Approve” on the phone', right: 'People get tired and tap yes', why: 'It helps to type in a number shown on the login page, and to limit the number of requests.' },
        { id: 'pk', left: 'Passkey or security key', right: 'You need a safe way back if the device is lost', why: 'The method itself resists phishing. So attackers try the recovery instead, for example through the help desk.' },
      ],
    },
    {
      id: 'access', type: 'sim', phase: 'defend', title: 'Clear out the key box',
      intro: [
        { kind: 'p', text: 'A login proves who you are. What you may do is a separate question. In many companies a central [[directory-service|directory service]], such as Active Directory, stores all accounts and their groups.' },
        { kind: 'p', text: 'Rights pile up over the years. Check these accounts with [[least-privilege|least privilege]] in mind: only what the job needs.' },
      ],
      sim: {
        kind: 'triage',
        label: 'Accounts',
        buckets: [{ id: 'keep', label: 'Fine as it is' }, { id: 'reduce', label: 'Reduce rights' }, { id: 'close', label: 'Close account' }],
        items: [
          { id: 'ines', title: 'Ines, finance', facts: [{ label: 'rights', value: 'finance system, payments up to a limit' }, { label: 'last used', value: 'today' }, { label: 'job', value: 'accounts payable' }], answer: 'keep', why: 'The rights match the job, and there is a limit. Nothing to do.', nudge: 'Does she have anything she does not need?' },
          { id: 'jonas', title: 'Jonas, support', facts: [{ label: 'rights', value: 'support system, plus administrator of all servers' }, { label: 'reason', value: 'helped out during a migration in 2023' }, { label: 'last used as administrator', value: '2023' }], answer: 'reduce', why: 'He needs the support system, not the servers. If his password is stolen, the whole company is open. This is no judgement of Jonas.', nudge: 'He still works here. Does he still need everything?' },
          { id: 'trainee', title: 'P. Former, trainee', facts: [{ label: 'rights', value: 'design files, read only' }, { label: 'left the company', value: '7 months ago' }, { label: 'last used', value: '3 weeks ago' }], answer: 'close', why: 'Close it at once, and find out who signed in three weeks ago. That could be an incident.', nudge: 'Compare the two dates.' },
          { id: 'service', title: 'svc-scan, scanner software', facts: [{ label: 'type', value: 'account for a program, not a person' }, { label: 'rights', value: 'administrator of all servers' }, { label: 'needs', value: 'write access to one folder' }], answer: 'reduce', why: 'A [[service-account|service account]] has no human who notices strange sign-ins. Many have far too many rights, because that was quicker to set up.', nudge: 'What does the program really need?' },
          { id: 'admin', title: 'Mira, second account “mira-admin”', facts: [{ label: 'rights', value: 'administrator' }, { label: 'used for', value: 'maintenance only, never for email' }, { label: 'login', value: 'security key' }], answer: 'keep', why: 'A separate account for powerful tasks is good practice. An infected email then never meets administrator rights.', nudge: 'Two accounts for one person: waste or protection?' },
        ],
      },
      hints: ['Three questions: does this person still work here, does the job need this right, and when was it last used?'],
    },
    {
      id: 'zero', type: 'choice', phase: 'defend', title: 'Inside does not mean trusted',
      intro: [{ kind: 'p', text: 'In the past, companies built a wall around their network and trusted everything inside. [[zero-trust|Zero trust]] drops this idea.' }],
      prompt: 'What does zero trust mean in practice?',
      options: [
        { id: 'people', text: 'The company does not trust its employees', correct: false, feedback: 'The name is unlucky. It is about technology, not about suspicion.' },
        { id: 'product', text: 'You buy a zero trust product and switch it on', correct: false, feedback: 'Many advertise it that way. It is a way to plan, not a box.' },
        { id: 'each', text: 'Every access is checked, even if it comes from the company network', correct: true, feedback: 'Who is it, is the device in order, does this person need this? The location alone is no reason for trust.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'Where do you start?',
      intro: [{ kind: 'p', text: 'So far, everyone signs in with a password only. There is money for 100 security keys this quarter. The company has 900 employees.' }],
      prompt: 'What is your plan?',
      options: [
        { id: 'admins', text: 'Keys for administrators, finance and management first. An app with a number to type in for everyone else, now', verdict: 'strong', feedback: 'The strongest protection goes where the damage would be greatest, and nobody is left with a password only.' },
        { id: 'wait', text: 'Wait until there is money for 900 keys, so that it is fair', verdict: 'weak', feedback: 'Fair, but everyone stays equally unprotected. Attackers do not wait for the next budget.' },
        { id: 'sms', text: 'Text message codes for everyone, no keys', verdict: 'workable', feedback: 'Quick and much better than now. But administrators would still be open to phishing.' },
        { id: 'volunteer', text: 'Whoever is interested can have a key', verdict: 'weak', feedback: 'Then the careful people get even safer, and the important accounts stay as they are.' },
      ],
    },
  ],
  review: [
    {
      id: 'resist', prompt: 'Which login still protects you when you fall for a perfect fake page?',
      options: [
        { id: 'code', correct: false, text: 'Password and a code from an app' },
        { id: 'long', correct: false, text: 'A password with 30 characters' },
        { id: 'pk', correct: true, text: 'A passkey' },
      ],
      explain: 'A passkey is tied to the real name of the website. You can type a code or password anywhere, also on the wrong page.',
    },
    {
      id: 'leaver', prompt: 'An account of someone who left months ago was used last week. What is this?',
      options: [
        { id: 'incident', correct: true, text: 'A possible incident that must be checked' },
        { id: 'normal', correct: false, text: 'Normal, systems do that automatically' },
        { id: 'delete', correct: false, text: 'A reason to delete the account and forget it' },
      ],
      explain: 'Close the account, but also find out who used it and for what.',
    },
  ],
  takeaways: [
    'Any second factor is better than none. Only some of them resist phishing.',
    'Rights pile up. Check regularly who still needs what.',
    'Being inside the network is no proof of anything.',
  ],
  sources: ['nist-63b', 'owasp-mfa', 'attack-mfa', 'fido-passkeys', 'nist-zero-trust', 'ms-adds'],
  practice: [
    { label: 'FIDO Alliance: Passkeys', url: 'https://fidoalliance.org/passkeys/' },
    { label: 'TryHackMe: Active Directory Basics', url: 'https://tryhackme.com/room/winadbasics' },
  ],
}
