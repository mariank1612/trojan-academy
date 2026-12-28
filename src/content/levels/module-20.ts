import type { Level } from '../../engine/types'

export const module20: Level[] = [
  {
    id: '20.1',
    moduleId: 20,
    title: 'What Could Go Wrong',
    summary: 'Turn vague worries into a list that management can decide on.',
    minutes: 12,
    requires: ['3.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'A room full of worries',
        intro: [
          { kind: 'log', title: 'notes from a workshop', lines: ['“Hackers!”', '“The new cloud thing worries me.”', '“What if Jonas quits?”', '“We should buy that AI firewall.”'] },
          { kind: 'p', text: 'Governance, risk and compliance sounds like paperwork. In fact, it answers three questions. Governance: who decides? [[risk|Risk]]: what could happen, and how bad would it be? Compliance: which rules apply to us?' },
          { kind: 'p', text: 'You begin with the risks.' },
        ],
      },
      {
        id: 'sentence', type: 'choice', phase: 'attack', title: 'From a word to a risk',
        prompt: '“Hackers!” is not a risk you can judge. Which version is?',
        options: [
          { id: 'bad', text: '“Cyber risk: very high (red)”', correct: false, feedback: 'A colour without content. What is supposed to happen, to what, and what does it cost?' },
          { id: 'good', text: '“Someone steals the password of an employee, encrypts the order system, and production stops for a week”', correct: true, feedback: 'Cause, event and consequence. Now you can discuss how likely it is, what it costs and what helps against it.' },
          { id: 'tool', text: '“We have no AI firewall”', correct: false, feedback: 'That is a missing product, not a risk. It begins with the solution instead of the problem.' },
        ],
      },
      {
        id: 'treat', type: 'sim', phase: 'attack', title: 'Four ways to deal with a risk',
        intro: [{ kind: 'p', text: 'You can reduce a risk, share it with others, avoid it, or accept it consciously. What fits here?' }],
        sim: {
          kind: 'triage', label: 'Risks',
          buckets: [{ id: 'reduce', label: 'Reduce' }, { id: 'share', label: 'Share' }, { id: 'avoid', label: 'Avoid' }, { id: 'accept', label: 'Accept' }],
          items: [
            { id: 'phish', title: 'Stolen passwords lead to a standstill', facts: [{ label: 'likelihood', value: 'high' }, { label: 'damage', value: 'up to 600,000 euros' }, { label: 'measure', value: 'second factor, 20,000 euros' }], answer: 'reduce', why: 'Likely, expensive, and a cheap measure helps a lot. The clearest case.', nudge: 'Compare the cost of the measure with the damage.' },
            { id: 'fire', title: 'Lawsuits after a big data theft', facts: [{ label: 'likelihood', value: 'low' }, { label: 'damage', value: 'several million euros' }, { label: 'measure', value: 'insurance, 25,000 euros per year' }], answer: 'share', why: 'Rare, but it could ruin the company. That is what insurance is for. It takes over costs, but not the responsibility and not the lost trust.', nudge: 'Rare, but too big for one company alone.' },
            { id: 'survey', title: 'A new app is supposed to record the health data of staff', facts: [{ label: 'benefit', value: '“would be interesting”' }, { label: 'damage', value: 'very sensitive data' }], answer: 'avoid', why: 'Hardly any benefit, a lot of danger. What you do not collect cannot be stolen: [[data-minimisation|data minimisation]].', nudge: 'Do we need this at all?' },
            { id: 'menu', title: 'The canteen website is down for a day', facts: [{ label: 'likelihood', value: 'medium' }, { label: 'damage', value: 'grumbling' }, { label: 'measure', value: 'second server, 4,000 euros' }], answer: 'accept', why: 'The measure costs more than the damage. Accepting is a decision too, if it is written down and somebody stands behind it.', nudge: 'What does the damage cost, what does the measure cost?' },
          ],
        },
      },
      {
        id: 'terms', type: 'match', phase: 'understand', title: 'Words from the meeting room',
        prompt: 'Match the terms to their meaning.',
        pairs: [
          { id: 'inherent', left: 'Inherent risk', right: 'The risk before you do anything about it', why: 'It shows why a measure is worthwhile at all.' },
          { id: 'residual', left: 'Residual risk', right: 'What is left after the measures', why: 'It is never zero. Someone has to accept the [[residual-risk|residual risk]] by name.' },
          { id: 'appetite', left: 'Risk appetite', right: 'How much risk the company is willing to take', why: 'Management decides on the [[risk-appetite|risk appetite]], not IT.' },
          { id: 'owner', left: 'Risk owner', right: 'The person who has to answer for the risk', why: 'Usually the head of the department that has the benefit. Not automatically IT.' },
          { id: 'register', left: 'Risk register', right: 'The list with all risks, owners and dates', why: 'It is only worth something if somebody reads it regularly.' },
        ],
      },
      {
        id: 'matrix', type: 'choice', phase: 'understand', title: 'High times medium is?',
        intro: [{ kind: 'p', text: 'Many companies multiply points: likelihood 4 times damage 2 is 8. Likelihood 2 times damage 4 is also 8.' }],
        prompt: 'Are both risks equal?',
        options: [
          { id: 'yes', text: 'Yes, 8 is 8', correct: false, feedback: 'One is a small annoyance every month. The other could, once in ten years, end the company.' },
          { id: 'no', text: 'No. A rare catastrophe needs different answers from a frequent nuisance', correct: true, feedback: 'The points help with sorting, but they hide the difference. So always read the sentence behind the number, and treat risks that threaten the company separately.' },
          { id: 'useless', text: 'No, so such tables are useless', correct: false, feedback: 'They help to start a conversation. They are only dangerous if they replace it.' },
        ],
      },
      {
        id: 'budget', type: 'sim', phase: 'defend', title: 'Money for this year',
        intro: [{ kind: 'p', text: 'Four risks are to be reduced clearly this year. You have 90,000 euros. Some measures help against more than one risk.' }],
        sim: {
          kind: 'budget', budget: 90000,
          risks: [
            { id: 'account', label: 'Stolen passwords', note: 'Attackers sign in as employees' },
            { id: 'ransom', label: 'Data encrypted, backup lost', note: 'Production stands still for weeks' },
            { id: 'fraud', label: 'Forged invoices', note: 'Money goes to a foreign account' },
            { id: 'key', label: 'Only Jonas knows how it works', note: 'What if Jonas quits or falls ill?' },
          ],
          measures: [
            { id: 'mfa', label: 'Second factor for everybody', note: 'With passkeys for administrators', cost: 25000, covers: ['account'] },
            { id: 'aifw', label: '“AI firewall Premium”', note: 'Impressive presentation, unclear effect', cost: 70000, covers: [] },
            { id: 'backup', label: 'Backup nobody can delete, with a restore test', note: 'Twice a year', cost: 35000, covers: ['ransom'] },
            { id: 'call', label: 'Rule: call back before changing bank details', note: 'Costs mostly discipline', cost: 2000, covers: ['fraud'] },
            { id: 'doc', label: 'Write down the emergency steps and train a second person', note: '20 working days', cost: 12000, covers: ['key'] },
            { id: 'insurance', label: 'Cyber insurance', note: 'Pays costs, does not prevent anything', cost: 25000, covers: [] },
          ],
          explain: '74,000 euros, and the most effective measure against forged invoices costs almost nothing. The rest stays in reserve. The insurance can come next: insurers usually ask for a second factor and backups anyway.',
        },
        hints: ['Which measures do not cover any of the four risks?'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'The signature',
        intro: [{ kind: 'p', text: 'Production wants to keep running an old control system for three more years. You estimate: 10% likelihood per year of a standstill that costs 400,000 euros. Replacing it now costs 150,000 euros. The head of production says: “IT should just accept the risk.”' }],
        prompt: 'What do you suggest?',
        options: [
          { id: 'it', text: 'IT accepts it. It is a technical matter', verdict: 'weak', feedback: 'The benefit and the damage are in production. If IT signs, nobody with a budget feels responsible.' },
          { id: 'mgmt', text: 'Show management both numbers, about 120,000 euros of expected damage in three years against 150,000 euros now, plus a third way: fence it in for 15,000 euros. Production signs as the owner, with a date', verdict: 'strong', feedback: 'Three options with numbers, a recommendation and an owner. The 10% is an estimate, so say so. The decision is now a decision and no longer an accident.' },
          { id: 'replace', text: 'Insist on replacement, security has priority', verdict: 'workable', feedback: 'It can be defended, but the numbers are close, and “security has priority” convinces nobody who has to pay 150,000 euros.' },
          { id: 'silent', text: 'Enter it in the register and wait', verdict: 'weak', feedback: 'A list that nobody reads only proves later that you knew.' },
        ],
      },
    ],
    review: [
      {
        id: 'owner', prompt: 'Who should own a risk?',
        options: [
          { id: 'it', correct: false, text: 'Always the IT department' },
          { id: 'benefit', correct: true, text: 'Whoever has the benefit and can decide about the money' },
          { id: 'finder', correct: false, text: 'Whoever discovered it' },
        ],
        explain: 'Only somebody who can decide can really accept or reduce a risk.',
      },
      {
        id: 'accept', prompt: 'When is it all right to accept a risk?',
        options: [
          { id: 'never', correct: false, text: 'Never' },
          { id: 'conscious', correct: true, text: 'If it is decided consciously, written down and limited in time' },
          { id: 'quiet', correct: false, text: 'If nobody asks about it' },
        ],
        explain: 'Some risks are cheaper to bear than to remove. Without a name and a date, it is just forgetting.',
      },
    ],
    takeaways: [
      'A risk is a sentence with a cause, an event and a consequence.',
      'Reduce, share, avoid or accept. All four are decisions and need an owner.',
      'Points and colours help to sort. They do not replace thinking.',
    ],
    sources: ['nist-30', 'nist-csf', 'nist-glossary'],
    practice: [{ label: 'NIST SP 800-30: Guide for Conducting Risk Assessments', url: 'https://csrc.nist.gov/pubs/sp/800/30/r1/final' }],
  },
  {
    id: '20.2',
    moduleId: 20,
    title: 'Which Rules Apply?',
    summary: 'NIS2, GDPR, CRA, ISO, BSI. Find your way through the alphabet of rules.',
    minutes: 12,
    requires: ['20.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'A folder full of abbreviations',
        intro: [
          { kind: 'log', title: 'email from a customer', lines: ['Please confirm by Friday that you are', '“NIS2, ISO, GDPR and CRA certified”.', 'Otherwise we cannot order from you any more.'] },
          { kind: 'p', text: 'The sentence contains at least three mistakes. To answer it, you need to know which of these are laws, which are voluntary, and what each is for.' },
          { kind: 'note', text: 'This level describes EU rules as of December 2026 in simple words. It is no legal advice. In January 2026, the Commission proposed changes to NIS2, so check the current state.' },
        ],
      },
      {
        id: 'law', type: 'sim', phase: 'attack', title: 'Must or may?',
        sim: {
          kind: 'triage', label: 'Rules',
          buckets: [{ id: 'law', label: 'Law' }, { id: 'standard', label: 'Voluntary standard' }],
          items: [
            { id: 'gdpr', title: 'GDPR', facts: [{ label: 'topic', value: 'protection of personal data' }, { label: 'published by', value: 'European Union, regulation' }], answer: 'law', why: 'The [[gdpr|GDPR]] applies directly in all EU countries.', nudge: 'Who published it?' },
            { id: 'iso', title: 'ISO/IEC 27001', facts: [{ label: 'topic', value: 'managing information security' }, { label: 'published by', value: 'international standards organisations' }], answer: 'standard', why: 'Voluntary, but customers often demand the certificate. [[iso-27001|ISO 27001]] can become a “must” through a contract.', nudge: 'Can an organisation for standards pass laws?' },
            { id: 'nis2', title: 'NIS2', facts: [{ label: 'topic', value: 'security of important companies' }, { label: 'published by', value: 'European Union, directive' }], answer: 'law', why: 'A directive has to be turned into national law first. In Germany, that law came into force on 6 December 2025.', nudge: 'Who published it?' },
            { id: 'csf', title: 'NIST Cybersecurity Framework 2.0', facts: [{ label: 'topic', value: 'ordering all security tasks' }, { label: 'published by', value: 'US standards institute' }], answer: 'standard', why: 'Free and usable worldwide, a good start for beginners as well.', nudge: 'The word “framework” is a hint.' },
            { id: 'cra', title: 'Cyber Resilience Act', facts: [{ label: 'topic', value: 'security of digital products' }, { label: 'published by', value: 'European Union, regulation' }], answer: 'law', why: 'It is about products, not companies: whoever sells something digital in the EU has to build it securely and maintain it.', nudge: 'Who published it?' },
            { id: 'bsi', title: 'IT-Grundschutz', facts: [{ label: 'topic', value: 'ready-made building blocks for security' }, { label: 'published by', value: 'German Federal Office for Information Security, BSI' }], answer: 'standard', why: 'For most companies voluntary, for German federal authorities binding. [[it-grundschutz|IT-Grundschutz]] says more concretely than ISO what to do.', nudge: 'For a company like ours, is it a law or a toolbox?' },
          ],
        },
      },
      {
        id: 'which', type: 'match', phase: 'attack', title: 'Which law knocks on the door?',
        prompt: 'Match each event to the rule it concerns most.',
        pairs: [
          { id: 'staff', left: 'A list with the addresses of all staff was sent to the wrong person', right: 'GDPR', why: 'Personal data in the wrong hands. If there is a risk for the people, report it within 72 hours where possible.' },
          { id: 'stop', left: 'An attack stops the production of an important company for days', right: 'NIS2', why: 'A significant incident: early warning within 24 hours.' },
          { id: 'product', left: 'Criminals are using a flaw in our control box', right: 'Cyber Resilience Act', why: 'Since 11 September 2026, manufacturers have to report actively exploited flaws in their products.' },
          { id: 'hr', left: 'HR wants software that sorts applicants automatically', right: 'AI Act', why: 'The EU counts this among the high-risk uses of AI. According to the Commission, the strict duties for them start on 2 December 2027. The GDPR also applies.' },
        ],
        hints: ['Is it about people’s data, an important company, a product, or AI?'],
      },
      {
        id: 'boss', type: 'choice', phase: 'understand', title: 'Who is responsible under NIS2?',
        intro: [{ kind: 'p', text: 'The managing director says: “Security is a matter for IT. I do not want to deal with it.”' }],
        prompt: 'What does the directive say about this?',
        options: [
          { id: 'it', text: 'Right, IT is liable', correct: false, feedback: 'The directive speaks explicitly of the management bodies.' },
          { id: 'mgmt', text: 'Management has to approve the measures, oversee them and take part in training. It can be held liable', correct: true, feedback: 'Article 20 of NIS2. You can hand over tasks, but not the responsibility. Countries must allow fines for important companies of at least 7 million euros or 1.4% of worldwide turnover, whichever is higher.' },
          { id: 'provider', text: 'It is enough to hire a provider', correct: false, feedback: 'A provider can help. The duty stays in the company.' },
        ],
      },
      {
        id: 'cert', type: 'choice', phase: 'understand', title: 'What a certificate says',
        intro: [{ kind: 'facts', title: 'certificate of a cloud provider', rows: [{ label: 'Standard', value: 'ISO/IEC 27001:2022' }, { label: 'Scope', value: 'office location Hamburg, HR department' }, { label: 'Valid until', value: 'March 2028' }] }],
        prompt: 'You want to store customer data there. What does this certificate tell you?',
        options: [
          { id: 'safe', text: 'The provider is secure', correct: false, feedback: 'A certificate shows that there is an organised way of dealing with security. It does not promise that nothing happens.' },
          { id: 'scope', text: 'Almost nothing, because the data centre is not in the scope', correct: true, feedback: 'The scope is the most important line. Here, the HR department was checked, not the place where your data would be.' },
          { id: 'date', text: 'Everything is fine, it is valid until 2028', correct: false, feedback: 'The date is right. But read what it is valid for.' },
        ],
      },
      {
        id: 'isms', type: 'order', phase: 'defend', title: 'From rule to everyday life',
        intro: [{ kind: 'p', text: 'All these rules want the same thing at heart: that security is managed and not left to chance. Such a system is called an [[isms|ISMS]]. It runs in a circle.' }],
        prompt: 'Put one round in order.',
        items: [
          { id: 'scope', text: 'Define what it applies to and who decides', why: 'With management. Without them, it remains a hobby of IT.' },
          { id: 'risk', text: 'Assess risks', why: 'As in the last level: sentences instead of colours.' },
          { id: 'measures', text: 'Choose and introduce measures', why: 'Fitting the risks, not the catalogue.' },
          { id: 'check', text: 'Check whether they work', why: 'An audit asks for evidence: show me, instead of tell me.' },
          { id: 'improve', text: 'Improve, then start again', why: 'The company changes, attackers too. That is why it is a circle.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'The answer to the customer',
        intro: [{ kind: 'p', text: 'Back to the email: “Confirm that you are NIS2, ISO, GDPR and CRA certified.” Torvane Works falls under NIS2 and the GDPR, has begun with ISO 27001 (certificate planned for next autumn), and is preparing the control box for the CRA. The order is worth 2 million euros.' }],
        prompt: 'What do you write?',
        options: [
          { id: 'yes', text: '“We hereby confirm this.” Nobody checks it anyway', verdict: 'weak', feedback: 'A false confirmation for a 2-million order. In an emergency, this is the first page the lawyers will read.' },
          { id: 'no', text: '“We cannot confirm this.”', verdict: 'workable', feedback: 'Correct, but the customer only hears “no”, although you have a lot to show.' },
          { id: 'explain', text: 'Explain on one page: which laws apply and what you do for them, that there is no general NIS2 certificate, where you are with ISO, with dates. And offer a conversation about what the customer really needs', verdict: 'strong', feedback: 'Honest and useful. Often a customer only has to answer the same question for their own auditors. NIS2 demands that companies look at their supply chain, so such emails will become more frequent.' },
          { id: 'hurry', text: 'Buy an ISO certificate by Friday', verdict: 'weak', feedback: 'A serious certification takes months. What you get by Friday is a picture for the wall.' },
        ],
      },
    ],
    review: [
      {
        id: 'scope', prompt: 'What do you look at first on an ISO 27001 certificate?',
        options: [
          { id: 'logo', correct: false, text: 'The logo' },
          { id: 'scope', correct: true, text: 'The scope: what exactly was checked?' },
          { id: 'price', correct: false, text: 'What it cost' },
        ],
        explain: 'A certificate for one office says nothing about the data centre.',
      },
      {
        id: 'cra', prompt: 'What is the Cyber Resilience Act mainly about?',
        options: [
          { id: 'people', correct: false, text: 'Personal data' },
          { id: 'power', correct: false, text: 'Power plants only' },
          { id: 'product', correct: true, text: 'Security of digital products that are sold in the EU' },
        ],
        explain: 'GDPR: people’s data. NIS2: important companies. CRA: products.',
      },
    ],
    takeaways: [
      'GDPR protects people’s data, NIS2 important companies, the CRA products.',
      'Standards such as ISO 27001 and IT-Grundschutz are voluntary until a contract or a law demands them.',
      'With certificates, read the scope. With promises, only make true ones.',
    ],
    sources: ['gdpr', 'nis2', 'nis2-commission', 'cra', 'cra-reporting', 'ai-act', 'iso27001', 'bsi-grundschutz', 'bsig', 'nist-csf'],
    practice: [{ label: 'European Commission: NIS2 Directive', url: 'https://digital-strategy.ec.europa.eu/en/policies/nis2-directive' }],
  },
  {
    id: '20.3',
    moduleId: 20,
    boss: true,
    title: 'Ten Minutes with the Board',
    summary: 'You get ten minutes, one page and a sceptical finance director. Get the right decision.',
    minutes: 13,
    requires: ['20.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Agenda item 7',
        intro: [
          { kind: 'log', title: 'agenda', lines: ['6. New company cars       30 min', '7. Cyber security          10 min', '8. Lunch'] },
          { kind: 'p', text: 'Mira is ill. You present the state of security and need a decision about next year’s money. The finance director has written in advance: “We have never been hacked. Why does this cost more every year?”' },
        ],
      },
      {
        id: 'numbers', type: 'sim', phase: 'attack', title: 'Which numbers go on the page?',
        intro: [{ kind: 'p', text: 'You have prepared five figures. A good figure helps to decide something.' }],
        sim: {
          kind: 'triage', label: 'Figures',
          buckets: [{ id: 'show', label: 'On the page' }, { id: 'drop', label: 'Leave out' }],
          items: [
            { id: 'blocked', title: '“2.4 million attacks blocked”', facts: [{ label: 'source', value: 'counter of the firewall' }], answer: 'drop', why: 'Sounds huge and says nothing. Almost all of it is background noise. Nobody can decide anything with it.', nudge: 'What would you do differently if it were 3 million?' },
            { id: 'restore', title: '“Restoring the order system takes 11 hours, production can bridge 4”', facts: [{ label: 'source', value: 'test in October' }], answer: 'show', why: 'Measured, understandable and with a gap you can close with money.', nudge: 'Does it lead to a decision?' },
            { id: 'mfa', title: '“Second factor: 94% of accounts, missing are 3 of 5 board members”', facts: [{ label: 'source', value: 'account list' }], answer: 'show', why: 'True, a little uncomfortable, and solved today. Better tell the people concerned beforehand than embarrass them in the meeting.', nudge: 'Who could change this today?' },
            { id: 'flaws', title: '“1,934 open flaws”', facts: [{ label: 'source', value: 'scanner' }], answer: 'drop', why: 'Without context, it only frightens. Better: “Both flaws under attack were closed within two days.”', nudge: 'You know what is behind this number.' },
            { id: 'detect', title: '“In the test, nobody noticed the attackers for 9 days”', facts: [{ label: 'source', value: 'penetration test' }], answer: 'show', why: 'The best answer to “We have never been hacked”: would we know?', nudge: 'Think of the question of the finance director.' },
          ],
        },
      },
      {
        id: 'never', type: 'choice', phase: 'attack', title: '“We have never been hacked”',
        prompt: 'The finance director begins with it. Your answer?',
        options: [
          { id: 'luck', text: '“That was pure luck, next year it will hit us.”', correct: false, feedback: 'You cannot know that. If it does not happen, your next presentation will be even harder.' },
          { id: 'know', text: '“None that we know of. In the test, nobody noticed the testers for 9 days. That is exactly why I am asking for money for detection.”', correct: true, feedback: 'You take the sentence seriously, correct it with a fact, and arrive at your point.' },
          { id: 'law', text: '“You have to, otherwise you are liable under NIS2.”', correct: false, feedback: 'There is truth in it, but as an opening it is a threat. Then people look for the minimum, not for the best solution.' },
        ],
      },
      {
        id: 'functions', type: 'match', phase: 'understand', title: 'Where are the gaps?',
        intro: [{ kind: 'p', text: 'You order the state of things by the six functions of the [[nist-csf|Cybersecurity Framework]]. This makes visible where a lot has been done and where little.' }],
        prompt: 'Assign the findings.',
        pairs: [
          { id: 'gv', left: 'Nobody has decided how much risk we accept', right: 'Govern', why: 'Only the board can close this gap.' },
          { id: 'id', left: '17 devices without an owner', right: 'Identify', why: 'Know what you have.' },
          { id: 'pr', left: '94% of accounts with a second factor', right: 'Protect', why: 'Here, most of the money has been spent so far.' },
          { id: 'de', left: 'Testers unnoticed for 9 days', right: 'Detect', why: 'The biggest gap.' },
          { id: 'rs', left: 'The crisis team has practised twice', right: 'Respond', why: 'Mention what works well too.' },
          { id: 'rc', left: 'Restore takes 11 hours instead of 4', right: 'Recover', why: 'Measured, with a known solution.' },
        ],
      },
      {
        id: 'budget', type: 'sim', phase: 'defend', title: 'The proposal',
        intro: [{ kind: 'p', text: 'The board gives you 150,000 euros for next year. Close the four most important gaps with it.' }],
        sim: {
          kind: 'budget', budget: 150000,
          risks: [
            { id: 'detect', label: 'Attackers stay unnoticed', note: '9 days in the test' },
            { id: 'recover', label: 'Restore takes too long', note: '11 hours, 4 are possible to bridge' },
            { id: 'board', label: 'Board accounts without a second factor', note: 'A favourite target of fraudsters' },
            { id: 'supplier', label: 'Supplier has permanent access', note: 'To the whole network' },
          ],
          measures: [
            { id: 'soc', label: 'External team that watches alarms around the clock', note: 'With your own contact person', cost: 95000, covers: ['detect'] },
            { id: 'ownsoc', label: 'Own team around the clock', note: 'At least 8 people', cost: 640000, covers: ['detect'] },
            { id: 'copy', label: 'Hourly copies and a prepared server', note: 'With a test every six months', cost: 18000, covers: ['recover'] },
            { id: 'keys', label: 'Security keys for the board, with an introduction', note: '20 minutes per person', cost: 1000, covers: ['board'] },
            { id: 'access', label: 'Access for suppliers only on request', note: 'With recording', cost: 14000, covers: ['supplier'] },
            { id: 'video', label: 'Awareness film with a professional actor', note: 'Nice, but closes none of the four gaps', cost: 45000, covers: [] },
          ],
          explain: '128,000 euros close all four gaps. A team of your own would be nicer, but costs four times the budget. Buying a service does not hand over the responsibility: someone at Torvane has to act when the phone rings at night.',
        },
        hints: ['Around the clock with your own people is expensive. Is there another way?'],
      },
      {
        id: 'cut', type: 'choice', phase: 'defend', title: '“Ten percent less”',
        intro: [{ kind: 'p', text: 'The finance director: “Good. But I want 10% less. Where do you cut?”' }],
        prompt: 'How do you react?',
        options: [
          { id: 'yes', text: '“We will manage somehow.”', correct: false, feedback: 'Then you cut quietly, and the risk is suddenly yours.' },
          { id: 'choice', text: '“Then the access for suppliers stays as it is until next year. The risk: whoever hacks the supplier is in our network. If you accept this, we will write it down.”', correct: true, feedback: 'You translate money into risk and give back the decision. Quite often, the 10% are suddenly there after all.' },
          { id: 'no', text: '“Impossible, everything is equally important.”', correct: false, feedback: 'If everything is equally important, others will choose for you.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'The last question',
        intro: [{ kind: 'p', text: 'The board has approved the money. In leaving, the managing director asks: “So are we secure now?”' }],
        prompt: 'What do you answer?',
        options: [
          { id: 'yes', text: '“Yes, with this we are secure.”', verdict: 'weak', feedback: 'A promise nobody can keep. After the first incident, nobody will believe you any more.' },
          { id: 'no', text: '“No, nobody is ever secure.”', verdict: 'workable', feedback: 'True, but after 150,000 euros quite sobering, and it does not help anyone.' },
          { id: 'better', text: '“We will notice attacks in hours instead of days and be back in 4 hours. Something can still happen. In June I will show you whether both are true.”', verdict: 'strong', feedback: 'Measurable, honest and with a date. You make security something that can be checked, not something to believe in.' },
          { id: 'depends', text: '“That is hard to say, there are many factors.”', verdict: 'weak', feedback: 'True for everything in the world. The board leaves without a picture of what it has bought.' },
        ],
      },
    ],
    review: [
      {
        id: 'metric', prompt: 'What makes a good security figure for management?',
        options: [
          { id: 'big', correct: false, text: 'It is as big as possible' },
          { id: 'decide', correct: true, text: 'It helps to decide something' },
          { id: 'tech', correct: false, text: 'Only experts understand it' },
        ],
        explain: '“2.4 million attacks blocked” changes nothing. “Restore takes 11 instead of 4 hours” does.',
      },
      {
        id: 'cut', prompt: 'Management cuts your budget. What is the best reaction?',
        options: [
          { id: 'risk', correct: true, text: 'Say which risk stays open, and have it accepted in writing' },
          { id: 'quiet', correct: false, text: 'Cut quietly and hope' },
          { id: 'quit', correct: false, text: 'Refuse to do any work' },
        ],
        explain: 'Money and risk belong together. Whoever decides about one also decides about the other.',
      },
    ],
    takeaways: [
      'Show figures that lead to a decision, and leave out the impressive ones.',
      'Translate less money into more risk, and let management choose.',
      'Never promise security. Promise something measurable, with a date.',
    ],
    sources: ['nist-csf', 'nis2', 'nist-30'],
    practice: [{ label: 'NIST: CSF 2.0 Quick Start Guides', url: 'https://www.nist.gov/cyberframework' }],
  },
]
