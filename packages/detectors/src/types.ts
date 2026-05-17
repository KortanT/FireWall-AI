export type FindingCategory = 'secret' | 'pii' | 'crypto' | 'custom';

export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface Finding {
  /** Stable identifier of the detector that produced this finding. */
  detectorId: string;
  /** High-level category for UI grouping. */
  category: FindingCategory;
  /** Short human-readable type, e.g. "OpenAI API Key", "Email", "IBAN". */
  type: string;
  /** Severity drives default UI styling and policy thresholds. */
  severity: Severity;
  /** The exact matched substring. */
  match: string;
  /** Start offset in the scanned text. */
  start: number;
  /** End offset (exclusive). */
  end: number;
  /** 0–1 confidence; detectors with checksum validation can return 1. */
  confidence: number;
  /** What to replace the match with when in redact mode. */
  redaction: string;
}

export interface Detector {
  id: string;
  category: FindingCategory;
  type: string;
  severity: Severity;
  /**
   * Scan a piece of text and return any findings.
   * Detectors MUST be pure: no I/O, no globals, no network.
   */
  scan: (text: string) => Finding[];
}
