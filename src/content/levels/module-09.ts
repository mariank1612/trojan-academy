import type { Level } from '../../engine/types'

export const module09: Level[] = [
  {
    id: '9.1',
    moduleId: 9,
    title: 'The Talkative Interface',
    summary: 'The app shows one line. The API behind it sends forty. Look at what the designers did not want to show.',
    minutes: 12,
    requires: ['8.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'The new service app',
        intro: [
          { kind: 'p', text: 'Torvane Works now has an app for its customers: see machines, order technicians. The app itself is only a pretty surface. It gets all its data from an [[api|API]], and anyone can talk to an API directly, without the app.' },
          { kind: 'log', title: 'security team chat', lines: ['mira   The developers say: “The app only shows', 'mira   what the customer may see.”', 'mira   Check what the API says.'] },
        ],
      },
      {
        id: 'requests', type: 'sim', phase: 'attack', title: 'Talk to the API',
        intro: [{ kind: 'p', text: 'You are signed in as the customer Nordwerk. Your technician is number 7. Build requests, and compare the answers with what the app would show.' }],
        sim: {
          kind: 'request-builder', host: 'api.torvane.example',
          methods: ['GET', 'PATCH'],
          paths: ['/v2/technicians/7', '/v2/technicians/8', '/v2/me', '/v1/customers'],
          bodies: [
            { id: 'phone', label: 'Change phone number', content: '{ "phone": "555-0177" }' },
            { id: 'role', label: 'Change role', content: '{ "role": "admin" }' },
          ],
          routes: [
            { method: 'GET', path: '/v2/technicians/7', status: 200, body: '{ "name": "Kim Adler", "visit": "Tuesday",\n  "home_address": "Lindenweg 4", "sick_days": 9 }' },
            { method: 'GET', path: '/v2/technicians/8', status: 403, body: 'Not your technician.' },
            { method: 'GET', path: '/v2/me', status: 200, body: '{ "company": "Nordwerk", "phone": "555-0140", "role": "customer" }' },
            { method: 'PATCH', path: '/v2/me', status: 200, needsBody: true, body: 'Saved. All fields that were sent have been changed.' },
            { method: 'GET', path: '/v1/customers', status: 200, body: '[ "Nordwerk", "Elbtal Pumpen", "Hafen AG", ... 797 more ]\nWARNING: v1 is outdated, please use v2.' },
          ],
          goals: [
            { id: 'too-much', text: 'Look at your technician, number 7. The app shows only the name and the day.', expect: { method: 'GET', path: '/v2/technicians/7', status: 200 }, explain: 'The API also sends the home address and sick days. The app just does not show them. But whoever asks directly gets everything. Data that is not needed must not leave the server.' },
            { id: 'foreign', text: 'Check whether you can see the technician of another customer.', expect: { method: 'GET', path: '/v2/technicians/8', status: 403 }, explain: 'Refused, very good. If this were missing, it would be number 1 of the OWASP list for APIs: [[bola|Broken Object Level Authorization]]. You know it from the customer portal as [[idor|IDOR]].' },
            { id: 'role', text: 'Send a change to your own profile. Choose the one the app does not offer.', expect: { method: 'PATCH', path: '/v2/me', status: 200 }, explain: '“All fields that were sent have been changed.” The API accepts what it gets, including a role that you may not choose yourself. This is called [[mass-assignment|mass assignment]].' },
            { id: 'old', text: 'See if the old version of the API still answers.', expect: { method: 'GET', path: '/v1/customers', status: 200 }, explain: 'Forgotten, and without any of the new checks. All 800 customers at once. Whoever builds a version 2 has to switch off version 1.' },
          ],
        },
        hints: ['PATCH changes something and needs a content. GET only reads.'],
      },
      {
        id: 'names', type: 'match', phase: 'understand', title: 'The OWASP list for APIs',
        intro: [{ kind: 'p', text: 'APIs have a Top 10 of their own, the latest from 2023.' }],
        prompt: 'Match the risk to what you have just seen or could still happen.',
        pairs: [
          { id: 'bola', left: 'Broken Object Level Authorization', right: 'I can read the record of someone else by changing the number', why: 'Refused in your test. It is still the most common serious mistake, so check every single address.' },
          { id: 'prop', left: 'Broken Object Property Level Authorization', right: 'I get or change fields that are none of my business', why: 'The home address in the answer and the role in the request: two sides of the same mistake.' },
          { id: 'inv', left: 'Improper Inventory Management', right: 'An old version is still running', why: 'Nobody protects what nobody remembers.' },
          { id: 'cons', left: 'Unrestricted Resource Consumption', right: 'I can send a million requests per minute', why: 'A [[rate-limit|rate limit]] sets a boundary for each customer.' },
        ],
      },
      {
        id: 'app', type: 'choice', phase: 'understand', title: 'The secret in the app',
        intro: [{ kind: 'p', text: 'The developers have an idea: “We put a secret key into the app. Then the API only talks to our app.”' }],
        prompt: 'What do you think?',
        options: [
          { id: 'good', text: 'Good, then nobody can talk to the API directly', correct: false, feedback: 'The app lies on the phone of the attacker. They have all the time in the world to open it and look inside.' },
          { id: 'no', text: 'Whatever is in the app is in everyone’s hands. The server has to check who is asking and what they may do', correct: true, feedback: 'The same rule as in the browser: never trust the [[client|client]]. In the OWASP Mobile Top 10 of 2024, careless handling of such keys and passwords is number 1.' },
          { id: 'hide', text: 'Fine if the key is well hidden', correct: false, feedback: 'It takes a bit longer to find, but it is still there. And after the first find, it is on the internet.' },
        ],
      },
      {
        id: 'repair', type: 'sim', phase: 'defend', title: 'Repair the API',
        intro: [{ kind: 'p', text: 'Choose which rules should apply on the server.' }],
        sim: {
          kind: 'rule-lab', label: 'rules of the API',
          rules: [
            { id: 'v1', label: 'Version 1 stays available for old customers', code: '/v1/*: allow', allows: ['old'] },
            { id: 'fields', label: 'Send exactly the fields that are on a list', code: 'technician: name, visit', allows: ['visit'] },
            { id: 'allfields', label: 'Send the complete record, the app selects', code: 'technician: *', allows: ['visit', 'home'] },
            { id: 'phone', label: 'Customers may change exactly these fields', code: 'me: write phone, email', allows: ['phone'] },
            { id: 'write', label: 'Customers may change their profile', code: 'me: write *', allows: ['phone', 'role'] },
          ],
          start: ['v1', 'allfields', 'write'],
          cases: [
            { id: 'visit', who: 'See when the technician is coming', wanted: true, why: 'Customers no longer see their appointment.' },
            { id: 'home', who: 'See where the technician lives', wanted: false, why: 'The home address still comes along.' },
            { id: 'phone', who: 'Change your own phone number', wanted: true, why: 'Customers cannot change their phone number.' },
            { id: 'role', who: 'Make yourself an administrator', wanted: false, why: 'The role can still be changed.' },
            { id: 'old', who: 'Fetch the list of all customers over version 1', wanted: false, why: 'Version 1 still answers.' },
          ],
          explain: 'Both lists follow the same principle: name what is allowed, and everything else stays outside. If somebody adds a field “salary” to the database tomorrow, it does not automatically go out.',
        },
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: '14 customers still use version 1',
        intro: [{ kind: 'p', text: 'Version 1 shows all customers to anyone who is signed in. 14 of the 800 customers have built their own software on it. Switching to version 2 takes them about four weeks. Sales begs: “Do not annoy them!”' }],
        prompt: 'What do you do?',
        options: [
          { id: 'off', text: 'Switch it off today', verdict: 'workable', feedback: 'The hole is closed. But 14 customers have software that no longer runs, without warning. If the data has already been misused, this would be the right choice.' },
          { id: 'narrow', text: 'Today: limit version 1 to these 14, and each sees only their own data. Give them a date in six weeks and help with the change. Check the logs to see who fetched the list', verdict: 'strong', feedback: 'The leak is closed today, the customers have time, and there is an end date. And you check whether something has already happened.' },
          { id: 'later', text: 'Leave it open until all have changed over', verdict: 'weak', feedback: 'Everybody waits for everybody. And the list of all customers remains visible for all.' },
          { id: 'doc', text: 'Remove version 1 from the documentation', verdict: 'weak', feedback: 'You found it by changing a “2” into a “1”. So will others.' },
        ],
      },
    ],
    review: [
      {
        id: 'hide', prompt: 'An API sends more data than the app shows. Is that a problem?',
        options: [
          { id: 'no', correct: false, text: 'No, nobody sees it' },
          { id: 'yes', correct: true, text: 'Yes, anyone can ask the API directly' },
          { id: 'slow', correct: false, text: 'Only because it makes the app slower' },
        ],
        explain: 'The app is just one of many possible clients. What leaves the server is public for whoever asks.',
      },
      {
        id: 'mass', prompt: 'What is mass assignment?',
        options: [
          { id: 'fields', correct: true, text: 'The server accepts fields that the user should not be able to change' },
          { id: 'many', correct: false, text: 'Many users sign in at the same time' },
          { id: 'work', correct: false, text: 'A lot of homework' },
        ],
        explain: 'For example a role in the user profile. The remedy: a list of the fields that may be changed.',
      },
    ],
    takeaways: [
      'An API is a front door of its own. Protect it as if there were no app.',
      'Send and accept only fields that are on a list.',
      'Switch off old versions, with a date and with help.',
    ],
    sources: ['owasp-api', 'owasp-mobile', 'owasp-authz', 'rfc9110'],
    practice: [{ label: 'PortSwigger Web Security Academy: API testing', url: 'https://portswigger.net/web-security/api-testing' }],
  },
  {
    id: '9.2',
    moduleId: 9,
    title: 'The Phone in Your Pocket',
    summary: 'An app wants to know everything, and stores it badly. Judge what is really dangerous.',
    minutes: 11,
    requires: ['9.1'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'Before the release',
        intro: [
          { kind: 'p', text: 'The service app is to appear in the app stores next week. Mira wants you to look at the app itself, no longer at the API.' },
          { kind: 'p', text: 'Phones protect better than old computers: apps live in separate boxes and cannot simply look into each other. This is called a [[sandbox|sandbox]]. But an app can still be careless with what it has been given.' },
        ],
      },
      {
        id: 'rights', type: 'sim', phase: 'attack', title: 'What does the app want?',
        intro: [{ kind: 'p', text: 'The app asks for five permissions. Does the purpose fit?' }],
        sim: {
          kind: 'triage', label: 'Permissions',
          buckets: [{ id: 'ok', label: 'Makes sense' }, { id: 'less', label: 'There is a milder way' }, { id: 'no', label: 'Remove it' }],
          items: [
            { id: 'camera', title: 'Camera', facts: [{ label: 'purpose', value: 'scan the code on the machine' }, { label: 'when', value: 'asks when you tap “scan”' }], answer: 'ok', why: 'Clear purpose, and it asks at the right moment.', nudge: 'Does the function work without it?' },
            { id: 'location', title: 'Exact location, always', facts: [{ label: 'purpose', value: 'find the nearest branch' }], answer: 'less', why: 'An approximate location while the app is being used is enough. Better still: let people enter a town.', nudge: 'Does it have to be exact, and always?' },
            { id: 'contacts', title: 'Address book', facts: [{ label: 'purpose', value: '“maybe later for recommendations”' }], answer: 'no', why: '“Maybe later” is not a purpose. The contacts have never been asked. The GDPR sees it that way too.', nudge: 'What is it needed for today?' },
            { id: 'photos', title: 'All photos', facts: [{ label: 'purpose', value: 'attach one picture of the damage' }], answer: 'less', why: 'The system offers a selection: the user picks one picture, the app sees only this one.', nudge: 'One picture or all of them?' },
          ],
        },
      },
      {
        id: 'storage', type: 'sim', phase: 'attack', title: 'What does the app leave behind?',
        intro: [{ kind: 'p', text: 'You examine the app on a test phone of your own.' }],
        sim: {
          kind: 'terminal', host: 'test phone, connected by cable',
          commands: [
            { id: 'files', command: 'show app-files', output: ['settings.xml     readable text', '  user = nordwerk', '  password = Pumpe!77', '  theme = dark'] },
            { id: 'traffic', command: 'show app-traffic', output: ['api.torvane.example       encrypted', 'stats.ads-partner.example NOT encrypted', '  sends: phone model, user name, location'] },
            { id: 'inside', command: 'search app-package "key"', output: ['maps_key   = "public, limited to our app"', 'admin_key  = "sk-9f...full access to the API"'] },
            { id: 'icon', command: 'show app-icon', output: ['a red gear'] },
          ],
          goals: [
            { id: 'stored', text: 'Find out how the app stores the sign-in.', command: 'files', explain: 'The password as plain text. Phones have a protected storage for such things, called Keychain or Keystore. And an app should not keep the password at all, only a [[token|token]] that expires and can be blocked.' },
            { id: 'sent', text: 'Find out where the app sends data.', command: 'traffic', explain: 'Your own API is fine. But an advertising partner gets names and locations, without encryption. Such ready-made parts often come into an app with a “free statistics tool”.' },
            { id: 'key', text: 'Look for secrets in the app package.', command: 'inside', explain: 'The key for maps is made for apps and limited. The admin key opens the whole API, for anybody who downloads the app. This is the worst finding.' },
          ],
        },
        hints: ['Three places: what is stored, what is sent, what comes with the app.'],
      },
      {
        id: 'real', type: 'match', phase: 'understand', title: 'Dangers for phones in the company',
        prompt: 'Match the danger to the best protection.',
        pairs: [
          { id: 'lost', left: 'Phone left on the train', right: 'Screen lock, encryption, delete it remotely', why: 'By far the most frequent case. Modern phones encrypt themselves if a code has been set.' },
          { id: 'sms', left: '“Your parcel is waiting”, with a link', right: 'Do not open it, use the app or address you know', why: 'Phishing by text message. On a small screen, a false address is harder to see.' },
          { id: 'side', left: 'App from an unknown website', right: 'Only install apps from the official store', why: 'Stores check too, though not perfectly. Outside of them, nobody checks.' },
          { id: 'mix', left: 'Work emails on a private phone', right: 'A separate work area that the company can delete', why: 'The company data is protected and the holiday photos are nobody’s business.' },
        ],
      },
      {
        id: 'order', type: 'order', phase: 'defend', title: 'Seven days until the release',
        prompt: 'What gets repaired first?',
        items: [
          { id: 'admin', text: 'Block the admin key on the server and remove it from the app', why: 'Blocking comes first: test versions with the key are already on 30 phones.' },
          { id: 'pw', text: 'Do not store the password any more, but a token in the protected storage', why: 'It affects every single user.' },
          { id: 'ads', text: 'Remove the statistics tool of the advertising partner', why: 'Passing on names and locations without a legal basis would be a data protection case on the first day.' },
          { id: 'rights', text: 'Reduce the permissions', why: 'Also before the release: rights that nobody asks for need no explanation.' },
          { id: 'icon', text: 'Improve the icon', why: 'Can wait.' },
        ],
        hints: ['Which flaw gives a stranger the most, without any effort?'],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'Private phones for work?',
        intro: [{ kind: 'p', text: 'Sales wants to read company emails on private phones. 40 people. Company phones would cost 24,000 euros. Some say: “IT will never get control of my private phone.”' }],
        prompt: 'What do you recommend?',
        options: [
          { id: 'free', text: 'Allow it, everybody is responsible for themselves', verdict: 'weak', feedback: 'After the first lost phone, nobody knows which customer data was on it, and nobody can delete it.' },
          { id: 'control', text: 'Allow it only if IT may manage the entire phone', verdict: 'weak', feedback: 'Technically strong, but a deep intrusion into private life. Many will refuse, with good reason.' },
          { id: 'area', text: 'Offer a choice: a separate work area on the private phone that only covers company data, or a company phone for whoever does not want that', verdict: 'strong', feedback: 'The company controls its data, not the people. Those who want to keep both apart can do so. Clarify with the works council beforehand.' },
          { id: 'buy', text: 'Company phones for all', verdict: 'workable', feedback: 'Clean and simple, but expensive. And not everyone likes carrying two phones, so the private one gets used after all.' },
        ],
      },
    ],
    review: [
      {
        id: 'key', prompt: 'A secret key is hidden inside an app. Who can find it?',
        options: [
          { id: 'nobody', correct: false, text: 'Nobody, apps are encrypted' },
          { id: 'store', correct: false, text: 'Only the app store' },
          { id: 'all', correct: true, text: 'Anyone who downloads the app and looks inside' },
        ],
        explain: 'What you hand over is no longer secret. Keys with many rights belong on the server.',
      },
      {
        id: 'token', prompt: 'Why should an app store a token instead of the password?',
        options: [
          { id: 'expire', correct: true, text: 'It expires, can be blocked, and does not open other accounts' },
          { id: 'short', correct: false, text: 'It is shorter' },
          { id: 'pretty', correct: false, text: 'It looks more professional' },
        ],
        explain: 'If a token is stolen, you block it. A password is often used elsewhere too.',
      },
    ],
    takeaways: [
      'What is in an app is in the hands of everyone who downloads it.',
      'Ask for a permission only when there is a purpose today, and choose the mildest one.',
      'Protect the company’s data on phones, not the people who own them.',
    ],
    sources: ['owasp-mobile', 'owasp-masvs', 'gdpr', 'owasp-secrets'],
    practice: [{ label: 'OWASP Mobile Application Security', url: 'https://mas.owasp.org/' }],
  },
  {
    id: '9.3',
    moduleId: 9,
    boss: true,
    title: 'Ten Thousand Vouchers',
    summary: 'The API works exactly as programmed. That is the problem.',
    minutes: 12,
    requires: ['9.2'],
    steps: [
      {
        id: 'briefing', type: 'text', phase: 'briefing', title: 'A great success',
        intro: [
          { kind: 'log', title: 'marketing, Monday 09:00', lines: ['The voucher campaign is a hit!!!', '10,214 new customers over the weekend.', 'Each gets 20 euros. :-)'] },
          { kind: 'p', text: 'Normally, there are 15 new customers per week. No system reports an error. Nobody has broken in.' },
        ],
      },
      {
        id: 'look', type: 'sim', phase: 'attack', title: 'Who are these customers?',
        sim: {
          kind: 'terminal', host: 'API log, weekend',
          commands: [
            { id: 'names', command: 'new-customers --sample 5', output: ['aaab01@mail.example', 'aaab02@mail.example', 'aaab03@mail.example', 'Pumpenbau Kessler GmbH', 'aaab04@mail.example'] },
            { id: 'speed', command: 'new-customers --per-minute', output: ['Sat 02:00 to 04:50    60 per minute, exactly', 'Sat 09:00 to Sun     0 to 1 per hour'] },
            { id: 'app', command: 'new-customers --by-client', output: ['app iPhone / Android        14', 'direct, without app     10,200'] },
            { id: 'spent', command: 'vouchers --used', output: ['312 used, for screwdriver sets', 'all to 4 delivery addresses'] },
            { id: 'errors', command: 'errors --weekend', output: ['0'] },
          ],
          goals: [
            { id: 'fake', text: 'Find out whether these are real people.', command: 'names', explain: 'aaab01, aaab02, aaab03... Hardly. In between, there is a real customer. Remember that before you delete everything.' },
            { id: 'machine', text: 'Prove that a program did it.', command: 'speed', explain: 'Exactly 60 per minute, for almost three hours. No crowd of people is this even.' },
            { id: 'way', text: 'How did it get past the app?', command: 'app', explain: 'It talked to the API directly. The app has a puzzle against robots, the API has none.' },
            { id: 'loss', text: 'Find out how big the damage already is.', command: 'spent', explain: '312 vouchers of 20 euros: 6,240 euros. The other almost 10,000 have not been redeemed. If you hurry, it stays at that.' },
          ],
        },
        hints: ['Names, rhythm, way, damage.'],
      },
      {
        id: 'kind', type: 'choice', phase: 'understand', title: 'Where is the flaw?',
        prompt: 'The developers say: “The API has no bug. It does what it is supposed to.” Are they right?',
        options: [
          { id: 'right', text: 'Yes, so security has nothing to do with it', correct: false, feedback: '6,240 euros are gone. Whether the programme code is correct does not interest the finance department.' },
          { id: 'flow', text: 'Yes, and exactly that is the flaw: nobody asked what happens if someone does it 10,000 times', correct: true, feedback: 'OWASP calls it Unrestricted Access to Sensitive Business Flows. No scanner finds this. You find it with the question: how would I earn money with this?' },
          { id: 'bug', text: 'No, there must be a hidden bug', correct: false, feedback: '0 errors all weekend. Everything was permitted.' },
        ],
      },
      {
        id: 'now', type: 'order', phase: 'defend', title: 'Monday, 09:20',
        prompt: 'What do you do now, in which order?',
        items: [
          { id: 'pause', text: 'Pause the redeeming of vouchers', why: 'It stops the loss in a minute. Real customers wait a little.' },
          { id: 'goods', text: 'Hold back the parcels to the 4 addresses', why: 'Whatever is still in the warehouse is not lost.' },
          { id: 'sort', text: 'Separate real from false customers, by rhythm and way', why: 'The Kessler company registered in the same night. Delete by pattern, not by weekend.' },
          { id: 'limit', text: 'Build limits into the API', why: 'Before the vouchers come back. Otherwise the same thing happens next weekend.' },
          { id: 'again', text: 'Start the campaign again and apologise to the real customers', why: 'Perhaps with 25 euros.' },
        ],
        hints: ['First stop the money from flowing out.'],
      },
      {
        id: 'limits', type: 'match', phase: 'defend', title: 'Which limit helps against what?',
        prompt: 'Match each measure to what it stops.',
        pairs: [
          { id: 'rate', left: 'At most 3 registrations per hour and connection', right: 'One computer registers thousands', why: 'A [[rate-limit|rate limit]]. Attackers with many connections get around it, so it is not enough alone.' },
          { id: 'verify', left: 'The voucher only comes after confirming the email address', right: 'Invented addresses', why: 'It costs the attacker effort, and that is what matters.' },
          { id: 'value', left: 'Voucher only from an order value of 100 euros', right: 'It pays off to cheat', why: 'The most elegant solution is often not technical: remove the profit.' },
          { id: 'alarm', left: 'Alarm at ten times the usual number', right: 'Nobody notices anything until Monday', why: '15 per week, then 60 per minute. An alarm at 02:05 would have kept the damage near zero.' },
        ],
      },
      {
        id: 'decide', type: 'decision', phase: 'decide', title: 'The next campaign',
        intro: [{ kind: 'p', text: 'Marketing wants to run a competition next month: “Vote for the most beautiful pump, win 1,000 euros.” It should start in ten days. The head of marketing: “This time without the security people, please. That always takes forever.”' }],
        prompt: 'What do you suggest?',
        options: [
          { id: 'let', text: 'Let them do it, it is their budget', verdict: 'weak', feedback: 'It will be won by pump number 7, with 80,000 votes from one night.' },
          { id: 'veto', text: 'Security has to approve every campaign', verdict: 'workable', feedback: 'It prevents the worst, but also makes you the department that says no. Next time you will hear about it from the newspaper.' },
          { id: 'hour', text: 'Offer one hour together tomorrow with one question: “How would you cheat here?” Then build in the two or three cheapest obstacles. It still starts in ten days', verdict: 'strong', feedback: 'People in marketing are surprisingly good at cheating. One hour before the start is cheaper than one weekend afterwards, and next time they will ask by themselves.' },
          { id: 'rules', text: 'Write a 20-page guideline for safe campaigns', verdict: 'weak', feedback: 'It will be finished after the campaign, and nobody will read it.' },
        ],
      },
    ],
    review: [
      {
        id: 'flow', prompt: 'Attackers misuse a function that works perfectly. How do you find such weaknesses?',
        options: [
          { id: 'scan', correct: false, text: 'With a scanner for flaws' },
          { id: 'cheat', correct: true, text: 'By asking: how would I cheat here, if I did it 10,000 times?' },
          { id: 'errors', correct: false, text: 'By reading the error messages' },
        ],
        explain: 'There are no errors to be found. The weakness lies in the idea, not in the code.',
      },
      {
        id: 'app', prompt: 'The app has protection against robots. Is that enough?',
        options: [
          { id: 'no', correct: true, text: 'No, it has to be in the API' },
          { id: 'yes', correct: false, text: 'Yes, everyone uses the app' },
          { id: 'android', correct: false, text: 'Only on Android' },
        ],
        explain: 'Attackers skip the app and talk to the API directly.',
      },
    ],
    takeaways: [
      'Correct code can still be a weakness. Ask what happens 10,000 times.',
      'Limits belong in the API, not only in the app.',
      'The best protection is often to make cheating not worth it.',
    ],
    sources: ['owasp-api', 'owasp-authz', 'ncsc-detection'],
    practice: [{ label: 'PortSwigger Web Security Academy: Business logic vulnerabilities', url: 'https://portswigger.net/web-security/logic-flaws' }],
  },
]
