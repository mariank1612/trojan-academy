import type { AttackCase } from '../../engine/types'

export const norskHydro: AttackCase = {
  id: 'norsk-hydro-2019',
  name: 'Norsk Hydro',
  year: 2019,
  sector: 'Aluminium producer, Norway',
  attackType: 'Ransomware',
  briefing: 'December 2018. An employee of a large aluminium producer opens an email attachment. It seems to come from a customer they know. Days later, antivirus software finds malware on the computer.',
  quiz: [
    {
      id: 'first-alarm',
      prompt: 'You are on the security team and see this antivirus alert. What is the best next step?',
      options: [
        { id: 'delete', correct: false, text: 'Delete the infected file, note the alert and close the ticket' },
        { id: 'remind', correct: false, text: 'Remind all staff not to open unexpected attachments' },
        { id: 'investigate', correct: true, text: 'Treat it as a break-in and look for what else the malware did' },
        { id: 'wait', correct: false, text: 'Watch the computer and act if a second alert follows' },
      ],
      explain: { text: 'The malware had been there for days, so the attackers already had a foothold. Deleting one file does not remove them. About three months later, they used that access to hit the whole company.', sources: ['microsoft'] },
    },
    {
      id: 'pay',
      prompt: 'Three months later, files across the whole company are locked and the attackers want money. What did management decide?',
      options: [
        { id: 'pay-quiet', correct: false, text: 'Pay quickly and keep the incident out of the news' },
        { id: 'no-pay', correct: true, text: 'Refuse to pay and rebuild the systems from backups' },
        { id: 'negotiate', correct: false, text: 'Negotiate for weeks to bring the price down' },
        { id: 'pay-after', correct: false, text: 'Pay, but only after the police agreed' },
      ],
      explain: { text: 'They decided against paying in the first emergency meeting. A payment would not rebuild the systems, and the attackers might still have been inside.', sources: ['microsoft', 'hydro'] },
    },
    {
      id: 'keep-going',
      prompt: 'Some plants kept producing without their computers. What made that possible?',
      options: [
        { id: 'second-site', correct: false, text: 'A second data centre took over within minutes' },
        { id: 'tool', correct: false, text: 'The police supplied a tool that unlocked the files' },
        { id: 'cloud', correct: false, text: 'Production was controlled from a rented cloud service' },
        { id: 'manual', correct: true, text: 'People who still knew how to run the plants by hand' },
      ],
      explain: { text: 'Retired employees came back to help, because they knew the old paper system. Knowing how to work without computers is part of being prepared.', sources: ['microsoft'] },
    },
  ],
  summary: 'Factories went back to pen and paper. The company refused to pay and told the public almost everything.',
  headlineCost: { amount: 'about NOK 800 million', meaning: 'total cost, company estimate' },
  ransom: {
    status: 'not-paid',
    claims: [
      { text: 'Management decided against paying in its first emergency meeting. Its reasoning: a payment would not rebuild the systems, and the attackers might still be inside.', sources: ['microsoft'] },
    ],
  },
  timeline: [
    { date: 'December 2018', text: 'An employee opens an infected email attachment that seems to come from a trusted customer.', sources: ['microsoft'] },
    { date: '19 March 2019', text: 'The ransomware starts in the early morning. Computers across the whole company are affected.', sources: ['hydro'] },
    { date: 'The following weeks', text: 'Some plants run by hand while systems are cleaned and rebuilt.', sources: ['hydro', 'microsoft'] },
  ],
  attack: [
    { text: 'The attachment installed a [[trojan|trojan]]. Antivirus software found it days later, but the attackers already had a foothold.', sources: ['microsoft'] },
    { text: 'They worked their way up to administrator rights. This is typical [[lateral-movement|lateral movement]]: from one computer to control over many.', sources: ['microsoft'] },
    { text: 'About three months after the first email, they used the company’s own central servers to spread [[ransomware|ransomware]] known as LockerGoga.', sources: ['microsoft', 'reuters'] },
  ],
  damage: [
    { amount: 'about NOK 800 million', meaning: 'Total cost of the attack', origin: 'Company estimate, published on its website', sources: ['hydro'] },
    { amount: 'NOK 650-750 million', meaning: 'Effect on the business year 2019 (about 70-81 million US dollars)', origin: 'Company estimate from February 2020', sources: ['insurance'] },
    { amount: 'NOK 187 million', meaning: 'Insurance money recorded in the last quarter of 2019. It covers only part of the loss.', origin: 'Company report', sources: ['insurance'] },
  ],
  better: [
    { title: 'Treat the first alarm as a break-in', text: 'Antivirus found the trojan months before the damage. A full investigation at that point could have found the attackers. Removing one file is not the same as removing an attacker.', sources: ['cisa'] },
    { title: 'Separate networks and protect administrator accounts', text: 'With strict [[segmentation|network segmentation]] and separate, well-protected administrator accounts, one office computer should not lead to the servers that control everything.', sources: ['ncsc'] },
  ],
  response: [
    { text: 'Rebuilt encrypted computers and servers from backups and checked every machine before it went back into use.', sources: ['hydro'] },
    { text: 'Kept producing with manual work. Retired employees came back to help, because they still knew how.', sources: ['microsoft'] },
    { text: 'Informed the public openly with daily press conferences and webcasts, and involved the police.', sources: ['microsoft'] },
  ],
  lesson: 'Backups and a practised way to work without computers are what make “we do not pay” a real option.',
  levels: [{ id: '1.1', why: 'Judge early signs before they turn into damage' }],
  sources: [
    { id: 'hydro', label: 'Norsk Hydro: Cyber attack on Hydro', url: 'https://www.hydro.com/en/global/media/on-the-agenda/cyber-attack/' },
    { id: 'microsoft', label: 'Microsoft: Hackers hit Norsk Hydro with ransomware (December 2019)', url: 'https://news.microsoft.com/source/features/digital-transformation/hackers-hit-norsk-hydro-ransomware-company-responded-transparency/' },
    { id: 'reuters', label: 'Insurance Journal / Reuters: First-quarter cost (April 2019)', url: 'https://www.insurancejournal.com/news/international/2019/04/30/525093.htm' },
    { id: 'insurance', label: 'Insurance Business: Further insurance compensation (February 2020)', url: 'https://www.insurancebusinessmag.com/us/news/cyber/norsk-hydro-gets-more-cyber-insurance-compensation-213096.aspx' },
    { id: 'cisa', label: 'CISA: #StopRansomware Guide', url: 'https://www.cisa.gov/stopransomware/ransomware-guide' },
    { id: 'ncsc', label: 'NCSC (UK): Preventing lateral movement', url: 'https://www.ncsc.gov.uk/guidance/preventing-lateral-movement' },
  ],
}
