import type { Source } from '../engine/types'

export const sources: Source[] = [
  { id: 'rfc9110', label: 'RFC 9110: HTTP Semantics (IETF, 2022)', url: 'https://www.rfc-editor.org/rfc/rfc9110.html' },
  { id: 'mdn-cookies', label: 'MDN: Using HTTP cookies', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies' },
  { id: 'owasp-html5', label: 'OWASP HTML5 Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html' },
  { id: 'owasp-a01', label: 'OWASP Top 10:2025, A01 Broken Access Control', url: 'https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/' },
  { id: 'owasp-a02', label: 'OWASP Top 10:2025, A02 Security Misconfiguration', url: 'https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/' },
  { id: 'owasp-authz', label: 'OWASP Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
  { id: 'cwe639', label: 'CWE-639: Authorization Bypass Through User-Controlled Key (MITRE)', url: 'https://cwe.mitre.org/data/definitions/639.html' },
  { id: 'gdpr', label: 'GDPR, Regulation (EU) 2016/679, Articles 4(12), 33 and 34', url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj' },
]
