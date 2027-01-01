/** Figures from published reports. Every chart names its source and what it does not show. */

export interface Bar {
  label: string
  value: number
  /** The value as people read it, for example “31%”. */
  shown: string
  note?: string
}

export interface Chart {
  id: string
  title: string
  /** What was counted, where and when. */
  basis: string
  /** Length of a full bar. Percentages use 100, so that bars can be compared between charts. */
  max: number
  bars: Bar[]
  /** What the reader must not conclude from it. */
  caveat?: string
  sources: string[]
}

export interface KnownCase {
  name: string
  year: number
  amount: string
  counted: string
  text: string
  caseId?: string
  sources: string[]
}

export interface Topic {
  id: string
  question: string
  answer: string
  charts: Chart[]
  records?: KnownCase[]
  recordsNote?: string
  /** What this means for somebody who has to decide. */
  lesson: string
}

export interface KeyFigure {
  amount: string
  text: string
  sources: string[]
}

export const CHECKED = 'January 2027'

export const keyFigures: KeyFigure[] = [
  { amount: '48%', text: 'of the data breaches studied by Verizon involved [[ransomware|ransomware]]', sources: ['dbir'] },
  { amount: '$20.9 billion', text: 'in losses were reported to the FBI for 2025, a record', sources: ['ic3'] },
  { amount: '14 days', text: 'is how long attackers typically stayed unnoticed (median, 2025)', sources: ['mtrends'] },
  { amount: '69%', text: 'of the ransomware victims studied by Verizon did not pay', sources: ['dbir'] },
]

