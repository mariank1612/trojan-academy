import type { Level } from '../../engine/types'

export const module18: Level[] = [
  {
    id: '18.1',
    moduleId: 18,
    title: 'Think Before You Build',
    summary: 'A new portal exists only as a drawing. This is the cheapest moment to find its flaws.',
    minutes: 11,
    requires: ['8.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Boxes and arrows',
        intro: [
          { kind: 'p', text: 'The developers are planning a portal where suppliers upload invoices. There is no line of code yet, only a drawing. Changing an arrow today costs a minute. Changing it after the release costs weeks.' },
          { kind: 'code', title: 'the drawing', lines: ['supplier -> website -> file storage', '                    -> database -> accounting', '                                -> payment'] },
          { kind: 'p', text: 'A [[threat-model|threat model]] answers four questions: What are we building? What can go wrong? What do we do about it? Did we do a good job?' },
        ],
      },
      {
        id: 'stride', type: 'match', phase: 'attack', title: 'Six ways to go wrong',
        intro: [{ kind: 'p', text: '[[stride|STRIDE]] is a memory aid by Microsoft. Each letter stands for a kind of threat. You go through the drawing with it.' }],
        prompt: 'Match each letter to an example from the portal.',
        pairs: [
          { id: 's', left: 'Spoofing: pretending to be someone else', right: 'A stranger signs in as our supplier', why: 'The remedy is strong [[authentication|authentication]].' },
          { id: 't', left: 'Tampering: changing data', right: 'Someone changes the amount after the approval', why: 'Protect integrity: who may change what, and until when?' },
          { id: 'r', left: 'Repudiation: denying an action', right: '“I never uploaded this invoice”', why: 'Without a log, it is one word against another.' },
          { id: 'i', left: 'Information disclosure: revealing data', right: 'Supplier A sees the prices of supplier B', why: 'A question of [[authorization|authorization]] on the server.' },
          { id: 'd', left: 'Denial of service: blocking the service', right: 'Someone uploads a thousand gigabytes', why: 'Set limits for size and number.' },
          { id: 'e', left: 'Elevation of privilege: gaining rights', right: 'A supplier can suddenly approve invoices', why: 'Check rights for each action, not only at the sign-in.' },
        ],
      },
      {
        id: 'border', type: 'choice', phase: 'understand', title: 'Where do you look first?',
        intro: [{ kind: 'p', text: 'You cannot examine every arrow equally closely.' }],
        prompt: 'Which arrows deserve the most attention?',
        options: [
          { id: 'long', text: 'The longest ones', correct: false, feedback: 'The drawing could look different tomorrow.' },
          { id: 'trust', text: 'Those that cross a border of trust, such as from the supplier to our website', correct: true, feedback: 'Wherever data comes from someone you do not control, it has to be checked. The second one is the arrow to the payment, because the damage is largest there.' },
          { id: 'new', text: 'Those with the newest technology', correct: false, feedback: 'New technology deserves attention, but a border of trust is the better guide.' },
        ],
      },
      {
        id: 'answers', type: 'sim', phase: 'defend', title: 'What do we do about it?',
        intro: [{ kind: 'p', text: 'The team has collected ideas. Which ones belong in the first version?' }],
        sim: {
          kind: 'triage', label: 'Ideas',
          buckets: [{ id: 'first', label: 'In the first version' }, { id: 'later', label: 'Later, with a date' }, { id: 'no', label: 'Does not help' }],
          items: [
            { id: 'own', title: 'The server checks whether an invoice belongs to the supplier', facts: [{ label: 'effort', value: 'small, if planned from the start' }, { label: 'against', value: 'foreign prices visible' }], answer: 'first', why: 'Without it, the portal must not go online. And building it in later is expensive.', nudge: 'Could the portal go online without this?' },
            { id: 'two', title: 'Changed bank details are approved by a second person', facts: [{ label: 'effort', value: 'one screen' }, { label: 'against', value: 'redirected payments' }], answer: 'first', why: 'The biggest possible damage, and a cheap obstacle.', nudge: 'How much money could be lost?' },
            { id: 'dash', title: 'A chart with unusual uploads', facts: [{ label: 'effort', value: 'three weeks' }, { label: 'against', value: 'noticing misuse earlier' }], answer: 'later', why: 'Useful, once there is normal use to compare with. The log itself has to exist from the start.', nudge: 'Do you already know what is usual?' },
            { id: 'hide', title: 'A long, secret web address for the portal', facts: [{ label: 'effort', value: 'none' }, { label: 'against', value: '“nobody will find it”' }], answer: 'no', why: 'The address is in every email to 200 suppliers. A secret known by 200 companies is none.', nudge: 'How many people know the address?' },
          ],
        },
      },
      {
        id: 'story', type: 'choice', phase: 'defend', title: 'Make it checkable',
        prompt: 'How do you write the requirement so that developers can build and test it?',
        options: [
          { id: 'vague', text: '“The portal must be secure.”', correct: false, feedback: 'Nobody can test this. When would you be finished?' },
          { id: 'clear', text: '“If supplier A opens an invoice of supplier B, the server refuses, and the attempt is logged.”', correct: true, feedback: 'One case, one expected result. It can become an automatic test that runs with every change.' },
          { id: 'tool', text: '“Use product X for security.”', correct: false, feedback: 'That is a purchase, not a requirement. What is it supposed to achieve?' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'No time for drawings',
        intro: [{ kind: 'p', text: 'The project leader says: “We are late already. We will do security at the end, with a penetration test.” The release is in ten weeks.' }],
        prompt: 'What do you suggest?',
        options: [
          { id: 'end', text: 'Fine, the test at the end will find everything', verdict: 'weak', feedback: 'It finds flaws when nobody has time to repair them. And a wrong basic idea can hardly be repaired in the last week.' },
          { id: 'short', text: 'Ninety minutes with the drawing this week, the five most important points go into the normal task list. The test at the end stays', verdict: 'strong', feedback: 'Little time, early, and the results land where the team works anyway. The test then checks the details instead of the basic idea.' },
          { id: 'full', text: 'Stop the project until there is a complete analysis', verdict: 'weak', feedback: 'It costs weeks and all goodwill. The most important points come out in the first ninety minutes.' },
          { id: 'alone', text: 'Do the analysis alone and send the team a list', verdict: 'workable', feedback: 'Better than nothing. But the developers know things that are not in the drawing, and they learn nothing from a list.' },
        ],
      },
    ],
    review: [
      {
        id: 'when', prompt: 'When is the cheapest moment to find a design flaw?',
        options: [
          { id: 'before', correct: true, text: 'Before the first line of code' },
          { id: 'test', correct: false, text: 'During the final test' },
          { id: 'after', correct: false, text: 'After the release, when users report it' },
        ],
        explain: 'An arrow on a drawing is changed in a minute.',
      },
      {
        id: 'trust', prompt: 'What is a border of trust?',
        options: [
          { id: 'wall', correct: false, text: 'The wall around the data centre' },
          { id: 'cross', correct: true, text: 'A place where data comes from someone you do not control' },
          { id: 'contract', correct: false, text: 'A paragraph in the contract' },
        ],
        explain: 'Everything that crosses it has to be checked.',
      },
    ],
    takeaways: [
      'Four questions: what are we building, what can go wrong, what do we do, was it good?',
      'Look first where data crosses a border of trust, and where the damage would be largest.',
      'Write requirements so that a test can check them.',
    ],
    sources: ['stride', 'owasp-threat', 'nist-ssdf'],
    practice: [{ label: 'OWASP Threat Modeling Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html' }],
  },
  {
    id: '18.2',
    moduleId: 18,
    title: 'Ingredients',
    summary: 'Most of a program was written by strangers. Find out what is in yours.',
    minutes: 11,
    requires: ['18.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Who wrote this?',
        intro: [
          { kind: 'p', text: 'Developers do not write everything themselves. They use ready-made building blocks from the internet, called [[dependency|dependencies]]. Each one brings further ones with it.' },
          { kind: 'log', title: 'supplier portal', lines: ['written by us        6,000 lines', 'chosen by us        31 building blocks', 'came along with them  842 building blocks'] },
          { kind: 'p', text: 'This is normal and sensible. But it means that you trust hundreds of strangers. OWASP lists “Software Supply Chain Failures” as number 3 in the Top 10:2025.' },
        ],
      },
      {
        id: 'sbom', type: 'sim', phase: 'attack', title: 'Are we affected?',
        intro: [{ kind: 'p', text: 'A warning arrives: the building block “tiny-zip” contains a serious flaw up to version 2.3. (It is invented.) Luckily there is an [[sbom|SBOM]], a list of all ingredients.' }],
        sim: {
          kind: 'terminal', host: 'build server',
          commands: [
            { id: 'direct', command: 'dependencies --direct | find tiny-zip', output: ['no result'] },
            { id: 'all', command: 'sbom --search tiny-zip', output: ['supplier portal   tiny-zip 2.1   via "report-maker" via "pdf-tools"', 'service app       tiny-zip 2.4   via "photo-upload"'] },
            { id: 'used', command: 'where-used tiny-zip --in "supplier portal"', output: ['unpacks files that suppliers upload'] },
            { id: 'stars', command: 'popularity tiny-zip', output: ['2 million downloads per week'] },
          ],
          goals: [
            { id: 'where', text: 'Find out where tiny-zip is in your programs.', command: 'all', explain: 'In both. In the portal it came along with a building block of a building block. Nobody in the team had ever heard the name.' },
            { id: 'matter', text: 'The app already has a repaired version. Find out how important the flaw is in the portal.', command: 'used', explain: 'It unpacks files from outside. So strangers can reach the flaw. This is urgent.' },
          ],
        },
        hints: ['Searching only what you chose yourself is not enough.'],
      },
      {
        id: 'choose', type: 'sim', phase: 'attack', title: 'Would you use it?',
        intro: [{ kind: 'p', text: 'The team wants to add four new building blocks. Judge them like ingredients in a kitchen.' }],
        sim: {
          kind: 'triage', label: 'Building blocks',
          buckets: [{ id: 'yes', label: 'Use it' }, { id: 'no', label: 'Better not' }],
          items: [
            { id: 'date', title: 'calendar-kit', facts: [{ label: 'maintained by', value: '14 people' }, { label: 'last update', value: '3 weeks ago' }, { label: 'known flaws', value: 'none open, old ones repaired quickly' }], answer: 'yes', why: 'Several people, active, and flaws were repaired quickly. Old flaws are not a bad sign, unrepaired ones are.', nudge: 'What happens there when a flaw is found?' },
            { id: 'typo', title: 'calender-kit', facts: [{ label: 'maintained by', value: '1 account, 2 days old' }, { label: 'description', value: 'copied word for word from calendar-kit' }], answer: 'no', why: 'One letter is different. Somebody is waiting for typing mistakes. This is called typosquatting.', nudge: 'Read the name again, letter by letter.' },
            { id: 'old', title: 'csv-reader', facts: [{ label: 'maintained by', value: 'nobody, archived in 2019' }, { label: 'known flaws', value: '2, not repaired' }], answer: 'no', why: 'Nobody will ever repair it. Look for a maintained alternative.', nudge: 'Who would repair the next flaw?' },
            { id: 'left', title: 'add-two-numbers', facts: [{ label: 'content', value: '1 line' }, { label: 'brings along', value: '9 further building blocks' }], answer: 'no', why: 'Nine strangers for one line you can write yourself. The best dependency is sometimes none.', nudge: 'Do you need help with this?' },
          ],
        },
      },
      {
        id: 'chain', type: 'match', phase: 'understand', title: 'Protect the whole chain',
        intro: [{ kind: 'p', text: 'Between the keyboard of a developer and the customer there are many stations. The automatic assembly line in between is called a [[pipeline|pipeline]].' }],
        prompt: 'Match the station to its protection.',
        pairs: [
          { id: 'code', left: 'Someone changes the code', right: 'A second person looks at every change', why: 'It finds mistakes and makes secret changes harder.' },
          { id: 'dep', left: 'A building block gets a new version', right: 'Fixed versions, and updates only after a check', why: 'Otherwise a manipulated version lands in your program overnight.' },
          { id: 'build', left: 'The program is put together', right: 'Only on the build server, never on a private laptop', why: 'And the server records what it built from which source. This record is called provenance.' },
          { id: 'ship', left: 'The customer downloads the update', right: 'A [[digital-signature|digital signature]] that is checked', why: 'So the customer notices if something was exchanged on the way.' },
        ],
      },
      {
        id: 'secret', type: 'order', phase: 'defend', title: 'A password in the code',
        intro: [{ kind: 'p', text: 'While looking around, you find the database password in the source code. It was added eight months ago. 25 people have access to the code.' }],
        prompt: 'What do you do, in which order?',
        items: [
          { id: 'rotate', text: 'Change the password', why: 'From now on, the old one is worthless, no matter who has seen it.' },
          { id: 'logs', text: 'Check whether somebody has used the old one', why: 'Eight months are a long time.' },
          { id: 'remove', text: 'Take it out of the code and put it into protected storage for secrets', why: 'Deleting alone does not help: the history of the code remembers everything.' },
          { id: 'scan', text: 'Switch on an automatic check that finds secrets before they are saved', why: 'So that it does not happen again. Everybody makes this mistake once.' },
        ],
        hints: ['What makes the found password harmless at once?'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'tiny-zip has no update yet',
        intro: [{ kind: 'p', text: 'Back to the portal. The repaired tiny-zip 2.4 exists, but report-maker does not support it yet. Its developer, a volunteer, writes: “I will do it at the weekend, I hope.” 200 suppliers upload files every day.' }],
        prompt: 'What do you do?',
        options: [
          { id: 'wait', text: 'Wait for the weekend', verdict: 'weak', feedback: 'Four days with a reachable flaw, based on “I hope” from a person who owes you nothing.' },
          { id: 'block', text: 'Accept only PDF files for now and switch off the unpacking. Offer the developer help with the update, and install it when it is ready and tested', verdict: 'strong', feedback: 'The way to the flaw is closed today, and suppliers can still send invoices. And whoever uses free software may also help it.' },
          { id: 'off', text: 'Switch off the portal until it is repaired', verdict: 'workable', feedback: 'Safe, but invoices from 200 suppliers will come by email again, where fraudsters are waiting too.' },
          { id: 'press', text: 'Write to the developer that they are liable', verdict: 'weak', feedback: 'They are a volunteer and gave it away for free. You chose it, so you are responsible for your program.' },
        ],
      },
    ],
    review: [
      {
        id: 'sbom', prompt: 'What is an SBOM good for?',
        options: [
          { id: 'fast', correct: false, text: 'It makes programs faster' },
          { id: 'list', correct: true, text: 'You can see quickly whether a vulnerable building block is in your program' },
          { id: 'price', correct: false, text: 'It shows what the software cost' },
        ],
        explain: 'It is the list of ingredients of a program, including the ones that came along unnoticed.',
      },
      {
        id: 'secret', prompt: 'A password was found in the source code. What comes first?',
        options: [
          { id: 'change', correct: true, text: 'Change the password' },
          { id: 'delete', correct: false, text: 'Delete the line' },
          { id: 'ask', correct: false, text: 'Find out who wrote it' },
        ],
        explain: 'Deleted lines remain in the history. Only a new password makes the old one worthless.',
      },
    ],
    takeaways: [
      'You are responsible for your program, including the parts written by strangers.',
      'With a list of ingredients, “Are we affected?” takes minutes instead of days.',
      'A secret in the code is burnt. Change it first, then tidy up.',
    ],
    sources: ['owasp-a03', 'sbom', 'slsa', 'nist-ssdf', 'owasp-secrets'],
    practice: [{ label: 'OWASP Top 10:2025, A03 Software Supply Chain Failures', url: 'https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/' }],
  },
  {
    id: '18.3',
    moduleId: 18,
    boss: true,
    title: 'Release Day',
    summary: 'The portal goes live at 18:00. At 14:00, the automatic checks turn red.',
    minutes: 12,
    requires: ['18.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: '14:00',
        intro: [
          { kind: 'log', title: 'pipeline', lines: ['tests               passed', 'secret check        1 finding', 'building blocks     2 findings', 'code check          3 findings', 'release             BLOCKED'] },
          { kind: 'p', text: '200 suppliers have been invited for tomorrow morning. The project leader looks at you: “Can we just switch off the checks for today?”' },
        ],
      },
      {
        id: 'findings', type: 'sim', phase: 'attack', title: 'What stops the release?',
        sim: {
          kind: 'triage', label: 'Findings',
          buckets: [{ id: 'stop', label: 'Must be solved before 18:00' }, { id: 'week', label: 'This week' }, { id: 'false', label: 'False alarm, write down why' }],
          items: [
            { id: 'key', title: 'Secret found: key for the payment service', facts: [{ label: 'type', value: 'real key, live system' }, { label: 'visible to', value: '25 people and an external company' }], answer: 'stop', why: 'Money hangs on this key. Exchange it, no matter whether the release takes place.', nudge: 'What can be done with this key?' },
            { id: 'example', title: 'Secret found earlier: “password123” in a test', facts: [{ label: 'type', value: 'example data' }, { label: 'used in', value: 'automatic test only' }], answer: 'false', why: 'An invented value for a test. Mark it as an exception with a reason, so that nobody has to check it again.', nudge: 'Does it open anything?' },
            { id: 'access', title: 'Page “invoice details”: no check who is asking', facts: [{ label: 'reachable', value: 'for every signed-in supplier' }], answer: 'stop', why: 'Every supplier could read the prices of the others. That was point one of your threat model.', nudge: 'Do you remember the letter I in STRIDE?' },
            { id: 'lib', title: 'Building block with a flaw rated “high”', facts: [{ label: 'used for', value: 'colouring text in the developers’ tool' }, { label: 'in the finished portal', value: 'not included' }], answer: 'week', why: 'It never reaches a supplier. Update it calmly this week.', nudge: 'Is it even in the finished product?' },
          ],
        },
        hints: ['Ask for each: can a supplier or a stranger use it tomorrow?'],
      },
      {
        id: 'switch', type: 'choice', phase: 'understand', title: 'Just for today',
        prompt: 'What do you answer to “Can we switch off the checks?”',
        options: [
          { id: 'yes', text: 'Yes, but only today', correct: false, feedback: 'Then two real problems go online unseen. And next time it will be “only today” again.' },
          { id: 'no', text: 'No, all findings have to be solved first', correct: false, feedback: 'Not all of them. One is a false alarm, one can wait. Whoever treats everything the same loses the trust of the team.' },
          { id: 'two', text: 'No. But only two of the findings block us. Let us see whether we can solve them by 18:00', correct: true, feedback: 'The checks stay on, and the work gets manageable. This is what they are for: to start a conversation, not to end it.' },
        ],
      },
      {
        id: 'fix', type: 'sim', phase: 'defend', title: 'Repair the access',
        intro: [{ kind: 'p', text: 'The developers have a draft of the rules for the invoice page. Choose the right ones.' }],
        sim: {
          kind: 'rule-lab', label: 'who may open an invoice?',
          rules: [
            { id: 'login', label: 'Everybody who is signed in', code: 'allow if session.valid', allows: ['own', 'foreign', 'acc'] },
            { id: 'owner', label: 'The supplier who uploaded it', code: 'allow if invoice.supplier == session.supplier', allows: ['own'] },
            { id: 'acc', label: 'Accounting, read only', code: 'allow read if role == accounting', allows: ['acc'] },
            { id: 'accw', label: 'Accounting may also change amounts', code: 'allow write if role == accounting', allows: ['change'] },
            { id: 'link', label: 'Whoever has the link', code: 'allow if link.known', allows: ['own', 'foreign', 'anon'] },
          ],
          start: ['login'],
          cases: [
            { id: 'own', who: 'A supplier opens their own invoice', wanted: true, why: 'Suppliers cannot see their own invoices.' },
            { id: 'foreign', who: 'A supplier opens the invoice of a competitor', wanted: false, why: 'Competitors can see each other’s prices.' },
            { id: 'acc', who: 'Accounting reads an invoice', wanted: true, why: 'Accounting cannot work.' },
            { id: 'change', who: 'Accounting changes the amount of an uploaded invoice', wanted: false, why: 'Nobody should change an invoice after the upload. It has to be sent again.' },
            { id: 'anon', who: 'Someone with a forwarded link, not signed in', wanted: false, why: 'A forwarded email is enough to see an invoice.' },
          ],
          explain: 'Two rules are enough. Now each of the five cases becomes an automatic test, so that the next change cannot open the door again unnoticed.',
        },
      },
      {
        id: 'after', type: 'order', phase: 'defend', title: 'The last hour',
        prompt: '17:00. Both repairs are done. Put the steps in order.',
        items: [
          { id: 'review', text: 'A second person looks at both changes', why: 'Hurried repairs are the most dangerous ones.' },
          { id: 'run', text: 'Let all checks run again', why: 'Green because it is right, not because it was switched off.' },
          { id: 'back', text: 'Try the way back to the old version', why: 'If something goes wrong at 18:05, you want to have done it before.' },
          { id: 'small', text: 'Release it for 5 friendly suppliers', why: 'A small group finds mistakes with small damage.' },
          { id: 'all', text: 'Release it for all 200', why: 'If the night with the 5 was quiet.' },
        ],
        hints: ['First eyes, then machines, then few people, then all.'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: '17:50',
        intro: [{ kind: 'p', text: 'The access is repaired. But the new key for the payment service only comes tomorrow at 10:00, the provider is closed. Without it, the portal can do everything except start payments. The old key has already been blocked. The first payments are due in 14 days.' }],
        prompt: 'What do you suggest?',
        options: [
          { id: 'cancel', text: 'Postpone the release by a week', verdict: 'workable', feedback: 'Safe, but unnecessary: what is missing is not needed for 14 days.' },
          { id: 'old', text: 'Activate the old key again for one night', verdict: 'weak', feedback: 'You have just decided that it is burnt. And why, if nobody has to pay anything tonight?' },
          { id: 'without', text: 'Release it without payments, with a clear note for accounting. The payments follow with the new key and a test of their own', verdict: 'strong', feedback: 'You separate what is ready from what is not. The date holds, the risk stays outside. Release does not have to mean everything at once.' },
          { id: 'quiet', text: 'Release it and tell nobody that payments are missing', verdict: 'weak', feedback: 'It works for 14 days. Then accounting finds out at the worst possible moment.' },
        ],
      },
    ],
    review: [
      {
        id: 'red', prompt: 'An automatic check blocks a release. What is the best reaction?',
        options: [
          { id: 'off', correct: false, text: 'Switch it off for today' },
          { id: 'sort', correct: true, text: 'Sort the findings: what is dangerous, what can wait, what is a false alarm?' },
          { id: 'all', correct: false, text: 'Solve every single finding first' },
        ],
        explain: 'Not every finding is equally important. But the check has to stay on, or it will miss the next important one.',
      },
      {
        id: 'small', prompt: 'Why release something for a small group first?',
        options: [
          { id: 'damage', correct: true, text: 'Mistakes show up while the damage is still small' },
          { id: 'secret', correct: false, text: 'So that nobody hears about it' },
          { id: 'cheap', correct: false, text: 'Because it is cheaper for the group' },
        ],
        explain: 'And with a tested way back, even a mistake is only a short interruption.',
      },
    ],
    takeaways: [
      'Checks help only if someone sorts the findings with common sense.',
      'Turn each solved problem into an automatic test.',
      'Release in small steps, with a way back that has been tried.',
    ],
    sources: ['nist-ssdf', 'owasp-a03', 'owasp-authz', 'owasp-secrets', 'stride'],
    practice: [{ label: 'NIST SP 800-218: Secure Software Development Framework', url: 'https://csrc.nist.gov/pubs/sp/800/218/final' }],
  },
]
