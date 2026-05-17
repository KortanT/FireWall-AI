import { allDetectors } from './registry';
import type { Detector, Finding } from './types';

export interface ScanOptions {
  /** Restrict to a subset of detectors (by id). */
  enabledIds?: ReadonlySet<string>;
  /** Override the detector set entirely (escape hatch / testing). */
  detectors?: readonly Detector[];
}

/**
 * Run every (enabled) detector against `text` and return the merged, ordered findings.
 * Pure function — safe to call inside content scripts.
 */
export function scanText(text: string, opts: ScanOptions = {}): Finding[] {
  if (!text) return [];
  const pool = opts.detectors ?? allDetectors;
  const findings: Finding[] = [];
  for (const detector of pool) {
    if (opts.enabledIds && !opts.enabledIds.has(detector.id)) continue;
    findings.push(...detector.scan(text));
  }
  findings.sort((a, b) => a.start - b.start || b.end - a.end);
  return findings;
}

/**
 * Replace every finding's match in `text` with its `redaction` placeholder.
 * Operates right-to-left so offsets remain valid as we splice.
 */
export function redactText(text: string, findings: Finding[]): string {
  if (findings.length === 0) return text;
  const ordered = [...findings].sort((a, b) => b.start - a.start);
  let out = text;
  for (const f of ordered) {
    out = out.slice(0, f.start) + f.redaction + out.slice(f.end);
  }
  return out;
}
