# Trojan Academy

Gamified learning platform for cyber security in the browser. Built for my own learning first, and public on GitHub as a portfolio project. Use the project name in the UI, the README and the package name (`trojan-academy`).

## Learning goal
- The player has little prior knowledge.
- The goal is to **judge** attack methods (risk, countermeasures, priority), not to become a hacker.
- Balance: about 40% practice (replaying attacks), 60% concepts, defence and regulation.

## Language
- Everything in this repository is in English: UI, levels, hints, glossary, code, comments, commits and documentation.
- Simple, clear English. Explain every technical term when it first appears.
- Chat with me in German.

## Design
The mood of a realistic, dark hacker thriller.
- Almost black background, off-white text, one strong red as the accent. Green is only used for finished things.
- Terminal windows, log lines, monospace for headings and console; long explanations in a readable sans serif
- Cinematic and reduced: a lot of empty space, asymmetric layouts, desaturated colours
- Subtle glitch, scanline and typing effects that can be switched off; respect `prefers-reduced-motion`
- Interfaces that look real instead of Hollywood clichés (no green Matrix rain)
- Contrast of at least WCAG AA
- Stay original: no names, logos, masks, characters, quotes, fonts or assets from films or series

## Learning path
Story: the player is new on the security team of a fictional industrial company.
[K] = core, build first. [V] = deep dive, later.

### Tier 1: Foundations
1. [K] How the Internet Works: IP, DNS, TCP/UDP, ports, HTTP, TLS, CIA triad
2. [V] Operating Systems & CLI: Linux, Windows, permissions, processes
3. [K] Threat Landscape: types of attackers, kill chain, MITRE ATT&CK, CVE/CVSS
4. [K] The Human Factor: phishing, social engineering, deepfakes, physical access
5. [K] Identity & Access: passwords, MFA, passkeys, least privilege, zero trust, Active Directory basics
6. [K] Cryptography: hashing, symmetric/asymmetric, certificates, post-quantum (overview)

### Tier 2: Attack
7. [V] Recon & OSINT: gathering information, scanning
8. [K] Web Attacks: OWASP Top 10:2025 (including access control, injection, XSS, misconfiguration)
9. [V] APIs & Mobile Apps
10. [V] Network Attacks: man-in-the-middle, sniffing, DoS, Wi-Fi
11. [K] Malware & Ransomware
12. [V] Privilege Escalation & Lateral Movement
13. [K] Penetration Testing Process: scope, permission, rules, report, red/blue/purple team

### Tier 3: Defend
14. [K] Network & Endpoint Defense: firewall, segmentation, VPN, EDR, hardening
15. [K] Security Operations: logs, SIEM, judging alarms, threat intelligence
16. [K] Incident Response & Recovery: process, forensics basics, backups, continuity planning
17. [K] Vulnerability & Patch Management: prioritisation, disclosure

### Tier 4: Build & Govern
18. [V] Secure Development: threat modeling (STRIDE), supply chain, SBOM, DevSecOps
19. [V] Cloud & Container Security: shared responsibility, misconfiguration
20. [K] Governance, Risk & Compliance: risk assessment, NIST CSF 2.0, ISO 27001, BSI IT-Grundschutz, NIS2, GDPR, Cyber Resilience Act
21. [K] AI Security: OWASP Top 10 for LLM Applications 2026, Top 10 for Agentic Applications
22. [K] OT & IoT Security: industrial protocols, zones and conduits, IEC 62443

### Finale
Capstone: a complete incident, from phishing to the report for management.

## Structure of a level (10-15 minutes)
1. Briefing (scenario)
2. Attack (simulated; for conceptual topics an investigation or a matching task)
3. Understand
4. Defend
5. Decide: a decision like on the job (what is critical, what comes first, what does it cost)

Each module has 2-4 levels and a boss level. Tier 1 does not have to be complete before tier 2 starts.

## Gamification
Ranks, points, hints that cost points, review questions from earlier levels, glossary as collectible cards, skill overview per tier.

## Controls
- Mobile first (from 360 px width), everything playable by touch.
- No long typing: tap building blocks or enter short texts, also in the terminal.

## Technology
- Vite, React, TypeScript (strict), Tailwind
- No backend except the optional sync storage (Cloudflare Pages Function with D1, encrypted saves only). Progress in localStorage, with export/import. The game must work completely without sync.
- Simulations run entirely in the browser (for example SQLite as WebAssembly, sandboxed iframes).
- Level content is data, separate from the game engine, so that new levels need no rebuild.

## Quality of content
- Check the current versions of the standards before writing a module.
- Back up technical statements with a source (OWASP, MITRE, NIST, BSI, official legal texts). Mark what is uncertain, invent nothing.
- Compare the coverage with the exam objectives of CompTIA Security+ SY0-801 from time to time.
- Link to real learning platforms for more depth (for example PortSwigger Web Security Academy, TryHackMe). Do not copy content from there.

## Rules
- Vulnerabilities exist only in the simulation. No feature may contact real external targets.
- The app itself must be built securely: injected player code must not escape the sandbox.
- The repository is public: no secrets, no personal data, no real company names in the story.
- Avoid spoilers: do not write out level solutions in the chat.
- Disagree with me when an idea is bad.

## Way of working
- One module after the other. Show a plan before larger changes.
- Test every step in the preview, also at phone width.
- Git commit after every working state.
