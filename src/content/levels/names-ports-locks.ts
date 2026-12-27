import type { Level } from '../../engine/types'

export const namesPortsLocks: Level = {
  id: '1.3',
  moduleId: 1,
  title: 'Names, Ports and Locks',
  summary: 'Follow a connection from the name in the address bar to the padlock, and spot a copy of your own website.',
  minutes: 12,
  requires: ['1.2'],
  steps: [
    {
      id: 'briefing', type: 'text', phase: 'briefing', title: 'Two addresses, one login page',
      intro: [
        {
          kind: 'log', title: 'security team chat',
          lines: [
            '09:12  jonas  A customer got a link to our ticket app.',
            '09:12  jonas  service-torvane.example',
            '09:13  mira   Ours is service.torvane.example. With a dot.',
            '09:14  jonas  But it looks the same, and it has the padlock.',
            '09:15  mira   Find out who is behind it. Look, do not log in.',
          ],
        },
        { kind: 'p', text: 'Computers find each other by [[ip-address|IP address]], a number. People prefer names. The [[dns|DNS]] translates one into the other, a bit like the contact list in your phone.' },
        { kind: 'p', text: 'One computer can offer many services. Each listens on its own numbered [[port|port]], like doors in a building. Encrypted websites normally use port 443.' },
      ],
    },
    {
      id: 'journey', type: 'order', phase: 'briefing', title: 'What happens when you open a page',
      intro: [{ kind: 'p', text: 'Between your tap on a link and the finished page, several things happen in a fixed order. [[tls|TLS]] is the encryption behind the padlock.' }],
      prompt: 'Put the steps in order.',
      items: [
        { id: 'dns', text: 'Ask the DNS for the IP address of the name', why: 'Without the address, your computer does not know where to go.' },
        { id: 'tcp', text: 'Connect to port 443 at that address', why: 'The connection uses [[tcp|TCP]], which makes sure that everything arrives and in the right order.' },
        { id: 'tls', text: 'Check the certificate and agree on encryption keys', why: 'The [[certificate|certificate]] shows that this server may speak for this name. From here on, everything is encrypted.' },
        { id: 'http', text: 'Send the HTTP request', why: 'Only now does the request travel, inside the encrypted connection.' },
      ],
    },
    {
      id: 'terminal', type: 'sim', phase: 'attack', title: 'Compare the two sites',
      intro: [
        { kind: 'p', text: 'A [[terminal|terminal]] takes typed commands. Here you only tap them. `lookup` asks the DNS, `ports` tries which doors are open, `cert` shows the certificate.' },
        { kind: 'note', text: 'Checking open ports on systems you do not own can cause legal trouble. That is why `ports` is only used on our own server here. Commands and output are simplified.' },
      ],
      sim: {
        kind: 'terminal',
        host: 'analyst workstation',
        commands: [
          { id: 'dns-real', command: 'lookup service.torvane.example', output: ['service.torvane.example   192.0.2.10', 'owner of the address      Torvane Works'] },
          { id: 'dns-fake', command: 'lookup service-torvane.example', output: ['service-torvane.example   203.0.113.77', 'name registered           4 days ago', 'owner of the address      a rental server company'] },
          { id: 'ports', command: 'ports 192.0.2.10', output: ['443   open     encrypted website', '80    open     website, forwards to 443', '3306  open     database', '22    closed   remote administration'] },
          { id: 'cert-real', command: 'cert service.torvane.example', output: ['valid for   service.torvane.example', 'issued by   Example Trust CA', 'expires     in 61 days'] },
          { id: 'cert-fake', command: 'cert service-torvane.example', output: ['valid for   service-torvane.example', 'issued by   Example Trust CA', 'expires     in 86 days'] },
        ],
        goals: [
          { id: 'where', text: 'Find out if the suspicious name leads to our server.', command: 'dns-fake', explain: 'A different address, rented by someone else, and a name that is four days old. It is not ours.' },
          { id: 'lock', text: 'Find out why the suspicious site shows a padlock.', command: 'cert-fake', explain: 'The certificate is real. It proves that the site may use the name `service-torvane.example`. It says nothing about honesty. Anyone who controls a name can get a certificate for it.' },
          { id: 'doors', text: 'While you are here: check which doors are open on our own server.', command: 'ports', explain: 'The website needs 443, and 80 to forward visitors. But the database on 3306 answers to the whole internet. That is a finding of its own.' },
        ],
      },
      hints: ['The name tells you nothing about the owner. Which command translates a name into an address?', 'The padlock comes from the certificate.'],
    },
    {
      id: 'parts', type: 'match', phase: 'understand', title: 'Who does what',
      prompt: 'Match each part to its job.',
      pairs: [
        { id: 'dns', left: 'DNS', right: 'Turns a name into an address', why: 'Whoever can change the DNS entry of a name decides where its visitors end up.' },
        { id: 'port', left: 'Port', right: 'Says which service on a computer you want', why: 'Ports 0 to 1023 are reserved for well-known services, such as 443 for encrypted websites.' },
        { id: 'tcp', left: 'TCP', right: 'Delivers everything, complete and in order', why: 'Good for websites, files and email.' },
        { id: 'udp', left: 'UDP', right: 'Sends quickly and does not wait for confirmation', why: '[[udp|UDP]] fits calls and video, where a late piece is useless anyway.' },
        { id: 'tls', left: 'TLS', right: 'Encrypts the connection and checks the server', why: 'Others on the way can still see that you connect, but not what you send.' },
      ],
    },
    {
      id: 'cia', type: 'match', phase: 'understand', title: 'Three things worth protecting',
      intro: [{ kind: 'p', text: 'Security people sort damage into three groups: confidentiality, integrity and availability. Together they are called the [[cia-triad|CIA triad]]. It has nothing to do with the intelligence agency.' }],
      prompt: 'Which one is hurt in each situation?',
      pairs: [
        { id: 'c', left: 'A fake login page collects passwords', right: 'Confidentiality: only the right people can read it', why: 'Something secret reached the wrong people.' },
        { id: 'i', left: 'Someone changes the bank account on an invoice', right: 'Integrity: it is correct and unchanged', why: 'The data is still there and maybe not even secret, but you can no longer trust it.' },
        { id: 'a', left: 'The ticket app does not respond all morning', right: 'Availability: it works when you need it', why: 'Nothing was stolen or changed. People still cannot work.' },
      ],
    },
    {
      id: 'padlock', type: 'choice', phase: 'understand', title: 'What the padlock proves',
      prompt: 'A colleague says: “It has the padlock, so the site is safe.” What is the best answer?',
      options: [
        { id: 'virus', text: 'Right, sites with a padlock are checked for viruses', correct: false, feedback: 'Nobody checks the content of a site before it gets a normal certificate.' },
        { id: 'name', text: 'It proves an encrypted line to exactly this name, no more', correct: true, feedback: 'So read the name. An encrypted line to a criminal is still a line to a criminal.' },
        { id: 'nothing', text: 'The padlock means nothing and can be ignored', correct: false, feedback: 'Too strict. Without it, others on the way could read or change what you send.' },
      ],
    },
    {
      id: 'database', type: 'choice', phase: 'defend', title: 'The open door',
      intro: [{ kind: 'p', text: 'Back to our own server. The database port is reachable from the whole internet. The database does ask for a password.' }],
      prompt: 'What is the best fix?',
      options: [
        { id: 'password', text: 'Choose a longer database password', correct: false, feedback: 'Helpful, but the door stays open. A flaw in the database software would not care about the password.' },
        { id: 'move', text: 'Move the database to an unusual port number', correct: false, feedback: 'Scanners try all ports. This hides the door for a few minutes at best.' },
        { id: 'close', text: 'Let only the ticket app reach it and close it for everyone else', correct: true, feedback: 'Visitors talk to the website, never to the database. What cannot be reached cannot be attacked from there.' },
      ],
      hints: ['Who really needs to reach this door?'],
    },
    {
      id: 'decide', type: 'decision', phase: 'decide', title: 'The copy is still online',
      intro: [{ kind: 'p', text: 'You know the site is a fake login page. One customer reported it. You do not know who else got the link.' }],
      prompt: 'What do you suggest first?',
      options: [
        { id: 'block', text: 'Block the address in our company network and close the case', verdict: 'workable', feedback: 'Quick and right for our staff. But the link went to customers, and they do not sit in our network.' },
        { id: 'attack', text: 'Flood the fake site with requests until it breaks', verdict: 'weak', feedback: 'That is an attack too, and illegal in most places. It could also hit others who rent space on the same server.' },
        { id: 'all', text: 'Warn customers with the correct address, report the site to its hosting company and registrar, and block it internally', verdict: 'strong', feedback: 'The warning protects people today. The report can take the site down, but that needs time, so do both at once.' },
        { id: 'wait', text: 'Wait until a customer reports real damage', verdict: 'weak', feedback: 'By then, passwords are gone. A warning costs little, and one customer already had the link.' },
      ],
    },
  ],
  review: [
    {
      id: 'lock', prompt: 'A site has a valid certificate. What does that prove?',
      options: [
        { id: 'honest', correct: false, text: 'The company behind it is honest' },
        { id: 'name', correct: true, text: 'The server may use exactly this name' },
        { id: 'clean', correct: false, text: 'The site contains no harmful software' },
      ],
      explain: 'A certificate links a server to a name. Fake sites can have valid ones for their own, similar names.',
    },
    {
      id: 'cia', prompt: 'Someone secretly changes the dosage in a machine recipe. Nothing is stolen, nothing stops. What is hurt?',
      options: [
        { id: 'c', correct: false, text: 'Confidentiality' },
        { id: 'a', correct: false, text: 'Availability' },
        { id: 'i', correct: true, text: 'Integrity' },
      ],
      explain: 'Integrity means that data is correct and unchanged. This kind of damage is easy to overlook, because everything seems to work.',
    },
  ],
  takeaways: [
    'Read the name, not the padlock. The padlock only secures the line to that name.',
    'Every open port is a door. Only keep open what someone really needs.',
    'Sort damage by confidentiality, integrity and availability. It makes incidents easier to compare.',
  ],
  sources: ['rfc1034', 'rfc6335', 'rfc9846', 'nist-glossary'],
  practice: [
    { label: 'MDN: How the web works', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works' },
    { label: 'TryHackMe: DNS in Detail', url: 'https://tryhackme.com/room/dnsindetail' },
  ],
}
