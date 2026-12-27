import type { AttackCase } from '../../engine/types'

export const changeHealthcare: AttackCase = {
  id: 'change-healthcare-2024',
  name: 'Change Healthcare',
  year: 2024,
  sector: 'Medical payments, USA',
  attackType: 'Ransomware and data theft',
  briefing: 'February 2024. A company handles a large part of all medical payments in the USA. Criminals have a stolen username and password for its portal for remote work.',
  quiz: [
    {
      id: 'stop',
      prompt: 'The criminals are at the login page with a valid password. Which measure would most likely have stopped them here?',
      options: [
        { id: 'mfa', correct: true, text: 'A second proof at login, such as a code or a security key' },
        { id: 'backup', correct: false, text: 'Backups that are stored apart from the network' },
        { id: 'antivirus', correct: false, text: 'Newer antivirus software on all office computers' },
        { id: 'encryption', correct: false, text: 'An encrypted connection between browser and portal' },
      ],
      explain: { text: 'The portal asked for a password only. With [[mfa|multi-factor authentication]], the stolen password alone would most likely not have been enough. Backups matter too, but they help after the attack, not at the door.', sources: ['house'] },
    },
    {
      id: 'after-payment',
      prompt: 'The company paid 22 million dollars in the hope of protecting patient data. What is reported to have happened next?',
      options: [
        { id: 'deleted', correct: false, text: 'The data was deleted, and experts confirmed it' },
        { id: 'second', correct: true, text: 'Another group turned up with the data and wanted money too' },
        { id: 'returned', correct: false, text: 'The criminals were caught and the money came back' },
        { id: 'silence', correct: false, text: 'All systems were running again the next day' },
      ],
      explain: { text: 'The first group shut down without paying its partner. The partner took a copy of the data to another group, which demanded money again. A ransom buys a promise, and nobody can enforce it.', sources: ['hipaa'], reported: true },
    },
    {
      id: 'policy',
      prompt: 'A senator said the company had a rule that would have closed this gap, but did not carry it out. What follows from that for your own company?',
      options: [
        { id: 'stricter', correct: false, text: 'Write a stricter rule and have every manager sign it' },
        { id: 'train', correct: false, text: 'Train all staff to choose longer passwords' },
        { id: 'ban', correct: false, text: 'Forbid remote work, so that no portal is needed' },
        { id: 'check', correct: true, text: 'Check regularly which systems do not follow the rule' },
      ],
      explain: { text: 'After the attack, the company said that all its systems reachable from the internet now use the second login step. The useful question is not “Do we have a rule?” but “Which systems break it today?”', sources: ['tcmfa'] },
    },
  ],
  summary: 'One remote access without a second login step. The ransom was paid, and the data was still not safe.',
  headlineCost: { amount: 'about $3.1 billion', meaning: 'cost to the parent company in 2024' },
  ransom: {
    status: 'paid',
    claims: [
      { text: 'The head of the parent company, UnitedHealth, confirmed to the US Congress that he had decided to pay 22 million dollars in bitcoin. The aim was to protect patient data.', sources: ['cnbc', 'house'] },
      { text: 'It did not work. The criminal group shut down without paying its partner. The partner took a copy of the data to another group, which demanded money again. No second payment is known.', sources: ['hipaa'], reported: true },
    ],
  },
  timeline: [
    { date: '12 February 2024', text: 'Criminals sign in to a remote access portal with stolen login data.', sources: ['techtarget'] },
    { date: '21 February 2024', text: 'Nine days later they start the ransomware. The company disconnects its systems.', sources: ['techtarget'] },
    { date: 'March 2024', text: 'Doctors and pharmacies across the USA cannot bill as usual. UnitedHealth starts to offer interest-free funding.', sources: ['cnbc'] },
    { date: '1 May 2024', text: 'The head of UnitedHealth testifies before Congress and confirms the ransom.', sources: ['house', 'cnbc'] },
    { date: 'July 2025', text: 'The number of affected people is given as about 192.7 million.', sources: ['hipaa'] },
  ],
  attack: [
    { text: 'The attackers used a stolen username and password on a portal for remote work. No software flaw was needed.', sources: ['techtarget'] },
    { text: 'The portal had no [[mfa|multi-factor authentication]], although this is standard in the industry. In the hearing, a senator said the company had a policy for it but did not carry it out.', sources: ['house', 'tcmfa'] },
    { text: 'Inside, they used [[lateral-movement|lateral movement]] to reach more systems, copied data and then started [[ransomware|ransomware]]. The group is known as ALPHV or BlackCat.', sources: ['techtarget', 'cnbc'] },
  ],
  damage: [
    { amount: 'about $3.1 billion', meaning: 'Cost of the attack to UnitedHealth in 2024', origin: 'Press report on the company’s annual results', sources: ['hcdive'] },
    { amount: '192.7 million people', meaning: 'Health or personal data affected', origin: 'Company figure from July 2025, reported by the trade press', sources: ['hipaa'] },
    { amount: 'about $9 billion', meaning: 'Interest-free loans to doctors and hospitals. This is not a loss, because most of it is meant to be paid back.', origin: 'Reported by the trade press, April 2025', sources: ['hipaa'] },
  ],
  better: [
    { title: 'Multi-factor authentication on every remote access', text: 'This is the clearest case of the three. With a second proof, the stolen password alone would most likely not have been enough. A regular check of all systems reachable from the internet would have shown the gap.', sources: ['cisa', 'house'] },
    { title: 'Limit what one company can stop', text: 'A large part of US medical payments ran through one provider. [[offline-backup|Offline backups]] and a tested second way to work would have shortened the outage.', sources: ['cisa'] },
  ],
  response: [
    { text: 'Shut down its data centres. This kept the ransomware from spreading to the rest of the group.', sources: ['techtarget'] },
    { text: 'Paid the ransom, but still had to restore its systems. Some services took months.', sources: ['cnbc', 'hipaa'] },
    { text: 'Supported doctors and hospitals with interest-free funding.', sources: ['cnbc'] },
    { text: 'Turned on multi-factor authentication for all systems reachable from the internet, after the attack.', sources: ['cnbc'] },
  ],
  lesson: 'A rule protects nothing until someone checks that every system follows it. And a ransom buys a promise from criminals, not safety.',
  levels: [
    { id: '1.1', why: 'Why whoever has your login proof can act as you' },
    { id: '8.1', why: 'Contain first, then inform the right people' },
  ],
  sources: [
    { id: 'house', label: 'US House Energy and Commerce Committee: What we learned (May 2024)', url: 'https://energycommerce.house.gov/posts/what-we-learned-change-healthcare-cyber-attack' },
    { id: 'cnbc', label: 'CNBC: UnitedHealth CEO confirms ransom (May 2024)', url: 'https://www.cnbc.com/2024/05/01/unitedhealth-ceo-says-company-paid-hackers-22-million-ransom.html' },
    { id: 'tcmfa', label: 'TechCrunch: UnitedHealth CEO on multi-factor authentication (May 2024)', url: 'https://techcrunch.com/2024/05/01/unitedhealth-ceo-tells-senate-all-systems-now-have-multi-factor-authentication-after-hack' },
    { id: 'techtarget', label: 'TechTarget: Breached via portal with no MFA (April 2024)', url: 'https://www.techtarget.com/cybersecurity/news/366582824/Change-Healthcare-breached-via-Citrix-portal-with-no-MFA' },
    { id: 'hipaa', label: 'HIPAA Journal: Change Healthcare cyberattack, running updates', url: 'https://www.hipaajournal.com/change-healthcare-responding-to-cyberattack/' },
    { id: 'hcdive', label: 'Healthcare Dive: UnitedHealth 2024 results (January 2025)', url: 'https://www.healthcaredive.com/news/unitedhealth-unh-2024-record-revenue/737477/' },
    { id: 'cisa', label: 'CISA: #StopRansomware Guide', url: 'https://www.cisa.gov/stopransomware/ransomware-guide' },
  ],
}
