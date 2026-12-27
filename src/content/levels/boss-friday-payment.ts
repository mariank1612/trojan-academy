import type { Level } from '../../engine/types'

export const bossFridayPayment: Level = {
  id: '4.3',
  moduleId: 4,
  boss: true,
  title: 'The Friday Payment',
  summary: '184,000 euros, a new bank account and 50 minutes until the bank closes. Is it fraud?',
  minutes: 12,
  requires: ['4.2'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Friday, 15:40',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '15:40  ines   Finance here. Our steel supplier has a new bank account.',
            '15:40  ines   184,000 euros are due today.',
            '15:41  ines   They called, too. It all sounds right.',
            '15:42  ines   The bank closes at 16:30. May I pay?',
          ],
        },
        { kind: 'p', text: 'Fraud with fake payment instructions is called [[bec|business email compromise]]. It needs no malicious software at all, only a believable story at the right moment.' },
        { kind: 'p', text: 'It might also be true. Suppliers do change their bank. You have 50 minutes.' },
      ],
    },
    {
      id: 'evidence', type: 'sim', phase: 'attack', title: 'Weigh the evidence',
      intro: [{ kind: 'p', text: 'Ines sends you everything she has. Decide what each piece is worth. The supplier’s real domain is `velmorsteel.example`.' }],
      sim: {
        kind: 'triage',
        label: 'Evidence',
        buckets: [{ id: 'alarm', label: 'Warning sign' }, { id: 'nothing', label: 'Proves nothing' }, { id: 'proof', label: 'Reliable' }],
        items: [
          { id: 'mail', title: 'Email with the new account', facts: [{ label: 'from', value: 'accounts@velmorsteeI.example', reveal: 'Show the address letter by letter' }, { label: 'reply to', value: 'velmorsteel.accounts@freemail.example', reveal: 'Show the reply address' }], text: 'Dear Ines,\n\nour bank is being merged. Please use the new account from now on. Invoice 7741 is due today.', answer: 'alarm', why: 'The domain ends with a capital “I” instead of a small “L”, and answers go to a free mailbox. Both show that this is not the supplier.', nudge: 'Reveal both addresses and compare them with the real domain.' },
          { id: 'invoice', title: 'The invoice itself', facts: [{ label: 'number', value: '7741, matches our order' }, { label: 'amount', value: '184,000 euros, correct' }], text: 'Layout, logo and contact person are the same as always.', answer: 'nothing', why: 'The attacker knows a real invoice, probably from a hacked mailbox. Correct details show that they are informed, not that they are honest.', nudge: 'Who could know these details, besides the supplier?' },
          { id: 'call', title: 'The phone call', facts: [{ label: 'who called', value: 'they called Ines, at 15:20' }, { label: 'voice', value: '“sounded like Mr Sample”' }], text: '“You got my email? Please hurry, otherwise we have to stop the delivery.”', answer: 'nothing', why: 'An incoming call can come from anyone, and voices can be copied. The time pressure even speaks against it.', nudge: 'Who chose the way for this call?' },
          { id: 'record', title: 'Supplier file in our own system', facts: [{ label: 'phone', value: 'number ending in 0177, unchanged for 6 years' }, { label: 'bank account', value: 'the old one, last paid in March' }, { label: 'last change', value: 'two years ago' }], answer: 'proof', why: 'This data is older than the email. The attacker could not influence it. The phone number here is the one to call.', nudge: 'What existed before this story began?' },
        ],
      },
      hints: ['Ask for each piece: could the attacker have made it or known it?'],
    },
    {
      id: 'callback', type: 'choice', phase: 'attack', title: '15:58',
      prompt: 'How do you find out the truth in the next few minutes?',
      options: [
        { id: 'mail', text: 'Ines replies to the email and asks for confirmation', correct: false, feedback: 'The answer would come from the free mailbox, friendly and fast.' },
        { id: 'back', text: 'Ines calls back the number that called at 15:20', correct: false, feedback: 'You would reach whoever called. That is the person in question.' },
        { id: 'file', text: 'Ines calls the number from our supplier file', correct: true, feedback: 'Mr Sample answers. He knows of no new account. He did not call today.' },
      ],
    },
    {
      id: 'lever', type: 'match', phase: 'understand', title: 'Why it almost worked',
      prompt: 'Match each part of the story to its effect.',
      pairs: [
        { id: 'friday', left: 'Friday afternoon', right: 'Nobody is there to ask, and everybody wants to go home', why: 'The moment is chosen on purpose.' },
        { id: 'stop', left: '“Otherwise we stop the delivery”', right: 'Fear of causing damage', why: 'It turns caution into something that seems irresponsible.' },
        { id: 'details', left: 'Correct invoice number', right: 'Trust through insider knowledge', why: 'The knowledge was stolen earlier. The question is from whom.' },
        { id: 'two', left: 'Email and call together', right: 'Feels like two independent sources', why: 'It was one source using two ways. Independent means that you chose the second one.' },
      ],
    },
    {
      id: 'after', type: 'order', phase: 'defend', title: 'It is not over yet',
      intro: [{ kind: 'p', text: 'Ines now admits that she already paid a smaller invoice to the new account this morning: 12,300 euros.' }],
      prompt: 'Put the steps in order.',
      items: [
        { id: 'bank', text: 'Call our bank at once and ask to recall the payment', why: 'In the first hours there is a real chance. Every minute counts.' },
        { id: 'stop', text: 'Block all payments to the new account', why: 'So that no second invoice slips through, perhaps from a colleague.' },
        { id: 'warn', text: 'Tell the supplier that someone reads along or uses their name', why: 'The invoice was leaked somewhere. Other customers may be next.' },
        { id: 'police', text: 'Save all evidence and report it to the police', why: 'Keep the original emails, not only screenshots. The report is often needed for the insurance too.' },
      ],
      hints: ['What gets harder with every minute comes first.'],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'Monday morning',
      intro: [{ kind: 'p', text: 'The bank could stop the payment. The head of finance is angry: “Ines should have noticed. I want consequences.”' }],
      prompt: 'What do you recommend?',
      options: [
        { id: 'warning', text: 'A formal warning for Ines, so that everyone takes it seriously', verdict: 'weak', feedback: 'She asked, and that saved 184,000 euros. Next time nobody will ask, and nobody will admit the first payment.' },
        { id: 'rule', text: 'New bank details are only valid after a call to the known number and approval by a second person. And thank Ines in public', verdict: 'strong', feedback: 'The rule works on a Friday afternoon too, without courage or luck. The thanks make sure that others also speak up.' },
        { id: 'training', text: 'A training on fake invoices for the finance team', verdict: 'workable', feedback: 'Useful, but Ines already felt that something was off. What was missing was a rule that let her stop.' },
        { id: 'filter', text: 'Block all emails with the word “bank account”', verdict: 'weak', feedback: 'It would hit many real emails and miss the next trick.' },
      ],
    },
  ],
  review: [
    {
      id: 'source', prompt: 'An email and a phone call say the same. When are they two independent sources?',
      options: [
        { id: 'always', correct: false, text: 'Always, because they use different technology' },
        { id: 'you', correct: true, text: 'When you made the call yourself, to a number you already had' },
        { id: 'fast', correct: false, text: 'When both arrive within an hour' },
      ],
      explain: 'One attacker can write and call. Independent means that you chose the second way.',
    },
    {
      id: 'recall', prompt: 'You notice that money went to a fraudster an hour ago. What comes first?',
      options: [
        { id: 'bank', correct: true, text: 'Call the bank' },
        { id: 'report', correct: false, text: 'Write a detailed report' },
        { id: 'who', correct: false, text: 'Find out who made the mistake' },
      ],
      explain: 'The chance to recall a payment shrinks quickly. Everything else can wait an hour.',
    },
  ],
  takeaways: [
    'Correct details prove that someone is informed, not that they are honest.',
    'New bank details are only valid after a call to a number you already had.',
    'Thank people who ask. It is the cheapest protection you have.',
  ],
  sources: ['ncsc-phishing', 'fbi-ai', 'nist-glossary', 'attack-phishing'],
  practice: [{ label: 'FBI: Business Email Compromise', url: 'https://www.fbi.gov/how-we-can-help-you/scams-and-safety/common-frauds-and-scams/business-email-compromise' }],
}
