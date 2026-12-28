import type { Level } from '../../engine/types'

export const module02: Level[] = [
  {
    id: '2.1',
    moduleId: 2,
    title: 'Behind the Desktop',
    summary: 'Look under the surface of a computer: programs, users and the question of who may do what.',
    minutes: 11,
    requires: ['1.3'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'The slow server',
        intro: [
          { kind: 'log', title: 'security team chat', lines: ['10:30  jonas  The file server is slow since yesterday.', '10:31  mira   Have a look. It is Linux, no windows to click.', '10:31  mira   Do not worry, the terminal does not bite.'] },
          { kind: 'p', text: 'An [[operating-system|operating system]] manages a computer: Windows, macOS and Linux are the best known. It starts programs, stores files and checks who may do what. Servers often run Linux and are controlled through a [[terminal|terminal]].' },
        ],
      },
      {
        id: 'look', type: 'sim', phase: 'attack', title: 'Look around',
        intro: [{ kind: 'p', text: 'A running program is called a [[process|process]]. Each one belongs to a user. Output is simplified.' }],
        sim: {
          kind: 'terminal', host: 'file-server',
          commands: [
            { id: 'whoami', command: 'whoami', output: ['analyst'] },
            { id: 'top', command: 'top', output: ['USER       CPU    PROGRAM', 'www-data   97 %   /tmp/.cache/kworker', 'root        1 %   backup', 'analyst     0 %   top'] },
            { id: 'ls', command: 'ls -la /tmp/.cache', output: ['-rwxr-xr-x  www-data   kworker    yesterday 03:12'] },
            { id: 'shadow', command: 'cat /etc/shadow', output: ['Permission denied'] },
            { id: 'date', command: 'date', output: ['Tue 10:41'] },
          ],
          goals: [
            { id: 'me', text: 'First find out who you are on this server.', command: 'whoami', explain: 'You are the user “analyst”. What you may do depends on it.' },
            { id: 'slow', text: 'Find out what makes the server slow.', command: 'top', explain: 'A program called kworker takes 97% of the computing power. The name imitates a real part of Linux, but the real one does not live in a hidden folder for temporary files.' },
            { id: 'since', text: 'Find out since when the file has been there.', command: 'ls', explain: 'Since yesterday, 03:12. A dot at the beginning of a name hides the folder from a normal view. It belongs to www-data, the user of the web server. So the attacker probably came in through the website.' },
            { id: 'border', text: 'Try to read the file with the password hashes.', command: 'shadow', explain: 'Denied, and that is good. The attacker has the rights of the web server and so meets the same wall. That is what [[file-permission|permissions]] are for.' },
          ],
        },
        hints: ['“whoami” means exactly what it says. “top” shows the busiest programs.'],
      },
      {
        id: 'perm', type: 'match', phase: 'understand', title: 'rwx, a secret language?',
        intro: [{ kind: 'p', text: 'Linux writes permissions as letters: r is read, w is write, x is execute. They come in three groups: for the owner, for the group and for everyone else.' }],
        prompt: 'What does it mean?',
        pairs: [
          { id: 'priv', left: 'rw- --- ---', right: 'Only the owner may read and change it', why: 'Right for passwords and keys.' },
          { id: 'team', left: 'rw- r-- ---', right: 'The owner changes it, the group may read it, others see nothing', why: 'Right for the price list of a department.' },
          { id: 'prog', left: 'rwx r-x r-x', right: 'Everyone may run it, only the owner may change it', why: 'Normal for programs.' },
          { id: 'all', left: 'rwx rwx rwx', right: 'Everyone may do everything', why: 'Often called 777. Popular as a quick fix, and almost always a mistake.' },
        ],
        hints: ['Read three letters at a time: owner, group, everyone else.'],
      },
      {
        id: 'root', type: 'choice', phase: 'understand', title: 'The almighty user',
        intro: [{ kind: 'p', text: 'On Linux, the user “root” may do everything. On Windows, administrators and the system itself have a similar role.' }],
        prompt: 'Why should the web server not run as root?',
        options: [
          { id: 'slow', text: 'Because root is slower', correct: false, feedback: 'Speed has nothing to do with it.' },
          { id: 'inherit', text: 'Because whoever hacks the website gets the rights of the web server', correct: true, feedback: 'As www-data, the attacker can use computing power. As [[root|root]], they would own the whole server. [[least-privilege|Least privilege]] applies to programs too.' },
          { id: 'forbidden', text: 'Because Linux does not allow it', correct: false, feedback: 'It does allow it. That is why it happens so often.' },
        ],
      },
      {
        id: 'fix', type: 'sim', phase: 'defend', title: 'Tidy up the permissions',
        intro: [{ kind: 'p', text: 'You check a few more files on the server. What fits, what is too open?' }],
        sim: {
          kind: 'triage', label: 'Files',
          buckets: [{ id: 'ok', label: 'Fits' }, { id: 'open', label: 'Too open' }],
          items: [
            { id: 'key', title: 'private-key.pem', facts: [{ label: 'permission', value: 'rw- r-- r--' }, { label: 'content', value: 'key of the website' }], answer: 'open', why: 'Everyone on the server can read it, also the attacker as www-data. Whoever has the key can pretend to be your website.', nudge: 'Look at the last three letters. Who is “everyone else”?' },
            { id: 'page', title: 'index.html', facts: [{ label: 'permission', value: 'rw- r-- r--' }, { label: 'content', value: 'start page of the website' }], answer: 'ok', why: 'The same letters as above, but here it is right: the page is public anyway. Permissions are only right or wrong together with the content.', nudge: 'Is the content secret?' },
            { id: 'script', title: 'backup.sh', facts: [{ label: 'permission', value: 'rwx rwx rwx' }, { label: 'runs as', value: 'root, every night' }], answer: 'open', why: 'The most dangerous one: anyone may write something into it, and at night root carries it out. Someone just has to wait until the morning.', nudge: 'Who may change it, and who runs it?' },
            { id: 'salary', title: 'salaries.csv', facts: [{ label: 'permission', value: 'rw- r-- ---' }, { label: 'group', value: 'hr' }], answer: 'ok', why: 'HR may read it, everybody else is outside.', nudge: 'Who is in the group?' },
          ],
        },
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'The quick solution',
        intro: [{ kind: 'p', text: 'Jonas: “I will just end the program, then the server is fast again.” The server holds the documents of three departments. The program came in through the website, and nobody has looked for the hole yet.' }],
        prompt: 'What do you answer?',
        options: [
          { id: 'kill', text: 'Good, end it. Fast is what everyone wants', verdict: 'weak', feedback: 'By tomorrow it will be running again. The hole is still there, and you have lost the trace in memory.' },
          { id: 'restart', text: 'Restart the server, that always helps', verdict: 'weak', feedback: 'It deletes traces, and many such programs restart by themselves.' },
          { id: 'proper', text: 'Disconnect it from the internet, save the traces, find the hole in the website, then end the program and check what else www-data could reach', verdict: 'strong', feedback: 'It takes longer today and saves you next week. A harmless-looking miner shows that a stranger can run programs on your server.' },
          { id: 'rebuild', text: 'Reinstall the server right away', verdict: 'workable', feedback: 'Clean, but with the same website the same hole comes back. First find out how they got in.' },
        ],
      },
    ],
    review: [
      {
        id: 'process', prompt: 'What decides what an attacker can do after hacking a program?',
        options: [
          { id: 'user', correct: true, text: 'The rights of the user the program runs as' },
          { id: 'size', correct: false, text: 'The size of the program' },
          { id: 'color', correct: false, text: 'The version of the desktop' },
        ],
        explain: 'So programs should run with as few rights as possible, never as root without a reason.',
      },
      {
        id: 'perm', prompt: 'A file has the permission rwx rwx rwx. What does this mean?',
        options: [
          { id: 'safe', correct: false, text: 'It is protected three times' },
          { id: 'everyone', correct: true, text: 'Everyone may read, change and run it' },
          { id: 'owner', correct: false, text: 'Only the owner may use it' },
        ],
        explain: 'Three groups: owner, group, everyone else. Here, all three may do everything.',
      },
    ],
    takeaways: [
      'Each program runs as a user. Whoever takes over the program has the rights of this user.',
      'Permissions are only right or wrong together with the content of a file.',
      'A slow server can be a symptom. Look for the cause before you repair it.',
    ],
    sources: ['gnu-permissions', 'chmod', 'nist-glossary'],
    practice: [{ label: 'OverTheWire Bandit: learn the Linux terminal as a game', url: 'https://overthewire.org/wargames/bandit/' }],
  },
  {
    id: '2.2',
    moduleId: 2,
    title: 'Small User, Big Dream',
    summary: 'An attacker with few rights looks for a way to the top. Find the ladder before they do.',
    minutes: 11,
    requires: ['2.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'One step up',
        intro: [
          { kind: 'p', text: 'Attackers rarely begin as administrators. Usually they have a normal account and look for a way to get more rights. This is called [[privilege-escalation|privilege escalation]].' },
          { kind: 'p', text: 'Your task: play it through on a Windows test computer, with permission. You are “trainee”, a normal user.' },
        ],
      },
      {
        id: 'search', type: 'sim', phase: 'attack', title: 'Find the ladder',
        sim: {
          kind: 'terminal', host: 'TEST-PC-3, as trainee',
          commands: [
            { id: 'groups', command: 'whoami /groups', output: ['Users', '(not: Administrators)'] },
            { id: 'services', command: 'services --with-path', output: ['Printer service   C:\\Program Files\\Print\\print.exe    runs as SYSTEM', 'Label printing    C:\\Labels\\label.exe                runs as SYSTEM'] },
            { id: 'acl', command: 'permissions C:\\Labels', output: ['Administrators   full access', 'Users            full access   <--'] },
            { id: 'files', command: 'search files "password"', output: ['C:\\Install\\setup-notes.txt', '   "local admin: Welcome2019, please change later"'] },
            { id: 'wall', command: 'show wallpaper', output: ['mountains.jpg'] },
          ],
          goals: [
            { id: 'who', text: 'Check what you are at the moment.', command: 'groups', explain: 'A normal user. You may use programs, but not change the system.' },
            { id: 'svc', text: 'Find programs that run with the highest rights.', command: 'services', explain: 'Services run in the background, some as SYSTEM, the most powerful account of a Windows computer. One lies in an unusual folder.' },
            { id: 'write', text: 'Check whether you can change one of them.', command: 'acl', explain: 'Any user may replace label.exe. At the next start, Windows would run the replaced program with the highest rights. That is the ladder.' },
            { id: 'note', text: 'Look for a second ladder, an even simpler one.', command: 'files', explain: 'A password in a text file, from the installation. “Change later” never happened.' },
          ],
        },
        hints: ['Look for something that runs with many rights, but can be changed with few.'],
      },
      {
        id: 'ways', type: 'match', phase: 'understand', title: 'Typical ladders',
        prompt: 'Match the weakness to its repair.',
        pairs: [
          { id: 'folder', left: 'Everyone may write into the folder of a service', right: 'Only administrators may change programs', why: 'Rule of thumb: what runs with high rights may not be changeable with low ones.' },
          { id: 'note', left: 'Passwords in installation notes', right: 'Delete them, and give each computer a different, automatic password', why: 'The same local password on all computers would open all of them.' },
          { id: 'old', left: 'A known flaw in the operating system', right: 'Install the update', why: 'A flaw that “only” gives more rights often looks harmless. Together with a phishing email, it is not.' },
          { id: 'daily', left: 'People work as administrators every day', right: 'A normal account for daily work, a second one for administration', why: 'Then the attacker does not need a ladder in the first place.' },
        ],
      },
      {
        id: 'uac', type: 'choice', phase: 'understand', title: 'The annoying question',
        intro: [{ kind: 'p', text: 'Windows sometimes asks: “Do you want to allow this app to make changes to your device?” Behind it is User Account Control. It appears when something wants administrator rights.' }],
        prompt: 'The question appears while you are just reading an email. What does it mean?',
        options: [
          { id: 'yes', text: 'Click yes, otherwise the computer will not work', correct: false, feedback: 'Then an unknown program would have all rights.' },
          { id: 'stop', text: 'Something wants to change the system, and it was not you. Say no and report it', correct: true, feedback: 'The question is only worth something if you ask yourself: did I just start this?' },
          { id: 'off', text: 'Switch the question off, it is annoying', correct: false, feedback: 'Then you will not even be told any more.' },
        ],
      },
      {
        id: 'order', type: 'order', phase: 'defend', title: 'Which hole first?',
        intro: [{ kind: 'p', text: 'You have found several ladders on 200 office computers. You can only do one thing at a time.' }],
        prompt: 'Sort by “large effect, little effort”.',
        items: [
          { id: 'note', text: 'Delete the notes with the password and change the password everywhere', why: 'It works on all 200 computers, no knowledge needed. Can be done today.' },
          { id: 'folder', text: 'Correct the permission of the folder C:\\Labels', why: 'A change that can be distributed centrally. Tomorrow.' },
          { id: 'admins', text: 'Take administrator rights from 30 people who do not need them', why: 'Needs conversations, but removes a whole class of attacks. This month.' },
          { id: 'label', text: 'Replace the label program with a new one that does not need high rights', why: 'The clean solution, but a project with money and time.' },
        ],
        hints: ['Begin with what helps an attacker without any knowledge.'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: '“But I need admin rights!”',
        intro: [{ kind: 'p', text: 'A designer is an administrator on their own computer, because a drawing program asks for it for updates, about once a month. The designer opens a lot of files from outside. “Without these rights I cannot work.”' }],
        prompt: 'What do you offer?',
        options: [
          { id: 'leave', text: 'Leave it as it is, the designer is reliable', verdict: 'weak', feedback: 'It is not about reliability. One infected file from outside gets all the rights as well.' },
          { id: 'take', text: 'Take the rights away. Updates only through a ticket', verdict: 'workable', feedback: 'Secure, but if a ticket takes two days, the designer will look for ways around you.' },
          { id: 'auto', text: 'Take the rights away, and have the update of the program installed centrally. For exceptions, there is a permission for one hour', verdict: 'strong', feedback: 'You have solved the real need: the monthly update. For the rest, there is a short, recorded exception. Security that gets the work done is accepted.' },
          { id: 'sign', text: 'Let the designer sign that they take the responsibility', verdict: 'weak', feedback: 'A signature stops no malware, and the whole company bears the damage.' },
        ],
      },
    ],
    review: [
      {
        id: 'esc', prompt: 'What is privilege escalation?',
        options: [
          { id: 'more', correct: true, text: 'Getting more rights than you were given' },
          { id: 'promotion', correct: false, text: 'A promotion with a higher salary' },
          { id: 'speed', correct: false, text: 'Making a computer faster' },
        ],
        explain: 'It often follows right after the first break-in, because normal accounts can do little.',
      },
      {
        id: 'ladder', prompt: 'A service runs with the highest rights. Every user may change its program file. Why is that dangerous?',
        options: [
          { id: 'crash', correct: false, text: 'It could crash more often' },
          { id: 'replace', correct: true, text: 'Someone can replace it, and their program gets the highest rights' },
          { id: 'space', correct: false, text: 'It takes up too much space' },
        ],
        explain: 'What runs with high rights may only be changeable with high rights.',
      },
    ],
    takeaways: [
      'Attackers begin small and look for ladders: writable services, forgotten passwords, missing updates.',
      'Separate accounts for daily work and administration take away the shortest one.',
      'Ask why somebody needs high rights. Usually there is one task behind it that can be solved differently.',
    ],
    sources: ['attack-privesc', 'ms-uac', 'cis'],
    practice: [{ label: 'TryHackMe: Windows Fundamentals', url: 'https://tryhackme.com/module/windows-fundamentals' }],
  },
  {
    id: '2.3',
    moduleId: 2,
    boss: true,
    title: 'The Computer in the Basement',
    summary: 'An unknown server has been running in the basement for years. Find out what it does before someone switches it off.',
    minutes: 12,
    requires: ['2.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Do not switch off!!!',
        intro: [
          { kind: 'log', title: 'note stuck to the device', lines: ['DO NOT SWITCH OFF!!!', '(R. Vogel, 2014)'] },
          { kind: 'p', text: 'R. Vogel retired in 2019. The caretaker wants to clear the room on Friday. You have an account on the server, and two days.' },
        ],
      },
      {
        id: 'explore', type: 'sim', phase: 'attack', title: 'What are you?',
        sim: {
          kind: 'terminal', host: 'unknown server in the basement',
          commands: [
            { id: 'about', command: 'system-info', output: ['Linux, installed 2014, last update 2018', 'running without a restart for 1,611 days'] },
            { id: 'proc', command: 'ps --all', output: ['root    gate-control   opens the car park barrier', 'root    ftp-server     file transfer, without encryption', 'root    backup-old     error since 2020'] },
            { id: 'users', command: 'last-logins', output: ['gate-user   today 07:02 (automatic)', 'rvogel      last night 02:40   from 203.0.113.9'] },
            { id: 'ports', command: 'open-ports', output: ['21   ftp           reachable from the internet', '80   gate-control  internal only'] },
            { id: 'fortune', command: 'fortune', output: ['“Never change a running system.”'] },
          ],
          goals: [
            { id: 'does', text: 'Find out what it is needed for.', command: 'proc', explain: 'It opens the barrier of the car park. Whoever switches it off on Friday locks in 200 cars. The note was right, it was just badly explained.' },
            { id: 'state', text: 'Find out how old its software is.', command: 'about', explain: 'No updates since 2018. The proud running time of 1,611 days also means that no update needing a restart was installed in all that time.' },
            { id: 'open', text: 'Find out if it can be reached from outside.', command: 'ports', explain: 'The old file transfer is open to the internet. Port 21 sends passwords without encryption.' },
            { id: 'who', text: 'Find out if somebody is still using it.', command: 'users', explain: 'R. Vogel has been retired since 2019 and signs in at 02:40 at night? Hardly. Someone else has this password.' },
          ],
        },
        hints: ['First: what is it needed for? Then: how bad is its condition? Then: who is using it?'],
      },
      {
        id: 'worst', type: 'choice', phase: 'understand', title: 'What makes it so dangerous?',
        prompt: 'Everything on this server runs as root. The attacker is signed in as rvogel, a normal user. Which combination helps them most?',
        options: [
          { id: 'old', text: 'Old software and programs that run as root', correct: true, feedback: 'A known flaw in one of these programs is enough, and they are root. In eight years without updates, there will be more than one.' },
          { id: 'gate', text: 'The barrier and the car park', correct: false, feedback: 'Annoying if somebody plays with it, but not the way to full control.' },
          { id: 'uptime', text: 'The long running time', correct: false, feedback: 'It is a hint at missing updates, but not a ladder in itself.' },
        ],
      },
      {
        id: 'now', type: 'order', phase: 'defend', title: 'What now?',
        prompt: 'Put your steps in order.',
        items: [
          { id: 'fw', text: 'Block the access from the internet at the firewall', why: 'The attacker is outside, the barrier keeps on working. The server itself has not been touched.' },
          { id: 'lock', text: 'Lock the account rvogel and end its session', why: 'In case there is another way in.' },
          { id: 'copy', text: 'Make a copy of the disk', why: 'As evidence, and as insurance: if the old device breaks, the barrier can be brought back.' },
          { id: 'spread', text: 'Check whether other systems were reached from here', why: 'The server stood in the internal network. Perhaps it was only the entrance.' },
          { id: 'new', text: 'Move the barrier control to a new, maintained system', why: 'Then the caretaker can finally clear the basement.' },
        ],
        hints: ['What stops the attacker at once without blocking the car park?'],
      },
      {
        id: 'process', type: 'match', phase: 'defend', title: 'How could this happen?',
        prompt: 'Match each cause to a rule that prevents it.',
        pairs: [
          { id: 'owner', left: 'Nobody knew the server', right: 'Every system is on a list, with an owner', why: 'No entry, no network connection.' },
          { id: 'leave', left: 'The account of a pensioner still worked', right: 'Accounts are closed on the last working day', why: 'HR tells IT, automatically and always.' },
          { id: 'eol', left: 'No updates for eight years', right: 'An end date for each operating system', why: 'Manufacturers announce the end of updates years in advance. Put it in the calendar.' },
          { id: 'note', left: 'A note instead of documentation', right: 'One page per system: what for, who, how to restore', why: 'R. Vogel meant well. One page would have saved everybody two days.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Friday, 10:00',
        intro: [{ kind: 'p', text: 'The new control for the barrier costs 6,000 euros and will be ready in three weeks. The caretaker is standing there with a trolley. Access from the internet is closed, and your search in other systems has found nothing.' }],
        prompt: 'What happens to the old server?',
        options: [
          { id: 'off', text: 'Switch it off today, the barrier stays open for three weeks', verdict: 'workable', feedback: 'Quite possible! An open barrier is cheap. But ask first whether strangers may drive onto the factory site for three weeks.' },
          { id: 'forever', text: 'Leave it, now that the internet access is closed', verdict: 'weak', feedback: 'So it will still be standing there in 2034, with a second note next to the first.' },
          { id: 'fence', text: 'Leave it for three weeks in a network of its own with only the barrier, watched, with your name and the switch-off date on the note', verdict: 'strong', feedback: 'A temporary solution with an owner and an end date. The new note says: “May be switched off from 20 January. Questions to me.”' },
          { id: 'update', text: 'Install all updates since 2018 today', verdict: 'weak', feedback: 'After eight years, probably nothing will work afterwards, least of all the barrier. And an attacker who was already inside is not thrown out by updates.' },
        ],
      },
    ],
    review: [
      {
        id: 'uptime', prompt: 'A server has been running for 1,600 days without a restart. What does this tell you?',
        options: [
          { id: 'good', correct: false, text: 'It is especially secure' },
          { id: 'updates', correct: true, text: 'Important updates are probably missing' },
          { id: 'new', correct: false, text: 'It is brand new' },
        ],
        explain: 'Many updates of the operating system only work after a restart.',
      },
      {
        id: 'leave', prompt: 'Someone leaves the company. What happens to the account?',
        options: [
          { id: 'close', correct: true, text: 'It is closed on the last day' },
          { id: 'keep', correct: false, text: 'It stays open, in case of questions' },
          { id: 'share', correct: false, text: 'The successor uses it' },
        ],
        explain: 'Nobody notices when a forgotten account is misused, because nobody misses it.',
      },
    ],
    takeaways: [
      'Find out what a system is for before you switch it off, and who is using it before you keep it.',
      'Every system needs an owner, a purpose and an end date.',
      'Cut off the way for attackers first. Then you have time to do the rest properly.',
    ],
    sources: ['cis', 'attack-privesc', 'nist-40', 'gnu-permissions'],
    practice: [{ label: 'OverTheWire Bandit: learn the Linux terminal as a game', url: 'https://overthewire.org/wargames/bandit/' }],
  },
]
