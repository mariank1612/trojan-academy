import type { Level } from '../../engine/types'

export const module14: Level[] = [
  {
    id: '14.1',
    moduleId: 14,
    title: 'The Gatekeeper',
    summary: 'Clean up a firewall that has said yes for ten years, without stopping the company.',
    minutes: 12,
    requires: ['1.3'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Ten years of yes',
        intro: [
          { kind: 'log', title: 'security team chat', lines: ['08:20  mira   The firewall has 412 rules.', '08:20  mira   Nobody knows what half of them are for.', '08:21  jonas  We only ever add rules. Deleting is scary.', '08:22  mira   Start with the web server. Today.'] },
          { kind: 'p', text: 'A [[firewall|firewall]] stands between networks and decides which connections may pass. It looks at things like the sender, the destination and the [[port|port]].' },
          { kind: 'p', text: 'The safe way to build one is [[deny-by-default|deny by default]]: everything is blocked, and each rule opens one door for a known reason.' },
        ],
      },
      {
        id: 'rules', type: 'sim', phase: 'attack', title: 'Who gets through?',
        intro: [{ kind: 'p', text: 'These are the rules in front of the web server and its database. Test them first. Then switch rules on and off until only the right people get through.' }],
        sim: {
          kind: 'rule-lab', label: 'firewall: web server and database',
          rules: [
            { id: 'any', label: 'Everyone may reach everything', code: 'allow any -> any, note: "temporary, 2017"', allows: ['customer', 'scanner', 'admin', 'stranger-admin', 'app-db'] },
            { id: 'web', label: 'The internet may open the website', code: 'allow any -> web:443', allows: ['customer'] },
            { id: 'ssh-any', label: 'Remote administration from anywhere', code: 'allow any -> web:22', allows: ['admin', 'stranger-admin'] },
            { id: 'ssh-vpn', label: 'Remote administration from the VPN', code: 'allow vpn -> web:22', allows: ['admin'] },
            { id: 'db', label: 'The web server may ask the database', code: 'allow web -> db:3306', allows: ['app-db'] },
          ],
          start: ['any'],
          cases: [
            { id: 'customer', who: 'A customer opens the website', wanted: true, why: 'Customers cannot open the website.' },
            { id: 'scanner', who: 'A stranger connects to the database', wanted: false, why: 'The database answers to strangers.' },
            { id: 'admin', who: 'Jonas maintains the server from home, over the VPN', wanted: true, why: 'Jonas cannot maintain the server.' },
            { id: 'stranger-admin', who: 'A stranger tries passwords on the remote administration', wanted: false, why: 'Strangers can try passwords on the administration.' },
            { id: 'app-db', who: 'The web server asks the database for an order', wanted: true, why: 'The website cannot load any orders.' },
          ],
          explain: 'Three narrow rules replace one wide one. Each has a reason you can say out loud. The “temporary” rule from 2017 had made the other four useless: a firewall is only as strict as its most generous rule.',
        },
        hints: ['One of the rules allows everything. What is left when it is off?', 'Two rules let Jonas in. Which of them also lets strangers in?'],
      },
      {
        id: 'words', type: 'match', phase: 'understand', title: 'The tools at the border',
        prompt: 'Match each tool to its job.',
        pairs: [
          { id: 'fw', left: 'Firewall', right: 'Decides which connections may pass', why: 'It does not judge if a permitted connection is used for something bad.' },
          { id: 'dmz', left: 'DMZ', right: 'A zone for servers that the internet may reach', why: 'If a server in the [[dmz|DMZ]] is hacked, the attacker is not yet in the internal network.' },
          { id: 'vpn', left: 'VPN', right: 'An encrypted tunnel into the company network', why: 'A [[vpn|VPN]] protects the way. It does not check whether the person at the other end is honest, so it needs a second factor.' },
          { id: 'seg', left: 'Segmentation', right: 'Walls inside the network', why: '[[segmentation|Segmentation]] limits how far an attacker gets after the first door is open.' },
          { id: 'waf', left: 'Web application firewall', right: 'Reads web requests and blocks suspicious ones', why: 'Useful as an extra layer. It does not replace repairing the application.' },
        ],
      },
      {
        id: 'limits', type: 'choice', phase: 'understand', title: 'What the firewall does not see',
        prompt: 'Port 443 is open for customers. An attacker uses a flaw in the website itself. What does the simple firewall do?',
        options: [
          { id: 'blocks', text: 'It notices the attack and blocks it', correct: false, feedback: 'It sees an ordinary connection to an open port. The content is usually encrypted as well.' },
          { id: 'closes', text: 'It closes the port until someone checks it', correct: false, feedback: 'Nothing tells it that there is a problem.' },
          { id: 'passes', text: 'It lets the attack through, because the connection is allowed', correct: true, feedback: 'The door is meant to be open. So you need other layers behind it: secure code, updates and someone who watches. This is [[defence-in-depth|defence in depth]].' },
        ],
      },
      {
        id: 'old-rules', type: 'sim', phase: 'defend', title: 'What to do with old rules',
        intro: [{ kind: 'p', text: 'Four of the other rules. You have the number of uses in the last 90 days and the note of whoever created them.' }],
        sim: {
          kind: 'triage', label: 'Firewall rules',
          buckets: [{ id: 'keep', label: 'Keep' }, { id: 'narrow', label: 'Make it narrower' }, { id: 'off', label: 'Switch off, delete later' }],
          items: [
            { id: 'mail', title: 'Mail server to the internet, port 25', facts: [{ label: 'uses', value: '18,200 per day' }, { label: 'note', value: 'sending email' }], answer: 'keep', why: 'One sender, one purpose, used every day. This is what a good rule looks like.', nudge: 'Is it clear who uses it and why?' },
            { id: 'partner', title: 'Supplier network to all our servers', facts: [{ label: 'uses', value: '40 per day, all to the file exchange' }, { label: 'note', value: 'for the file exchange' }], answer: 'narrow', why: 'The purpose is real, but “all our servers” is not. If the supplier is hacked, the attacker stands in your whole network.', nudge: 'Compare what is allowed with what is used.' },
            { id: 'fair', title: 'Trade fair laptop to the order system', facts: [{ label: 'uses', value: '0 in 90 days' }, { label: 'note', value: 'only for the fair, May 2022' }], answer: 'off', why: 'Its reason is gone. Switching off first and deleting later is the calm way: if someone does complain, it is back in a minute.', nudge: 'When was the fair?' },
            { id: 'print', title: 'All offices to the old print server', facts: [{ label: 'uses', value: '0 in 90 days' }, { label: 'note', value: 'none' }], answer: 'off', why: 'No use, no note, no owner. Old servers nobody looks after are a popular way in.', nudge: 'Who would notice if it was gone?' },
          ],
        },
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'The machine builder wants in',
        intro: [{ kind: 'p', text: 'The maker of your milling machines asks for permanent access to the production network, “so that we can help quickly at night”. Production likes the idea: each hour of downtime costs 4,000 euros.' }],
        prompt: 'What do you offer?',
        options: [
          { id: 'open', text: 'A permanent tunnel to the production network. Downtime is expensive', verdict: 'weak', feedback: 'Whoever breaks into the machine builder is then in your production too, day and night, and you would hardly notice.' },
          { id: 'ondemand', text: 'Access that production opens for each case, only to this machine, with a second factor and a recording', verdict: 'strong', feedback: 'Help comes at night too, it just takes two more minutes. The door is closed the rest of the year, and you can see later what was done.' },
          { id: 'never', text: 'No remote access. They have to drive here', verdict: 'workable', feedback: 'Very safe, but a drive costs hours, and at 4,000 euros each someone will soon find a secret way around you.' },
          { id: 'contract', text: 'A permanent tunnel, but with a contract that makes them liable', verdict: 'weak', feedback: 'A contract may bring money back later. It does not stop an attacker tonight.' },
        ],
      },
    ],
    review: [
      {
        id: 'default', prompt: 'What does “deny by default” mean for a firewall?',
        options: [
          { id: 'night', correct: false, text: 'It blocks everything at night' },
          { id: 'only', correct: true, text: 'It blocks everything that no rule allows' },
          { id: 'known', correct: false, text: 'It blocks known attackers' },
        ],
        explain: 'Every open door then has a reason. A forgotten rule blocks someone, which you notice, instead of letting someone in, which you do not.',
      },
      {
        id: 'any', prompt: 'A firewall has 200 careful rules and one that allows everything. How strict is it?',
        options: [
          { id: 'open', correct: true, text: 'Not at all, the one rule opens everything' },
          { id: 'mostly', correct: false, text: 'Mostly strict, 200 against one' },
          { id: 'depends', correct: false, text: 'As strict as its newest rule' },
        ],
        explain: 'If any rule allows a connection, it passes in this model. In real products, the order of the rules can matter too.',
      },
    ],
    takeaways: [
      'Block everything, then open single doors for reasons you can name.',
      'A firewall does not see attacks that use an open door. It needs layers behind it.',
      'Rules need an owner and an end date. Switch old ones off first, delete later.',
    ],
    sources: ['nist-41', 'nist-zero-trust', 'nist-glossary'],
    practice: [{ label: 'NIST SP 800-41: Guidelines on Firewalls and Firewall Policy', url: 'https://csrc.nist.gov/pubs/sp/800/41/r1/final' }],
  },
  {
    id: '14.2',
    moduleId: 14,
    title: 'The Last Line',
    summary: 'The attacker is past the firewall. Now it depends on how a single laptop is built and watched.',
    minutes: 12,
    requires: ['14.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'One laptop, one click',
        intro: [
          { kind: 'log', title: 'EDR console, 10:07', lines: ['HIGH   laptop LT-0417 (accounting)', 'unusual chain of programs', 'status: running'] },
          { kind: 'p', text: 'Computers that people work on are called endpoints. Many attacks begin there, because that is where the clicks happen.' },
          { kind: 'p', text: 'Two things protect them. [[hardening|Hardening]] removes what nobody needs, before the attack. [[edr|EDR]] watches what programs do, during the attack.' },
        ],
      },
      {
        id: 'chain', type: 'sim', phase: 'attack', title: 'What happened on LT-0417?',
        intro: [{ kind: 'p', text: 'You are connected to the EDR console. Every program is started by another one, so you can follow the chain back to the beginning.' }],
        sim: {
          kind: 'terminal', host: 'EDR console, LT-0417',
          commands: [
            { id: 'tree', command: 'show process-tree', output: ['10:05:11  Mail program', '10:05:40    opens  Invoice_0932.docm in the word processor', '10:05:52      starts  a command window, hidden', '10:05:53        starts  "updater.exe" from the temp folder'] },
            { id: 'net', command: 'show connections', output: ['10:05:58  updater.exe -> 203.0.113.45:443   every 60 seconds', '10:06:00  Mail program -> mail server       normal', '10:06:02  Browser -> news site              normal'] },
            { id: 'user', command: 'show user', output: ['signed in    p.lindner, accounting', 'rights       local administrator', 'reason       "needed for a printer, 2021"'] },
            { id: 'spread', command: 'search updater.exe --all-devices', output: ['1 device found: LT-0417'] },
            { id: 'disk', command: 'show disk', output: ['used 61 %, healthy'] },
          ],
          goals: [
            { id: 'begin', text: 'Find out how it began.', command: 'tree', explain: 'A document from an email started a hidden command window. A word processor has almost no reason to do this. No single program here is evil, but the chain is.' },
            { id: 'contact', text: 'Find out if the program talks to someone.', command: 'net', explain: 'Every 60 seconds, like a clock. This is typical for [[command-and-control|command and control]]: the program asks for orders.' },
            { id: 'others', text: 'Check whether other computers are affected.', command: 'spread', explain: 'Only this one so far. If you act now, it can stay that way.' },
            { id: 'power', text: 'Find out how much damage this account could do.', command: 'user', explain: 'Administrator, because of a printer in 2021. With it, the attacker can switch off protection and read saved passwords. This is what [[least-privilege|least privilege]] is meant to prevent.' },
          ],
        },
        hints: ['A tree shows who started whom.'],
      },
      {
        id: 'react', type: 'choice', phase: 'understand', title: 'The first button',
        prompt: 'The console offers three buttons. Which one first?',
        options: [
          { id: 'isolate', text: 'Isolate the device from the network', correct: true, feedback: 'The attacker loses the connection, and you keep yours: many EDR tools still let the console through. The traces stay in place.' },
          { id: 'delete', text: 'Delete updater.exe', correct: false, feedback: 'The attacker could have hidden more. As long as the connection is open, they can react to you.' },
          { id: 'mail', text: 'Send Ms. or Mr. Lindner an email asking what happened', correct: false, feedback: 'A good question, but by phone, and after the isolation. Someone else might be reading the emails.' },
        ],
      },
      {
        id: 'av', type: 'match', phase: 'understand', title: 'Different kinds of guards',
        prompt: 'Match each protection to what it is good at.',
        pairs: [
          { id: 'sig', left: 'Classic virus scanner', right: 'Recognises files that are already known as bad', why: 'Fast and useful, but a slightly changed file can pass as new.' },
          { id: 'edr', left: 'EDR', right: 'Notices strange behaviour, even of normal programs', why: 'It needs someone who looks at the alarms. Without that, it is only an expensive diary.' },
          { id: 'allow', left: 'Allowlist', right: 'Runs only programs that were approved before', why: 'An [[allowlist|allowlist]] is strong on machines that always do the same, like a control computer in production.' },
          { id: 'disk', left: 'Disk encryption', right: 'Protects the data if the laptop is stolen', why: 'It does nothing against malware while you are signed in, because then the disk is unlocked.' },
        ],
      },
      {
        id: 'harden', type: 'sim', phase: 'defend', title: 'Build a better laptop',
        intro: [{ kind: 'p', text: 'IT wants to roll out a new standard for all office laptops. Which settings would have helped against this attack, which are useful for something else, and which are a bad idea?' }],
        sim: {
          kind: 'triage', label: 'Proposed settings',
          buckets: [{ id: 'helps', label: 'Would have helped here' }, { id: 'other', label: 'Useful, but for something else' }, { id: 'bad', label: 'Bad idea' }],
          items: [
            { id: 'macro', title: 'Block macros in files from the internet', facts: [{ label: 'macro', value: 'a small program inside a document' }], answer: 'helps', why: 'The attack started with a macro in the document. Here it would have ended before it began.', nudge: 'What did the document do in the first step?' },
            { id: 'admin', title: 'Nobody works as an administrator', facts: [{ label: 'exceptions', value: 'a separate account, only when needed' }], answer: 'helps', why: 'The click would still have happened, but the attacker would have had far fewer possibilities.', nudge: 'What rights did the account have?' },
            { id: 'encrypt', title: 'Encrypt all disks', facts: [{ label: 'effort', value: 'one setting' }], answer: 'other', why: 'Do it, for lost and stolen laptops. It would not have changed anything here.', nudge: 'Was the laptop stolen?' },
            { id: 'updates', title: 'Let everyone postpone updates as long as they want', facts: [{ label: 'reason', value: 'fewer complaints' }], answer: 'bad', why: 'Postponing by a day is fine. Without a limit, some laptops will never be updated.', nudge: 'What happens after six months?' },
            { id: 'folder', title: 'Exclude the temp folder from scanning', facts: [{ label: 'reason', value: 'laptops start faster' }], answer: 'bad', why: 'Attackers love exactly this folder. The updater.exe was in there.', nudge: 'Look again at where the program was started from.' },
          ],
        },
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'The computer nobody may touch',
        intro: [{ kind: 'p', text: 'A computer on a testing machine runs a very old Windows. The EDR does not support it, and updates no longer exist. The manufacturer says: “If you change something, the approval is lost.” A new machine costs 180,000 euros and is planned in two years.' }],
        prompt: 'What do you do until then?',
        options: [
          { id: 'leave', text: 'Leave it as it is. It has always worked', verdict: 'weak', feedback: 'Old and reachable is the combination that attackers look for. One infected laptop in the same network is enough.' },
          { id: 'buy', text: 'Demand the new machine now', verdict: 'workable', feedback: 'It solves the problem, but 180,000 euros two years early will hardly be approved, and until then nothing changes.' },
          { id: 'install', text: 'Install the EDR anyway and hope for the best', verdict: 'weak', feedback: 'Not supported, and perhaps the approval is gone. You could cause the standstill yourself.' },
          { id: 'cage', text: 'Put it in its own network zone, allow only the one connection it needs, lock the USB ports, watch the zone and write down the risk with the date of replacement', verdict: 'strong', feedback: 'You do not change the computer, but its surroundings. Such a replacement measure is called a [[compensating-control|compensating control]]. The date makes sure that “until then” does not become “forever”.' },
        ],
      },
    ],
    review: [
      {
        id: 'chain', prompt: 'A word processor starts a hidden command window. Why is this suspicious?',
        options: [
          { id: 'slow', correct: false, text: 'It makes the computer slow' },
          { id: 'behaviour', correct: true, text: 'Normal documents have almost no reason to do this' },
          { id: 'virus', correct: false, text: 'Command windows are always malware' },
        ],
        explain: 'EDR looks at behaviour. Each program alone is normal, but the chain is not.',
      },
      {
        id: 'compensate', prompt: 'What is a compensating control?',
        options: [
          { id: 'money', correct: false, text: 'Money from the insurance after an attack' },
          { id: 'second', correct: false, text: 'A second EDR on the same computer' },
          { id: 'instead', correct: true, text: 'A different protection, when the proper repair is not possible' },
        ],
        explain: 'For example, a separate network zone for a computer that can no longer be updated. It needs a date, or it becomes permanent.',
      },
    ],
    takeaways: [
      'Hardening removes possibilities before the attack. EDR notices behaviour during it.',
      'Isolate first, then investigate. Do not delete traces.',
      'What you cannot repair, you can fence in, with a date for the real solution.',
    ],
    sources: ['cis', 'ncsc-malware', 'attack-tactics', 'nist-glossary'],
    practice: [{ label: 'CIS Benchmarks: hardening guides for many systems', url: 'https://www.cisecurity.org/cis-benchmarks' }],
  },
  {
    id: '14.3',
    moduleId: 14,
    boss: true,
    title: 'The Merger',
    summary: 'Torvane Works buys a small company. On Monday both networks are to be connected. You have the weekend.',
    minutes: 13,
    requires: ['14.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Friday, 16:10',
        intro: [
          { kind: 'log', title: 'email from management', lines: ['We are happy to welcome our new colleagues!', 'On Monday at 8 they need email, the order system', 'and the shared documents.', 'IT will simply connect both networks.'] },
          { kind: 'p', text: '“Simply connect” means: whoever is in their network on Monday is in yours. Nobody has looked at their network yet.' },
        ],
      },
      {
        id: 'look', type: 'sim', phase: 'attack', title: 'A first look',
        intro: [{ kind: 'p', text: 'Their only IT person has given you access and says: “Please look at everything.” So you have permission.' }],
        sim: {
          kind: 'terminal', host: 'new location, with permission',
          commands: [
            { id: 'devices', command: 'inventory --compare list.xlsx', output: ['in the list        48 devices', 'in the network     71 devices', 'unknown            23, among them 1 server "test-old"'] },
            { id: 'fw', command: 'firewall --rules --from-internet', output: ['allow any -> website:443', 'allow any -> test-old:3389   remote desktop'] },
            { id: 'logins', command: 'logins test-old --last 7d', output: ['41,877 failed attempts, from many countries', 'Wed 03:12  administrator   signed in   198.51.100.23'] },
            { id: 'coffee', command: 'inventory --type coffee-machine', output: ['1 device, online, firmware current'] },
          ],
          goals: [
            { id: 'inventory', text: 'Find out if their list of devices is right.', command: 'devices', explain: '23 devices nobody knows about. You cannot protect what you do not know. That is why an inventory comes first in every framework.' },
            { id: 'open', text: 'Find out what is reachable from the internet.', command: 'fw', explain: 'The website is fine. But remote desktop on a forgotten server means: anyone in the world may try passwords there.' },
            { id: 'someone', text: 'Find out if someone has already used it.', command: 'logins', explain: 'One success on Wednesday night, after more than 40,000 attempts. You must assume that a stranger is in this network.' },
          ],
        },
        hints: ['Begin with what exists, then what is open, then who came in.'],
      },
      {
        id: 'monday', type: 'choice', phase: 'attack', title: 'And Monday?',
        prompt: 'You call management. What is your message?',
        options: [
          { id: 'fine', text: '“We connect as planned and check afterwards.”', correct: false, feedback: 'By then the attacker would be in both networks. This door is much harder to close than to leave shut.' },
          { id: 'cancel', text: '“The purchase was a mistake.”', correct: false, feedback: 'Not your decision, and not helpful. There is a way for people to work on Monday.' },
          { id: 'work', text: '“There is a stranger in their network. We do not connect the networks, but everyone will be able to work on Monday.”', correct: true, feedback: 'Clear about the danger, and with a way forward. Now you have to deliver.' },
        ],
      },
      {
        id: 'map', type: 'sim', phase: 'understand', title: 'If we had simply connected',
        intro: [{ kind: 'p', text: 'The plan of the IT department as a model. The infection starts at the forgotten server.' }],
        sim: {
          kind: 'network-map',
          nodes: [
            { id: 'testold', label: 'test-old', x: 54, y: 30 },
            { id: 'newpc', label: 'New PCs', x: 54, y: 125 },
            { id: 'portal', label: 'Portal', x: 160, y: 75 },
            { id: 'orders', label: 'Orders', x: 266, y: 30 },
            { id: 'torvane', label: 'Our PCs', x: 160, y: 215 },
            { id: 'machines', label: 'Machines', x: 266, y: 150 },
          ],
          links: [
            { id: 'a', from: 'testold', to: 'newpc', use: 'Old server in the same network. Nobody uses it' },
            { id: 'b', from: 'newpc', to: 'portal', use: 'Browser access to email and orders, with a second factor', needed: 'the new colleagues cannot work.' },
            { id: 'c', from: 'portal', to: 'orders', use: 'The portal passes on orders', needed: 'orders no longer arrive.' },
            { id: 'd', from: 'newpc', to: 'torvane', use: 'Direct tunnel between both offices, “for convenience”' },
            { id: 'e', from: 'torvane', to: 'machines', use: 'Shortcut for maintenance, used twice a year' },
            { id: 'f', from: 'orders', to: 'machines', use: 'Sends work to the machines, every minute', needed: 'the machines get no work and stop.' },
          ],
          start: 'testold',
          protect: ['orders', 'torvane', 'machines'],
          goal: 'Protect orders, our PCs and the machines. Everyone must still be able to work on Monday.',
          watched: 'From a forgotten server in another town to your milling machines. This is what “simply connect” means.',
          explain: 'The infected server is cut off, the direct tunnel is not built, and the shortcut is closed. The new colleagues work through a portal in the browser. This is less convenient than one big network, and that is the point.',
        },
        hints: ['Close what nobody needs, beginning with the infection itself.'],
      },
      {
        id: 'plan', type: 'order', phase: 'defend', title: 'The weekend plan',
        prompt: 'Put your work in order.',
        items: [
          { id: 'isolate', text: 'Take test-old off the network, but leave it running', why: 'The attacker loses the entrance, and you keep the traces.' },
          { id: 'search', text: 'Check the other devices for traces of the same attacker', why: 'Since Wednesday they had time to move on.' },
          { id: 'accounts', text: 'Change all administrator passwords there', why: 'After the search, or the attacker might read the new ones as well.' },
          { id: 'laptops', text: 'Give the new colleagues freshly installed laptops for the portal', why: 'Clean devices, separate from the old network. By Monday morning everyone can work.' },
          { id: 'merge', text: 'Move systems over one by one in the coming months', why: 'Each one gets checked and hardened first. The old network gets smaller until it is gone.' },
        ],
        hints: ['Close the door, look around, change the locks.'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Pressure on Sunday',
        intro: [{ kind: 'p', text: 'Sunday, 18:00. The sales manager calls: “The portal is slow. Our biggest new customer expects drawings on Monday. Open the direct tunnel for one day, I take the responsibility.” Your search found the attacker’s traces on one more computer. You have checked 50 of 71 devices.' }],
        prompt: 'What do you do?',
        options: [
          { id: 'open', text: 'Open the tunnel for one day. Sales takes the responsibility', verdict: 'weak', feedback: 'Sales cannot take this responsibility, because they cannot judge the risk. And “for one day” is how the rule from 2017 began.' },
          { id: 'no', text: 'Refuse and point to the rules', verdict: 'workable', feedback: 'The tunnel stays closed, which is right. But the drawings are still missing on Monday, and next time nobody will ask you.' },
          { id: 'transfer', text: 'Keep the tunnel closed, and bring the drawings over tonight through the portal, scanned, by someone from your team', verdict: 'strong', feedback: 'The customer gets the drawings, and the attacker gets nothing. Often there is a small solution behind a big demand. You only have to ask what is really needed.' },
          { id: 'speed', text: 'Check the remaining 21 devices quickly and then open the tunnel', verdict: 'weak', feedback: 'Under time pressure you find less, and one overlooked computer is enough. The tunnel is not needed for a few drawings.' },
        ],
      },
    ],
    review: [
      {
        id: 'inventory', prompt: 'Why does an inventory come first when you protect a network?',
        options: [
          { id: 'tax', correct: false, text: 'Because the tax office asks for it' },
          { id: 'know', correct: true, text: 'Because unknown devices are neither updated nor watched' },
          { id: 'cheap', correct: false, text: 'Because it is the cheapest measure' },
        ],
        explain: 'The way in was a server that was missing from the list. Nobody missed its updates either.',
      },
      {
        id: 'rdp', prompt: 'What is the problem with remote desktop that is open to the internet?',
        options: [
          { id: 'guess', correct: true, text: 'Anyone in the world can try passwords, day and night' },
          { id: 'slow', correct: false, text: 'It makes the website slower' },
          { id: 'law', correct: false, text: 'It is forbidden by law' },
        ],
        explain: 'Automatic programs find such servers quickly. Put them behind a VPN with a second factor.',
      },
    ],
    takeaways: [
      'Connecting two networks means sharing every problem. Look first, then connect.',
      'You can only protect what you know. The inventory comes first.',
      'Ask what people really need. Usually it is less than the open door they demand.',
    ],
    sources: ['nist-41', 'nist-zero-trust', 'cis', 'nist-csf'],
    practice: [{ label: 'NIST: Cybersecurity Framework 2.0', url: 'https://www.nist.gov/cyberframework' }],
  },
]
