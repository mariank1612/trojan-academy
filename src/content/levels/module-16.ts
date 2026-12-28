import type { Level } from '../../engine/types'

export const module16: Level[] = [
  {
    id: '16.1',
    moduleId: 16,
    title: 'The First Hours',
    summary: 'A server has been hacked. What you do now decides what you can still find out later.',
    minutes: 12,
    requires: ['11.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Do not touch anything?',
        intro: [
          { kind: 'log', title: 'security team chat', lines: ['11:12  jonas  The photo server is mining cryptocurrency.', '11:12  jonas  I will reinstall it, done in an hour.', '11:13  mira   STOP.', '11:13  mira   How did they get in? And where else are they?'] },
          { kind: 'p', text: 'Repairing quickly feels good. But if you wipe the server, you also wipe the answers. [[incident-response|Incident response]] is the art of doing the right things in the right order.' },
        ],
      },
      {
        id: 'volatile', type: 'order', phase: 'attack', title: 'Secure what disappears first',
        intro: [{ kind: 'p', text: 'The server is disconnected from the network, but still running. Traces live for different lengths of time. Experts save the most fleeting ones first.' }],
        prompt: 'What do you save first?',
        items: [
          { id: 'ram', text: 'The memory: running programs and open connections', why: 'Gone as soon as the power is off. Some malware exists only here.' },
          { id: 'temp', text: 'Temporary files', why: 'They survive for a while, but get overwritten or deleted at the next start.' },
          { id: 'disk', text: 'A complete copy of the disk', why: 'Stays when the power is off. Still, make a copy and work only on that.' },
          { id: 'backup', text: 'Old backups and logs on other systems', why: 'They will still be there next week, if nobody deletes them automatically. So check that date.' },
        ],
        hints: ['Imagine someone pulls the power plug. What is gone?'],
      },
      {
        id: 'server', type: 'sim', phase: 'attack', title: 'Question the copy',
        intro: [{ kind: 'p', text: 'You work on the copy of the photo server. Collecting and examining traces like this is called [[forensics|forensics]].' }],
        sim: {
          kind: 'terminal', host: 'copy of photo-server, read only',
          commands: [
            { id: 'hash', command: 'fingerprint disk-original disk-copy', output: ['original   9f2c...e1', 'copy       9f2c...e1'] },
            { id: 'timeline', command: 'timeline --around "miner"', output: ['Sun 04:12  upload.php receives "cat.jpg.php"', 'Sun 04:12  cat.jpg.php is executed', 'Sun 04:15  miner started', 'Sun 04:31  new account "support2" created'] },
            { id: 'history', command: 'connections --from photo-server --since Sun', output: ['Sun 04:33  -> wiki-server   signed in as support2', 'Sun 04:40  -> wiki-server   signed in as support2'] },
            { id: 'photos', command: 'count photos', output: ['12,480 photos'] },
          ],
          goals: [
            { id: 'same', text: 'First prove that your copy is the same as the original.', command: 'hash', explain: 'Same [[hash|fingerprint]], same content. You will be glad about this if a court or an insurance company ever asks.' },
            { id: 'entry', text: 'Find out how they came in.', command: 'timeline', explain: 'Through the upload of photos. The server accepted a program that was disguised as a cat picture. A new installation with the same flaw would have been hacked again.' },
            { id: 'else', text: 'Find out whether they went further.', command: 'history', explain: 'To the wiki server. Jonas would have repaired one server and left the attacker on the other.' },
          ],
        },
      },
      {
        id: 'chain', type: 'choice', phase: 'understand', title: 'Who had the disk?',
        intro: [{ kind: 'p', text: 'The original disk is going to the police next week. Until then it lies on Jonas’s desk.' }],
        prompt: 'What is missing?',
        options: [
          { id: 'encrypt', text: 'It has to be deleted so that nobody can read it', correct: false, feedback: 'Then there is nothing left to give to the police.' },
          { id: 'custody', text: 'A locked cabinet and a list of who had the disk, when and why', correct: true, feedback: 'This list is called [[chain-of-custody|chain of custody]]. If there is a gap in it, someone can claim that the traces were changed.' },
          { id: 'nothing', text: 'Nothing, the fingerprint is enough', correct: false, feedback: 'The fingerprint shows whether something changed since it was made. It does not show who had access, and nobody wrote it down here.' },
        ],
      },
      {
        id: 'csf', type: 'match', phase: 'understand', title: 'Response is part of a cycle',
        intro: [{ kind: 'p', text: 'NIST rewrote its guide to incident response in April 2025. It is now organised along the six functions of the [[nist-csf|Cybersecurity Framework 2.0]].' }],
        prompt: 'Match each function to an example from this case.',
        pairs: [
          { id: 'gv', left: 'Govern', right: 'It is settled who may switch off a server', why: 'Roles and rules, decided in calm times.' },
          { id: 'id', left: 'Identify', right: 'The photo server is on the list, with an owner', why: 'Know what you have and what it is worth.' },
          { id: 'pr', left: 'Protect', right: 'The upload accepts only real pictures', why: 'Make the attack harder.' },
          { id: 'de', left: 'Detect', right: 'An alarm because the server is working at 100%', why: 'Notice it.' },
          { id: 'rs', left: 'Respond', right: 'Disconnect the server and save the traces', why: 'Limit the damage and understand it.' },
          { id: 'rc', left: 'Recover', right: 'Set up the server anew and bring the photos back', why: 'Return to normal, but with the hole closed.' },
        ],
      },
      {
        id: 'contain', type: 'choice', phase: 'defend', title: 'And the wiki server?',
        intro: [{ kind: 'p', text: 'The wiki server is used by 300 people. The attackers have an account on it, but have been quiet since Sunday.' }],
        prompt: 'Which action limits the damage without warning the attackers too early?',
        options: [
          { id: 'both', text: 'First check quickly where “support2” exists everywhere, then lock it at all places at the same time and disconnect the wiki', correct: true, feedback: 'If you act on one server only, they notice it and use the next one. This only works if the check takes minutes, not days. If data is being stolen right now, act at once.' },
          { id: 'one', text: 'Delete “support2” on the wiki now, look further tomorrow', correct: false, feedback: 'The attackers see that you know. And you do not yet know where else they are.' },
          { id: 'watch', text: 'Watch for a few weeks to learn about them', correct: false, feedback: 'Weeks with an attacker in the network are a big risk. Few companies can control this.' },
        ],
        hints: ['What happens if the attackers notice that only one of their doors is closed?'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'A photo server is not important',
        intro: [{ kind: 'p', text: 'It is Tuesday. The servers are clean. Jonas says: “It was only photos. Let us close the ticket.” Among the 12,480 photos are pictures of ID cards that visitors had uploaded for their badges.' }],
        prompt: 'What do you do?',
        options: [
          { id: 'close', text: 'Close the ticket, the damage was small', verdict: 'weak', feedback: 'ID cards are sensitive personal data. “Only photos” was the name of the server, not its content.' },
          { id: 'report', text: 'Inform data protection today, because the 72 hours may already be running. Then hold a review without blame: how did ID cards get there, and why did nobody notice for two days?', verdict: 'strong', feedback: 'First the deadline, then the learning. The review looks for gaps in the process, not for someone to blame. The best question is often: why did this make sense to people at the time?' },
          { id: 'blame', text: 'Find out who programmed the upload and talk to their boss', verdict: 'weak', feedback: 'Then everyone will keep the next mistake to themselves. You need people who report.' },
          { id: 'delete', text: 'Delete the ID cards and improve the upload', verdict: 'workable', feedback: 'Both make sense, but the copies in foreign hands do not disappear. The authority and perhaps the people affected have to know.' },
        ],
      },
    ],
    review: [
      {
        id: 'volatile', prompt: 'A hacked server is still running. Which traces do you lose first when the power is cut?',
        options: [
          { id: 'disk', correct: false, text: 'The files on the disk' },
          { id: 'ram', correct: true, text: 'The memory with running programs' },
          { id: 'logs', correct: false, text: 'The logs on other servers' },
        ],
        explain: 'Memory lives only with power. So disconnect the network, not the power, if you can.',
      },
      {
        id: 'review', prompt: 'What is the goal of a review after an incident?',
        options: [
          { id: 'guilty', correct: false, text: 'Finding the guilty person' },
          { id: 'end', correct: false, text: 'Closing the ticket' },
          { id: 'learn', correct: true, text: 'Improving the process so that it does not happen again' },
        ],
        explain: 'Whoever is afraid of blame reports later or never. That costs more than any mistake.',
      },
    ],
    takeaways: [
      'Disconnect, save traces, understand, then rebuild. In this order.',
      'Work on copies, and write down who had the evidence.',
      'Review without blame. The next report depends on it.',
    ],
    sources: ['nist-61', 'nist-86', 'nist-custody', 'nist-csf', 'gdpr'],
    practice: [{ label: 'NIST SP 800-61 Rev. 3: Incident response recommendations', url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final' }],
  },
  {
    id: '16.2',
    moduleId: 16,
    title: 'Back on Your Feet',
    summary: 'Which system comes back first, and how much data may be lost? Decide before it burns.',
    minutes: 11,
    requires: ['16.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Everyone comes first',
        intro: [
          { kind: 'p', text: 'Mira is preparing an emergency plan and has asked every department: “How long can you work without your system?” All of them answered: “Not a single minute.”' },
          { kind: 'p', text: 'If everything is equally important, nothing is. The planning behind it is called [[business-continuity|business continuity]]: how does the company keep going when something important fails?' },
        ],
      },
      {
        id: 'numbers', type: 'match', phase: 'attack', title: 'Two numbers for each system',
        intro: [{ kind: 'p', text: 'Two numbers turn feelings into a plan. The [[rto|RTO]] says how long a system may be down. The [[rpo|RPO]] says how much data may be lost, measured in time.' }],
        prompt: 'Which statement belongs to which numbers?',
        pairs: [
          { id: 'orders', left: '“After 4 hours the machines stop, and we can re-enter one hour of orders”', right: 'RTO 4 hours, RPO 1 hour', why: 'So copy at least every hour, and practise until the restore takes less than 4 hours.' },
          { id: 'pay', left: '“Salaries are due on the 28th. We enter data once a week”', right: 'RTO some days, RPO 1 week', why: 'Except around the 28th. Good plans know such dates.' },
          { id: 'archive', left: '“We look into the old archive perhaps once a month”', right: 'RTO 2 weeks, RPO 1 month', why: 'Important does not mean urgent.' },
          { id: 'safety', left: '“The gas alarm must never be off”', right: 'RTO 0, a second system has to run in parallel', why: 'No restore is this fast. Zero is expensive, so it is reserved for the few things that really need it.' },
        ],
        hints: ['RTO looks forward: when is it back? RPO looks backward: how old is the last copy?'],
      },
      {
        id: 'gap', type: 'choice', phase: 'attack', title: 'Plan and reality',
        intro: [{ kind: 'facts', title: 'order system', rows: [{ label: 'RTO in the plan', value: '4 hours' }, { label: 'RPO in the plan', value: '1 hour' }, { label: 'backup', value: 'every night at 01:00' }, { label: 'last restore test', value: '11 hours' }] }],
        prompt: 'The system fails at 16:00. What happens really?',
        options: [
          { id: 'plan', text: 'It is back at 20:00, and one hour of data is missing', correct: false, feedback: 'That is what the plan says. The backup and the test say something else.' },
          { id: 'real', text: 'It is back at about 03:00, and 15 hours of data are missing', correct: true, feedback: '11 hours of restore, and the last copy is from 01:00. The plan was a wish. Now you can either improve the backup or change the promise.' },
          { id: 'night', text: 'It is back at 01:00 when the next backup runs', correct: false, feedback: 'A backup copies data away. It does not bring anything back.' },
        ],
        hints: ['When was the last copy? How long did the test take?'],
      },
      {
        id: 'order', type: 'order', phase: 'understand', title: 'What comes back first?',
        intro: [{ kind: 'p', text: 'After a total failure, IT starts from zero. The loudest department would like to be first. But systems depend on each other.' }],
        prompt: 'Put the restart in order.',
        items: [
          { id: 'network', text: 'Network and DNS', why: 'Without them no system finds another one.' },
          { id: 'identity', text: 'Directory service with all accounts', why: 'Without the [[directory-service|directory service]], nobody can sign in, not even IT.' },
          { id: 'orders', text: 'Order system and machines', why: 'This is where the company earns its money.' },
          { id: 'mail', text: 'Email and shared documents', why: 'Annoying without, but phone and paper help for a day.' },
          { id: 'intranet', text: 'Intranet and canteen menu', why: 'It can wait, even if someone calls every hour.' },
        ],
        hints: ['What does the order system need so that somebody can sign in to it?'],
      },
      {
        id: 'plan', type: 'sim', phase: 'defend', title: 'Does the plan work in an emergency?',
        intro: [{ kind: 'p', text: 'Your emergency plan has 40 pages. Check these details: would they work if all computers were encrypted?' }],
        sim: {
          kind: 'triage', label: 'Details of the plan',
          buckets: [{ id: 'works', label: 'Works' }, { id: 'fails', label: 'Fails in an emergency' }],
          items: [
            { id: 'where', title: 'The plan is on the file server', facts: [{ label: 'copies', value: 'none' }], answer: 'fails', why: 'Encrypted with everything else. Print it, and store a copy outside.', nudge: 'What is encrypted in this scenario?' },
            { id: 'phones', title: 'Phone numbers of the crisis team', facts: [{ label: 'where', value: 'on a card in the wallet' }], answer: 'works', why: 'Old-fashioned and unbeatable. Check once a year whether the numbers are right.', nudge: 'Does it need a computer?' },
            { id: 'chat', title: 'The crisis team meets in the company chat', facts: [{ label: 'sign-in', value: 'with the company account' }], answer: 'fails', why: 'Perhaps the chat is down, or the attackers are reading along. You need a second way that does not depend on company accounts.', nudge: 'Who else could be in this chat?' },
            { id: 'paper', title: 'Forms on paper for shipping', facts: [{ label: 'test', value: 'one hour in March, worked' }], answer: 'works', why: 'Tested. That one hour in March is worth more than 20 pages of theory.', nudge: 'Has anybody tried it?' },
            { id: 'jonas', title: 'Only Jonas knows the restore password', facts: [{ label: 'Jonas', value: 'on holiday for three weeks from Friday' }], answer: 'fails', why: 'A person as a single point of failure. Put it in a sealed envelope in the safe, and train a second person.', nudge: 'What happens next week?' },
          ],
        },
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'What may an hour cost?',
        intro: [{ kind: 'p', text: 'The order system needs 11 hours to come back, production can bridge 4. Each further hour costs 15,000 euros. IT estimates one such failure every five years. There are three offers and one wish.' }],
        prompt: 'What do you recommend?',
        options: [
          { id: 'mirror', text: 'A second data centre that takes over within seconds, 220,000 euros per year', verdict: 'weak', feedback: 'An 11-hour failure costs about 105,000 euros, spread over five years 21,000 per year. And a mirror also copies encrypted files within seconds.' },
          { id: 'copy', text: 'Hourly copies and a prepared replacement server, 18,000 euros per year, plus a test every six months', verdict: 'strong', feedback: 'It hits both numbers in the plan and costs less than the damage you expect. The test shows whether it is true. The estimate “every five years” is rough, so write it down as an assumption.' },
          { id: 'paper', text: 'Extend the paper forms from 4 to 11 hours, 3,000 euros per year', verdict: 'workable', feedback: 'Cheap and robust, and a good addition. But the lost data of up to one day remains, and paper gets tiring after a few hours.' },
          { id: 'promise', text: 'Change the plan to 11 hours, then plan and reality match', verdict: 'weak', feedback: 'Honest on paper, but the machines still stop after 4 hours.' },
        ],
      },
    ],
    review: [
      {
        id: 'rpo', prompt: 'A backup runs every night. What is the best RPO you can promise?',
        options: [
          { id: 'hour', correct: false, text: '1 hour' },
          { id: 'day', correct: true, text: 'About 24 hours' },
          { id: 'zero', correct: false, text: 'No data loss' },
        ],
        explain: 'If the failure happens just before the next copy, almost a whole day is missing.',
      },
      {
        id: 'plan', prompt: 'Where should the emergency plan be?',
        options: [
          { id: 'server', correct: false, text: 'On the file server, so that everyone finds it' },
          { id: 'chat', correct: false, text: 'In the company chat' },
          { id: 'paper', correct: true, text: 'Also on paper, outside of the systems it is about' },
        ],
        explain: 'A plan that is encrypted together with everything else helps nobody.',
      },
    ],
    takeaways: [
      'RTO: how long may it be down? RPO: how much data may be lost? Both cost money, so choose per system.',
      'Restore by dependency, not by volume of complaints.',
      'A plan that was never practised is a wish.',
    ],
    sources: ['nist-34', 'bsi-grundschutz', 'ncsc-malware', 'nist-csf'],
    practice: [{ label: 'BSI: IT-Grundschutz, with Standard 200-4 on business continuity', url: 'https://www.bsi.bund.de/EN/Themen/Unternehmen-und-Organisationen/Standards-und-Zertifizierung/IT-Grundschutz/it-grundschutz_node.html' }],
  },
  {
    id: '16.3',
    moduleId: 16,
    boss: true,
    title: 'The Crisis Room',
    summary: 'Three days, twelve people and no complete information. Lead the response.',
    minutes: 14,
    requires: ['16.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Monday, 07:05',
        intro: [
          { kind: 'log', title: 'state of things', lines: ['06:20  no one can sign in', '06:40  directory service encrypted', '06:55  machines running, orders for 9 hours', '07:00  Mira is on a plane until 15:00'] },
          { kind: 'p', text: 'Twelve people sit in a room, all talking. Everyone looks at you, because you have the printed plan in your hand.' },
        ],
      },
      {
        id: 'roles', type: 'match', phase: 'attack', title: 'First, roles',
        prompt: 'Who does what? Assign the tasks.',
        pairs: [
          { id: 'lead', left: 'Head of the crisis team', right: 'Decides, sets priorities, keeps calm', why: 'One person. They do not repair anything themselves.' },
          { id: 'tech', left: 'Technical lead', right: 'Says what is possible and how long it takes', why: 'And protects the technicians from twelve people asking.' },
          { id: 'log', left: 'Note taker', right: 'Writes down every decision with the time', why: 'After two days nobody remembers who decided what and why. Authorities and insurance will ask.' },
          { id: 'comms', left: 'Communication', right: 'One voice to staff, customers and press', why: 'Otherwise five people tell six stories.' },
          { id: 'legal', left: 'Legal and data protection', right: 'Watches over deadlines and reports', why: 'The clocks have been ticking since you know about it.' },
        ],
      },
      {
        id: 'facts', type: 'sim', phase: 'attack', title: 'Know, assume, unknown',
        intro: [{ kind: 'p', text: 'Messages are coming in. Crisis teams get into trouble when assumptions turn into facts. Sort them.' }],
        sim: {
          kind: 'triage', label: 'Messages',
          buckets: [{ id: 'fact', label: 'Fact' }, { id: 'assume', label: 'Assumption, check it' }, { id: 'rumour', label: 'Rumour, do not pass on' }],
          items: [
            { id: 'enc', title: '“The directory service is encrypted.”', facts: [{ label: 'from', value: 'IT, saw it on the server' }], answer: 'fact', why: 'Seen with their own eyes, at the source.', nudge: 'Has someone seen it?' },
            { id: 'backup', title: '“The backup should be okay.”', facts: [{ label: 'from', value: 'IT' }, { label: 'checked', value: 'not yet' }], answer: 'assume', why: '“Should” is the most expensive word in a crisis. The whole plan depends on it, so check it first.', nudge: 'Watch the little word “should”.' },
            { id: 'state', title: '“That was a foreign secret service.”', facts: [{ label: 'from', value: 'someone in sales, read it on the internet' }], answer: 'rumour', why: 'It does not help with a single decision today, and in the newspaper it would be embarrassing.', nudge: 'What is it based on?' },
            { id: 'machines', title: '“Production is not affected.”', facts: [{ label: 'from', value: 'shift leader, machines are running' }, { label: 'network', value: 'connected to the office, not checked' }], answer: 'assume', why: 'They are running, that is a fact. Not affected is an assumption. Separate the connection until you know.', nudge: 'Running and not affected: is that the same?' },
          ],
        },
      },
      {
        id: 'priority', type: 'choice', phase: 'understand', title: 'The first decision',
        intro: [{ kind: 'p', text: 'You have three technicians. All departments want something.' }],
        prompt: 'What do the three do first?',
        options: [
          { id: 'mail', text: 'Bring back email so that everyone can communicate', correct: false, feedback: 'Email needs the directory service. And the attackers might still be inside.' },
          { id: 'pay', text: 'Contact the attackers to win time', correct: false, feedback: 'You do not even know yet whether you need them. First check the backup.' },
          { id: 'check', text: 'Separate production, check whether the backup is intact and look for the way in', correct: true, feedback: 'You protect what is still working, find out what you can build on, and keep the attackers from coming back.' },
        ],
      },
      {
        id: 'words', type: 'choice', phase: 'defend', title: 'What do you tell the staff?',
        intro: [{ kind: 'p', text: '09:00. 600 people are standing around, and the first photos of black screens are on social media.' }],
        prompt: 'Which message goes out, on paper and by loudspeaker?',
        options: [
          { id: 'small', text: '“There is a small technical fault. It will be fixed shortly.”', correct: false, feedback: 'By noon everyone knows better, and then they do not believe your next message either.' },
          { id: 'honest', text: '“We had a cyberattack. Please leave computers off. Production continues with paper. The next information comes at 12, even if there is nothing new. Please send questions from the press to communication.”', correct: true, feedback: 'What has happened, what to do, when there is more. The fixed time stops the constant questions.' },
          { id: 'all', text: '“Criminals have hacked all our systems, we do not know whether we can survive this.”', correct: false, feedback: 'Fear helps nobody work. And you do not know this either.' },
        ],
      },
      {
        id: 'clocks', type: 'sim', phase: 'defend', title: 'Which reports are due?',
        intro: [{ kind: 'p', text: 'It is clear at 10:00: staff data has been copied. Torvane Works is regulated under [[nis2|NIS2]] as an important company in the manufacturing sector, and the standstill is significant.' }],
        sim: {
          kind: 'triage', label: 'Reports',
          buckets: [{ id: 'd1', label: 'Within 24 hours' }, { id: 'd3', label: 'Within 72 hours' }, { id: 'm1', label: 'Within a month after that' }, { id: 'when', label: 'No fixed hour, but without delay' }],
          items: [
            { id: 'early', title: 'Early warning under NIS2', facts: [{ label: 'content', value: 'it happened, suspicion of a crime' }], answer: 'd1', why: 'Short and early. Nobody expects a full explanation yet.', nudge: 'The word “early” is a hint.' },
            { id: 'gdpr', title: 'Report to the data protection authority', facts: [{ label: 'reason', value: 'staff data copied' }], answer: 'd3', why: 'GDPR Article 33: where possible within 72 hours after becoming aware. Missing details may follow later.', nudge: 'You know this deadline from the first levels.' },
            { id: 'final', title: 'Final report under NIS2', facts: [{ label: 'content', value: 'cause, damage, measures' }], answer: 'm1', why: 'One month after the incident notification, which itself is due within 72 hours.', nudge: 'When can you know the cause?' },
            { id: 'people', title: 'Information to the people affected', facts: [{ label: 'risk for them', value: 'high: bank details and ID numbers' }], answer: 'when', why: 'GDPR Article 34: in the case of a high risk, without undue delay. They have to be able to protect themselves.', nudge: 'The law names no number of hours here.' },
          ],
        },
        hints: ['Two laws, two clocks. NIS2 begins with an early warning.'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Wednesday, 14:00',
        intro: [{ kind: 'p', text: 'The backup is intact. IT can start the order system today, but the way in has not been found yet. With the search it takes until Friday. Each day costs 90,000 euros. The managing director says: “Start it. Now.”' }],
        prompt: 'What do you suggest?',
        options: [
          { id: 'now', text: 'Start everything today. 180,000 euros is a lot of money', verdict: 'weak', feedback: 'If the attackers still have a key, you will be back at Monday tomorrow, with a used-up backup and tired people.' },
          { id: 'island', text: 'Start the order system today, but as an island: new accounts, connected only to production, closely watched. The rest follows when the way in is closed', verdict: 'strong', feedback: 'The most important part earns money again, and the risk stays small. The question was never “everything or nothing”. The managing director decides, with the risk in writing.' },
          { id: 'friday', text: 'Wait until Friday. Safety first', verdict: 'workable', feedback: 'Technically clean and defensible. But it costs 180,000 euros, although there is a way in between.' },
          { id: 'new', text: 'Build everything completely new, that takes four weeks', verdict: 'weak', feedback: 'Safest of all, for a company that perhaps no longer exists afterwards.' },
        ],
      },
    ],
    review: [
      {
        id: 'assume', prompt: 'In a crisis team someone says: “The backup should be okay.” What do you do?',
        options: [
          { id: 'check', correct: true, text: 'Mark it as an assumption and have it checked at once' },
          { id: 'fact', correct: false, text: 'Note it as a fact, IT must know' },
          { id: 'ignore', correct: false, text: 'Ignore it until somebody asks' },
        ],
        explain: 'Big decisions depend on it. Separate what you know from what you hope.',
      },
      {
        id: 'nis2', prompt: 'What is due first after a significant incident under NIS2?',
        options: [
          { id: 'final', correct: false, text: 'A final report within 24 hours' },
          { id: 'early', correct: true, text: 'An early warning within 24 hours' },
          { id: 'none', correct: false, text: 'Nothing until the cause is known' },
        ],
        explain: 'Early warning within 24 hours, notification within 72 hours, final report one month after the notification.',
      },
    ],
    takeaways: [
      'Give out roles first. Whoever leads does not repair.',
      'Separate facts, assumptions and rumours, and write down every decision.',
      'Between “everything now” and “wait for safety” there is often an island solution.',
    ],
    sources: ['nist-61', 'nis2', 'nis2-commission', 'gdpr', 'ncsc-incident'],
    practice: [{ label: 'NCSC: Incident management', url: 'https://www.ncsc.gov.uk/collection/incident-management' }],
  },
]
