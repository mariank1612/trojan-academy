# Trojan Academy

A browser game for learning to **judge** cyber attacks: how they work, how dangerous they are, and what to do first. You play the new hire on the security team of a fictional industrial company.

<img src="docs/path.jpg" alt="Learning path with rank, points and finished levels" width="640">
<img src="docs/network-map.jpg" alt="Network map on a phone, showing how ransomware reached every system" width="240">

Everything runs in your browser. There is no account and no tracking. The only server part is an optional storage for encrypted saves, for playing on several devices.

## What is playable

| Module | Levels |
|---|---|
| 1 How the Internet Works | HTTP Requests, Browser Traces, Names Ports and Locks, boss: The Wrong Turn |
| 2 Operating Systems & CLI | Behind the Desktop, Small User Big Dream, boss: The Computer in the Basement |
| 3 Threat Landscape | Who Is Attacking?, Follow the Attack, Which Hole First?, boss: The Long Weekend |
| 4 The Human Factor | The Inbox, A Familiar Voice, boss: The Friday Payment |
| 5 Identity & Access | Passwords Under Attack, Proof and Permission, boss: The Borrowed Identity |
| 6 Cryptography | Secrets and Fingerprints, Signed and Sealed, boss: The Poisoned Update |
| 7 Recon & OSINT | Seen from Outside, Knocking on Doors, boss: The File on Torvane |
| 8 Web Attacks | Broken Access Control, The Talkative Database, A Comment That Acts, boss: Launch Day |
| 9 APIs & Mobile Apps | The Talkative Interface, The Phone in Your Pocket, boss: Ten Thousand Vouchers |
| 11 Malware & Ransomware | The Uninvited Program, Locked Out, boss: The Ransom Note |
| 13 Penetration Testing Process | Written Permission, Reading the Report, boss: Out of Bounds |
| 14 Network & Endpoint Defense | The Gatekeeper, The Last Line, boss: The Merger |
| 15 Security Operations | Reading the Traces, Too Many Alarms, boss: Night Shift |
| 16 Incident Response & Recovery | The First Hours, Back on Your Feet, boss: The Crisis Room |
| 17 Vulnerability & Patch Management | The Endless List, A Letter from a Stranger, boss: Day Zero |
| 18 Secure Development | Think Before You Build, Ingredients, boss: Release Day |
| 19 Cloud & Container Security | Someone Else’s Computer, Boxes in Boxes, boss: The 41000 Euro Weekend |
| 20 Governance, Risk & Compliance | What Could Go Wrong, Which Rules Apply?, boss: Ten Minutes with the Board |
| 21 AI Security | The Obedient Assistant, An Agent with Keys, boss: The Helpful Chatbot |
| 22 OT & IoT Security | Machines First, Zones and Conduits, boss: Line 3 Stops |
| 23 Capstone: One Complete Incident | The First Email, boss: The Report |

The learning path has four tiers with 22 modules, and a finale with one complete incident. Modules 10 (Network Attacks) and 12 (Privilege Escalation & Lateral Movement) have no levels yet and are marked “Coming soon”.

Each level has five phases: briefing, attack, understand, defend, decide. Hints and mistakes cost points, and only your best score counts.

Finished levels add review questions. They come back at growing intervals, and the next day after a mistake.

> **Spoilers:** the solutions of all levels are in `src/content/`. Play first, then read.

## Run it

Requires Node.js 26 or newer.

```bash
npm install
npm run dev
```

| Command | Purpose |
|---|---|
| `npm test` | Engine, simulation and content tests |
| `npm run typecheck` | Strict TypeScript check |
| `npm run lint` | Oxlint |
| `npm run build` | Production build in `dist/` |
| `npm run sync:local` | Game and sync storage on your computer, at `http://localhost:8788` |
| `npm run deploy` | Checks, database migrations and upload to Cloudflare Pages (needs `wrangler login`) |

## Ranks

Points from levels and case quizzes move you up seven hacking tiers: Bronze, Silver, Gold, Platinum, Diamond, Obsidian and Sovereign. The ring around the icon shows how far the next one is.

## Real attacks

The Cases section covers real incidents: type of attack, damage, response, ransom and what would have helped. A short quiz comes first, then the full case opens. Every statement links to its source. Unconfirmed reports and our own judgement are marked as such.

## Statistics

Where attacks come from, who is hit, how attackers get in and what it costs. The figures come from published reports such as Verizon DBIR, ENISA Threat Landscape and the FBI Internet Crime Report. Each chart links to its source and says what it does not show. The data is in `src/content/statistics.ts`.

## Your progress

The game saves to your browser's local storage after every step. Browsers keep saves per address, so always open the game at the same one (`http://localhost:5173` by default). Under Settings you can save your progress to a file and load it again.

**Several devices:** Settings can create a sync code. Devices with the same code share their progress: the best result of each level counts, and the newer state of an unfinished level.

- The code never leaves your devices. An id and an encryption key are derived from it (HKDF, AES-GCM), and the server only gets the id and the encrypted save.
- The server stores a hash of the id, the encrypted save, a version number and the day of last use. Saves nobody uses for a year are deleted.
- Limits per day protect the storage, see `functions/api/save.ts`.
- Sync needs an `https` address or `localhost`.

## How it is built

Vite, React, TypeScript and Tailwind CSS.

```
src/content/   levels, cases, glossary, sources, curriculum (data only)
src/engine/    scoring, progress, save files (pure functions)
src/sims/      simulations and their pretend servers
src/screens/   pages
src/ui/        shared components, saving and syncing
functions/     the sync storage (Cloudflare Pages Function)
migrations/    its database table (Cloudflare D1)
```

**Add a level:** create a data file in `src/content/levels/` and list it in `index.ts`. The content tests check that it has all five phases, that its terms and sources exist and that it can be solved. A new kind of simulation also needs a component in `src/sims/`.

**Run your own copy:** the game works on any static web host, without sync. For sync, create your own Cloudflare Pages project and D1 database, and put your names and database id into `wrangler.jsonc`.

## Security

- The vulnerabilities are simulated. The pretend servers are functions on in-memory data and contact no real system.
- Player input is never run as code or rendered as HTML.
- The production build has a Content Security Policy. The app can only contact its own address, and only does so for sync.
- Imported save files are treated as untrusted and checked field by field.

Only test systems you own or have written permission to test.

## Sources

Levels link to the material they are based on, such as OWASP, IETF, MITRE and EU legal texts. All companies, people and data in the levels are invented. The Cases section is about real events. Trojan Academy is not affiliated with any of the organisations it cites.

## How it was made

I am learning cyber security and wanted a way to practise judging risks. The idea, the learning goals, the design direction and the decisions along the way are mine. Code and level texts were written with Claude, an AI model by Anthropic, and I play and review the levels.

The levels are not reviewed by an independent expert. If you find a mistake, please open an issue, ideally with a source.

## License

- Code: [MIT](LICENSE)
- Level texts, cases, glossary and other texts in `src/content/`: [CC BY 4.0](src/content/LICENSE)
- Font: IBM Plex, SIL Open Font License 1.1, installed from npm
