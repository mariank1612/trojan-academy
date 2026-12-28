import type { Level } from '../../engine/types'

export const module17: Level[] = [
  {
    id: '17.1',
    moduleId: 17,
    title: 'The Endless List',
    summary: '1,900 open flaws, one maintenance window. Decide what gets repaired tonight.',
    minutes: 12,
    requires: ['3.3'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Red as far as you can scroll',
        intro: [
          { kind: 'log', title: 'result of the weekly scan', lines: ['open flaws        1,934', 'critical            211', 'high                640', 'new since last week  58', 'repaired             41'] },
          { kind: 'p', text: 'More flaws arrive than get repaired. That is normal, in almost every company. A [[patch|patch]] is a small update that closes a flaw. The question is not how to repair everything, but what comes first.' },
        ],
      },
      {
        id: 'scan', type: 'sim', phase: 'attack', title: 'What is behind the numbers?',
        sim: {
          kind: 'terminal', host: 'scan results',
          commands: [
            { id: 'group', command: 'flaws --group-by cause', output: ['1 old PDF viewer on 310 laptops     1,240 flaws', '1 old server system on 4 servers      402 flaws', 'everything else                       292 flaws'] },
            { id: 'kev', command: 'flaws --known-exploited', output: ['VPN gateway        reachable from the internet   1', 'mail server        reachable from the internet   1', 'test computer      switched off since May        1'] },
            { id: 'owner', command: 'devices --without-owner', output: ['17 devices, among them 1 of the 4 old servers'] },
            { id: 'color', command: 'flaws --chart', output: ['a very colourful pie chart'] },
          ],
          goals: [
            { id: 'cause', text: 'Find out why there are so many.', command: 'group', explain: 'One outdated program causes almost two thirds. One update for 310 laptops makes 1,240 lines disappear. Count causes, not lines.' },
            { id: 'real', text: 'Which flaws are being used by attackers right now?', command: 'kev', explain: 'Three are on the [[kev|KEV list]], and two of them can be reached from the internet. This is tonight’s work.' },
            { id: 'nobody', text: 'Find devices where nobody feels responsible.', command: 'owner', explain: '17 devices without an owner. Nobody will ever repair them, because nobody knows that it is their job.' },
          ],
        },
        hints: ['1,934 lines do not mean 1,934 tasks.'],
      },
      {
        id: 'ssvc', type: 'sim', phase: 'attack', title: 'When does it get repaired?',
        intro: [{ kind: 'p', text: 'You know [[cvss|CVSS]] and [[epss|EPSS]]. The method [[ssvc|SSVC]] goes one step further: it asks a few questions and ends with an action instead of a number. Is it being attacked? Can it be reached? What would happen to people and the company?' }],
        sim: {
          kind: 'triage', label: 'Flaws',
          buckets: [{ id: 'now', label: 'Immediately' }, { id: 'soon', label: 'Out of turn, next chance' }, { id: 'plan', label: 'Next regular date' }, { id: 'defer', label: 'Not now' }],
          items: [
            { id: 'vpn', title: 'VPN gateway: sign-in can be bypassed', facts: [{ label: 'attacked', value: 'yes, worldwide' }, { label: 'reachable', value: 'internet' }, { label: 'effect', value: 'access to the whole network' }], answer: 'now', why: 'All three answers are bad. Everybody drops what they are doing.', nudge: 'Attacked, reachable, big damage. What else do you need?' },
            { id: 'shop', title: 'Spare parts shop: foreign orders can be read', facts: [{ label: 'attacked', value: 'example code is public, no attacks known' }, { label: 'reachable', value: 'internet' }, { label: 'effect', value: 'customer data' }], answer: 'soon', why: 'Not on fire yet, but the instructions are out there. Do not wait for the monthly date.', nudge: 'How long until someone tries the public example?' },
            { id: 'pdf', title: 'PDF viewer on laptops', facts: [{ label: 'attacked', value: 'no signs' }, { label: 'reachable', value: 'only by opening a file' }, { label: 'effect', value: 'one laptop' }], answer: 'plan', why: 'The regular monthly update takes care of it, and 1,240 lines with it.', nudge: 'Does it need special treatment, or is the normal routine enough?' },
            { id: 'test', title: 'Critical flaw on the test computer', facts: [{ label: 'attacked', value: 'yes' }, { label: 'reachable', value: 'no, switched off since May' }, { label: 'effect', value: 'none' }], answer: 'defer', why: 'What is switched off cannot be attacked. Better question: do you still need it? Dispose of it, and the flaw is gone for good.', nudge: 'Can anyone reach this computer?' },
          ],
        },
        hints: ['First ask whether it is being attacked, then whether it can be reached.'],
      },
      {
        id: 'process', type: 'order', phase: 'understand', title: 'The way of a patch',
        prompt: 'Put the steps of a normal update in order.',
        items: [
          { id: 'know', text: 'Know which devices have the program', why: 'Without an inventory you patch what you happen to remember.' },
          { id: 'rank', text: 'Decide how urgent it is', why: 'With the questions you have just used.' },
          { id: 'test', text: 'Try it on a few devices', why: 'Updates can break something. A small group notices it before 310 people do.' },
          { id: 'roll', text: 'Install it everywhere, with a way back', why: 'If something goes wrong, you want to return quickly.' },
          { id: 'verify', text: 'Check that it has really arrived', why: 'The laptop in the cupboard is always missing. NIST counts this check as part of patching.' },
        ],
      },
      {
        id: 'nopatch', type: 'match', phase: 'defend', title: 'When there is no patch',
        prompt: 'Match each situation to a sensible replacement measure.',
        pairs: [
          { id: 'none', left: 'The vendor has no patch yet, the function is rarely used', right: 'Switch off the function', why: 'What does not run cannot be attacked.' },
          { id: 'machine', left: 'The machine may not be changed', right: 'Put it in its own network zone', why: 'Reduce who can reach it. You know this [[compensating-control|compensating control]] from the old testing machine.' },
          { id: 'web', left: 'A web application, repair takes two weeks', right: 'Filter the known attack in front of it and watch the logs', why: 'It buys time. Clever attackers find ways around filters.' },
          { id: 'dead', left: 'The vendor no longer exists', right: 'Plan the replacement and set a date', why: 'There will never be a patch again. Every day makes it worse.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Friday, 15:00',
        intro: [{ kind: 'p', text: 'The patch for the VPN gateway is there. It needs a restart: 40 minutes without VPN. Sales has 25 people at customers and an important signing at 16:00. The flaw is being attacked worldwide. The regular maintenance window is Tuesday night.' }],
        prompt: 'When do you install it?',
        options: [
          { id: 'tuesday', text: 'On Tuesday, that is what the window is for', verdict: 'weak', feedback: 'Four days, including a weekend, with an open door that everyone is looking for. Regular windows are for regular updates.' },
          { id: 'now', text: 'Immediately, without asking', verdict: 'workable', feedback: 'The door is closed quickest. But if the signing fails, nobody will want to be patched by you next time. A call would have taken two minutes.' },
          { id: 'tonight', text: 'Today at 17:00, announced now. Until then watch the gateway closely, and afterwards check whether someone was already in', verdict: 'strong', feedback: 'Two hours more risk, consciously chosen and watched. And you think of what many forget: a patch closes the door, but it does not throw out anybody who is already inside.' },
          { id: 'test', text: 'First test it for a week, updates can break something', verdict: 'weak', feedback: 'A good habit for normal updates. Here the attack is more likely than a faulty update.' },
        ],
      },
    ],
    review: [
      {
        id: 'inside', prompt: 'You have closed an actively attacked flaw. What is still missing?',
        options: [
          { id: 'nothing', correct: false, text: 'Nothing, the door is closed' },
          { id: 'check', correct: true, text: 'Checking whether someone was already in' },
          { id: 'again', correct: false, text: 'Installing the patch a second time' },
        ],
        explain: 'A patch removes the flaw, not the attacker. They may have set up a backdoor before.',
      },
      {
        id: 'cause', prompt: 'A scan shows 1,900 flaws. What is a good first question?',
        options: [
          { id: 'cause', correct: true, text: 'How many causes are behind them, and which are being attacked?' },
          { id: 'tool', correct: false, text: 'Which scanner shows fewer?' },
          { id: 'oldest', correct: false, text: 'Which flaw is the oldest?' },
        ],
        explain: 'One outdated program can produce hundreds of lines. And the few flaws under attack count more than all the others.',
      },
    ],
    takeaways: [
      'Count causes, not lines. Begin with what is attacked and reachable.',
      'A method that ends in an action helps more than another number.',
      'After an emergency patch, check whether someone was faster than you.',
    ],
    sources: ['nist-40', 'ncsc-vuln', 'ssvc', 'kev', 'cvss-guide', 'epss'],
    practice: [{ label: 'CISA: Known Exploited Vulnerabilities Catalog', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog' }],
  },
  {
    id: '17.2',
    moduleId: 17,
    title: 'A Letter from a Stranger',
    summary: 'Someone has found a flaw in your product and writes to you. Friend, enemy or both?',
    minutes: 11,
    requires: ['17.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'An email in the general inbox',
        intro: [
          { kind: 'log', title: 'to: info@torvane.example', lines: ['Hello,', 'your control box TC-4 accepts commands without', 'a password if they are sent in the right order.', 'I can send you details. I plan to give a talk', 'about it in 90 days.', 'Kind regards, R. Amsel'] },
          { kind: 'p', text: 'Torvane Works sells the control box TC-4 to 800 customers. The email has been lying there for 19 days, because nobody knew who was responsible.' },
        ],
      },
      {
        id: 'who', type: 'choice', phase: 'attack', title: 'What is this email?',
        prompt: 'Sales calls it blackmail. What do you think?',
        options: [
          { id: 'black', text: 'Blackmail. They are threatening us with a date', correct: false, feedback: 'No money is demanded. The date is a usual part of such reports: without it, some companies never repair anything.' },
          { id: 'cvd', text: 'A normal report. The person gives us time before it becomes public', correct: true, feedback: 'This is called [[coordinated-disclosure|coordinated disclosure]]: first the vendor, then the public, with a date in between.' },
          { id: 'spam', text: 'Spam. Real experts would call', correct: false, feedback: 'Real experts write to the address they find. You had not offered them a better one.' },
        ],
      },
      {
        id: 'reports', type: 'sim', phase: 'attack', title: 'Not every letter is the same',
        intro: [{ kind: 'p', text: 'You search the inbox for further messages of this kind and find four.' }],
        sim: {
          kind: 'triage', label: 'Messages',
          buckets: [{ id: 'serious', label: 'Take seriously, answer' }, { id: 'low', label: 'Thank them, low priority' }, { id: 'crime', label: 'Blackmail, inform the police' }],
          items: [
            { id: 'amsel', title: 'R. Amsel, second email', facts: [{ label: 'content', value: 'exact steps, a video, affected version' }, { label: 'demand', value: 'asks for a contact person' }], answer: 'serious', why: 'Can be reproduced and politely written. People like this save you money.', nudge: 'What does the person want?' },
            { id: 'beg', title: '“Dear sir, I found critical bug, please bounty”', facts: [{ label: 'content', value: 'website sends one recommended header too few' }, { label: 'demand', value: 'asks for a reward' }], answer: 'low', why: 'Often sent automatically to thousands of companies. The point is small, but true. A short thank you is enough, you do not owe any money.', nudge: 'How bad is the flaw really?' },
            { id: 'extort', title: '“We have your customer list”', facts: [{ label: 'content', value: '20 real lines as proof' }, { label: 'demand', value: '50,000 euros, otherwise it will be published' }], answer: 'crime', why: 'Data has been stolen and money is demanded. This is a crime and an incident, not a report of a flaw.', nudge: 'What did they do to get these lines?' },
            { id: 'customer', title: 'A customer: “My TC-4 restarts by itself”', facts: [{ label: 'content', value: 'since Monday, always at night' }, { label: 'demand', value: 'asks for help' }], answer: 'serious', why: 'Looks like a normal complaint. But together with the report of R. Amsel, it could mean that someone is already using the flaw.', nudge: 'What have you just learned about the TC-4?' },
          ],
        },
      },
      {
        id: 'course', type: 'order', phase: 'understand', title: 'From report to publication',
        prompt: 'Put a good process in order.',
        items: [
          { id: 'confirm', text: 'Confirm that the report has arrived and name a contact', why: 'Within a few days. Silence is the most frequent reason why people go public early.' },
          { id: 'verify', text: 'Reproduce the flaw and judge how bad it is', why: 'Which versions, which customers, what can happen?' },
          { id: 'fix', text: 'Develop and test a repair, and agree on a date', why: 'Both sides may ask for a different date, with reasons. The CERT/CC, a well-known coordination centre, uses 45 days as its standard.' },
          { id: 'publish', text: 'Publish the update and the warning together, with a CVE number', why: 'With a [[cve|CVE]] number, customers can find the flaw in their scans. Name the finder if they agree.' },
          { id: 'learn', text: 'Look for the same mistake in other products', why: 'Where one door is missing, there are often more.' },
        ],
      },
      {
        id: 'cra', type: 'choice', phase: 'understand', title: 'The law has an opinion too',
        intro: [{ kind: 'p', text: 'The TC-4 is a “product with digital elements” in the sense of the [[cra|Cyber Resilience Act]] of the EU. Since 11 September 2026, manufacturers have to report flaws that are being actively exploited.' }],
        prompt: 'The customer’s box really was attacked through this flaw. When is the first report due?',
        options: [
          { id: 'fix', text: 'When the repair is finished', correct: false, feedback: 'The final report depends on the repair: 14 days after it is available at the latest. The first one comes much earlier.' },
          { id: 'h24', text: 'Within 24 hours after you know about it', correct: true, feedback: 'An early warning within 24 hours, more details within 72 hours, through the common platform run by ENISA. Without active exploitation, this duty would not apply.' },
          { id: 'y27', text: 'Only from December 2027 on', correct: false, feedback: 'The main obligations start then, for example security by design. The duty to report is already in force.' },
        ],
      },
      {
        id: 'door', type: 'choice', phase: 'defend', title: 'A door for reports',
        prompt: 'The email lay around for 19 days. What prevents this next time?',
        options: [
          { id: 'forward', text: 'Ask everybody to forward such emails to IT', correct: false, feedback: 'It depends on whether 600 people recognise such an email. It has just gone wrong.' },
          { id: 'law', text: 'A note on the website: looking for flaws is forbidden', correct: false, feedback: 'Criminals do not care. Only the friendly ones stay away.' },
          { id: 'txt', text: 'A [[security-txt|security.txt]] with its own address, a clear promise not to sue honest finders, and two people who read it daily', correct: true, feedback: 'Findable, friendly and with someone responsible. All three parts are necessary.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Day 85',
        intro: [{ kind: 'p', text: 'The repair is ready, but the test shows: on 60 old boxes it causes a restart in the middle of work. The solution takes three more weeks. The talk is in 5 days. No attacks beyond the one customer are known.' }],
        prompt: 'What do you do?',
        options: [
          { id: 'sue', text: 'Let a lawyer stop the talk', verdict: 'weak', feedback: 'The flaw does not disappear, but now everybody hears about it. And nobody will ever report anything to you again.' },
          { id: 'both', text: 'Release the update now for the 740 boxes that can take it, call the 60 other customers with a replacement measure, and ask R. Amsel to leave out details for three weeks', verdict: 'strong', feedback: 'Most customers are protected, the rest know what to do. Requests with honest reasons are often granted, because you have worked well together so far.' },
          { id: 'wait', text: 'Hold back the update until it works for all, and ask to postpone the talk', verdict: 'workable', feedback: 'Understandable, but 740 customers wait three weeks for something that is already there, although one was already attacked.' },
          { id: 'quiet', text: 'Release the update for all, mention only “improvements”', verdict: 'weak', feedback: 'The 60 restart in the middle of work. The others do not know that it is urgent and wait.' },
        ],
      },
    ],
    review: [
      {
        id: 'cvd', prompt: 'What is coordinated disclosure?',
        options: [
          { id: 'secret', correct: false, text: 'Keeping a flaw secret forever' },
          { id: 'first', correct: true, text: 'Telling the vendor first, and the public after an agreed time' },
          { id: 'sell', correct: false, text: 'Selling a flaw to the highest bidder' },
        ],
        explain: 'The vendor gets time to repair, and the date makes sure that it really happens.',
      },
      {
        id: 'cra', prompt: 'A flaw in your product is being actively exploited. What does the EU Cyber Resilience Act demand first?',
        options: [
          { id: 'recall', correct: false, text: 'Recalling all products' },
          { id: 'ad', correct: false, text: 'An advertisement in the newspaper' },
          { id: 'warn', correct: true, text: 'An early warning within 24 hours' },
        ],
        explain: 'Then a full notification within 72 hours, and a final report at the latest 14 days after a repair is available.',
      },
    ],
    takeaways: [
      'Whoever reports a flaw and gives you time is helping you. Answer quickly.',
      'Offer an easy way to report: address, promise, responsible people.',
      'Publish repair and warning together, and say honestly how urgent it is.',
    ],
    sources: ['cert-cvd', 'cert-policy', 'cra', 'cra-reporting', 'rfc9116', 'cve'],
    practice: [{ label: 'CERT Guide to Coordinated Vulnerability Disclosure', url: 'https://certcc.github.io/CERT-Guide-to-CVD/' }],
  },
  {
    id: '17.3',
    moduleId: 17,
    boss: true,
    title: 'Day Zero',
    summary: 'A flaw in a program that everybody uses, attacks since this morning, and no patch in sight.',
    minutes: 13,
    requires: ['17.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Thursday, 09:30',
        intro: [
          { kind: 'log', title: 'warning, TLP:CLEAR', lines: ['File transfer software "QuickDrop", all versions', 'Strangers can run commands without signing in', 'Attacks observed since yesterday', 'Patch: in development, no date'] },
          { kind: 'p', text: 'A flaw that is attacked before a repair exists is called a [[zero-day|zero-day]]: the vendor had zero days to prepare. (QuickDrop is invented.)' },
        ],
      },
      {
        id: 'have', type: 'sim', phase: 'attack', title: 'Are we affected?',
        intro: [{ kind: 'p', text: 'The first question is always the same. Answer it fully, not only for the obvious places.' }],
        sim: {
          kind: 'terminal', host: 'inventory and network',
          commands: [
            { id: 'inv', command: 'inventory --program quickdrop', output: ['transfer-1    for customers       internet', 'transfer-2    for suppliers       internal only'] },
            { id: 'scan', command: 'network-scan --looks-like quickdrop', output: ['transfer-1', 'transfer-2', '10.30.7.14   unknown, "marketing-photos"   internet'] },
            { id: 'log', command: 'log transfer-1 --commands --since yesterday', output: ['no commands from outside'] },
            { id: 'log3', command: 'log 10.30.7.14 --commands --since yesterday', output: ['Wed 22:14  command from 198.51.100.7: list files', 'Wed 22:16  command from 198.51.100.7: create user'] },
            { id: 'weather', command: 'service-status', output: ['all services green'] },
          ],
          goals: [
            { id: 'list', text: 'Where is it, according to your inventory?', command: 'inv', explain: 'Two servers. One of them can be reached from the internet.' },
            { id: 'hidden', text: 'Are there installations nobody told you about?', command: 'scan', explain: 'Marketing has set up its own server for photos. Such unofficial systems are called [[shadow-it|shadow IT]]. Nobody meant any harm, there was simply no better offer.' },
            { id: 'hit', text: 'Has one of them already been attacked?', command: 'log3', explain: 'The one nobody knew about. Since last night, someone has an account there.' },
          ],
        },
        hints: ['The inventory shows what you know. How do you find what you do not know?'],
      },
      {
        id: 'measures', type: 'sim', phase: 'attack', title: 'Three servers, three answers',
        sim: {
          kind: 'triage', label: 'Servers',
          buckets: [{ id: 'off', label: 'Take offline and investigate' }, { id: 'restrict', label: 'Allow only known partners' }, { id: 'watch', label: 'Keep running, watch closely' }],
          items: [
            { id: 't1', title: 'transfer-1, for customers', facts: [{ label: 'reachable', value: 'internet' }, { label: 'signs of an attack', value: 'none' }, { label: 'use', value: '12 customers, always the same addresses' }], answer: 'restrict', why: 'With 12 known addresses, a firewall rule is enough. The customers notice nothing, and the rest of the world stays outside.', nudge: 'How many addresses really need it?' },
            { id: 't2', title: 'transfer-2, for suppliers', facts: [{ label: 'reachable', value: 'internal only' }, { label: 'signs of an attack', value: 'none' }, { label: 'use', value: 'production depends on it' }], answer: 'watch', why: 'An attacker would have to be inside already. Watch it, and prepare to switch it off.', nudge: 'Who can reach it at all?' },
            { id: 'mk', title: 'marketing-photos', facts: [{ label: 'reachable', value: 'internet' }, { label: 'signs of an attack', value: 'new account created last night' }, { label: 'use', value: 'press photos' }], answer: 'off', why: 'Already hacked. This is no longer patching, but [[incident-response|incident response]]: disconnect, save traces, look for further steps.', nudge: 'What happened there last night?' },
          ],
        },
      },
      {
        id: 'patch', type: 'choice', phase: 'understand', title: 'A helpful stranger',
        intro: [{ kind: 'p', text: '13:00. In a forum, someone offers an “unofficial patch” for download. Many people thank them. The vendor says nothing about it.' }],
        prompt: 'Do you install it?',
        options: [
          { id: 'yes', text: 'Yes, better than nothing', correct: false, feedback: 'You would run a stranger’s program on your most endangered server. Attackers know that people are desperate on such days.' },
          { id: 'test', text: 'Yes, but on the test server first', correct: false, feedback: 'A test shows whether it works. It does not show whether it contains a backdoor.' },
          { id: 'no', text: 'No. The restriction in the firewall works until the vendor delivers', correct: true, feedback: 'You have already reduced the danger. Now you can afford to wait for the genuine, signed update.' },
        ],
      },
      {
        id: 'message', type: 'choice', phase: 'defend', title: 'One question from above',
        prompt: 'The managing director has read about it in the news: “Are we affected?” What do you answer?',
        options: [
          { id: 'no', text: '“No, everything is under control.”', correct: false, feedback: 'One server was hacked. That will come out, and then your word counts for nothing.' },
          { id: 'yes', text: '“Yes, at three places. One server with press photos was hacked and is offline. The other two are protected. We are checking until 17:00 whether the attackers got further.”', correct: true, feedback: 'Honest, short, with a next time. This is all they need to know right now.' },
          { id: 'tech', text: '“There is a pre-auth RCE in QuickDrop, CVSS 9.8, we have set ACLs.”', correct: false, feedback: 'All true, and nobody upstairs understands a word.' },
        ],
      },
      {
        id: 'after', type: 'match', phase: 'defend', title: 'For the next time',
        prompt: 'Match each problem of this day to an improvement.',
        pairs: [
          { id: 'shadow', left: 'Marketing had its own server', right: 'Offer an easy official way to share files', why: 'Bans alone only make shadow IT more invisible.' },
          { id: 'open', left: 'transfer-1 was open to the whole world', right: 'Open services only for those who need them', why: 'With this, the zero-day would hardly have been a problem.' },
          { id: 'find', left: 'It took an hour to find all installations', right: 'Compare inventory and network scan automatically every week', why: 'On day zero, every hour counts.' },
          { id: 'dep', left: 'Everything depended on one product', right: 'A tested second way to exchange files', why: 'Then you can switch off the first one without fear.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Friday, 16:00',
        intro: [{ kind: 'p', text: 'The official patch is there. At the same time you read: “Attackers had left backdoors before patching.” Your check of transfer-1 shows no traces, but its logs only go back 3 days. The attacks may have begun a week ago.' }],
        prompt: 'What do you do with transfer-1?',
        options: [
          { id: 'patch', text: 'Install the patch and go into the weekend', verdict: 'weak', feedback: 'The hole is closed, but you do not know whether someone is already inside. 3 days of logs cannot answer a question about 7.' },
          { id: 'rebuild', text: 'Set up the server anew from a clean image, install the patch, change its passwords and keep the old one for investigation. Keep the restriction to 12 addresses', verdict: 'strong', feedback: 'If you cannot exclude it, act as if. For one server, that is half a day. And the restriction was a good idea even without the zero-day.' },
          { id: 'scan', text: 'Install the patch and run a virus scanner', verdict: 'workable', feedback: 'Better than nothing, but a new backdoor is often unknown to scanners. For a server at the border, that is thin.' },
          { id: 'off', text: 'Switch off QuickDrop for good', verdict: 'workable', feedback: 'It can be right in the long run. On Friday at 16:00, 12 customers have no way to send you files, and they will find one you do not like.' },
        ],
      },
    ],
    review: [
      {
        id: 'zero', prompt: 'What is a zero-day?',
        options: [
          { id: 'first', correct: true, text: 'A flaw that is attacked before there is a repair' },
          { id: 'day', correct: false, text: 'The day a company opens' },
          { id: 'harmless', correct: false, text: 'A flaw with a rating of zero' },
        ],
        explain: 'You cannot patch it, but you can reduce who can reach the program, and watch.',
      },
      {
        id: 'shadow', prompt: 'What helps best against shadow IT?',
        options: [
          { id: 'punish', correct: false, text: 'Strict punishments' },
          { id: 'offer', correct: true, text: 'A good official offer, and regular scans' },
          { id: 'ignore', correct: false, text: 'Ignoring it, it is not your server' },
        ],
        explain: 'It appears where people need something and do not get it. The scan finds the rest.',
      },
    ],
    takeaways: [
      'First question on day zero: where do we have it, including the places nobody told us about?',
      'Without a patch, limit who can reach the program.',
      'If you cannot rule out a break-in, rebuild instead of hoping.',
    ],
    sources: ['nist-40', 'ncsc-vuln', 'kev', 'nist-61', 'tlp'],
    practice: [{ label: 'NCSC: Vulnerability management', url: 'https://www.ncsc.gov.uk/collection/vulnerability-management/guidance' }],
  },
]
