import type { Level } from '../../engine/types'

export const aFamiliarVoice: Level = {
  id: '4.2',
  moduleId: 4,
  title: 'A Familiar Voice',
  summary: 'Phone calls, copied voices and a man with a ladder. What do you trust when seeing and hearing is not enough?',
  minutes: 10,
  requires: ['4.1'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Three visitors',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '10:05  jonas  Odd morning. IT called me and wanted a login code.',
            '10:06  jonas  And a man with a ladder is asking for the server room.',
            '10:06  mira   Did you give him anything?',
            '10:07  jonas  Coffee.',
          ],
        },
        { kind: 'p', text: 'Not every attack comes by email. A story that explains why someone needs something is called a [[pretext|pretext]]. “I am from IT” is the most popular one.' },
        { kind: 'p', text: 'Voice and video no longer prove who someone is. A [[deepfake|deepfake]] is a voice, picture or video made by AI that imitates a real person. Short recordings can be enough to copy a voice.' },
      ],
    },
    {
      id: 'calls', type: 'sim', phase: 'attack', title: 'What do you answer?',
      intro: [{ kind: 'p', text: 'Five situations from one day, all invented. Decide what the person at the desk should do.' }],
      sim: {
        kind: 'triage',
        label: 'Situations',
        buckets: [{ id: 'go', label: 'Go ahead' }, { id: 'verify', label: 'Check on another way first' }, { id: 'no', label: 'Refuse' }],
        items: [
          { id: 'code', title: '“IT here, please read me the code from your phone”', facts: [{ label: 'channel', value: 'phone call' }, { label: 'number shown', value: 'our own IT extension' }, { label: 'wants', value: 'your login code' }], text: '“We are fixing your account. You will get a code in a moment. Just read it to me, then we are done.”', answer: 'no', why: 'The code is the second lock on your account. No honest person ever needs it. The number on the display can be faked.', nudge: 'Is there any good reason to give away this code?' },
          { id: 'boss', title: 'Video message from the managing director', facts: [{ label: 'channel', value: 'private messenger, new number' }, { label: 'wants', value: 'the personal data of all sales staff, today' }], text: '“Hi, my phone broke, this is my new number. I need the list for a bonus. It is a surprise, so tell nobody.”', answer: 'verify', why: 'Face and voice can be copied. A new number, a hurry and a secret are three warning signs. Call the known number or ask in person.', nudge: 'It might be true. How can you find out without using this new number?' },
          { id: 'ladder', title: 'Technician wants to enter the server room', facts: [{ label: 'channel', value: 'in person' }, { label: 'badge', value: 'of a company that really works for us' }, { label: 'appointment', value: 'nobody knows of one' }], text: '“The air conditioning reports a fault. It will only take five minutes. If it gets too hot in there, that is on you.”', answer: 'verify', why: 'A badge is quickly printed. Call the building manager or the company, on a number from our own list. Until then he waits at the desk.', nudge: 'The company is real. Is the man?' },
          { id: 'door', title: 'Someone with full hands at the staff entrance', facts: [{ label: 'channel', value: 'in person' }, { label: 'badge', value: '“in my bag somewhere”' }, { label: 'known', value: 'no' }], text: '“Could you hold the door for me? Thank you so much!”', answer: 'verify', why: 'This is [[tailgating|tailgating]]: walking in behind someone. Be kind, take a box, and walk to reception together. That is polite and safe.', nudge: 'Can you be helpful without simply letting them in?' },
          { id: 'mira', title: 'Mira asks for the training list', facts: [{ label: 'channel', value: 'in person, at your desk' }, { label: 'known', value: 'yes, for years' }, { label: 'wants', value: 'a list that hangs on the notice board anyway' }], text: '“Can you print the list for 12 May for me?”', answer: 'go', why: 'Known person, normal request, harmless information. Security should not make everything hard.', nudge: 'What could go wrong here?' },
        ],
      },
      hints: ['The more unusual the request and the greater the possible damage, the more you should check.'],
    },
    {
      id: 'arup', type: 'choice', phase: 'understand', title: 'A meeting full of fakes',
      intro: [
        { kind: 'p', text: 'This one really happened. In early 2024, the engineering company Arup lost about 25 million US dollars. According to the police in Hong Kong, an employee received a message about a secret transaction and was suspicious at first.' },
        { kind: 'p', text: 'Then came a video call with the finance chief and other colleagues. They looked and sounded right. All of them were deepfakes. The employee transferred the money.' },
      ],
      prompt: 'Which rule would have helped most?',
      options: [
        { id: 'look', text: 'Look closely at hands, eyes and shadows in the video', correct: false, feedback: 'The FBI does list such signs. But fakes get better every year, and a good rule should not depend on your eyes.' },
        { id: 'callback', text: 'Large payments need a call back on a known number and a second person', correct: true, feedback: 'This works even if the fake is perfect. The attacker controls the call, but not your phone book or your colleague.' },
        { id: 'novideo', text: 'No more video calls', correct: false, feedback: 'The attacker would use the phone or email instead. The problem is the payment, not the video.' },
      ],
    },
    {
      id: 'channel', type: 'choice', phase: 'understand', title: 'What “another way” means',
      intro: [{ kind: 'p', text: 'Checking on another way means using a contact you already had, not one from the message. Security people say [[out-of-band|out of band]].' }],
      prompt: 'An email asks you to confirm a new bank account. Which check counts?',
      options: [
        { id: 'reply', text: 'Reply to the email and ask if it is real', correct: false, feedback: 'You would ask the attacker. They will say yes.' },
        { id: 'number', text: 'Call the number in the signature of the email', correct: false, feedback: 'Whoever wrote the email also wrote the number.' },
        { id: 'known', text: 'Call the number stored in our customer system', correct: true, feedback: 'It was there before the message. The attacker cannot choose it.' },
      ],
    },
    {
      id: 'rules', type: 'match', phase: 'defend', title: 'Rules that take the pressure off',
      intro: [{ kind: 'p', text: 'Courage should not be needed to say no to the boss. A good rule says it for you.' }],
      prompt: 'Match each attack to the rule that stops it.',
      pairs: [
        { id: 'pay', left: 'Fake boss orders a payment', right: 'Two people approve every payment above a limit', why: 'The attacker would have to fool two people at the same time.' },
        { id: 'help', left: 'Fake employee asks the help desk for a new password', right: 'Help desk calls back on the number on file', why: 'This also protects you when someone else pretends to be you.' },
        { id: 'room', left: 'Fake technician at the door', right: 'Visitors are registered and never walk alone', why: 'Then reception does not have to judge whether a story is good.' },
        { id: 'code', left: 'Fake IT asks for a login code', right: 'Nobody ever asks for codes or passwords', why: 'A rule without exceptions is easy to remember. Whoever asks is an attacker.' },
      ],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'The director is annoyed',
      intro: [{ kind: 'p', text: 'You suggested the call-back rule. The managing director says: “When I say it is urgent, I do not want to be called back. It costs time.”' }],
      prompt: 'What do you propose?',
      options: [
        { id: 'except', text: 'An exception for the managing director', verdict: 'weak', feedback: 'That is exactly the person every attacker pretends to be. You would build the gap yourself.' },
        { id: 'limit', text: 'Keep the rule for large payments and new bank accounts, and let the director announce it personally', verdict: 'strong', feedback: 'It covers the cases that hurt and leaves daily work alone. And when the boss says “call me back, always”, people dare to do it.' },
        { id: 'every', text: 'Call back for every payment, whatever the amount', verdict: 'workable', feedback: 'Safe, but tiring. After a month, people will start to skip it.' },
        { id: 'detector', text: 'Buy software that detects deepfakes, instead of the rule', verdict: 'weak', feedback: 'It may help as an addition. But it makes mistakes, and it does not see phone calls or people at the door.' },
      ],
    },
  ],
  review: [
    {
      id: 'code', prompt: 'Someone from “IT” calls from the right extension and needs your login code. What do you do?',
      options: [
        { id: 'give', correct: false, text: 'Read it out, because the number is right' },
        { id: 'half', correct: false, text: 'Read out only the first three digits' },
        { id: 'no', correct: true, text: 'Refuse, hang up and report it' },
      ],
      explain: 'Numbers on the display can be faked. Nobody honest needs your code.',
    },
    {
      id: 'callback', prompt: 'Which protection still works against a perfect deepfake?',
      options: [
        { id: 'known', correct: true, text: 'Calling back on a number you already had' },
        { id: 'eyes', correct: false, text: 'Looking for mistakes in the picture' },
        { id: 'question', correct: false, text: 'Asking the person to speak more slowly' },
      ],
      explain: 'The attacker controls their call, but not your own contact list.',
    },
  ],
  takeaways: [
    'Voice, face and phone number no longer prove who someone is.',
    'Check on a way that you choose, not one the message offers.',
    'Good rules say no for you, even to the boss.',
  ],
  sources: ['fbi-ai', 'cnn-arup', 'nist-glossary', 'bsi-social'],
  practice: [
    { label: 'FBI: Criminals use generative AI for fraud', url: 'https://www.ic3.gov/PSA/2024/PSA241203' },
    { label: 'BSI: Social engineering, the human factor', url: 'https://www.bsi.bund.de/EN/Themen/Verbraucherinnen-und-Verbraucher/Cyber-Sicherheitslage/Methoden-der-Cyber-Kriminalitaet/Social-Engineering/social-engineering_node.html' },
  ],
}
