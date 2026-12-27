import type { Level } from '../../engine/types'

export const bossWrongTurn: Level = {
  id: '1.4',
  moduleId: 1,
  boss: true,
  title: 'The Wrong Turn',
  summary: 'Monday, 07:50. The ticket app acts strangely, and nobody knows why. Use everything from this module.',
  minutes: 12,
  requires: ['1.3'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Monday, 07:50',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '07:50  jonas  Customers call. The ticket app shows a warning.',
            '07:51  jonas  Some clicked it away and logged in anyway.',
            '07:52  jonas  Then: “wrong password”. Again and again.',
            '07:53  mira   The server looks fine. Hardly any visitors, though.',
            '07:54  mira   I am on a train. You lead this one.',
          ],
        },
        { kind: 'p', text: 'Customers typed the correct address. The server runs. Still, something between the two is wrong. Collect facts before you name a cause.' },
      ],
    },
    {
      id: 'evidence', type: 'sim', phase: 'attack', title: 'Follow the connection',
      intro: [{ kind: 'p', text: 'Our server has the address `192.0.2.10`. It has not moved. Commands and output are simplified.' }],
      sim: {
        kind: 'terminal',
        host: 'analyst workstation',
        commands: [
          { id: 'web', command: 'request 192.0.2.10 /status', output: ['HTTP/1.1 200 OK', '', 'ticket app: running', 'visitors since 06:00: 3 (normal: about 200)'] },
          { id: 'cert', command: 'cert service.torvane.example', output: ['connected to  203.0.113.80', 'valid for     another-name.example', 'WARNING       certificate does not match the name'] },
          { id: 'dns', command: 'lookup service.torvane.example', output: ['service.torvane.example   203.0.113.80', 'entry last changed        today, 05:41'] },
          { id: 'dnslog', command: 'history dns-account', output: ['05:38  sign-in   user: webmaster   from: 198.51.100.9', '05:41  changed   service.torvane.example', '                 192.0.2.10 -> 203.0.113.80', '05:42  sign-out'] },
        ],
        goals: [
          { id: 'server', text: 'Is our own server still working?', command: 'web', explain: 'It answers `200 OK`, but almost nobody arrives. So the fault is not on the server. Visitors are being led somewhere else.' },
          { id: 'where', text: 'Where does our name lead visitors now?', command: 'dns', explain: 'The name points to `203.0.113.80`, which is not ours. The entry changed at 05:41.' },
          { id: 'warning', text: 'Why did the browsers show a warning?', command: 'cert', explain: 'The other server has no certificate for our name. The warning was the one protection that worked, until people clicked it away.' },
          { id: 'who', text: 'How was the DNS entry changed?', command: 'dnslog', explain: 'Someone signed in to the account that manages our DNS entries as `webmaster`. This was not a flaw in the website at all.' },
        ],
      },
      hints: ['Work from the server outwards: server, name, certificate, account.', 'The last goal asks about a change. Which command shows what happened over time?'],
    },
    {
      id: 'impact', type: 'sim', phase: 'understand', title: 'Sort the damage',
      intro: [{ kind: 'p', text: 'Your manager wants to know what was hurt. Reports are coming in from all sides.' }],
      sim: {
        kind: 'triage',
        label: 'Reports',
        buckets: [{ id: 'c', label: 'Confidentiality' }, { id: 'i', label: 'Integrity' }, { id: 'a', label: 'Availability' }, { id: 'n', label: 'No damage' }],
        items: [
          { id: 'pw', title: 'Customers typed passwords into the wrong site', facts: [{ label: 'from', value: 'support' }, { label: 'affected', value: 'at least 14 customers' }], answer: 'c', why: 'Secrets reached a stranger. These passwords must count as stolen.', nudge: 'Did something secret reach someone it should not?' },
          { id: 'entry', title: 'Our DNS entry holds a wrong address', facts: [{ label: 'from', value: 'your own check' }, { label: 'before', value: '192.0.2.10' }, { label: 'now', value: '203.0.113.80' }], answer: 'i', why: 'Data was changed without permission. It is public, so nothing secret was lost here, but it is no longer correct.', nudge: 'The entry is still there and was never secret. What is wrong with it?' },
          { id: 'tickets', title: 'Nobody can open service tickets', facts: [{ label: 'from', value: 'service team' }, { label: 'effect', value: 'two repair visits cancelled' }], answer: 'a', why: 'The app runs, but people cannot reach it. For them that is the same as broken.', nudge: 'What can people not do right now?' },
          { id: 'scan', title: 'Night log shows guesses for /admin', facts: [{ label: 'from', value: 'our server' }, { label: 'result', value: 'all answered 401 or 404' }], answer: 'n', why: 'The usual background noise. Nothing was handed out, and it has no link to the DNS change.', nudge: 'Look at the status codes. Did anybody get anything?' },
        ],
      },
    },
    {
      id: 'cause', type: 'choice', phase: 'understand', title: 'Name the cause',
      prompt: 'Which sentence belongs in the report?',
      options: [
        { id: 'server', text: 'Attackers broke into the ticket server', correct: false, feedback: 'There is no sign of that. The server answered normally the whole time.' },
        { id: 'dns', text: 'Someone used our DNS account to send visitors to another server', correct: true, feedback: 'This is all the evidence shows. How they got the password is still open, and the report should say so.' },
        { id: 'customers', text: 'Customers caused it by ignoring the warning', correct: false, feedback: 'Clicking it away made things worse, but they typed the right address. The cause is on our side.' },
      ],
    },
    {
      id: 'order', type: 'order', phase: 'defend', title: 'Stop it in the right order',
      prompt: 'The intruder may still have the password for the DNS account. Put the steps in order.',
      items: [
        { id: 'lock', text: 'Lock the intruder out of the DNS account: new password, end all sessions', why: 'If you repair the entry first, they can simply change it again.' },
        { id: 'restore', text: 'Set the DNS entry back to 192.0.2.10', why: 'Now the correction will last. Some visitors still see the old answer for a while, because DNS answers are stored along the way.' },
        { id: 'reset', text: 'Reset the passwords of affected customers and tell them', why: 'Reset only once the name leads to the right server again. Otherwise the new passwords would be stolen too.' },
        { id: 'improve', text: 'Add a second login step and an alert for DNS changes', why: 'Important, but it does not stop today’s damage. It prevents the next one.' },
      ],
      hints: ['Ask at each step: could the intruder undo this right away?'],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'One change, this week',
      intro: [{ kind: 'p', text: 'The entry is fixed. Your manager gives you budget for one improvement this week.' }],
      prompt: 'What do you choose?',
      options: [
        { id: 'server', text: 'New security software for the ticket server', verdict: 'weak', feedback: 'The server was never the problem. The money would protect the wrong place.' },
        { id: 'mfa', text: 'A second login step for the DNS account, and named accounts for the two people who need it', verdict: 'strong', feedback: 'It closes the way that was used. Named accounts also show who changed what, which “webmaster” never could.' },
        { id: 'monitor', text: 'A service that checks our DNS entries every five minutes', verdict: 'workable', feedback: 'You would notice sooner, and that is worth something. But the door stays open.' },
        { id: 'training', text: 'A letter that asks customers to respect browser warnings', verdict: 'weak', feedback: 'It moves the problem to people who did nothing wrong, and an attacker could get a valid certificate next time.' },
      ],
    },
  ],
  review: [
    {
      id: 'dns', prompt: 'Your website runs fine, but visitors land on a stranger’s page. Where do you look first?',
      options: [
        { id: 'db', correct: false, text: 'In the database of the website' },
        { id: 'dns', correct: true, text: 'At the DNS entry and who changed it' },
        { id: 'code', correct: false, text: 'In the program code of the website' },
      ],
      explain: 'The DNS entry decides where a name leads. Whoever controls the account behind it controls your visitors.',
    },
    {
      id: 'order', prompt: 'An intruder changed a setting through a stolen account. What comes first?',
      options: [
        { id: 'fix', correct: false, text: 'Change the setting back' },
        { id: 'tell', correct: false, text: 'Write the final report' },
        { id: 'lock', correct: true, text: 'Take away their access to the account' },
      ],
      explain: 'As long as they have access, they can undo every repair.',
    },
  ],
  takeaways: [
    'Collect facts along the connection before you name a cause: server, name, certificate, account.',
    'Accounts that manage your DNS entries are as valuable as the website itself.',
    'First take away access, then repair, then improve.',
  ],
  sources: ['rfc1034', 'rfc9846', 'nist-glossary', 'nist-63b'],
  practice: [{ label: 'TryHackMe: Pre Security path', url: 'https://tryhackme.com/path/outline/presecurity' }],
}
