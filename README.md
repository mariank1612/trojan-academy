# Trojan Academy

A browser game for learning to **judge** cyber attacks: how they work, how dangerous they are, and what to do first. You play the new hire on the security team of a fictional industrial company.

Everything runs in your browser. There is no backend, no account and no tracking.

## What is playable

| Level | Topic |
|---|---|
| 1.1 HTTP Requests | Build requests by hand and read what the server answers |
| 1.2 Browser Traces | Find what a website reveals, using simulated developer tools |
| 8.1 Broken Access Control | Test a vulnerable customer portal, fix it, handle the incident |

The learning path shows all 22 planned modules in four tiers. Modules without levels are marked “Coming soon”.

Each level has five phases: briefing, attack, understand, defend, decide. Hints and mistakes cost points, and only your best score counts.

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

## Ranks

Points from levels and case quizzes move you up seven hacking tiers: Bronze, Silver, Gold, Platinum, Diamond, Obsidian and Sovereign. The ring around the icon shows how far the next one is. The highest tiers need more points than the current levels offer.

## Real attacks

The Cases section covers real incidents: type of attack, damage, response, ransom and what would have helped. A short quiz comes first, then the full case opens. Every statement links to its source. Unconfirmed reports and our own judgement are marked as such.

## Your progress

The game saves to your browser's local storage after every step. No database is needed. Browsers keep saves per address, so always open the game at the same one (`http://localhost:5173` by default). Under Settings you can save your progress to a file and load it again.

## How it is built

Vite, React, TypeScript and Tailwind CSS.

```
src/content/   levels, cases, glossary, sources, curriculum (data only)
src/engine/    scoring, progress, save files (pure functions)
src/sims/      simulations and their pretend servers
src/screens/   pages
src/ui/        shared components
```

**Add a level:** create a data file in `src/content/levels/` and list it in `index.ts`. The content tests check that it has all five phases, that its terms and sources exist and that it can be solved. A new kind of simulation also needs a component in `src/sims/`.

## Security

- The vulnerabilities are simulated. The pretend servers are functions on in-memory data and contact no real system.
- Player input is never run as code or rendered as HTML.
- The production build has a Content Security Policy that blocks network connections from the app.
- Imported save files are treated as untrusted and checked field by field.

Only test systems you own or have written permission to test.

## Sources

Levels link to the material they are based on, such as OWASP, IETF, MITRE and EU legal texts. All companies, people and data in the levels are invented. The Cases section is about real events. Trojan Academy is not affiliated with any of the organisations it cites.