export const topics: Topic[] = [
  {
    id: 'origin',
    question: 'Where do attacks come from?',
    answer: 'Nobody can count this exactly. Attackers work through hacked computers in other countries, so an address in a log says little about the person behind it. What exists are estimates, and they often name the same countries.',
    charts: [
      {
        id: 'wci', title: 'Hubs of organised cybercrime', max: 100,
        basis: 'World Cybercrime Index, score out of 100. 92 experts were asked in 2021, published in 2024.',
        bars: [
          { label: 'Russia', value: 58.39, shown: '58.4' },
          { label: 'Ukraine', value: 36.44, shown: '36.4' },
          { label: 'China', value: 27.86, shown: '27.9' },
          { label: 'United States', value: 25.01, shown: '25.0' },
          { label: 'Nigeria', value: 21.28, shown: '21.3', note: 'strongest in scams' },
          { label: 'Romania', value: 14.83, shown: '14.8' },
          { label: 'North Korea', value: 10.61, shown: '10.6', note: 'strongest in attacks and extortion' },
          { label: 'United Kingdom', value: 9.01, shown: '9.0', note: 'strongest in money laundering' },
          { label: 'Brazil', value: 8.93, shown: '8.9' },
          { label: 'India', value: 6.13, shown: '6.1' },
        ],
        caveat: 'These are opinions of experts, not counted attacks, and the survey took place before Russia’s full-scale invasion of Ukraine in 2022. It covers criminals who want money. Attacks by states are left out.',
        sources: ['wci'],
      },
      {
        id: 'bitkom-origin', title: 'What German companies report', max: 100,
        basis: 'Share of 671 affected companies that traced at least one incident to this region, 2026. Several answers were possible.',
        bars: [
          { label: 'China', value: 52, shown: '52%' },
          { label: 'Russia', value: 49, shown: '49%' },
          { label: 'Eastern Europe', value: 34, shown: '34%', note: 'without the EU and Russia' },
          { label: 'United States', value: 27, shown: '27%' },
          { label: 'Iran', value: 9, shown: '9%' },
          { label: 'Region unclear', value: 27, shown: '27%' },
        ],
        caveat: 'The companies judged this themselves, often from log files, where the origin can be faked. Theft, spying and sabotage outside the computer are included. The report also lists Germany and other EU countries, which are not shown here.',
        sources: ['bitkom'],
      },
    ],
    lesson: 'Blocking a country stops very little. Ask how attackers get in, not where they live.',
  },
  {
    id: 'targets',
    question: 'Who gets attacked?',
    answer: 'Everyone, but not in the same way. Public offices are hit most often by loud attacks on their websites. Manufacturers are at the top when it comes to extortion and stolen data.',
    charts: [
      {
        id: 'enisa-sectors', title: 'Most affected sectors in the EU', max: 100,
        basis: 'Share of 8,257 recorded incidents in the EU, 2025. The five most affected sectors.',
        bars: [
          { label: 'Public administration', value: 31.8, shown: '31.8%' },
          { label: 'Business services', value: 8.5, shown: '8.5%' },
          { label: 'Transport', value: 8, shown: '8.0%' },
          { label: 'Manufacturing', value: 6.9, shown: '6.9%' },
          { label: 'Finance and banking', value: 5.6, shown: '5.6%' },
        ],
        caveat: 'Many of the incidents against public offices are [[ddos|DDoS attacks]] by political groups. They make headlines, but the damage is often small. The list is based on public reports, so quiet attacks are missing.',
        sources: ['enisa'],
      },
      {
        id: 'dbir-sectors', title: 'Confirmed data breaches by industry', max: 2713,
        basis: 'Number of cases in the Verizon report 2026, worldwide. Selected large industries.',
        bars: [
          { label: 'Manufacturing', value: 2713, shown: '2,713' },
          { label: 'Professional services', value: 2558, shown: '2,558', note: 'such as law firms and consultants' },
          { label: 'Public administration', value: 2410, shown: '2,410' },
          { label: 'Healthcare', value: 1438, shown: '1,438' },
          { label: 'Finance and insurance', value: 1300, shown: '1,300' },
          { label: 'Education', value: 1252, shown: '1,252' },
        ],
        caveat: 'Industries that must report breaches look worse than those that may stay silent. The report warns against comparing them directly.',
        sources: ['dbir'],
      },
    ],
    lesson: 'Small companies are not too small. Verizon counts 7,152 confirmed breaches at small and medium-sized businesses, and says that ransomware hits them disproportionately hard.',
  },
  {
    id: 'methods',
    question: 'How do attackers get in?',
    answer: 'For the first time in 19 years of the Verizon report, flaws in software are the most common way in. Stolen passwords used to lead.',
    charts: [
      {
        id: 'dbir-entry', title: 'First step into the company', max: 100,
        basis: 'Share of data breaches by known way in, Verizon report 2026, worldwide.',
        bars: [
          { label: 'Flaw in software', value: 31, shown: '31%' },
          { label: 'Phishing', value: 16, shown: '16%' },
          { label: 'Stolen or guessed sign-in', value: 13, shown: '13%' },
          { label: 'Invented story', value: 6, shown: '6%', note: 'often by phone: “Hello, this is IT”' },
        ],
        caveat: 'The list shows only the ways the summary of the report names. The rest is spread over other ways in.',
        sources: ['dbir', 'dbir-news'],
      },
      {
        id: 'mtrends-entry', title: 'The same question, different cases', max: 100,
        basis: 'Share of the cases investigated by Mandiant, 2025. The three ways in that the summary names.',
        bars: [
          { label: 'Flaw in software', value: 32, shown: '32%' },
          { label: 'Phishing by phone', value: 11, shown: '11%' },
          { label: 'Phishing by email', value: 6, shown: '6%', note: 'down from 14% the year before' },
        ],
        caveat: 'These are only cases that Mandiant was asked to investigate. That two different reports agree on the first place makes it more believable.',
        sources: ['mtrends'],
      },
      {
        id: 'enisa-types', title: 'Loud and quiet attacks', max: 100,
        basis: 'Share of recorded incidents in the EU by type, 2025.',
        bars: [
          { label: 'DDoS', value: 51.3, shown: '51.3%', note: 'flooding a service with requests' },
          { label: 'Unauthorised access', value: 39.5, shown: '39.5%', note: 'includes ransomware and data theft' },
        ],
        sources: ['enisa'],
      },
    ],
    lesson: 'Companies fully repaired only 26% of the flaws that are known to be attacked, and half of those repairs took longer than 43 days. Fast updates would close the most popular door.',
  },
  {
    id: 'damage',
    question: 'What does it cost?',
    answer: 'The biggest known cases cost billions. In everyday crime, plain fraud takes the most money, not the attacks that make headlines.',
    records: [
      { name: 'NotPetya', year: 2017, amount: 'more than $10 billion', counted: 'worldwide damage, White House estimate reported by WIRED', text: 'A [[wiper|wiper]] disguised as ransomware. It was aimed at Ukraine and spread around the world. The US government blames Russia.', sources: ['wired', 'whitehouse'] },
      { name: 'WannaCry', year: 2017, amount: 'up to $4 billion', counted: 'worldwide damage, early estimate by a risk company', text: 'Ransomware that spread by itself through a flaw for which an update already existed. Other estimates at the time were only in the hundreds of millions.', sources: ['cbs'] },
      { name: 'Change Healthcare', year: 2024, amount: '$3.1 billion', counted: 'cost to the parent company in 2024', text: 'Ransomware stopped payments for doctors, hospitals and pharmacies across the USA.', caseId: 'change-healthcare-2024', sources: ['hcdive'] },
      { name: 'Jaguar Land Rover', year: 2025, amount: '£1.9 billion', counted: 'loss to the UK economy, estimate between £1.6 and £2.1 billion', text: 'The factories stood still for weeks. More than 5,000 organisations in the UK were affected.', caseId: 'jaguar-land-rover-2025', sources: ['cmc'] },
      { name: 'Bybit', year: 2025, amount: '$1.5 billion', counted: 'stolen money, according to the FBI', text: 'Cryptocurrency stolen from a trading platform in one attack. The FBI blames North Korea.', sources: ['bybit'] },
    ],
    recordsNote: 'This is a selection of well-known cases, not a ranking. Each figure counts something different: a whole economy, one company, or stolen money. Many victims never publish their damage.',
    charts: [
      {
        id: 'ic3-loss', title: 'What people and companies lose money to', max: 8.65,
        basis: 'Losses reported to the FBI for 2025, in billions of dollars. Selected types.',
        bars: [
          { label: 'Investment fraud', value: 8.65, shown: '$8.65 bn' },
          { label: 'Business email compromise', value: 3.05, shown: '$3.05 bn', note: 'false invoices and payment orders' },
          { label: 'False tech support', value: 2.13, shown: '$2.13 bn' },
          { label: 'Theft of personal data', value: 1.31, shown: '$1.31 bn' },
          { label: 'Romance scams', value: 0.93, shown: '$0.93 bn' },
          { label: 'Ransomware', value: 0.03, shown: '$0.03 bn', note: 'far too low, see below' },
        ],
        caveat: 'Only what victims reported. For ransomware, the FBI itself calls the figure artificially low: lost business and repairs are not included, and some victims give no amount.',
        sources: ['ic3'],
      },
      {
        id: 'ibm-cost', title: 'Average cost of one data breach', max: 11.5,
        basis: 'In millions of dollars, IBM study 2026.',
        bars: [
          { label: 'United States', value: 11.5, shown: '$11.5 m' },
          { label: 'Healthcare worldwide', value: 6.64, shown: '$6.64 m', note: 'the most expensive industry' },
          { label: 'Worldwide', value: 4.99, shown: '$4.99 m' },
        ],
        caveat: 'An average of the companies chosen for the study. It is not a forecast for a small business.',
        sources: ['ibm', 'ibm-news'],
      },
    ],
    lesson: 'For Germany, the industry association Bitkom estimates €211 to €271 billion of damage per year from theft, spying and sabotage, three quarters of it from cyber attacks. It is an extrapolation from a survey, so read it as “very much”, not as an exact sum.',
  },
  {
    id: 'attackers',
    question: 'Who is behind it?',
    answer: 'Mostly people who want money. But German companies name foreign intelligence services far more often than a few years ago.',
    charts: [
      {
        id: 'bitkom-actors', title: 'Who attacked German companies', max: 100,
        basis: 'Share of 671 affected companies that named this group, 2026. Several answers were possible. Selected groups.',
        bars: [
          { label: 'Organised crime', value: 62, shown: '62%' },
          { label: 'Foreign intelligence services', value: 37, shown: '37%', note: '7% in 2023' },
          { label: 'Private individuals', value: 35, shown: '35%' },
          { label: 'Staff, by accident', value: 23, shown: '23%', note: 'current or former' },
          { label: 'Staff, on purpose', value: 19, shown: '19%', note: 'current or former' },
        ],
        caveat: 'Again a judgement by the companies themselves.',
        sources: ['bitkom'],
      },
      {
        id: 'enisa-motives', title: 'Motives behind incidents in the EU', max: 100,
        basis: 'Share of recorded incidents, 2025.',
        bars: [
          { label: 'Political conviction', value: 57.3, shown: '57.3%', note: 'mostly DDoS attacks' },
          { label: 'Money', value: 29.3, shown: '29.3%' },
          { label: 'Spying by states', value: 5.9, shown: '5.9%', note: 'rare, but hard to notice' },
        ],
        caveat: 'The number of incidents says nothing about the damage. The same report calls the attacks for money the most harmful ones in the short term.',
        sources: ['enisa'],
      },
    ],
    lesson: 'Frequent and dangerous are two different things. First ask who would gain something from attacking you, then protect what they want.',
  },
]

