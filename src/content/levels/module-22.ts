import type { Level } from '../../engine/types'

export const module22: Level[] = [
  {
    id: '22.1',
    moduleId: 22,
    title: 'Machines First',
    summary: 'In the factory, other rules apply. A wrong click here does not delete a file, it moves steel.',
    minutes: 12,
    requires: ['14.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Safety shoes instead of a hoodie',
        intro: [
          { kind: 'p', text: 'Today you are in hall 2. Computers here control machines, valves and conveyor belts. This is called [[ot|OT]], operational technology. IT moves data, OT moves things.' },
          { kind: 'log', title: 'foreman Petra Ahlers', lines: ['“Last year someone from IT scanned our network.', 'The filling line stopped for three hours.', 'So please: hands in your pockets.”'] },
        ],
      },
      {
        id: 'plc', type: 'sim', phase: 'attack', title: 'Look, do not touch',
        intro: [{ kind: 'p', text: 'Petra allows you to listen in on a test stand. A [[plc|PLC]] is a small, robust computer that controls a machine. It speaks [[modbus|Modbus]], a language from 1979.' }],
        sim: {
          kind: 'terminal', host: 'test stand, not connected to production',
          commands: [
            { id: 'listen', command: 'listen modbus', output: ['control room -> PLC   read temperature    -> 71 °C', 'control room -> PLC   read valve          -> open', '(everything readable, not encrypted)'] },
            { id: 'write', command: 'send from my laptop: "close valve"', output: ['PLC: OK', 'valve: closed', '(no question about who I am)'] },
            { id: 'limit', command: 'send from my laptop: "temperature 400 °C"', output: ['PLC: OK, target 400 °C', 'separate safety controller: heater OFF at 95 °C'] },
            { id: 'age', command: 'show PLC --about', output: ['built 2009, planned until 2034', 'last update: 2013'] },
          ],
          goals: [
            { id: 'read', text: 'Find out if you can read the conversation.', command: 'listen', explain: 'Anyone in this network can listen. In 1979, there was no internet in the factory, only a cable between two devices.' },
            { id: 'auth', text: 'Find out if the PLC checks who is giving the order.', command: 'write', explain: 'It does not. The classic protocol has neither password nor sender check. That is not a bug that somebody forgot. It was built for a world without strangers.' },
            { id: 'safe', text: 'Find out what stops a dangerous order.', command: 'limit', explain: 'A second, independent controller only watches over safety. It is the last line between a hacked PLC and an injured person. So it must never be reachable from the same network.' },
          ],
        },
        hints: ['Listen first, then ask who is allowed to speak.'],
      },
      {
        id: 'order', type: 'order', phase: 'understand', title: 'What counts most here?',
        intro: [{ kind: 'p', text: 'In the office, confidentiality often comes first. In the hall, it is different.' }],
        prompt: 'Sort by importance in the factory.',
        items: [
          { id: 'safety', text: 'Nobody gets hurt', why: 'Safety stands above everything. No measure may endanger it, not even a security measure.' },
          { id: 'avail', text: 'The machine runs', why: 'Availability: a standstill costs money every minute, and some processes cannot simply be interrupted.' },
          { id: 'integrity', text: 'Values and orders are correct', why: 'Integrity: a wrong temperature ruins the product, or worse.' },
          { id: 'conf', text: 'Nobody reads the values', why: 'Confidentiality: recipes can be secret, but the temperature of a pump rarely is.' },
        ],
      },
      {
        id: 'habits', type: 'sim', phase: 'understand', title: 'Good IT habits, dangerous here?',
        sim: {
          kind: 'triage', label: 'Habits from the office',
          buckets: [{ id: 'good', label: 'Works here too' }, { id: 'adapt', label: 'Only adapted' }, { id: 'danger', label: 'Dangerous here' }],
          items: [
            { id: 'lock', title: 'Lock the screen after 5 minutes', facts: [{ label: 'where', value: 'control panel with emergency functions' }], answer: 'danger', why: 'In an emergency, nobody wants to look for a password. Better: a locked door to the control room.', nudge: 'What if something is smoking?' },
            { id: 'patch', title: 'Install updates every month', facts: [{ label: 'machine', value: 'runs around the clock' }], answer: 'adapt', why: 'Collect them, test them with the manufacturer and install them in the next planned standstill. Until then, protect the surroundings.', nudge: 'When may the machine stop?' },
            { id: 'scan', title: 'Scan the network for flaws', facts: [{ label: 'devices', value: 'some crash with unexpected requests' }], answer: 'adapt', why: 'Better to listen passively, or scan only during a standstill and with Petra beside you.', nudge: 'Remember what Petra said at the beginning.' },
            { id: 'backup', title: 'Keep copies of programs and settings', facts: [{ label: 'of', value: 'all PLCs, stored separately' }], answer: 'good', why: 'Absolutely. If a PLC fails, the program is worth more than the device.', nudge: 'Does it disturb the machine?' },
            { id: 'inventory', title: 'Keep a list of all devices', facts: [{ label: 'method', value: 'walk through the hall with Petra' }], answer: 'good', why: 'The beginning of everything, here even more so. Some devices are in cabinets that nobody has opened for ten years.', nudge: 'Does it disturb the machine?' },
          ],
        },
      },
      {
        id: 'usb', type: 'choice', phase: 'defend', title: 'The technician with the USB stick',
        intro: [{ kind: 'p', text: 'A technician from the machine builder wants to install an update from a USB stick. The hall has no internet connection, “so nothing can happen”.' }],
        prompt: 'What do you do?',
        options: [
          { id: 'fine', text: 'Let them. Without internet there is no danger', correct: false, feedback: 'The stick was in many other factories before. Malware also travels in jacket pockets. This is how Stuxnet, one of the best known attacks on industrial plants, is believed to have crossed such a gap.' },
          { id: 'check', text: 'Check the stick on a separate computer, copy the update to a stick of your own, save the old program first', correct: true, feedback: 'Ten minutes. And with the saved program, there is a way back if the update does not fit.' },
          { id: 'send', text: 'Send the technician away', correct: false, feedback: 'Then the machine stays without an update. The technician is not the problem, the unchecked stick is.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'A strange value',
        intro: [{ kind: 'p', text: 'Tuesday, 14:00. A PLC on the filling line has received an order from an office computer that has never done this before. The line runs normally. An abrupt stop would destroy 12,000 euros worth of material, and Petra says that a sudden stop of the pump is not without danger.' }],
        prompt: 'What do you suggest?',
        options: [
          { id: 'stop', text: 'Pull the plug on the line at once', verdict: 'weak', feedback: 'Right in the office, perhaps dangerous here. Never stop a process without the people who understand it.' },
          { id: 'cut', text: 'Cut the connection between office and hall, compare the values with Petra at the machine, and let her decide on an orderly stop', verdict: 'strong', feedback: 'The attacker loses the way in, the line stays under control. The decision about the process is made by those who know it. This cooperation has to be practised beforehand.' },
          { id: 'watch', text: 'Keep watching, everything is running normally', verdict: 'weak', feedback: 'The display shows what the PLC says. If someone controls the PLC, the display can lie.' },
          { id: 'office', text: 'First examine the office computer thoroughly', verdict: 'workable', feedback: 'It needs to be done, but it takes hours. During this time, the way to the machine is open.' },
        ],
      },
    ],
    review: [
      {
        id: 'first', prompt: 'What comes first in OT security?',
        options: [
          { id: 'conf', correct: false, text: 'That nobody reads the data' },
          { id: 'people', correct: true, text: 'That nobody gets hurt' },
          { id: 'update', correct: false, text: 'That all updates are installed' },
        ],
        explain: 'Then the running plant and correct values. Confidentiality usually comes last.',
      },
      {
        id: 'modbus', prompt: 'Why is an open connection to an old PLC so dangerous?',
        options: [
          { id: 'auth', correct: true, text: 'Many do not check who sends an order' },
          { id: 'slow', correct: false, text: 'They answer too slowly' },
          { id: 'loud', correct: false, text: 'They become too loud' },
        ],
        explain: 'Protocols such as classic Modbus come from a time without strangers in the network.',
      },
    ],
    takeaways: [
      'IT moves data, OT moves things. Safety of people comes before everything.',
      'Old industrial protocols trust everyone, so the network has to be the lock.',
      'Never act on machines without the people who run them.',
    ],
    sources: ['nist-82', 'modbus-spec', 'ncsc-ot', 'attack-ics'],
    practice: [{ label: 'MITRE ATT&CK for ICS', url: 'https://attack.mitre.org/matrices/ics/' }],
  },
  {
    id: '22.2',
    moduleId: 22,
    title: 'Zones and Conduits',
    summary: 'Draw borders through the factory and decide who may cross them. And then the coffee machine wants in.',
    minutes: 12,
    requires: ['22.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'One network for everything',
        intro: [
          { kind: 'p', text: 'You cannot renew the old machines. But you can decide who gets near them. The series of standards [[iec-62443|IEC 62443]] uses two words for this. A [[zone|zone]] is a group of devices with the same need for protection. A [[conduit|conduit]] is a controlled connection between two zones.' },
          { kind: 'log', title: 'hall 2, today', lines: ['office PCs, machines, cameras, coffee machine,', 'visitor Wi-Fi: all in one network'] },
        ],
      },
      {
        id: 'sort', type: 'sim', phase: 'attack', title: 'Who belongs together?',
        intro: [{ kind: 'p', text: 'Sort the devices into zones. Ask: what happens if it is hacked, and what does it really need to talk to?' }],
        sim: {
          kind: 'triage', label: 'Devices',
          buckets: [{ id: 'safety', label: 'Safety zone' }, { id: 'control', label: 'Control zone' }, { id: 'between', label: 'Zone in between' }, { id: 'office', label: 'Office zone' }, { id: 'guest', label: 'Guest zone' }],
          items: [
            { id: 'plc', title: 'PLC of the filling line', facts: [{ label: 'controls', value: 'valves and pumps' }], answer: 'control', why: 'With the other controllers, strictly closed off.', nudge: 'It moves things.' },
            { id: 'sis', title: 'Safety controller with emergency stop', facts: [{ label: 'task', value: 'protects people' }], answer: 'safety', why: 'All by itself. If the control zone falls, this one must still work.', nudge: 'What must still work if everything else has been hacked?' },
            { id: 'hist', title: 'Server that collects production data for the office', facts: [{ label: 'gets data from', value: 'machines' }, { label: 'read by', value: 'office' }], answer: 'between', why: 'A meeting point: the hall delivers, the office collects. Nobody walks through directly. You know the idea as a [[dmz|DMZ]].', nudge: 'Two sides need it.' },
            { id: 'pc', title: 'Laptop of production planning', facts: [{ label: 'has', value: 'email and internet' }], answer: 'office', why: 'Email and internet make it a possible entrance. So keep it away from the machines.', nudge: 'What is it used for all day?' },
            { id: 'coffee', title: 'Coffee machine with an app', facts: [{ label: 'updates', value: 'none for three years' }], answer: 'guest', why: 'Such things are called [[iot|IoT]]. It needs internet for the app and nothing else from you.', nudge: 'Does it need anything in our network at all?' },
          ],
        },
      },
      {
        id: 'rules', type: 'sim', phase: 'attack', title: 'Open the right conduits',
        intro: [{ kind: 'p', text: 'The zones are drawn. Now decide which connections may cross the borders.' }],
        sim: {
          kind: 'rule-lab', label: 'conduits of hall 2',
          rules: [
            { id: 'flat', label: 'Office and hall may exchange everything', code: 'office <-> control: any', allows: ['report', 'remote', 'mail'] },
            { id: 'push', label: 'The hall sends data to the zone in between', code: 'control -> between: production data', allows: ['push'] },
            { id: 'pull', label: 'The office reads from the zone in between', code: 'office -> between: read', allows: ['report'] },
            { id: 'jump', label: 'Maintenance over a guarded computer in between, opened by Petra', code: 'maintenance -> between -> control: on request', allows: ['service'] },
            { id: 'vendor', label: 'The machine builder has permanent access', code: 'internet -> control: vendor', allows: ['service', 'night'] },
          ],
          start: ['flat'],
          cases: [
            { id: 'push', who: 'The filling line reports its quantities', wanted: true, why: 'Production data gets stuck in the hall.' },
            { id: 'report', who: 'The office reads yesterday’s quantities', wanted: true, why: 'The office gets no figures.' },
            { id: 'service', who: 'The machine builder repairs something, announced', wanted: true, why: 'Nobody can help from outside.' },
            { id: 'night', who: 'Someone uses the access of the machine builder at 3 at night', wanted: false, why: 'The access of the machine builder is open at night, too.' },
            { id: 'remote', who: 'An office laptop sends an order to a PLC', wanted: false, why: 'Office laptops can still control machines.' },
            { id: 'mail', who: 'Malware from an email spreads into the hall', wanted: false, why: 'Whatever comes in by email still reaches the hall.' },
          ],
          explain: 'Three narrow conduits instead of an open border. Note the direction: the hall sends data out, but nothing from the office gets directly in.',
        },
        hints: ['The office does not need the machines. It needs their figures.'],
      },
      {
        id: 'level', type: 'match', phase: 'understand', title: 'How strong does the wall have to be?',
        intro: [{ kind: 'p', text: 'IEC 62443 knows security levels from 1 to 4. They describe against whom a zone should hold out. Not every zone needs the highest one.' }],
        prompt: 'Match the levels, described in simple words.',
        pairs: [
          { id: 'l1', left: 'Level 1', right: 'Against mistakes and coincidence', why: 'Somebody clicks on the wrong thing.' },
          { id: 'l2', left: 'Level 2', right: 'Against attackers with simple means', why: 'Ready-made tools from the internet, little knowledge of plants.' },
          { id: 'l3', left: 'Level 3', right: 'Against skilled attackers who know industrial plants', why: 'With moderate resources and special knowledge.' },
          { id: 'l4', left: 'Level 4', right: 'Against groups with great resources', why: 'Expensive to reach. Reasonable only for few zones.' },
        ],
      },
      {
        id: 'iot', type: 'choice', phase: 'defend', title: 'New cameras',
        intro: [{ kind: 'facts', title: 'two offers', rows: [{ label: 'Camera A, 49 euros', value: 'default password “admin”, updates: no information' }, { label: 'Camera B, 119 euros', value: 'own password for each device, updates until 2032, address for reporting flaws' }] }],
        prompt: 'Purchasing needs 20 of them. What do you say?',
        options: [
          { id: 'a', text: 'Camera A, and we change the password', correct: false, feedback: 'The password is solved, but the updates are not. In two years, you will have 20 open flaws on the wall.' },
          { id: 'b', text: 'Camera B, in its own zone', correct: true, feedback: 'No standard passwords, a time for updates and a contact for flaws: these are also the first three demands of the European standard ETSI EN 303 645 for consumer devices. The own zone is still a good idea.' },
          { id: 'none', text: 'No cameras, everything networked is dangerous', correct: false, feedback: 'They have a purpose. Choose well and fence them in.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'When do you rebuild?',
        intro: [{ kind: 'p', text: 'Drawing zones is easy on paper. In reality, cables have to be changed in a hall that produces around the clock. A complete rebuild means 5 days of standstill at 60,000 euros each. The next planned standstill is in 7 months, for 3 days.' }],
        prompt: 'What do you suggest?',
        options: [
          { id: 'now', text: 'Rebuild everything next week. Security cannot wait', verdict: 'weak', feedback: '300,000 euros, and a rushed rebuild without preparation easily becomes the outage you wanted to prevent.' },
          { id: 'steps', text: 'Now, without a standstill: separate office and hall at one point, move guests and IoT out. Prepare the rest and do it in the planned standstill', verdict: 'strong', feedback: 'The border between office and hall brings the largest gain and often needs only a short interruption. The fine work follows when the machines stand still anyway.' },
          { id: 'wait', text: 'Do everything in 7 months', verdict: 'workable', feedback: 'Cheap and orderly, but for 7 months one infected office laptop is enough.' },
          { id: 'watch', text: 'Do not rebuild, but buy monitoring', verdict: 'workable', feedback: 'You would see an attack, but have no border at which to stop it. Good as a second step.' },
        ],
      },
    ],
    review: [
      {
        id: 'zone', prompt: 'What is a conduit in IEC 62443?',
        options: [
          { id: 'pipe', correct: false, text: 'A pipe for cooling water' },
          { id: 'connection', correct: true, text: 'A controlled connection between two zones' },
          { id: 'device', correct: false, text: 'A device without a password' },
        ],
        explain: 'Zones group devices with the same need for protection. Between them, there are only conduits with clear rules.',
      },
      {
        id: 'direction', prompt: 'The office needs production figures. What is the safest way?',
        options: [
          { id: 'push', correct: true, text: 'The hall sends them to a server in between, the office reads there' },
          { id: 'direct', correct: false, text: 'The office gets direct access to the machines' },
          { id: 'usb', correct: false, text: 'Everyone fetches them with their own USB stick' },
        ],
        explain: 'So no connection leads from the office directly to the machines.',
      },
    ],
    takeaways: [
      'If you cannot renew the machines, control the ways to them.',
      'Data may leave the hall. Orders from the office do not come in directly.',
      'With networked devices, ask about passwords, updates and a contact before you buy.',
    ],
    sources: ['iec-62443', 'nist-82', 'ncsc-ot', 'etsi-iot'],
    practice: [{ label: 'NCSC: Operational technology collection', url: 'https://www.ncsc.gov.uk/collection/operational-technology' }],
  },
  {
    id: '22.3',
    moduleId: 22,
    boss: true,
    title: 'Line 3 Stops',
    summary: 'The displays show normal values. The machine sounds different. Whom do you believe?',
    minutes: 13,
    requires: ['22.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Wednesday, 03:20',
        intro: [
          { kind: 'log', title: 'call from hall 2', lines: ['petra  Line 3 sounds wrong. Too fast.', 'petra  But the screen says: everything normal.', 'petra  I have run this machine for 22 years.', 'petra  I believe my ears.'] },
          { kind: 'p', text: 'You are on call and drive there. Petra has a finger on the button for the orderly stop and is waiting for one sentence from you.' },
        ],
      },
      {
        id: 'first', type: 'choice', phase: 'attack', title: 'One sentence',
        prompt: 'What do you say to Petra on the phone?',
        options: [
          { id: 'wait', text: '“Please wait until I have read the logs.”', correct: false, feedback: 'Drums that turn too fast do not wait for logs.' },
          { id: 'screen', text: '“If the screen shows normal values, it will be all right.”', correct: false, feedback: 'The screen shows what the controller reports. If somebody controls it, it reports what they want.' },
          { id: 'stop', text: '“You know the machine. If you think it is dangerous, stop it in an orderly way, and get everyone away from it.”', correct: true, feedback: 'Safety first, and the person who knows the process decides. The evidence can wait three minutes.' },
        ],
      },
      {
        id: 'trace', type: 'sim', phase: 'attack', title: 'What does the PLC say?',
        intro: [{ kind: 'p', text: 'Line 3 is at a standstill, nobody is hurt. Now you can look.' }],
        sim: {
          kind: 'terminal', host: 'zone in between, read only',
          commands: [
            { id: 'compare', command: 'compare plc-3 program with safe copy', output: ['differences: 2', 'speed        1,450 -> 1,900', 'display      real value -> always "1,450"'] },
            { id: 'who', command: 'log plc-3 --program-changes', output: ['Tue 23:52  new program loaded from ENG-LAPTOP-2'] },
            { id: 'laptop', command: 'log ENG-LAPTOP-2 --24h', output: ['Tue 16:30  connected to hotel Wi-Fi', 'Tue 21:10  unknown program started', 'Tue 23:40  connected in hall 2'] },
            { id: 'others', command: 'compare all-plcs with safe copies', output: ['plc-1  same', 'plc-2  same', 'plc-3  DIFFERENT', 'plc-4  DIFFERENT, start planned Wed 06:00'] },
            { id: 'temp', command: 'show hall-temperature', output: ['19 °C'] },
          ],
          goals: [
            { id: 'diff', text: 'Find out if the program of the PLC has been changed.', command: 'compare', explain: 'Faster than allowed, with a display that lies. Someone knew exactly what they were doing. Without the safe copy, you would never have been able to prove it.' },
            { id: 'spread', text: 'Check whether other machines are affected. Quickly.', command: 'others', explain: 'Line 4 is supposed to start at 06:00 with a manipulated program. You have just prevented that.' },
            { id: 'from', text: 'Where did the change come from?', command: 'who', explain: 'From a laptop used by engineers for programming the machines. It has every right to do so. That makes it so valuable for attackers.' },
            { id: 'path', text: 'How did the laptop get infected?', command: 'laptop', explain: 'Something came onto it outside, and then it was carried into the hall. The wall between office and hall did not help: the attack walked through the door.' },
          ],
        },
        hints: ['Compare first, then look for further machines, then follow the trail back.'],
      },
      {
        id: 'meaning', type: 'match', phase: 'understand', title: 'Why did it work?',
        prompt: 'Match each observation to its lesson.',
        pairs: [
          { id: 'ears', left: 'Petra heard it before any system did', right: 'People with experience are part of the detection', why: 'Take such calls seriously, also at night, also if the screen says something else.' },
          { id: 'lie', left: 'The display showed false values', right: 'Important values need an independent second measurement', why: 'A simple speed gauge without a network cannot be hacked remotely.' },
          { id: 'laptop', left: 'A travelling laptop could program machines', right: 'Devices for programming stay in the hall', why: 'They need the strictest protection, because they are allowed to do everything.' },
          { id: 'copy', left: 'The comparison with the copy took two minutes', right: 'Safe copies of all programs are worth gold', why: 'They serve as evidence and as a way back.' },
        ],
      },
      {
        id: 'restart', type: 'order', phase: 'defend', title: 'The way back to production',
        prompt: 'Put the steps in order.',
        items: [
          { id: 'isolate', text: 'Remove the laptop from the hall network, lock line 4', why: 'No more changes, and nobody starts line 4 by accident at 06:00.' },
          { id: 'inspect', text: 'Have the machine inspected mechanically', why: 'It ran too fast for hours. Bearings and drums might be damaged.' },
          { id: 'restore', text: 'Load the safe programs from a clean device', why: 'Not from the infected laptop, of course.' },
          { id: 'test', text: 'Run slowly without material, and measure with a separate device', why: 'Compare display and reality. Petra listens.' },
          { id: 'start', text: 'Start production, with someone standing next to it', why: 'Released by the people in charge of the hall, not by IT.' },
        ],
        hints: ['Before the software comes the steel.'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: '06:00, the other two lines',
        intro: [{ kind: 'p', text: 'Lines 1 and 2 are running with unchanged programs. Management asks: “Do we have to stop them as well?” A stop costs 25,000 euros per day. The attacker is no longer in the network as far as you know, but you have only been looking for two hours.' }],
        prompt: 'What do you recommend?',
        options: [
          { id: 'stopall', text: 'Stop everything until the investigation is finished', verdict: 'workable', feedback: 'The safest way, and nobody would blame you. But it may take a week, and there is a way to control the risk.' },
          { id: 'run', text: 'Let them run, the programs are the same', verdict: 'weak', feedback: 'As of two hours ago. Without extra protection, you are betting that you have found everything.' },
          { id: 'guard', text: 'Let them run, but cut the hall off from everything, block program changes with the key switch on the PLC, measure speed separately and compare programs every hour. Petra may stop at any time', verdict: 'strong', feedback: 'You replace trust with checks. Many PLCs have a switch or a mode in which nobody can load a program remotely. And the right to stop lies with whoever stands next to the machine.' },
          { id: 'speed', text: 'Let them run at half speed', verdict: 'weak', feedback: 'It sounds careful, but it does not stop anyone from changing the program.' },
        ],
      },
    ],
    review: [
      {
        id: 'display', prompt: 'The display shows normal values, the machine sounds wrong. What do you do?',
        options: [
          { id: 'display', correct: false, text: 'Trust the display, it is more precise' },
          { id: 'people', correct: true, text: 'Take the observation seriously, and measure independently' },
          { id: 'reboot', correct: false, text: 'Restart the display' },
        ],
        explain: 'A manipulated controller can report false values. A second, separate measurement cannot be fooled the same way.',
      },
      {
        id: 'laptop', prompt: 'Why are laptops for programming machines so attractive to attackers?',
        options: [
          { id: 'rights', correct: true, text: 'They are allowed to change the machines' },
          { id: 'price', correct: false, text: 'They are very expensive' },
          { id: 'games', correct: false, text: 'They have good graphics cards' },
        ],
        explain: 'Whoever controls such a laptop no longer needs a flaw in the machine. So keep it in the hall and protect it well.',
      },
    ],
    takeaways: [
      'If in doubt, people come first and the evidence second.',
      'A hacked controller can lie. Measure important values independently.',
      'Safe copies, strict programming devices and experienced ears: all three saved this night.',
    ],
    sources: ['nist-82', 'attack-ics', 'ncsc-ot', 'iec-62443'],
    practice: [{ label: 'NIST SP 800-82 Rev. 3: Guide to OT Security', url: 'https://csrc.nist.gov/pubs/sp/800/82/r3/final' }],
  },
]
