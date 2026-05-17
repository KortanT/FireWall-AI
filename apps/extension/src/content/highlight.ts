import type { Finding } from '@promptshield/detectors';
import type { PromptHost } from './dom';

/**
 * Draws per-finding underlines over a contenteditable prompt and a red glow
 * around textareas. All rendering happens in `position: fixed` <div>s mounted
 * directly on `document.body` with inline styles — no shadow root, no CSS file.
 * This avoids stylesheet conflicts with the host page.
 *
 * Position updates are batched into a single rAF.
 */
export class FindingHighlighter {
  private overlay: HTMLDivElement | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private rafHandle = 0;
  private findings: Finding[] = [];
  private host: PromptHost | null = null;

  attach(host: PromptHost): void {
    this.detach();
    this.host = host;

    const overlay = document.createElement('div');
    overlay.dataset.promptshieldOverlay = '';
    Object.assign(overlay.style, {
      position: 'fixed',
      inset: '0',
      pointerEvents: 'none',
      zIndex: '2147483646',
    } satisfies Partial<CSSStyleDeclaration>);
    document.body.appendChild(overlay);
    this.overlay = overlay;

    window.addEventListener('scroll', this.schedule, { capture: true, passive: true });
    window.addEventListener('resize', this.schedule);
    this.resizeObserver = new ResizeObserver(this.schedule);
    this.resizeObserver.observe(host.input);
  }

  detach(): void {
    if (this.rafHandle) {
      cancelAnimationFrame(this.rafHandle);
      this.rafHandle = 0;
    }
    window.removeEventListener('scroll', this.schedule, { capture: true } as never);
    window.removeEventListener('resize', this.schedule);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.overlay?.remove();
    this.overlay = null;
    this.host = null;
    this.findings = [];
  }

  update(findings: Finding[]): void {
    this.findings = findings;
    this.schedule();
  }

  private schedule = (): void => {
    if (this.rafHandle) return;
    this.rafHandle = requestAnimationFrame(() => {
      this.rafHandle = 0;
      this.render();
    });
  };

  private render(): void {
    const overlay = this.overlay;
    const host = this.host;
    if (!overlay || !host) return;

    overlay.replaceChildren();

    if (this.findings.length === 0) return;

    if (host.input instanceof HTMLTextAreaElement) {
      overlay.appendChild(this.buildGlow(host.input));
      return;
    }

    // Contenteditable: draw an underline rect per ClientRect of each finding.
    const seenStart = new Map<string, number>();
    for (const f of this.findings) {
      const range = findingToRange(host.input, f, seenStart);
      if (!range) continue;
      for (const rect of range.getClientRects()) {
        if (rect.width === 0 || rect.height === 0) continue;
        overlay.appendChild(buildUnderline(rect, severityColor(f.severity)));
      }
    }
  }

  private buildGlow(input: HTMLElement): HTMLDivElement {
    const r = input.getBoundingClientRect();
    const div = document.createElement('div');
    Object.assign(div.style, {
      position: 'fixed',
      top: `${r.top - 3}px`,
      left: `${r.left - 3}px`,
      width: `${r.width + 6}px`,
      height: `${r.height + 6}px`,
      borderRadius: '14px',
      boxShadow: '0 0 0 2px rgba(255, 93, 93, 0.55), 0 0 22px rgba(255, 93, 93, 0.35)',
      pointerEvents: 'none',
      transition: 'all 0.12s ease-out',
    } satisfies Partial<CSSStyleDeclaration>);
    return div;
  }
}

function severityColor(severity: Finding['severity']): string {
  switch (severity) {
    case 'critical':
    case 'high':
      return '#ff5d5d';
    case 'medium':
      return '#f0b400';
    case 'low':
      return '#4f8cff';
  }
}

function buildUnderline(rect: DOMRect, color: string): HTMLDivElement {
  const div = document.createElement('div');
  Object.assign(div.style, {
    position: 'fixed',
    top: `${rect.bottom - 3}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    height: '3px',
    background: color,
    borderRadius: '2px',
    pointerEvents: 'none',
    opacity: '0.9',
    boxShadow: `0 0 6px ${color}66`,
  } satisfies Partial<CSSStyleDeclaration>);
  return div;
}

/**
 * Map a Finding's character offsets onto a DOM Range inside the host element.
 *
 * Findings carry offsets computed against `innerText`, which can include `\n`
 * inserted by browsers at block boundaries. The DOM, however, doesn't have
 * those characters as real text — so we re-locate each finding by searching
 * for its `match` string inside `textContent`. `seenStart` lets us skip past
 * earlier occurrences when the same value appears multiple times.
 */
function findingToRange(
  root: HTMLElement,
  finding: Finding,
  seenStart: Map<string, number>,
): Range | null {
  const text = root.textContent ?? '';
  const after = seenStart.get(finding.match) ?? 0;
  const idx = text.indexOf(finding.match, after);
  if (idx < 0) return null;
  seenStart.set(finding.match, idx + finding.match.length);

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let pos = 0;
  let startNode: Text | null = null;
  let startOffset = 0;
  let endNode: Text | null = null;
  let endOffset = 0;

  const stop = idx + finding.match.length;

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    const len = text.data.length;
    if (!startNode && pos + len > idx) {
      startNode = text;
      startOffset = idx - pos;
    }
    if (startNode && pos + len >= stop) {
      endNode = text;
      endOffset = stop - pos;
      break;
    }
    pos += len;
  }

  if (!startNode || !endNode) return null;
  try {
    const range = document.createRange();
    range.setStart(startNode, startOffset);
    range.setEnd(endNode, endOffset);
    return range;
  } catch {
    return null;
  }
}