export const statisticSources = [
  { id: 'dbir', label: 'Verizon: 2026 Data Breach Investigations Report, executive summary', url: 'https://www.verizon.com/business/resources/executivebriefs/2026-dbir-executive-summary.pdf' },
  { id: 'dbir-news', label: 'Verizon: Vulnerability exploitation top breach entry point (May 2026)', url: 'https://www.verizon.com/about/news/breach-industry-wide-dbir-finds' },
  { id: 'enisa', label: 'ENISA: Threat Landscape 2026', url: 'https://www.enisa.europa.eu/sites/default/files/2026-09/ENISA%20Threat%20Landscape%202026_Final.pdf' },
  { id: 'wci', label: 'Bruce et al.: World Cybercrime Index, PLOS ONE (2024)', url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0297312' },
  { id: 'bitkom', label: 'Bitkom: Wirtschaftsschutz 2026, in German', url: 'https://www.bitkom.org/sites/main/files/2026-09/bitkom-studienbericht-wirtschaftsschutz-2026.pdf' },
  { id: 'mtrends', label: 'Mandiant / Google: M-Trends 2026, executive edition', url: 'https://services.google.com/fh/files/misc/m-trends-2026-executive-edition-en.pdf' },
  { id: 'ic3', label: 'FBI: Internet Crime Report 2025', url: 'https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf' },
  { id: 'ibm', label: 'IBM: Cost of a Data Breach Report 2026', url: 'https://www.ibm.com/reports/data-breach' },
  { id: 'ibm-news', label: 'Baker Donelson: Ten takeaways from the IBM report 2026', url: 'https://www.bakerdonelson.com/ten-takeaways-from-ibms-2026-cost-of-a-data-breach-report' },
  { id: 'wired', label: 'WIRED: The untold story of NotPetya (2018)', url: 'https://www.wired.com/story/notpetya-cyberattack-ukraine-russia-code-crashed-the-world/' },
  { id: 'whitehouse', label: 'White House: Statement on NotPetya (February 2018)', url: 'https://trumpwhitehouse.archives.gov/briefings-statements/statement-press-secretary-25/' },
  { id: 'cbs', label: 'CBS News: WannaCry losses could reach $4 billion (May 2017)', url: 'https://www.cbsnews.com/news/wannacry-ransomware-attacks-wannacry-virus-losses/' },
  { id: 'hcdive', label: 'Healthcare Dive: UnitedHealth 2024 results (January 2025)', url: 'https://www.healthcaredive.com/news/unitedhealth-unh-2024-record-revenue/737477/' },
  { id: 'cmc', label: 'Cyber Monitoring Centre: Statement on Jaguar Land Rover (October 2025)', url: 'https://cybermonitoringcentre.com/2025/10/22/cyber-monitoring-centre-statement-on-the-jaguar-land-rovercyber-incident-october-2025/' },
  { id: 'bybit', label: 'FBI: North Korea responsible for Bybit hack (February 2025)', url: 'https://www.ic3.gov/PSA/2025/PSA250226' },
]
