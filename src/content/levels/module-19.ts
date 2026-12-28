import type { Level } from '../../engine/types'

export const module19: Level[] = [
  {
    id: '19.1',
    moduleId: 19,
    title: 'Someone Else’s Computer',
    summary: 'The cloud provider takes care of security. But of which part?',
    minutes: 11,
    requires: ['5.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Moving day',
        intro: [
          { kind: 'p', text: 'Torvane Works is moving part of its systems to the cloud: computers and storage in the data centres of a provider, rented by the hour.' },
          { kind: 'log', title: 'meeting notes', lines: ['“Then security is their job from now on, right?”', '(general nodding)'] },
          { kind: 'p', text: 'This nodding is one of the most expensive misunderstandings in IT. Both sides have a part to do. It is called [[shared-responsibility|shared responsibility]].' },
        ],
      },
      {
        id: 'who', type: 'sim', phase: 'attack', title: 'Whose job is it?',
        intro: [{ kind: 'p', text: 'You rent virtual computers, and in addition a finished email service.' }],
        sim: {
          kind: 'triage', label: 'Tasks',
          buckets: [{ id: 'provider', label: 'Provider' }, { id: 'us', label: 'Us' }],
          items: [
            { id: 'door', title: 'Guard the building of the data centre', facts: [{ label: 'where', value: 'at the provider' }], answer: 'provider', why: 'You do not even know the exact address, and that is fine.', nudge: 'Do you have a key to it?' },
            { id: 'disk', title: 'Replace broken disks', facts: [{ label: 'where', value: 'at the provider' }], answer: 'provider', why: 'The hardware is always their job.', nudge: 'Whose hardware is it?' },
            { id: 'os', title: 'Updates on the rented virtual computer', facts: [{ label: 'rented', value: 'a computer, empty' }], answer: 'us', why: 'You rented an empty computer. What you install on it, you also have to maintain. With a finished service, the provider would do it.', nudge: 'Who installed the system?' },
            { id: 'mailpatch', title: 'Updates of the finished email service', facts: [{ label: 'rented', value: 'a ready service' }], answer: 'provider', why: 'The more finished the service, the more the provider does.', nudge: 'Can you update it at all?' },
            { id: 'accounts', title: 'Who may read which mailbox?', facts: [{ label: 'rented', value: 'a ready service' }], answer: 'us', why: 'Accounts, rights and data always stay with you, in every model. The provider cannot know who in your company may see what.', nudge: 'Can the provider know this?' },
          ],
        },
      },
      {
        id: 'models', type: 'match', phase: 'understand', title: 'Three kinds of rent',
        prompt: 'Match the model to the comparison with a flat.',
        pairs: [
          { id: 'iaas', left: 'IaaS: rented computers and networks', right: 'An empty flat, you bring everything with you', why: 'Most freedom, most work.' },
          { id: 'paas', left: 'PaaS: a platform for your own programs', right: 'A flat with a fitted kitchen, you cook', why: 'The provider maintains the system, you are responsible for your program.' },
          { id: 'saas', left: 'SaaS: finished programs in the browser', right: 'A hotel, you bring only your suitcase', why: 'But you have to lock your room yourself: accounts and data stay your job.' },
        ],
      },
      {
        id: 'public', type: 'choice', phase: 'understand', title: 'The storage that anyone could read',
        intro: [{ kind: 'p', text: 'A colleague puts 4,000 scanned contracts into a cloud storage folder and sets it to “public”, because a partner could not open it. A week later, a journalist calls.' }],
        prompt: 'Who made the mistake?',
        options: [
          { id: 'provider', text: 'The provider, they should have protected the data', correct: false, feedback: 'The storage did what it was told. Many providers now block public folders at first, and somebody had to switch that off.' },
          { id: 'us', text: 'We did: rights are our part, and nothing stopped or noticed the change', correct: true, feedback: 'Not only the colleague. A rule that forbids public folders, or an alarm, would have caught it. A [[misconfiguration|misconfiguration]] is a problem of the system, not only of a person.' },
          { id: 'partner', text: 'The partner, they should have asked differently', correct: false, feedback: 'They only had a problem. The solution was ours.' },
        ],
      },
      {
        id: 'rules', type: 'sim', phase: 'defend', title: 'Set the rights',
        intro: [{ kind: 'p', text: 'Set the rules for the folder with the contracts.' }],
        sim: {
          kind: 'rule-lab', label: 'cloud storage: contracts',
          rules: [
            { id: 'public', label: 'Everyone on the internet may read', code: 'allow read: *', allows: ['legal', 'partner', 'stranger', 'intern'] },
            { id: 'company', label: 'Everyone in the company may read', code: 'allow read: all-staff', allows: ['legal', 'intern'] },
            { id: 'legal', label: 'The legal department may read and write', code: 'allow read, write: group legal', allows: ['legal'] },
            { id: 'link', label: 'A partner may open one single file for 7 days, after signing in', code: 'allow read: file 0815, partner account, 7 days', allows: ['partner'] },
          ],
          start: ['public'],
          cases: [
            { id: 'legal', who: 'The legal department opens a contract', wanted: true, why: 'The legal department cannot work.' },
            { id: 'partner', who: 'The partner opens their own contract', wanted: true, why: 'The partner still cannot open the file, and somebody will soon look for a shortcut again.' },
            { id: 'stranger', who: 'A stranger opens the folder', wanted: false, why: 'The whole world can still read everything.' },
            { id: 'intern', who: 'An intern in marketing reads contracts', wanted: false, why: 'Colleagues without a reason can read everything.' },
          ],
          explain: 'The partner gets exactly one file, for one week. The original problem is solved as well, and that is important: open doors appear where the right way is missing.',
        },
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Never again',
        intro: [{ kind: 'p', text: 'Management asks: “How do we make sure this does not happen again?” There are 60 people who use the cloud, and new folders appear every day.' }],
        prompt: 'What do you recommend?',
        options: [
          { id: 'back', text: 'Leave the cloud', verdict: 'weak', feedback: 'The same mistake is possible on your own server. And moving back takes a year.' },
          { id: 'mail', text: 'Send an email to all 60: “Please pay attention”', verdict: 'weak', feedback: 'It works for two weeks. Then the next partner cannot open a file.' },
          { id: 'guard', text: 'Block public folders centrally for the entire company, allow exceptions on request, check daily for deviations, and offer an easy way to share files with partners', verdict: 'strong', feedback: 'The safe way becomes the normal one, and nobody has to remember anything. Such boundaries are called guardrails.' },
          { id: 'one', text: 'Only one person may create folders', verdict: 'workable', feedback: 'Controlled, but this person becomes a bottleneck, and people will use private storage instead.' },
        ],
      },
    ],
    review: [
      {
        id: 'always', prompt: 'What always remains the job of the customer in the cloud?',
        options: [
          { id: 'disks', correct: false, text: 'Replacing broken disks' },
          { id: 'data', correct: true, text: 'Accounts, rights and their own data' },
          { id: 'building', correct: false, text: 'Guarding the building' },
        ],
        explain: 'The provider cannot know who in your company may see what.',
      },
      {
        id: 'guard', prompt: 'What helps best against folders that are public by mistake?',
        options: [
          { id: 'rule', correct: true, text: 'A central rule that blocks public folders' },
          { id: 'email', correct: false, text: 'An email reminding everybody' },
          { id: 'name', correct: false, text: 'Harmless names for the folders' },
        ],
        explain: 'Good settings do not depend on nobody ever making a mistake.',
      },
    ],
    takeaways: [
      'The provider protects the cloud. You protect what you put into it.',
      'Accounts, rights and data are always your part.',
      'Make the safe way the normal one, instead of relying on attention.',
    ],
    sources: ['shared-ms', 'shared-aws', 'nist-cloud', 'aws-public', 'owasp-a02'],
    practice: [{ label: 'Microsoft: Shared responsibility in the cloud', url: 'https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility' }],
  },
  {
    id: '19.2',
    moduleId: 19,
    title: 'Boxes in Boxes',
    summary: 'Programs now travel in containers. Check what is inside before you let them in.',
    minutes: 11,
    requires: ['19.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'It runs on my computer',
        intro: [
          { kind: 'p', text: 'A [[container|container]] packs a program together with everything it needs. It then runs the same way everywhere, on a laptop or in the cloud. It is made from an image, a kind of frozen template.' },
          { kind: 'p', text: 'Unlike a complete virtual computer, containers on the same machine share the core of its operating system. That makes them light and quick, but the walls between them thinner.' },
        ],
      },
      {
        id: 'image', type: 'sim', phase: 'attack', title: 'Look into the box',
        intro: [{ kind: 'p', text: 'The team wants to use this image for the supplier portal.' }],
        sim: {
          kind: 'terminal', host: 'image check',
          commands: [
            { id: 'origin', command: 'image --origin', output: ['base image   "fast-web-server"', 'published by "user8841", not verified', 'last update  26 months ago'] },
            { id: 'user', command: 'image --runs-as', output: ['root'] },
            { id: 'content', command: 'image --content', output: ['web server', 'program of the portal', 'compiler, network tools, mail server', 'file ".env" with database password'] },
            { id: 'size', command: 'image --size', output: ['1.9 GB'] },
          ],
          goals: [
            { id: 'from', text: 'Find out what the image is based on.', command: 'origin', explain: 'On the work of a stranger who has not touched it for over two years. Better: an official, maintained base image.' },
            { id: 'inside', text: 'Find out what it contains that does not belong there.', command: 'content', explain: 'A password that everybody who has the image can read, and tools the portal does not need, but an intruder would be happy about.' },
            { id: 'as', text: 'Find out with which rights it runs.', command: 'user', explain: 'As [[root|root]]. If somebody takes over the program, they have all the rights inside the container, and it is easier to break out of it.' },
          ],
        },
      },
      {
        id: 'better', type: 'match', phase: 'understand', title: 'A better box',
        prompt: 'Match each problem to its solution.',
        pairs: [
          { id: 'base', left: 'Old base from an unknown source', right: 'Small, maintained base, rebuilt every week', why: 'You do not repair containers, you replace them with new ones.' },
          { id: 'secret', left: 'Password in the image', right: 'Hand it over at the start, from protected storage', why: 'And change the old one, because the image has already been copied.' },
          { id: 'tools', left: 'Tools nobody needs', right: 'Leave them out', why: 'What is not there cannot be misused and does not need updates.' },
          { id: 'root', left: 'Runs as root', right: 'A user of its own with few rights', why: 'One line in the building plan.' },
        ],
      },
      {
        id: 'cattle', type: 'choice', phase: 'understand', title: 'A repair at night',
        intro: [{ kind: 'p', text: 'Jonas has repaired a flaw directly in the running container last night. In the morning, it was restarted automatically, and the flaw was back.' }],
        prompt: 'Why?',
        options: [
          { id: 'attack', text: 'An attacker undid the repair', correct: false, feedback: 'Possible, but there is a much simpler explanation.' },
          { id: 'image', text: 'A new container is created from the image, and the image still contains the flaw', correct: true, feedback: 'So changes belong in the building plan, not in the running container. The advantage: each change can be seen and checked by a second person.' },
          { id: 'bug', text: 'The container system is faulty', correct: false, feedback: 'It does exactly what it is supposed to do.' },
        ],
      },
      {
        id: 'findings', type: 'sim', phase: 'defend', title: 'Settings of the platform',
        intro: [{ kind: 'p', text: 'Many containers are managed by a platform such as Kubernetes. You check its settings.' }],
        sim: {
          kind: 'triage', label: 'Settings',
          buckets: [{ id: 'fix', label: 'Change now' }, { id: 'ok', label: 'Good as it is' }],
          items: [
            { id: 'dash', title: 'The control panel is open to the internet', facts: [{ label: 'sign-in', value: 'password, no second factor' }], answer: 'fix', why: 'Whoever controls the panel controls all containers. It belongs behind the VPN.', nudge: 'Who needs to reach this?' },
            { id: 'talk', title: 'Every container may talk to every other one', facts: [{ label: 'number', value: '64 containers of 9 teams' }], answer: 'fix', why: 'A flat network again, this time in small. Allow only the connections that are needed.', nudge: 'You know this from the network with the ransomware.' },
            { id: 'limit', title: 'Each container has a limit for computing power and memory', facts: [{ label: 'effect', value: 'one cannot slow down the others' }], answer: 'ok', why: 'Protects availability, and also limits the damage if somebody misuses one for their own calculations.', nudge: 'What happens without this limit?' },
            { id: 'signed', title: 'Only checked images from our own collection start', facts: [{ label: 'check', value: 'signature and known flaws' }], answer: 'ok', why: 'With this rule, the box of “user8841” would never have started.', nudge: 'Would the image from the beginning have been allowed?' },
          ],
        },
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: '64 containers, 1,100 findings',
        intro: [{ kind: 'p', text: 'The first automatic check of all images reports 1,100 known flaws. 9 teams are affected, some are annoyed. Four base images are behind 900 of the findings.' }],
        prompt: 'How do you proceed?',
        options: [
          { id: 'block', text: 'From tomorrow, block every image with a finding', verdict: 'weak', feedback: 'Tomorrow, practically nothing would start any more.' },
          { id: 'base', text: 'Renew the four base images centrally and rebuild everything. After that, block only new images with serious, repairable flaws, with two months’ notice', verdict: 'strong', feedback: 'Four repairs solve 900 findings. The rule then applies to new things and comes with an announcement, so the teams go along with it.' },
          { id: 'list', text: 'Send each team its list', verdict: 'workable', feedback: 'Everybody knows, but nine teams solve the same four problems nine times. Or not at all.' },
          { id: 'ignore', text: 'Ignore it, containers are isolated after all', verdict: 'weak', feedback: 'The walls are thinner than many believe, and the program itself can be attacked in any case.' },
        ],
      },
    ],
    review: [
      {
        id: 'repair', prompt: 'How do you repair a flaw in a container properly?',
        options: [
          { id: 'inside', correct: false, text: 'Directly in the running container' },
          { id: 'rebuild', correct: true, text: 'Change the building plan and start a newly built container' },
          { id: 'restart', correct: false, text: 'By restarting it' },
        ],
        explain: 'Changes in the running container disappear at the next start.',
      },
      {
        id: 'less', prompt: 'Why should an image contain as little as possible?',
        options: [
          { id: 'attack', correct: true, text: 'What is not there cannot be misused and needs no updates' },
          { id: 'look', correct: false, text: 'It looks tidier' },
          { id: 'licence', correct: false, text: 'Because every tool costs money' },
        ],
        explain: 'Less content means a smaller attack surface and shorter lists of flaws.',
      },
    ],
    takeaways: [
      'Know what is in the box and where it comes from.',
      'Do not repair containers, rebuild them.',
      'Many findings, few causes: begin with the shared base.',
    ],
    sources: ['nist-container', 'k8s-security', 'owasp-secrets', 'nist-40'],
    practice: [{ label: 'Kubernetes: Security documentation', url: 'https://kubernetes.io/docs/concepts/security/' }],
  },
  {
    id: '19.3',
    moduleId: 19,
    boss: true,
    title: 'The 41,000 Euro Weekend',
    summary: 'The cloud bill explodes. Somebody is using your account, and the meter is running.',
    minutes: 12,
    requires: ['19.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Monday, 08:10',
        intro: [
          { kind: 'log', title: 'email from the cloud provider', lines: ['Your costs this month:  41,380 euros', 'Usual costs:             2,900 euros', 'Current costs per hour:    610 euros'] },
          { kind: 'p', text: 'While you are reading this, another ten euros are being added every minute.' },
        ],
      },
      {
        id: 'trace', type: 'sim', phase: 'attack', title: 'Where does the money go?',
        sim: {
          kind: 'terminal', host: 'cloud account, activity log',
          commands: [
            { id: 'cost', command: 'costs --by-region', output: ['Europe           9 euros per hour, as usual', 'other regions  601 euros per hour, 220 large computers'] },
            { id: 'who', command: 'activity --created-computers', output: ['Fri 23:14 to Sat 01:20   220 computers', 'by key "build-server-2023"'] },
            { id: 'key', command: 'keys --show build-server-2023', output: ['rights      administrator, everything', 'created     March 2023, no end date', 'found in    public code collection, since Friday 22:50'] },
            { id: 'data', command: 'activity --key build-server-2023 --read-data', output: ['Sat 02:05  storage "customer-exports" listed', 'Sat 02:06  3 files downloaded'] },
            { id: 'news', command: 'provider-news', output: ['new colours for the user interface'] },
          ],
          goals: [
            { id: 'where', text: 'Find out what is causing the costs.', command: 'cost', explain: '220 large computers in regions you never use. Typical for people who calculate at the expense of others, often for cryptocurrency.' },
            { id: 'by', text: 'Find out who created them.', command: 'who', explain: 'Not a person, but a key for the build server. Such keys have no second factor.' },
            { id: 'how', text: 'How did strangers get the key?', command: 'key', explain: 'It was published by accident together with some code, on Friday at 22:50. 24 minutes later, the first computer was running. Programs search public code for such keys around the clock.' },
            { id: 'more', text: 'Check whether it was only about money.', command: 'data', explain: 'Three files with customer data. The bill is the loud part, this is the serious one.' },
          ],
        },
        hints: ['Costs, author, origin, and then the question everybody forgets.'],
      },
      {
        id: 'stop', type: 'order', phase: 'understand', title: 'Stop the meter',
        prompt: 'Put your next steps in order.',
        items: [
          { id: 'key', text: 'Block the key', why: 'As long as it works, they create new computers faster than you can delete them.' },
          { id: 'others', text: 'Look for other keys and accounts they have created', why: 'With administrator rights, they could have made themselves a second entrance.' },
          { id: 'stopvm', text: 'Stop the 220 computers and save the log', why: 'Stopping ends most of the costs, and the traces stay. Delete later.' },
          { id: 'provider', text: 'Inform the provider', why: 'They know such cases and sometimes accommodate you on the bill. There is no right to it.' },
          { id: 'data', text: 'Bring in data protection because of the three files', why: 'The clock has been running since you know about it. In practice, call them while the others are working on the rest.' },
        ],
        hints: ['What allows them to simply start again?'],
      },
      {
        id: 'rights', type: 'sim', phase: 'defend', title: 'A smaller key',
        intro: [{ kind: 'p', text: 'The build server needs access again. This time, only as much as necessary.' }],
        sim: {
          kind: 'rule-lab', label: 'rights of the build server',
          rules: [
            { id: 'admin', label: 'Administrator', code: 'allow *', allows: ['upload', 'big', 'region', 'read'] },
            { id: 'upload', label: 'Upload new versions of the portal', code: 'allow write: portal-releases', allows: ['upload'] },
            { id: 'compute', label: 'Create computers', code: 'allow create: computers, any region', allows: ['big', 'region'] },
            { id: 'storage', label: 'Read all storage', code: 'allow read: storage/*', allows: ['read'] },
          ],
          start: ['admin'],
          cases: [
            { id: 'upload', who: 'The build server uploads a new version', wanted: true, why: 'The build server can no longer do its job.' },
            { id: 'big', who: 'It creates 220 large computers', wanted: false, why: 'It can still create computers.' },
            { id: 'region', who: 'It uses regions you never use', wanted: false, why: 'It can still work in foreign regions.' },
            { id: 'read', who: 'It reads customer data', wanted: false, why: 'It can still read customer data.' },
          ],
          explain: 'One single right is enough. With it, the lost key would have been annoying, but the weekend would have cost nothing. Better still are short-lived keys that expire after an hour by themselves.',
        },
      },
      {
        id: 'early', type: 'match', phase: 'defend', title: 'How would you have noticed it earlier?',
        prompt: 'Match each measure to the moment at which it would have helped.',
        pairs: [
          { id: 'scan', left: 'Check for secrets before publishing code', right: 'Friday, 22:50: the key would never have got out', why: 'The earliest and cheapest moment.' },
          { id: 'region', left: 'Block regions nobody uses', right: 'Friday, 23:14: the first computer would not have started', why: 'A guardrail that costs nothing.' },
          { id: 'budget', left: 'Alarm at twice the usual costs', right: 'Saturday, early morning: the bill would have stayed small', why: 'Only if somebody gets the message at the weekend as well.' },
          { id: 'expire', left: 'Keys with an end date', right: 'Long before: the key from 2023 would have been worthless', why: 'What nobody renews disappears by itself.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Who pays?',
        intro: [{ kind: 'p', text: 'A trainee published the code, for a school project. They are sitting in front of you, white as a sheet. The managing director wants to know who is to blame. The key was two years old, had all rights, and nobody was responsible for it.' }],
        prompt: 'What do you say?',
        options: [
          { id: 'name', text: 'Name the trainee, that is the truth', verdict: 'weak', feedback: 'It is only the last link in the chain. And from tomorrow, nobody will report their mistakes to you.' },
          { id: 'hide', text: 'Say that you cannot find out', verdict: 'weak', feedback: 'Well meant, but untrue. If it comes out, they will not believe you about the rest either.' },
          { id: 'system', text: 'Explain the chain: a key with all rights, no end date, no alarm, no check before publishing. Anyone could have made the last mistake. Bring four measures with dates, and involve the trainee in the first', verdict: 'strong', feedback: 'True, and it leads to improvement. The trainee will never publish a key again and will tell everybody about it. You could not buy better training for 41,000 euros.' },
          { id: 'training', text: 'Order a training course for all trainees', verdict: 'workable', feedback: 'Useful, but the next key will be published by someone with 20 years of experience.' },
        ],
      },
    ],
    review: [
      {
        id: 'first', prompt: 'A stolen cloud key is being misused. What comes first?',
        options: [
          { id: 'block', correct: true, text: 'Block the key' },
          { id: 'delete', correct: false, text: 'Delete the foreign computers' },
          { id: 'pay', correct: false, text: 'Pay the bill' },
        ],
        explain: 'As long as the key works, they simply create new ones.',
      },
      {
        id: 'rights', prompt: 'What would have limited the damage most?',
        options: [
          { id: 'long', correct: false, text: 'A longer key' },
          { id: 'few', correct: true, text: 'A key with only the rights it needs' },
          { id: 'name', correct: false, text: 'A less obvious name for the key' },
        ],
        explain: 'A build server that may only upload cannot create 220 computers, no matter who holds the key.',
      },
    ],
    takeaways: [
      'Published keys are found within minutes. Block first, then clean up.',
      'Behind a loud damage there can be a quiet one. Always ask about the data as well.',
      'Look for the chain of causes, not for the last person in it.',
    ],
    sources: ['attack-cloud', 'shared-ms', 'owasp-secrets', 'gdpr', 'nist-61'],
    practice: [{ label: 'OWASP Secrets Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html' }],
  },
]
