import type { Detector, Finding } from '../types';

// Notion integration tokens: legacy `secret_` (43 chars) and newer `ntn_`.
const PATTERN = /\b(?:secret_[A-Za-z0-9]{43}|ntn_[A-Za-z0-9]{40,50})\b/g;

export const notionTokenDetector: Detector = {
  id: 'secret.notion-token',
  category: 'secret',
  type: 'Notion Integration Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.notion-token',
        category: 'secret',
        type: 'Notion Integration Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:NOTION_TOKEN]',
      });
    }
    return findings;
  },
};
