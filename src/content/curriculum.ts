import type { Tier } from '../engine/types'

export const COMPANY = 'Torvane Works'

export const tiers: Tier[] = [
  {
    id: 1,
    title: 'Foundations',
    modules: [
      { id: 1, track: 'core', title: 'How the Internet Works', topics: 'IP, DNS, ports, HTTP, TLS, CIA triad' },
      { id: 2, track: 'deep-dive', title: 'Operating Systems & CLI', topics: 'Linux, Windows, permissions, processes' },
      { id: 3, track: 'core', title: 'Threat Landscape', topics: 'Attacker types, kill chain, MITRE ATT&CK, CVE and CVSS' },
      { id: 4, track: 'core', title: 'The Human Factor', topics: 'Phishing, social engineering, deepfakes, physical access' },
      { id: 5, track: 'core', title: 'Identity & Access', topics: 'Passwords, MFA, passkeys, least privilege, zero trust' },
      { id: 6, track: 'core', title: 'Cryptography', topics: 'Hashing, encryption, certificates, post-quantum' },
    ],
  },
  {
    id: 2,
    title: 'Attack',
    modules: [
      { id: 7, track: 'deep-dive', title: 'Recon & OSINT', topics: 'Gathering information, scanning' },
      { id: 8, track: 'core', title: 'Web Attacks', topics: 'OWASP Top 10:2025, access control, injection, XSS' },
      { id: 9, track: 'deep-dive', title: 'APIs & Mobile Apps', topics: 'API flaws, mobile risks' },
      { id: 10, track: 'deep-dive', title: 'Network Attacks', topics: 'Man-in-the-middle, sniffing, DoS, Wi-Fi' },
      { id: 11, track: 'core', title: 'Malware & Ransomware', topics: 'Types, spread, extortion' },
      { id: 12, track: 'deep-dive', title: 'Privilege Escalation & Lateral Movement', topics: 'From one account to the whole network' },
      { id: 13, track: 'core', title: 'Penetration Testing Process', topics: 'Scope, permission, rules, reporting' },
    ],
  },
  {
    id: 3,
    title: 'Defend',
    modules: [
      { id: 14, track: 'core', title: 'Network & Endpoint Defense', topics: 'Firewalls, segmentation, VPN, EDR, hardening' },
      { id: 15, track: 'core', title: 'Security Operations', topics: 'Logs, SIEM, alert triage, threat intelligence' },
      { id: 16, track: 'core', title: 'Incident Response & Recovery', topics: 'Process, forensics basics, backups' },
      { id: 17, track: 'core', title: 'Vulnerability & Patch Management', topics: 'Prioritisation, disclosure' },
    ],
  },
  {
    id: 4,
    title: 'Build & Govern',
    modules: [
      { id: 18, track: 'deep-dive', title: 'Secure Development', topics: 'Threat modeling, supply chain, SBOM, DevSecOps' },
      { id: 19, track: 'deep-dive', title: 'Cloud & Container Security', topics: 'Shared responsibility, misconfiguration' },
      { id: 20, track: 'core', title: 'Governance, Risk & Compliance', topics: 'NIST CSF 2.0, ISO 27001, BSI, NIS2, GDPR, CRA' },
      { id: 21, track: 'core', title: 'AI Security', topics: 'OWASP lists for LLM and agentic applications' },
      { id: 22, track: 'core', title: 'OT & IoT Security', topics: 'Industrial protocols, zones and conduits, IEC 62443' },
    ],
  },
  {
    id: 5,
    title: 'Finale',
    modules: [{ id: 23, track: 'core', title: 'Capstone: One Complete Incident', topics: 'From the first email to the report for management' }],
  },
]
