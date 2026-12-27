import type { AttackCase } from '../../engine/types'

export const jaguarLandRover: AttackCase = {
  id: 'jaguar-land-rover-2025',
  name: 'Jaguar Land Rover',
  year: 2025,
  sector: 'Car maker, United Kingdom',
  attackType: 'Reported as ransomware, not confirmed',
  briefing: 'Late August 2025. Attackers are inside the network of a large car maker. Factories, dealers and thousands of suppliers depend on its systems. Now the company has to react.',
  quiz: [
    {
      id: 'first-step',
      prompt: 'What was the first step the company made public?',
      options: [
        { id: 'office', correct: false, text: 'It took only the office computers offline' },
        { id: 'pay', correct: false, text: 'It offered the attackers money to leave' },
        { id: 'shutdown', correct: true, text: 'It shut down all its systems worldwide' },
        { id: 'continue', correct: false, text: 'It kept producing and watched the attackers in secret' },
      ],
      explain: { text: 'This is a hard choice. A shutdown can keep attackers from getting further, but it also stops your own work. Production stood still for about five weeks.', sources: ['jlr', 'cmc'] },
    },
    {
      id: 'gap',
      prompt: 'The company linked £196 million of its own costs to the attack, for three months. An outside model puts the damage at about £1.9 billion. What explains most of the gap?',
      options: [
        { id: 'wider', correct: true, text: 'The model also counts lost production, suppliers and dealers' },
        { id: 'ransom', correct: false, text: 'The model includes a secret ransom payment' },
        { id: 'data', correct: false, text: 'The model includes the price of the stolen data' },
        { id: 'mistake', correct: false, text: 'One of the two figures must be wrong' },
      ],
      explain: { text: 'The two figures measure different things. Always ask: whose loss is it, over what time, and who did the counting?', sources: ['jlr', 'cmc'] },
    },
    {
      id: 'certainty',
      prompt: 'A colleague says: “Better passwords would have prevented this.” What is the best reply?',
      options: [
        { id: 'agree', correct: false, text: '“Yes, stolen passwords are behind every big attack.”' },
        { id: 'mail', correct: false, text: '“No, it must have been an infected email.”' },
        { id: 'state', correct: false, text: '“No, nobody can defend against Russian hackers.”' },
        { id: 'unknown', correct: true, text: '“We cannot say. How they got in is not public.”' },
      ],
      explain: { text: 'In the public sources we checked, the company has not said how the attackers got in. Good judgement includes saying what you do not know.', sources: ['cmc', 'jlr'] },
    },
  ],
  summary: 'Car production stopped for about five weeks, and thousands of other companies felt it. Much is still not public.',
  headlineCost: { amount: 'about £1.9 billion', meaning: 'loss to the UK economy, outside estimate' },
  ransom: {
    status: 'unknown',
    claims: [
      { text: 'We found no official statement about a demand or a payment. In October 2025, independent analysts also found nothing public about it.', sources: ['cmc'] },
      { text: 'A former UK minister said in 2026 that there was no ransom demand at all. If so, the aim may have been damage, not money.', sources: ['star'], reported: true },
    ],
  },
  timeline: [
    { date: 'Late August 2025', text: 'Attackers are inside the company’s network.', sources: ['cmc', 'star'] },
    { date: '2 September 2025', text: 'The company announces the incident. Its first step is to shut down all systems worldwide.', sources: ['jlr'] },
    { date: '10 September 2025', text: 'It says that “some data” is affected, without saying whose.', sources: ['data'] },
    { date: '28 September 2025', text: 'The UK government announces a loan guarantee to protect suppliers.', sources: ['gov'] },
    { date: '8 October 2025', text: 'A limited restart of production is announced.', sources: ['cmc'] },
    { date: 'June 2026', text: 'Press reports link the attack to a Russian group. Whether a state was involved is not officially confirmed.', sources: ['tc', 'star'] },
  ],
  attack: [
    { text: 'In the public sources we checked, the company has not said how the attackers got in.', sources: ['cmc', 'jlr'] },
    { text: 'According to press reports based on unnamed insiders, the attackers used a new kind of [[ransomware|ransomware]].', sources: ['star'], reported: true },
    { text: 'A Russian group is said to be behind it, and a second hacker is said to have broken in as well. These are press reports, not findings by a court or an authority.', sources: ['tc'], reported: true },
  ],
  damage: [
    { amount: 'about £1.9 billion', meaning: 'Loss to the UK economy, including suppliers and dealers. Possible range: £1.6 to 2.1 billion', origin: 'Model by the Cyber Monitoring Centre, October 2025', sources: ['cmc'] },
    { amount: '£196 million', meaning: 'Costs the company itself linked to the attack, July to September 2025 only', origin: 'Company report', sources: ['jlr'] },
    { amount: 'over 5,000 organisations', meaning: 'Affected in the UK', origin: 'Model by the Cyber Monitoring Centre', sources: ['cmc'] },
  ],
  better: [
    { title: 'We can only judge this in part', text: 'Because the entry point is not public, nobody outside can say which single measure would have stopped the attack. Be careful with articles that claim to know.', sources: ['cmc'] },
    { title: 'Keep office IT and production apart', text: 'All systems worldwide had to be switched off. Strong [[segmentation|network segmentation]] aims to let you close one zone while others keep running.', sources: ['ncsc'] },
    { title: 'Plan for a long outage, including suppliers', text: 'Most of the loss came from stopped production, not from stolen data. Tested recovery plans and a view of the whole [[supply-chain|supply chain]] limit this kind of damage.', sources: ['cmc', 'cisa'] },
  ],
  response: [
    { text: 'Shut down all systems worldwide at once. This is drastic, but it can keep an attacker from getting further.', sources: ['jlr'] },
    { text: 'Restarted production step by step after about five weeks.', sources: ['cmc'] },
    { text: 'The UK government backed a bank loan expected to unlock up to £1.5 billion, so that suppliers could be paid. This was a guarantee, not a gift.', sources: ['gov'] },
  ],
  lesson: 'The largest damage can come from standing still. Ask early: how long can we work without IT, and who fails with us?',
  levels: [{ id: '8.1', why: 'Weigh a shutdown against the damage it causes' }],
  sources: [
    { id: 'jlr', label: 'JLR: Results for July to September 2025 (November 2025)', url: 'https://media.jaguarlandrover.com/news/2025/11/jlr-performance-impacted-challenging-quarter' },
    { id: 'cmc', label: 'Cyber Monitoring Centre: Statement on the incident (October 2025)', url: 'https://cybermonitoringcentre.com/2025/10/22/cyber-monitoring-centre-statement-on-the-jaguar-land-rovercyber-incident-october-2025/' },
    { id: 'gov', label: 'UK Government: Loan guarantee (September 2025)', url: 'https://www.gov.uk/government/news/government-backs-jaguar-land-rover-with-15-billion-loan-guarantee' },
    { id: 'data', label: 'TechCrunch: Company says data was stolen (September 2025)', url: 'https://techcrunch.com/2025/09/10/jaguar-land-rover-says-data-stolen-in-disruptive-cyberattack/' },
    { id: 'tc', label: 'TechCrunch: Report on Russian hackers (June 2026)', url: 'https://techcrunch.com/2026/06/26/russian-hackers-were-behind-2-5-billion-hack-of-jaguar-land-rover-report/' },
    { id: 'star', label: 'The Star / New York Times: Inside the cyberattack (July 2026)', url: 'https://www.thestar.com.my/tech/tech-news/2026/07/01/inside-the-us25bil-cyberattack-that-shut-down-jaguar-land-rover' },
    { id: 'ncsc', label: 'NCSC (UK): Preventing lateral movement', url: 'https://www.ncsc.gov.uk/guidance/preventing-lateral-movement' },
    { id: 'cisa', label: 'CISA: #StopRansomware Guide', url: 'https://www.cisa.gov/stopransomware/ransomware-guide' },
  ],
}
