import type { Level } from '../../engine/types'

export const module07: Level[] = [
  {
    id: '7.1',
    moduleId: 7,
    title: 'Seen from Outside',
    summary: 'What can a stranger find out about your company without touching it? More than you would like.',
    minutes: 11,
    requires: ['1.3'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Only what is public',
        intro: [
          { kind: 'log', title: 'security team chat', lines: ['mira   Imagine you know nothing about us.', 'mira   Find out what a stranger could learn', 'mira   in one afternoon. Only public sources.', 'mira   No sign-in, no tricks, no contact.'] },
          { kind: 'p', text: 'Attacks often begin with reading. Collecting information about a target is called [[reconnaissance|reconnaissance]]. If it uses only public sources, one speaks of [[osint|OSINT]], open source intelligence.' },
          { kind: 'note', text: 'Here you research your own fictional company on its behalf. Collecting information about private people is a different matter: it can hurt them and break data protection law.' },
        ],
      },
      {
        id: 'search', type: 'sim', phase: 'attack', title: 'One afternoon',
        sim: {
          kind: 'terminal', host: 'research, public sources only',
          commands: [
            { id: 'jobs', command: 'read job-offers', output: ['“You will look after our mail server MailPro 11', ' and our VPN from Northgate...”'] },
            { id: 'certs', command: 'search certificate-log torvane.example', output: ['www.torvane.example', 'service.torvane.example', 'vpn.torvane.example', 'test-shop.torvane.example', 'old-intranet.torvane.example'] },
            { id: 'press', command: 'read press-photos', output: ['“Our new control room”: on a monitor in the background,', 'a yellow note: Wi-Fi hall2 / Torvane!2024'] },
            { id: 'staff', command: 'read career-network', output: ['Dana Reuter, accounting, “on parental leave until March”', 'Tim Becker, purchasing, “new in the team, so excited!”'] },
            { id: 'weather', command: 'read weather', output: ['light rain'] },
          ],
          goals: [
            { id: 'tech', text: 'Find out which technology the company uses.', command: 'jobs', explain: 'Job offers reveal product and version. An attacker now knows which flaws are worth looking for.' },
            { id: 'names', text: 'Find servers that are not linked on the website.', command: 'certs', explain: 'Every publicly trusted [[certificate|certificate]] is entered in public lists, so that forgeries are noticed. A side effect: names of forgotten servers can be read there. “test-shop” and “old-intranet” sound interesting.' },
            { id: 'people', text: 'Find people for a believable phishing email.', command: 'staff', explain: 'Tim is new and does not know everyone yet. Dana is away. An email “from Dana’s stand-in” to Tim would be quite believable.' },
            { id: 'photo', text: 'Find something that should never have been published.', command: 'press', explain: 'A password in the background of a press photo. This happens to big companies and TV stations as well.' },
          ],
        },
        hints: ['Who writes publicly about technology? Who has to describe tasks precisely?'],
      },
      {
        id: 'passive', type: 'choice', phase: 'understand', title: 'Have they noticed anything?',
        prompt: 'What would Torvane have seen of your afternoon in its logs?',
        options: [
          { id: 'all', text: 'Everything, each request is recorded', correct: false, feedback: 'You looked at other websites. Torvane has no logs of those.' },
          { id: 'nothing', text: 'Almost nothing', correct: true, feedback: 'This is called passive reconnaissance: no contact with the target. So you cannot detect it, only make sure that there is little to find.' },
          { id: 'photos', text: 'Only that someone looked at the press photos', correct: false, feedback: 'That is perhaps one of 500 visitors that day. Nobody would notice.' },
        ],
      },
      {
        id: 'puzzle', type: 'match', phase: 'understand', title: 'From piece to picture',
        intro: [{ kind: 'p', text: 'Each piece looks harmless alone.' }],
        prompt: 'What does an attacker make of it?',
        pairs: [
          { id: 'version', left: 'Name and version of the mail server', right: 'Search for known flaws in this version', why: 'A list of [[cve|CVE]] numbers for a product is found in seconds.' },
          { id: 'format', left: 'An email address of the press office', right: 'Guess the addresses of all colleagues', why: 'If one is called first.last, so are the others.' },
          { id: 'org', left: 'Who is new, who is away', right: 'Choose the right victim and the right story', why: 'You know this as [[spear-phishing|spear phishing]].' },
          { id: 'test', left: 'The name of a test server', right: 'Look for the least protected entrance', why: 'Test systems often have old software and simple passwords.' },
        ],
      },
      {
        id: 'clean', type: 'sim', phase: 'defend', title: 'What do you do about it?',
        intro: [{ kind: 'p', text: 'Not everything can be hidden. A company has to be found, after all.' }],
        sim: {
          kind: 'triage', label: 'Findings',
          buckets: [{ id: 'now', label: 'Fix today' }, { id: 'change', label: 'Do it differently in future' }, { id: 'live', label: 'Live with it' }],
          items: [
            { id: 'photo', title: 'Photo with the Wi-Fi password', facts: [{ label: 'online for', value: '7 months' }], answer: 'now', why: 'Change the password, then replace the photo. In this order: the picture has long been copied elsewhere.', nudge: 'Does it help to delete the photo?' },
            { id: 'job', title: 'Job offer with version numbers', facts: [{ label: 'purpose', value: 'find experts' }], answer: 'change', why: '“Experience with mail servers” is enough. Details can be told in the interview.', nudge: 'Does the reader need the version?' },
            { id: 'board', title: 'Names of the management on the website', facts: [{ label: 'purpose', value: 'required by law in many countries' }], answer: 'live', why: 'Has to be public. So train these people especially well and protect their accounts strongly.', nudge: 'May you remove it at all?' },
            { id: 'old', title: 'old-intranet can be reached from the internet', facts: [{ label: 'use', value: 'none since 2021' }], answer: 'now', why: 'Hiding the name is no help, switching off is. The smaller the [[attack-surface|attack surface]], the less there is to find.', nudge: 'Who needs this server?' },
          ],
        },
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'A ban on posting?',
        intro: [{ kind: 'p', text: 'The managing director is shocked by your report: “From now on, nobody may write anything about the company on the internet!”' }],
        prompt: 'What do you suggest?',
        options: [
          { id: 'ban', text: 'Good idea, a complete ban', verdict: 'weak', feedback: 'It can hardly be checked, it annoys everybody, and new applicants will never hear about you.' },
          { id: 'guide', text: 'One page with examples: what is fine, what is not, whom to ask. A short check of photos before publication. And the same afternoon of research every six months', verdict: 'strong', feedback: 'People do not want to do any harm, they just do not see the piece of the puzzle. Your repeated look from outside shows whether it works.' },
          { id: 'nothing', text: 'Do nothing, everything is public anyway', verdict: 'weak', feedback: 'Some of it does not have to be. A password in a photo is not fate.' },
          { id: 'service', text: 'Hire a service that watches the web for the company name', verdict: 'workable', feedback: 'It helps to find things, but only after they are out. Without the page with examples, you will be cleaning up forever.' },
        ],
      },
    ],
    review: [
      {
        id: 'passive', prompt: 'Why can a company hardly notice passive reconnaissance?',
        options: [
          { id: 'fast', correct: false, text: 'Because it is very fast' },
          { id: 'contact', correct: true, text: 'Because there is no contact with its systems' },
          { id: 'night', correct: false, text: 'Because it happens at night' },
        ],
        explain: 'The attacker reads other people’s websites and lists. So all you can do is reduce what can be found there.',
      },
      {
        id: 'photo', prompt: 'A password can be seen in a published photo. What comes first?',
        options: [
          { id: 'delete', correct: false, text: 'Delete the photo' },
          { id: 'change', correct: true, text: 'Change the password' },
          { id: 'blur', correct: false, text: 'Make the photo blurry' },
        ],
        explain: 'Copies of the photo may exist everywhere. The password is what you still control.',
      },
    ],
    takeaways: [
      'Attackers read before they act. Harmless pieces become a plan.',
      'You cannot see passive reconnaissance, but you can leave less lying around.',
      'Do the research on yourself regularly, before others do it.',
    ],
    sources: ['attack-recon', 'attack-identity', 'rfc5280', 'bsi-social'],
    practice: [{ label: 'TryHackMe: Passive Reconnaissance', url: 'https://tryhackme.com/room/passiverecon' }],
  },
  {
    id: '7.2',
    moduleId: 7,
    title: 'Knocking on Doors',
    summary: 'Now the attacker comes closer. Read a scan from both sides: as the one who knocks and the one who hears it.',
    minutes: 11,
    requires: ['7.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'From reading to knocking',
        intro: [
          { kind: 'p', text: 'You know that open [[port|ports]] are like doors. A [[port-scan|port scan]] knocks on many of them and notes which ones open. This is active reconnaissance: there is contact, so there are traces.' },
          { kind: 'note', text: 'Scanning other people’s systems without permission can be illegal, depending on the country, and always causes trouble. You scan your own servers here, on behalf of the company, and everything is simulated.' },
        ],
      },
      {
        id: 'scan', type: 'sim', phase: 'attack', title: 'Knock on your own doors',
        sim: {
          kind: 'terminal', host: 'scan of our own addresses, with permission',
          commands: [
            { id: 'hosts', command: 'scan 192.0.2.0/28 --who-is-there', output: ['192.0.2.10   answers   service', '192.0.2.11   answers   www', '192.0.2.13   answers   (no name in our list)'] },
            { id: 'ports', command: 'scan 192.0.2.13 --ports', output: ['22     open     remote administration', '443    open     website', '8080   open     website, second', '27017  open     database'] },
            { id: 'version', command: 'scan 192.0.2.13 --versions', output: ['8080   "Admin panel 1.2 (demo)"', '27017  database, sign-in: NOT REQUIRED'] },
            { id: 'full', command: 'scan 192.0.2.13 --try-to-break-in', output: ['not part of your permission'] },
          ],
          goals: [
            { id: 'live', text: 'Find out which of your addresses answer.', command: 'hosts', explain: 'Three. One of them is not on your list. You already know this kind of surprise.' },
            { id: 'doors', text: 'Which doors are open on the unknown one?', command: 'ports', explain: 'Four. For a website, one would be enough.' },
            { id: 'what', text: 'What is behind them?', command: 'version', explain: 'A demo of an admin panel and a database that demands no sign-in. There is nothing left to hack here, only to open.' },
          ],
        },
        hints: ['From far to near: who is there, which doors, what is behind them?'],
      },
      {
        id: 'answers', type: 'match', phase: 'understand', title: 'What a door answers',
        prompt: 'What do the answers of a scan mean?',
        pairs: [
          { id: 'open', left: 'open', right: 'A service is listening here', why: 'Ask yourself: does it have to listen to the whole world?' },
          { id: 'closed', left: 'closed', right: 'The computer answers, but nothing is running here', why: 'It reveals that a computer exists.' },
          { id: 'filtered', left: 'filtered', right: 'No answer, probably a firewall in between', why: 'The knocking simply disappears. That is usually what you want.' },
        ],
      },
      {
        id: 'other', type: 'sim', phase: 'understand', title: 'The other side of the door',
        intro: [{ kind: 'p', text: 'The same evening, you look at your firewall log. Everyone gets scanned all day long. What is worth your time?' }],
        sim: {
          kind: 'triage', label: 'Lines from the firewall log',
          buckets: [{ id: 'noise', label: 'Background noise' }, { id: 'look', label: 'Take a closer look' }],
          items: [
            { id: 'one', title: '198.51.100.4 knocks on port 23 of all addresses', facts: [{ label: 'result', value: 'all blocked' }, { label: 'frequency', value: 'hundreds of such senders per day' }], answer: 'noise', why: 'Automatic programs search the whole internet for old devices. Nobody means you personally.', nudge: 'Is this aimed at you?' },
            { id: 'slow', title: '203.0.113.50: one port every ten minutes, for three days', facts: [{ label: 'result', value: 'tests only your VPN and mail server' }, { label: 'frequency', value: 'one sender' }], answer: 'look', why: 'Somebody is patient and wants to stay unnoticed. And they know where to look. This is more interesting than 10,000 loud attempts.', nudge: 'Who goes to the trouble of being this slow?' },
            { id: 'inside', title: '10.20.4.61 knocks on 250 internal addresses', facts: [{ label: 'device', value: 'computer in reception' }, { label: 'time', value: '20:15' }], answer: 'look', why: 'The most important line! A scan from the inside means that somebody may already be there. A reception computer has no reason to do this.', nudge: 'Look at the sender. Where is it?' },
            { id: 'research', title: '192.0.2.200 (research project) asks for port 443', facts: [{ label: 'result', value: 'normal website' }, { label: 'frequency', value: 'once a week' }], answer: 'noise', why: 'Universities and companies measure the internet regularly. Many say so openly.', nudge: 'What did it achieve?' },
          ],
        },
        hints: ['More important than the amount: is it aimed at you, and does it come from inside?'],
      },
      {
        id: 'reduce', type: 'choice', phase: 'defend', title: 'The unknown server',
        intro: [{ kind: 'p', text: 'It turns out: a former working student set up the server for a demonstration two years ago. The database contains 300 real customer addresses.' }],
        prompt: 'What do you do first?',
        options: [
          { id: 'pw', text: 'Set a password for the database', correct: false, feedback: 'Better than nothing, but the demo server with its admin panel stays open. And nobody needs it.' },
          { id: 'off', text: 'Take it offline, keep a copy, and check in the logs who has accessed the database', correct: true, feedback: 'Nobody needs it, so away from the network with it. But with 300 real addresses open for two years, you must find out if somebody took them. Data protection has to know too.' },
          { id: 'hide', text: 'Move the database to a different port so that nobody finds it', correct: false, feedback: 'A scan checks all 65,535 ports if necessary. Hiding is not protection.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Block all scanners?',
        intro: [{ kind: 'p', text: 'Jonas suggests: “Let us block every address that scans us, automatically and forever.” The list would grow by about 3,000 addresses per day.' }],
        prompt: 'What do you think?',
        options: [
          { id: 'yes', text: 'Good idea, then there will be peace', verdict: 'weak', feedback: 'Addresses change hands. In a few months you will be blocking customers, and attackers will use new addresses anyway.' },
          { id: 'surface', text: 'Put the time into fewer open doors: a monthly scan of our own, an alarm for new open ports, and an alarm for scans from inside', verdict: 'strong', feedback: 'You cannot stop anyone from knocking. But you can make sure that nobody opens, and notice if the knocking comes from inside.' },
          { id: 'hours', text: 'Block them automatically for 24 hours', verdict: 'workable', feedback: 'Reduces the noise and does little harm. It does not stop patient attackers, and it does not close a single open door.' },
          { id: 'ignore', text: 'Ignore all scans', verdict: 'weak', feedback: 'For most of them, that is fine. But then you will overlook the computer in reception as well.' },
        ],
      },
    ],
    review: [
      {
        id: 'inside', prompt: 'Which scan should worry you most?',
        options: [
          { id: 'far', correct: false, text: 'One from a distant country' },
          { id: 'in', correct: true, text: 'One from a computer in your own network' },
          { id: 'fast', correct: false, text: 'The fastest one' },
        ],
        explain: 'Scans from outside are part of everyday life. One from inside often means that an attacker is already there.',
      },
      {
        id: 'hide', prompt: 'Does it help to move a service to an unusual port?',
        options: [
          { id: 'little', correct: true, text: 'Hardly, a scan finds it anyway' },
          { id: 'yes', correct: false, text: 'Yes, nobody looks there' },
          { id: 'law', correct: false, text: 'No, it is forbidden' },
        ],
        explain: 'It reduces some noise in the logs. Real protection is a closed door or a good lock.',
      },
    ],
    takeaways: [
      'A port scan shows open doors. Do it on your own systems before strangers do.',
      'Scans from outside are weather. Scans from inside are an alarm.',
      'What nobody needs should not be reachable. Hiding it does not count.',
    ],
    sources: ['attack-scan', 'rfc6335', 'nist-115', 'gdpr'],
    practice: [{ label: 'TryHackMe: Nmap, a tool for scans, in a legal practice environment', url: 'https://tryhackme.com/room/furthernmap' }],
  },
  {
    id: '7.3',
    moduleId: 7,
    boss: true,
    title: 'The File on Torvane',
    summary: 'You find a dossier about your company, written by an attacker. Read it, and spoil their plan.',
    minutes: 12,
    requires: ['7.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'A present from the authorities',
        intro: [
          { kind: 'log', title: 'call from the police', lines: ['“We have seized a server of a criminal group.', 'There is a file about your company on it.', 'Created three weeks ago, last change yesterday.”'] },
          { kind: 'p', text: 'The police have allowed you to use the file. Somebody has been doing their homework. The attack has not happened yet, as far as you know.' },
        ],
      },
      {
        id: 'file', type: 'sim', phase: 'attack', title: 'Read their notes',
        intro: [{ kind: 'p', text: 'Sort the notes by how the attackers must have got them. That tells you how close they already are.' }],
        sim: {
          kind: 'triage', label: 'Notes from the file',
          buckets: [{ id: 'public', label: 'Read publicly' }, { id: 'active', label: 'Scanned or tested' }, { id: 'inside', label: 'Only known inside' }],
          items: [
            { id: 'weber', title: '“T. Becker, purchasing, new since October, loves sailing”', facts: [{ label: 'date', value: '3 weeks ago' }], answer: 'public', why: 'From a career network and a public photo.', nudge: 'Where would you find this?' },
            { id: 'vpn', title: '“vpn.torvane.example: version 9.1, no second factor for group EXTERNAL”', facts: [{ label: 'date', value: '10 days ago' }], answer: 'active', why: 'They tested the sign-in. This must be in your logs.', nudge: 'Can you read this somewhere, or do you have to try it?' },
            { id: 'org', title: '“Payments above 50,000 need two signatures, Ms. Reuter’s stand-in is Mr. Lang”', facts: [{ label: 'date', value: 'yesterday' }], answer: 'inside', why: 'This is not written anywhere publicly. Someone has told them, or they are already reading along.', nudge: 'Who knows this?' },
            { id: 'office', title: '“Office in Hamburg closes on 24 December”', facts: [{ label: 'date', value: '2 weeks ago' }], answer: 'public', why: 'It is on the website, with best wishes for the holidays. A practical date for an attack.', nudge: 'Do customers need to know this?' },
          ],
        },
        hints: ['Ask with every note: could I have found this out in an afternoon?'],
      },
      {
        id: 'plan', type: 'choice', phase: 'attack', title: 'What are they planning?',
        prompt: 'Put the pieces together. Which attack is the most likely?',
        options: [
          { id: 'ddos', text: 'Flooding the website', correct: false, feedback: 'For that, nobody needs to know who signs payments.' },
          { id: 'steal', text: 'Stealing drawings from development', correct: false, feedback: 'The notes do not contain a single name from development.' },
          { id: 'pay', text: 'A forged payment around the holidays, when the usual people are away', correct: true, feedback: 'Payment rules, stand-ins, holidays and a newcomer in purchasing. This looks like [[bec|business email compromise]]. The VPN could be plan B.' },
        ],
      },
      {
        id: 'inside', type: 'sim', phase: 'understand', title: 'Are they already reading along?',
        intro: [{ kind: 'p', text: 'The note from yesterday worries you.' }],
        sim: {
          kind: 'terminal', host: 'log search',
          commands: [
            { id: 'rule', command: 'search mailbox-rules --new --30d', output: ['h.lang   “forward all to h.lang.private@mail.example”', '         created 4 days ago'] },
            { id: 'login', command: 'search logins h.lang --30d', output: ['4 days ago 22:31   web mail   203.0.113.61   new device', '         password correct, no second factor'] },
            { id: 'vpn', command: 'search vpn --group EXTERNAL --30d', output: ['11 failed attempts, 0 successful'] },
            { id: 'canteen', command: 'search canteen', output: ['Thursday: potato soup'] },
          ],
          goals: [
            { id: 'leak', text: 'Find out if someone is reading emails from accounting.', command: 'rule', explain: 'The mailbox of H. Lang forwards everything to the outside. It looks like a private address of H. Lang, but anyone can create such an address.' },
            { id: 'how', text: 'Find out how that happened.', command: 'login', explain: 'Someone knew the password, and web mail did not demand a second factor.' },
            { id: 'vpn', text: 'Check whether plan B worked as well.', command: 'vpn', explain: 'Not so far. But the gap for the group EXTERNAL is real. Close it today.' },
          ],
        },
        hints: ['How would you read someone’s emails over weeks without signing in every day?'],
      },
      {
        id: 'spoil', type: 'order', phase: 'defend', title: 'Spoil the plan',
        prompt: 'Put your measures in order.',
        items: [
          { id: 'police', text: 'Quickly agree with the police that you may act now', why: 'They know more than you do. Acting without a word could ruin their case. If money or data is flowing out, do not wait.' },
          { id: 'lang', text: 'Lock the account of H. Lang, delete the rule, end all sessions', why: 'From now on, the attackers are blind.' },
          { id: 'pay', text: 'Check all payments and changed bank details of the last days', why: 'Perhaps the forged invoice has already arrived.' },
          { id: 'mfa', text: 'Demand a second factor for web mail and the group EXTERNAL', why: 'Both entrances from the file are closed.' },
          { id: 'warn', text: 'Warn accounting and purchasing personally, with the concrete trick', why: '“You could get an email from Mr. Lang about an urgent payment” helps more than “please be careful”.' },
        ],
        hints: ['Who has to know about it before you act? What stops the reading?'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'What do you learn from the file?',
        intro: [{ kind: 'p', text: 'The plan is spoiled. Management gives you 20,000 euros to “make sure that nobody can write such a file again”.' }],
        prompt: 'What do you answer?',
        options: [
          { id: 'secret', text: 'Take everything about the company off the internet', verdict: 'weak', feedback: 'Impossible, and it was not the public notes that made the attack possible, but the missing second factor.' },
          { id: 'honest', text: 'Nobody can prevent that. But we can make sure that a file is worth nothing: second factor everywhere, call back for payments, and twice a year we write the file about ourselves', verdict: 'strong', feedback: 'You correct the goal and offer a better one. Knowledge about you should not be enough to harm you.' },
          { id: 'monitor', text: 'Buy a service that searches criminal forums for our name', verdict: 'workable', feedback: 'It can warn you early, and here a warning came by luck. But a warning alone closes no door.' },
          { id: 'training', text: 'Train everyone for one day on social media', verdict: 'workable', feedback: 'It does not hurt, but the harmful information came from a mailbox, not from social media.' },
        ],
      },
    ],
    review: [
      {
        id: 'rule', prompt: 'What is a typical sign that someone is secretly reading a mailbox?',
        options: [
          { id: 'forward', correct: true, text: 'A new rule that forwards or hides emails' },
          { id: 'spam', correct: false, text: 'A lot of spam' },
          { id: 'full', correct: false, text: 'The mailbox is full' },
        ],
        explain: 'It continues to work even after the attacker has signed out. So always check the rules when an account was taken over.',
      },
      {
        id: 'worth', prompt: 'You cannot keep all information about your company secret. What follows from this?',
        options: [
          { id: 'giveup', correct: false, text: 'Protection is pointless' },
          { id: 'enough', correct: true, text: 'Knowledge alone must not be enough to harm you' },
          { id: 'offline', correct: false, text: 'The company has to leave the internet' },
        ],
        explain: 'Second factors and call-backs also work against someone who knows everything about you.',
      },
    ],
    takeaways: [
      'How somebody could have learned something tells you how close they are.',
      'Look for forwarding rules when emails leak.',
      'Plan so that knowledge about you is not enough to harm you.',
    ],
    sources: ['attack-recon', 'attack-identity', 'attack-scan', 'ncsc-phishing', 'nist-61'],
    practice: [{ label: 'MITRE ATT&CK: Reconnaissance', url: 'https://attack.mitre.org/tactics/TA0043/' }],
  },
]
