import type { Level } from '../../engine/types'

export const theInbox: Level = {
  id: '4.1',
  moduleId: 4,
  title: 'The Inbox',
  summary: 'Six emails, some of them traps. Learn to check what is hard to fake instead of what looks odd.',
  minutes: 11,
  requires: ['1.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Is this one real?',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '08:45  mira   People forward us emails they are unsure about.',
            '08:46  mira   Today there are six. Please answer them.',
            '08:46  mira   Do not look for spelling mistakes.',
            '08:47  mira   Those days are over.',
          ],
        },
        { kind: 'p', text: '[[phishing|Phishing]] is a message that pretends to come from someone you trust. It wants a password, money, or a click. In the ENISA report for 2025, it was the most common way in, with 60% of the cases studied.' },
        { kind: 'p', text: 'Text tools based on AI now write flawless emails in any language. So good spelling proves nothing.' },
      ],
    },
    {
      id: 'levers', type: 'match', phase: 'briefing', title: 'How they push you',
      intro: [{ kind: 'p', text: '[[social-engineering|Social engineering]] means attacking people instead of machines. It uses normal, good human habits.' }],
      prompt: 'Match each sentence to the habit it uses.',
      pairs: [
        { id: 'time', left: '“Your account closes in 2 hours”', right: 'Hurry: no time to think', why: 'Pressure is the strongest sign of all. Real deadlines rarely come out of nowhere.' },
        { id: 'boss', left: '“I am in a meeting, just do it. The CEO”', right: 'Authority: you do not contradict the boss', why: 'It works best where asking back is unpopular.' },
        { id: 'help', left: '“I am new here, could you help me quickly?”', right: 'Helpfulness: you want to be kind', why: 'A good habit. Attackers count on it.' },
        { id: 'curious', left: '“Salary list 2026, confidential”', right: 'Curiosity: you want to know', why: 'Sent “by mistake”, of course.' },
      ],
    },
    {
      id: 'inbox', type: 'sim', phase: 'attack', title: 'Answer six colleagues',
      intro: [{ kind: 'p', text: 'Our real domain is `torvane.example`. A domain is the name after the @ sign. Tap to see where a link really leads. Everything here is invented.' }],
      sim: {
        kind: 'triage',
        label: 'Emails',
        buckets: [{ id: 'phish', label: 'Phishing' }, { id: 'ok', label: 'Looks genuine' }],
        items: [
          { id: 'share', title: 'A file has been shared with you', facts: [{ label: 'from', value: 'File Service <no-reply@torvane-files.example>' }, { label: 'link', value: 'https://torvane-files.example/login', reveal: 'Check link target' }], text: 'Hello Ines,\n\nJonas shared “Budget 2027” with you. Sign in to open it.', answer: 'phish', why: 'The domain is `torvane-files.example`, not `torvane.example`. Anyone can register such a name. Then it asks for a password.', nudge: 'Compare the domain with ours, letter by letter.' },
          { id: 'canteen', title: 'Canteen closed on Thursday', facts: [{ label: 'from', value: 'Canteen <canteen@torvane.example>' }, { label: 'link', value: 'none', reveal: 'Check link target' }], text: 'Helo all,\n\nthe canteen is closd on Thursday because of repairs. Sorry!', answer: 'ok', why: 'Two typing errors, our own domain, and it wants nothing from you. Mistakes are human.', nudge: 'What does this email want from you?' },
          { id: 'parcel', title: 'Your parcel is waiting', facts: [{ label: 'from', value: 'Parcel Service <info@parcel.example>' }, { label: 'link', value: 'https://parcel.example.track-status.example/pay', reveal: 'Check link target' }], text: 'Dear customer,\n\na customs fee of 1.99 is open. Pay today, or the parcel goes back.', answer: 'phish', why: 'Read a web address from the right, up to the first single slash. The real domain here is `track-status.example`. The familiar name in front is only decoration. The sender line can be faked, too.', nudge: 'Which part of the link decides where it leads?' },
          { id: 'it', title: 'Password change needed after incident', facts: [{ label: 'from', value: 'IT Service <it-service@torvane.example>' }, { label: 'link', value: 'none', reveal: 'Check link target' }], text: 'Hello Ines,\n\nyour old password appeared in a public data leak. Please change it today. Open the staff portal yourself, as usual. We do not send links for this.\n\nQuestions: extension 440.', answer: 'ok', why: 'It asks you to go to the portal on your own way and offers a known number to call back. A trap would want to choose the way for you.', nudge: 'There is some pressure. But where does the email lead you?' },
          { id: 'thread', title: 'Re: Offer for seals, April', facts: [{ label: 'from', value: 'M. Sample <sample@seal-supplier.example>' }, { label: 'known contact', value: 'yes, for three years' }, { label: 'attachment', value: 'offer_new.zip, protected with a password' }], text: 'Hello,\n\nas discussed, the new offer. The password for the file is 2026.\n\n[below: your real conversation from April]', answer: 'phish', why: 'The supplier’s mailbox was probably hacked. The old conversation is real, the attachment is not. A password on the file keeps our filter from looking inside. Call the supplier on a number you already have.', nudge: 'Why would someone protect an offer and send the password with it?' },
          { id: 'invite', title: 'Invitation: security training', facts: [{ label: 'from', value: 'Mira Lang <mira.lang@torvane.example>' }, { label: 'link', value: 'https://intranet.torvane.example/training', reveal: 'Check link target' }], text: 'Hi,\n\nthe next training is on 12 May. Sign up on the intranet, if you like.', answer: 'ok', why: 'Known sender, our own domain, no pressure. The link leads to our intranet, because `torvane.example` stands at the end of the name.', nudge: 'Read the link from the right, up to the first single slash.' },
        ],
      },
      hints: ['Ask three things: what does it want, where does it lead, and who chose the way?', 'In a web address, the part just before the first single slash decides. Read it from right to left.'],
    },
    {
      id: 'spear', type: 'choice', phase: 'understand', title: 'Made for one person',
      intro: [{ kind: 'p', text: 'The parcel email went to thousands of people. The one about seals was made for one person. This is [[spear-phishing|spear phishing]]. It takes more work and succeeds more often.' }],
      prompt: 'Why was the hacked supplier so hard to notice?',
      options: [
        { id: 'real', text: 'Sender, address and conversation were all real', correct: true, feedback: 'Every check of the sender passes. Only the unusual request is left as a sign.' },
        { id: 'virus', text: 'The attachment was invisible', correct: false, feedback: 'It was clearly visible. It just looked normal.' },
        { id: 'careless', text: 'The employee was careless', correct: false, feedback: 'Even experts fall for this. Blaming people solves nothing and stops them from reporting.' },
      ],
    },
    {
      id: 'layers', type: 'choice', phase: 'defend', title: 'More than training',
      intro: [
        { kind: 'p', text: 'The British security agency NCSC recommends four layers: make it hard for the emails to arrive, help people to recognise and report them, limit the damage of a click, and react quickly.' },
      ],
      prompt: 'Someone suggests: “Whoever clicks on a test email twice gets a warning letter.” What is the best answer?',
      options: [
        { id: 'fair', text: 'Good idea, then people pay attention', correct: false, feedback: 'They will pay attention to not being caught. That means that real clicks stay secret.' },
        { id: 'silent', text: 'It backfires: people stop reporting, and we learn of attacks too late', correct: true, feedback: 'The NCSC warns of exactly this. An early report from an honest colleague is worth more than a perfect test result.' },
        { id: 'more', text: 'Only if there are at least ten test emails a week', correct: false, feedback: 'More tests do not fix the fear. They mostly annoy.' },
      ],
    },
    {
      id: 'clicked', type: 'order', phase: 'defend', title: '“I think I clicked”',
      intro: [{ kind: 'p', text: 'Ines calls. She typed her password into the fake file page ten minutes ago.' }],
      prompt: 'Put your steps in order.',
      items: [
        { id: 'thanks', text: 'Thank her and ask what exactly happened', why: 'Ten seconds that decide whether she and others will call next time.' },
        { id: 'password', text: 'Change her password and end all open sessions', why: 'The new password alone is not enough. An open [[session|session]] could continue.' },
        { id: 'check', text: 'Check her account for foreign sign-ins and new forwarding rules', why: 'Attackers like to set up a rule that secretly sends them copies of all emails.' },
        { id: 'others', text: 'Find out who else got the email, and remove it from all mailboxes', why: 'She was hardly the only one, just the first to call.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'Where does the money go?',
      intro: [{ kind: 'p', text: 'You can propose one measure against stolen passwords for this year.' }],
      prompt: 'Which one?',
      options: [
        { id: 'training', text: 'Two hours of training for everyone, every quarter', verdict: 'workable', feedback: 'It helps with recognising and reporting. But even well-trained people click sometimes, and then nothing stops the attacker.' },
        { id: 'resistant', text: 'A login that also works when someone falls for the trap, starting with the most important accounts', verdict: 'strong', feedback: 'There are login methods that simply do not work on a fake page. You will meet them in module 5. Then one click is no longer a disaster.' },
        { id: 'block', text: 'Block all emails from outside', verdict: 'weak', feedback: 'Very safe, and no customer can write to you any more.' },
        { id: 'sign', text: 'A red line “Be careful!” in every email', verdict: 'weak', feedback: 'After a week nobody sees it any more.' },
      ],
    },
  ],
  review: [
    {
      id: 'domain', prompt: 'Where does https://torvane.example.login-check.example/start lead?',
      options: [
        { id: 'ours', correct: false, text: 'To torvane.example' },
        { id: 'theirs', correct: true, text: 'To login-check.example' },
        { id: 'both', correct: false, text: 'To both, one after the other' },
      ],
      explain: 'The end of the name decides, just before the first single slash. Everything in front of it can be chosen freely.',
    },
    {
      id: 'report', prompt: 'What matters most right after someone clicked on a phishing link?',
      options: [
        { id: 'find', correct: false, text: 'That they feel the consequences' },
        { id: 'delete', correct: false, text: 'That they delete the email themselves' },
        { id: 'report', correct: true, text: 'That they report it quickly and without fear' },
      ],
      explain: 'Every minute counts. People who are afraid report late or never.',
    },
  ],
  takeaways: [
    'Good spelling proves nothing. Check what the message wants, where it leads and who chose the way.',
    'Read web addresses from the right, up to the first single slash.',
    'People will click. Plan for it, and make reporting easy and safe.',
  ],
  sources: ['enisa-2025', 'ncsc-phishing', 'attack-phishing', 'fbi-ai', 'nist-glossary'],
  practice: [
    { label: 'NCSC (UK): Phishing guidance', url: 'https://www.ncsc.gov.uk/guidance/phishing' },
    { label: 'TryHackMe: Phishing Analysis Fundamentals', url: 'https://tryhackme.com/room/phishingemails1tryoe' },
  ],
}
