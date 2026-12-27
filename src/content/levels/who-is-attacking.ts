import type { Level } from '../../engine/types'

export const whoIsAttacking: Level = {
  id: '3.1',
  moduleId: 3,
  title: 'Who Is Attacking?',
  summary: 'Criminals, activists, states, insiders. Learn what each of them wants, and why that changes your defence.',
  minutes: 10,
  requires: ['1.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'The question from the top floor',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '13:02  mira   The board read an article about state hackers.',
            '13:02  mira   Now they ask: “Are we a target?”',
            '13:03  mira   Good question. Wrong first answer: “Of everyone.”',
            '13:04  mira   Look at our last incidents and sort them.',
          ],
        },
        { kind: 'p', text: 'A [[threat-actor|threat actor]] is a person or group that could harm you. You will rarely learn their names. But what they want tells you what they will probably try.' },
      ],
    },
    {
      id: 'actors', type: 'match', phase: 'briefing', title: 'Four kinds of attackers',
      prompt: 'Match each group to its usual goal.',
      pairs: [
        { id: 'crime', left: 'Cybercriminals', right: 'Money, as fast and safely as possible', why: 'They go where the effort is low and the payment likely. Company size matters less than open doors.' },
        { id: 'hack', left: 'Hacktivists', right: 'Attention for a political cause', why: '[[hacktivist|Hacktivists]] want to be seen. A website that is down for an hour can be enough.' },
        { id: 'state', left: 'State-aligned groups', right: 'Secrets or influence, over months or years', why: 'A [[state-aligned|state-aligned group]] is patient and well funded. Many try hard not to be noticed.' },
        { id: 'insider', left: 'Insiders', right: 'Revenge, profit, or no goal at all', why: 'An [[insider|insider]] already has access. Many cases are honest mistakes, not attacks.' },
      ],
    },
    {
      id: 'sort', type: 'sim', phase: 'attack', title: 'Sort the incidents',
      intro: [{ kind: 'p', text: 'These are invented incidents. For each one, choose the group that fits the evidence best. This is a judgement, not proof.' }],
      sim: {
        kind: 'triage',
        label: 'Incidents',
        buckets: [{ id: 'crime', label: 'Cybercriminals' }, { id: 'hack', label: 'Hacktivists' }, { id: 'state', label: 'State-aligned' }, { id: 'insider', label: 'Insider' }],
        items: [
          { id: 'ddos', title: 'Website flooded with requests', facts: [{ label: 'duration', value: '50 minutes' }, { label: 'stolen', value: 'nothing' }, { label: 'afterwards', value: 'a group posts a screenshot and a political slogan' }], answer: 'hack', why: 'This is a [[ddos|DDoS attack]]: many computers send requests until a service is overloaded. The public post was the real aim.', nudge: 'Who gains something from the screenshot?' },
          { id: 'ransom', title: 'File server encrypted at a supplier', facts: [{ label: 'entry', value: 'stolen password' }, { label: 'left behind', value: 'a note with a price and a deadline' }], answer: 'crime', why: 'A price and a deadline: this is a business. [[ransomware|Ransomware]] is a typical tool for it.', nudge: 'What does the note ask for?' },
          { id: 'spy', title: 'Quiet access to pump designs', facts: [{ label: 'duration', value: 'about 7 months' }, { label: 'noticed', value: 'by chance' }, { label: 'copied', value: 'only design files for power plants' }, { label: 'demand', value: 'none' }], answer: 'state', why: 'Long, quiet, very selective and no demand. That fits spying. It is still only a best guess, because others could buy such data too.', nudge: 'No demand, no publicity. What was the value?' },
          { id: 'leaver', title: 'Customer list sent to a private mailbox', facts: [{ label: 'sender', value: 'an employee in sales' }, { label: 'when', value: 'two days before their last day' }, { label: 'login', value: 'their own, normal password' }], answer: 'insider', why: 'No break-in was needed. Whether it was theft or carelessness is a question for a fair conversation, not for a guess.', nudge: 'Did anyone have to break in?' },
          { id: 'invoice', title: 'Fake invoices to 40 companies', facts: [{ label: 'text', value: 'the same for everyone' }, { label: 'amount', value: 'small enough to be paid without questions' }], answer: 'crime', why: 'Same text for everyone, small sums, large numbers. They did not pick us. We were on a list.', nudge: 'Was this made for us, or for everyone?' },
        ],
      },
      hints: ['Ask for each incident: who gains something from exactly this?'],
    },
    {
      id: 'count', type: 'choice', phase: 'understand', title: 'Many attacks, little damage',
      intro: [
        { kind: 'p', text: 'The EU agency for cybersecurity, ENISA, studied incidents in the EU for its 2025 report.' },
        { kind: 'facts', title: 'ENISA Threat Landscape 2025', rows: [{ label: 'DDoS attacks', value: '77% of reported incidents' }, { label: 'hacktivist incidents that really disrupted a service', value: '2%' }, { label: 'threat with the greatest impact', value: 'ransomware' }, { label: 'most common way in', value: 'phishing, 60%' }] },
      ],
      prompt: 'A manager concludes: “Most attacks are DDoS, so most of the budget should go there.” What is wrong?',
      options: [
        { id: 'impact', text: 'It counts attacks, but ignores how much harm they do', correct: true, feedback: '[[risk|Risk]] is likelihood and damage together. Frequent but mostly harmless can matter less than rare and severe.' },
        { id: 'false', text: 'The numbers must be wrong', correct: false, feedback: 'They can be right and still be misread. Reported incidents are also not all incidents.' },
        { id: 'none', text: 'Nothing, budgets should follow the most frequent attack', correct: false, feedback: 'Look at the 2% again. Most of these attacks changed very little.' },
      ],
    },
    {
      id: 'opportunity', type: 'choice', phase: 'understand', title: 'Chosen or found?',
      prompt: 'A small company says: “We are too small to be interesting.” Why is that a mistake?',
      options: [
        { id: 'state', text: 'States spy on every small company', correct: false, feedback: 'Hardly. Such groups choose carefully, though a small supplier of an interesting customer can be a target.' },
        { id: 'auto', text: 'Many criminals search automatically for open doors, not for names', correct: true, feedback: 'A scanner finds an outdated system in a bakery as easily as in a bank.' },
        { id: 'rich', text: 'Small companies have more money than people think', correct: false, feedback: 'The amount is not the point. Low effort and weak protection are.' },
      ],
    },
    {
      id: 'defence', type: 'match', phase: 'defend', title: 'Different goals, different defence',
      prompt: 'Match each worry to the measure that helps most.',
      pairs: [
        { id: 'm-ransom', left: 'Criminals encrypt our files', right: 'Offline backups and tested recovery', why: 'It takes away their pressure. See [[offline-backup|offline backup]].' },
        { id: 'm-ddos', left: 'Activists flood our website', right: 'A provider that filters mass requests', why: 'You cannot absorb a flood alone. Decide also how much an hour offline would really cost.' },
        { id: 'm-spy', left: 'Someone quietly copies designs', right: 'Watching for unusual access over months', why: 'Quiet attackers do not announce themselves. You need logs, and someone who reads them.' },
        { id: 'm-insider', left: 'A leaving employee takes data', right: 'Access only to what the job needs', why: 'This is [[least-privilege|least privilege]]. People cannot take what they cannot open.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'Answer the board',
      intro: [{ kind: 'p', text: 'Torvane Works builds pumps, some of them for power plants. It has 900 employees, one factory, and no incident with a state so far.' }],
      prompt: 'What do you tell the board?',
      options: [
        { id: 'state', text: '“Yes. We must prepare for state hackers first.”', verdict: 'weak', feedback: 'It fits the article, not the facts. The basic doors would stay open for everyone else.' },
        { id: 'no', text: '“No. We are too small for that.”', verdict: 'weak', feedback: 'You cannot know that. Pumps for power plants are interesting to some, and criminals do not check the size.' },
        { id: 'crime', text: '“Criminals are the most likely threat. Good basics also help against spies. For the power plant designs we need extra protection.”', verdict: 'strong', feedback: 'It names the likely case, does not hide the severe one, and points extra money at the few things that need it.' },
        { id: 'equal', text: '“Every group is possible, so we protect against all of them equally.”', verdict: 'workable', feedback: 'Not wrong, but it is no decision. With a limited budget, equal protection is thin everywhere.' },
      ],
    },
  ],
  review: [
    {
      id: 'motive', prompt: 'An attacker copies very specific files for months, demands nothing and stays quiet. What fits best?',
      options: [
        { id: 'hack', correct: false, text: 'Hacktivists' },
        { id: 'spy', correct: true, text: 'Spying, perhaps by a state-aligned group' },
        { id: 'crime', correct: false, text: 'A typical ransomware gang' },
      ],
      explain: 'Hacktivists want attention, ransomware gangs want payment. Long, quiet and selective fits spying. It stays a best guess.',
    },
    {
      id: 'count', prompt: 'One type of attack happens often but rarely does harm. Another is rare but can stop the company for weeks. What do you compare?',
      options: [
        { id: 'freq', correct: false, text: 'Only how often each one happens' },
        { id: 'news', correct: false, text: 'How often each one is in the news' },
        { id: 'risk', correct: true, text: 'Likelihood and damage together' },
      ],
      explain: 'That is what risk means. Counting alone would put the money in the wrong place.',
    },
  ],
  takeaways: [
    'Ask who gains something. The motive tells you more than the technology.',
    'Many attacks are not aimed at you. They find whoever left a door open.',
    'The most frequent attack is not automatically the most dangerous one.',
  ],
  sources: ['enisa-2025', 'nist-glossary'],
  practice: [{ label: 'ENISA: Threat Landscape 2025', url: 'https://www.enisa.europa.eu/publications/enisa-threat-landscape-2025' }],
}
