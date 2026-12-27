import type { Level } from '../../engine/types'

export const brokenAccessControl: Level = {
  id: '8.1',
  moduleId: 8,
  title: 'Broken Access Control',
  summary: 'One number in a request decides whose data you see. Find out why, and fix it.',
  minutes: 12,
  requires: ['1.2'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'A strange support call',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '10:31  jonas  Support here. A customer says they saw someone else’s data.',
            '10:32  jonas  They only “changed a number”. Is that possible?',
            '10:33  mira   In theory, no. Everyone has to sign in.',
            '10:34  mira   Can you take this one? Use the test copy of the portal.',
          ],
        },
        { kind: 'p', text: 'The customer portal shows contracts and contact details. You have an account for the test copy, filled with invented data.' },
        { kind: 'note', text: 'You have permission to test here. Trying this on a real website without permission can be a crime, even if it is only one changed number.' },
      ],
    },
    {
      id: 'two-questions', type: 'match', phase: 'briefing', title: 'Two different checks',
      intro: [{ kind: 'p', text: 'Think of an office building. The front desk checks your ID card. A lock on each door decides which rooms you may enter. Websites need both checks too.' }],
      prompt: 'Match each situation to the check behind it.',
      pairs: [
        { id: 'authn', left: 'Checking your password', right: 'Who are you? (Authentication)', why: '[[authentication|Authentication]] is the front desk. It confirms your identity.' },
        { id: 'authz', left: 'Checking if this contract is yours', right: 'May you see this? (Authorization)', why: '[[authorization|Authorization]] is the lock on the door. It has to be checked for every room.' },
      ],
    },
    {
      id: 'exploit', type: 'sim', phase: 'attack', title: 'Test the customer portal',
      intro: [{ kind: 'p', text: 'Your browser asks for your record by its ID. Here you can change the request before it is sent. Watch the response and the server log.' }],
      sim: {
        kind: 'portal',
        host: 'portal.torvane.example (test copy)',
        user: 'test-birch',
        records: [
          { id: 2040, owner: 'customer-alder', fields: [{ label: 'customer', value: 'Test Customer Alder' }, { label: 'contact', value: 'R. Sample' }, { label: 'phone', value: '555-0140' }, { label: 'contract', value: 'Service Basic' }, { label: 'discount', value: '4 %' }] },
          { id: 2041, owner: 'test-birch', fields: [{ label: 'customer', value: 'Test Customer Birch (you)' }, { label: 'contact', value: 'Test Account' }, { label: 'phone', value: '555-0141' }, { label: 'contract', value: 'Service Plus' }, { label: 'discount', value: '6 %' }] },
          { id: 2042, owner: 'customer-cedar', fields: [{ label: 'customer', value: 'Test Customer Cedar' }, { label: 'contact', value: 'M. Placeholder' }, { label: 'phone', value: '555-0142' }, { label: 'contract', value: 'Service Premium' }, { label: 'discount', value: '22 %' }] },
          { id: 2043, owner: 'customer-elm', fields: [{ label: 'customer', value: 'Test Customer Elm' }, { label: 'contact', value: 'T. Invented' }, { label: 'phone', value: '555-0143' }, { label: 'contract', value: 'Service Plus' }, { label: 'discount', value: '9 %' }] },
        ],
        goals: [
          { id: 'own-record', text: 'Open your own record.', explain: 'This is the normal case. Notice how the ID is simply part of the path.' },
          { id: 'foreign-record', text: 'Check if the customer was right: can you open a record that is not yours?', explain: 'The server answered 200 and sent someone else’s data. You needed no password and no tool. This is a confirmed vulnerability.' },
          { id: 'missing-record', text: 'Find out how the server answers for an ID that does not exist.', explain: 'A different answer for missing records tells an attacker which IDs are real. They could now count through all customers.' },
          { id: 'signed-out', text: 'Check if the sign-in protects the data at all.', explain: 'Without a session the server refuses with 401. So the first check works. It is the second one that is missing.' },
        ],
      },
      hints: [
        'Records are numbered in order. What are the numbers next to yours?',
        'For the last goal, send a request without proof of who you are. Look at the options above the send button.',
      ],
    },
    {
      id: 'name-it', type: 'text', phase: 'understand', title: 'What you just found',
      intro: [
        { kind: 'facts', title: 'what the server does', rows: [{ label: '1. Is there a valid session?', value: 'checked' }, { label: '2. Does this record exist?', value: 'checked' }, { label: '3. Does it belong to this user?', value: 'never asked' }] },
        { kind: 'p', text: 'This is [[broken-access-control|broken access control]]. It is number one in the [[owasp|OWASP]] Top 10:2025, the best-known list of web risks. OWASP reports that every application tested for the list had some form of it.' },
        { kind: 'p', text: 'This special case is called [[idor|IDOR]]: the server trusts an ID from the request. In the official catalogue of weaknesses it is CWE-639.' },
        { kind: 'p', text: 'Your browser sent the ID, so you control it. The rule from the first levels applies again: never trust what comes from the client.' },
      ],
    },
    {
      id: 'detect', type: 'choice', phase: 'understand', title: 'Why nobody noticed',
      intro: [
        { kind: 'log', title: 'server log, last week', lines: ['14:02  elm  GET /customers/2043  200', '14:02  elm  GET /customers/2042  200', '14:02  elm  GET /customers/2041  200', '14:02  elm  GET /customers/2040  200'] },
        { kind: 'p', text: 'These lines had been there for a week. No alarm went off.' },
      ],
      prompt: 'Why did the monitoring stay silent?',
      options: [
        { id: 'valid', text: 'Every request was signed in and successful, so each line looks normal', correct: true, feedback: 'The server did not know that anything was wrong. Only the pattern gives it away: one user, many different records, in order.' },
        { id: 'nolog', text: 'The requests were not logged', correct: false, feedback: 'They were logged. You are reading them right now.' },
        { id: 'encrypted', text: 'The connection was encrypted', correct: false, feedback: 'Encryption protects data on its way. The server itself sees every request.' },
      ],
    },
    {
      id: 'fix', type: 'sim', phase: 'defend', title: 'Fix the server',
      intro: [
        { kind: 'p', text: 'The team suggests five changes. Pick one and run the access tests. A good rule stops strangers and still lets the right people work.' },
        { kind: 'p', text: 'Two principles help. [[deny-by-default|Deny by default]]: refuse unless a rule allows it. [[least-privilege|Least privilege]]: give each person only what their task needs.' },
      ],
      sim: {
        kind: 'access-rule',
        options: [
          { id: 'hidden-in-ui', label: 'Remove the ID from the page, so users cannot see it', code: 'page: hide(record.id)', feedback: 'The server still answers everyone who is signed in. You changed the page, not the check.' },
          { id: 'random-ids', label: 'Replace the numbers with long random IDs', code: '/api/customers/f3a9-7c1e-…', feedback: 'Guessing becomes very hard, so this helps as an extra layer. But IDs leak through links, emails and logs, and whoever has one gets in.' },
          { id: 'owner-or-support', label: 'Check on each request: is it the owner, or an assigned support agent?', code: 'allow if user == record.owner or user.supports(record), else deny', feedback: 'The server now asks the missing question for every record. Owners and assigned support agents get in, everyone else is refused.' },
          { id: 'login-only', label: 'Force everyone to sign in again with a new password', code: 'require(session.valid)', feedback: 'This makes the first check stronger. The attacker was signed in correctly the whole time.' },
          { id: 'owner-only', label: 'Check on each request: is it the owner?', code: 'allow if user == record.owner, else deny', feedback: 'The leak is closed, but the support team can no longer help anyone. Rules that block real work are soon switched off again.' },
        ],
      },
      hints: ['Read the test list as a set of rules: who should get in, and who should not? The change must cover all of them.'],
    },
    {
      id: 'layers', type: 'choice', phase: 'defend', title: 'Keep it fixed',
      intro: [{ kind: 'p', text: 'The portal has 60 more addresses that load data by ID. New ones are added every month, by different developers.' }],
      prompt: 'What gives the best protection over time?',
      options: [
        { id: 'central', text: 'One shared access check that all addresses must use, with automatic tests that try foreign IDs', correct: true, feedback: 'OWASP recommends building access control once and reusing it, and testing it. A forgotten check then fails a test instead of leaking data.' },
        { id: 'each', text: 'Every developer adds their own check where they think it is needed', correct: false, feedback: 'With more than 60 places, one will be forgotten. That is most likely how this problem began.' },
        { id: 'pentest', text: 'A security test by an outside company once a year', correct: false, feedback: 'Useful as an addition. But a flaw added the day after the test could stay open for a year.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'Eleven o’clock, your call',
      intro: [
        { kind: 'facts', title: 'what you know', rows: [{ label: 'Real portal has the same flaw', value: 'confirmed' }, { label: 'Customers in the portal', value: '3,800' }, { label: 'Foreign records opened last week', value: 'at least 3, by 1 user' }, { label: 'Data', value: 'names, phones, contracts' }, { label: 'Tested fix ready', value: 'in about 4 hours' }] },
        { kind: 'p', text: 'Names and phone numbers are personal data. Access by the wrong person can be a [[personal-data-breach|personal data breach]] under the GDPR, the EU’s data protection law. The company must then notify the authority without undue delay and, where feasible, within 72 hours of becoming aware of it. The exception: a risk to the people affected is unlikely.' },
        { kind: 'note', text: 'Whether this case must be reported is a legal decision. Your job is to bring the facts to the right people fast.' },
      ],
      prompt: 'What do you recommend to your manager?',
      options: [
        { id: 'fix-only', text: 'Release the fix in four hours. Then look into the logs next week', verdict: 'workable', feedback: 'The fix is right, but the flaw stays open for four more hours. The 72 hours may already be running, and nobody responsible for data protection knows about it.' },
        { id: 'contain', text: 'Switch off the affected function now, save the logs, inform the data protection officer, then release the tested fix', verdict: 'strong', feedback: 'It stops the leak first, at the price of a few hours without one function. The logs show who was affected, and the legal question reaches the right person in time.' },
        { id: 'quiet', text: 'Fix it quietly. Only three records were opened, and the customer meant no harm', verdict: 'weak', feedback: '“At least three” is only what you have seen so far. Keeping it quiet can break the law, and it takes a decision away from the people who must make it.' },
        { id: 'shutdown', text: 'Take all of the company’s web systems offline until everything has been checked', verdict: 'weak', feedback: 'Far more damage than needed. The flaw is known and sits in one function, so you can contain exactly that.' },
      ],
    },
  ],
  review: [
    {
      id: 'missing', prompt: 'A signed-in customer changes a number in the address and sees another customer’s contract. Which check is missing?',
      options: [
        { id: 'authz', correct: true, text: 'May this person see this record?' },
        { id: 'authn', correct: false, text: 'Who is this person?' },
        { id: 'enc', correct: false, text: 'Is the connection encrypted?' },
      ],
      explain: 'The server knew who asked. It never checked if the record belongs to them. That is missing authorization.',
    },
    {
      id: 'random', prompt: 'Would long random record numbers fix this flaw?',
      options: [
        { id: 'no', correct: true, text: 'No, they only make guessing harder' },
        { id: 'yes', correct: false, text: 'Yes, because nobody can guess them' },
        { id: 'half', correct: false, text: 'Yes, if they also change every day' },
      ],
      explain: 'Links get shared, logged and leaked. The server still has to check every request.',
    },
  ],
  takeaways: [
    'Signing in answers “who are you?”. It does not answer “may you see this?”. The server must check both.',
    'The check belongs on the server, for every request and every record.',
    'Contain first, save the evidence, inform the right people, then fix it properly.',
  ],
  sources: ['owasp-a01', 'owasp-authz', 'cwe639', 'gdpr'],
  practice: [
    { label: 'PortSwigger Web Security Academy: IDOR', url: 'https://portswigger.net/web-security/access-control/idor' },
    { label: 'PortSwigger Web Security Academy: Access control', url: 'https://portswigger.net/web-security/access-control' },
  ],
}
