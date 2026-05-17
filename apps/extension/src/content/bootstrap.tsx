import {
  allDetectors,
  redactText,
  scanText,
  type Detector,
  type Finding,
} from '@promptshield/detectors';
import { createRoot } from 'react-dom/client';
import type { ContentScriptContext } from 'wxt/utils/content-script-context';
import {
  compileCustomPattern,
  loadSettings,
  resolveEnabledIds,
  type Settings,
} from '../shared/settings';
import type { SiteAdapter } from './adapters/types';
import {
  findSendButtonInEvent,
  observePromptHost,
  readText,
  replaceText,
  type PromptHost,
} from './dom';
import { FindingHighlighter } from './highlight';
import {
  flashRedactToast,
  getState,
  onAllowlistChange,
  requestSendDecision,
  setState,
} from './store';
import { Widget } from './Widget';
import './widget.css';

const BUILT_IN_IDS: readonly string[] = allDetectors.map((d) => d.id);

/**
 * Build the `main()` function for a content script targeting one site.
 * All site-specific behavior is encapsulated in `adapter`.
 */
export function makeContentMain(adapter: SiteAdapter) {
  return async function main(ctx: ContentScriptContext): Promise<void> {
    console.info(`[PromptShield/${adapter.name}] content script booted`);

    // ---------- Settings sync ----------
    let settings: Settings = await loadSettings();
    let enabledIds = resolveEnabledIds(settings, BUILT_IN_IDS);
    let activeDetectors: Detector[] = buildDetectorPool(settings, enabledIds);
    let persistedAllowlist = new Set(settings.allowlist);

    setState({ mode: settings.mode, enabled: settings.enabled });

    const onStorageChange = async (
      _changes: Record<string, { newValue?: unknown }>,
      area: string,
    ) => {
      if (area !== 'local') return;
      settings = await loadSettings();
      enabledIds = resolveEnabledIds(settings, BUILT_IN_IDS);
      activeDetectors = buildDetectorPool(settings, enabledIds);
      persistedAllowlist = new Set(settings.allowlist);
      setState({ mode: settings.mode, enabled: settings.enabled });
      // Re-scan with new settings.
      if (lastScannedText) runScan(lastScannedText);
    };
    browser.storage.onChanged.addListener(onStorageChange);

    // ---------- Widget UI ----------
    const ui = await createShadowRootUi(ctx, {
      name: 'promptshield-widget',
      position: 'inline',
      anchor: 'body',
      isolateEvents: true,
      onMount(container) {
        const root = createRoot(container);
        root.render(<Widget />);
        return root;
      },
      onRemove(root) {
        root?.unmount();
      },
    });
    ui.mount();

    // ---------- Highlighter (inline overlay) ----------
    const highlighter = new FindingHighlighter();

    // ---------- Scan ----------
    let lastScannedText = '';
    const runScan = (text: string) => {
      lastScannedText = text;
      if (!getState().enabled) {
        highlighter.update([]);
        return;
      }
      const all = scanText(text, { detectors: activeDetectors });
      const { allowlist: session } = getState();
      const findings = all.filter(
        (f) => !session.has(f.match) && !persistedAllowlist.has(f.match),
      );
      setState({
        findings,
        inputLength: text.length,
        status:
          text.trim().length === 0 ? 'idle' : findings.length > 0 ? 'findings' : 'clean',
      });
      highlighter.update(findings);
    };

    // Re-scan whenever the user adds something to the allowlist.
    const stopAllowlistWatch = onAllowlistChange(() => {
      if (lastScannedText) runScan(lastScannedText);
    });

    // ---------- Send interception ----------
    let bypassNextSubmit = false;

    const performRedact = (host: PromptHost, findings: Finding[]) => {
      const text = readText(host.input, adapter);
      const redacted = redactText(text, findings);
      replaceText(host.input, redacted, adapter);
      flashRedactToast(findings.length);
    };

    const interceptSend = async (
      event: Event,
      host: PromptHost,
      replay: () => void,
    ): Promise<void> => {
      if (!getState().enabled) return;
      if (bypassNextSubmit) {
        bypassNextSubmit = false;
        return;
      }
      const text = readText(host.input, adapter);
      const findings = scanText(text);
      if (findings.length === 0) return;

      event.preventDefault();
      event.stopImmediatePropagation();

      const { mode } = getState();

      if (mode === 'redact') {
        performRedact(host, findings);
        bypassNextSubmit = true;
        requestAnimationFrame(() => requestAnimationFrame(replay));
        return;
      }

      const decision = await requestSendDecision(findings, text);
      if (decision === 'cancel') {
        setState({ status: 'blocked' });
        return;
      }
      if (decision === 'redact') {
        performRedact(host, findings);
        bypassNextSubmit = true;
        requestAnimationFrame(() => requestAnimationFrame(replay));
        return;
      }
      bypassNextSubmit = true;
      replay();
    };

    let lastHost: PromptHost | null = null;

    const resolveKeyboardSendButton = (): HTMLElement | null => {
      if (!lastHost) return null;
      let btn: HTMLElement | null = lastHost.sendButton;
      if (!btn || (btn as HTMLButtonElement).disabled || !btn.isConnected) {
        for (const sel of adapter.sendButtonSelectors) {
          const candidate = document.querySelector<HTMLButtonElement>(sel);
          if (candidate && !candidate.disabled) {
            btn = candidate;
            break;
          }
        }
      }
      return btn;
    };

    const onDocClick = (e: MouseEvent) => {
      if (!lastHost) return;
      const button = findSendButtonInEvent(e.target, adapter, lastHost);
      if (!button) return;
      void interceptSend(e, lastHost, () => button.click());
    };

    const onDocPointerDown = (e: PointerEvent) => {
      if (!lastHost) return;
      const button = findSendButtonInEvent(e.target, adapter, lastHost);
      if (!button) return;
      const text = readText(lastHost.input, adapter);
      if (scanText(text).length === 0) return;
      if (bypassNextSubmit) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    const onDocKeyDown = (e: KeyboardEvent) => {
      if (!lastHost) return;
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
      if (!lastHost.input.contains(e.target as Node) && e.target !== lastHost.input) return;
      void interceptSend(e, lastHost, () => {
        const btn = resolveKeyboardSendButton();
        btn?.click();
      });
    };

    document.addEventListener('click', onDocClick, { capture: true });
    document.addEventListener('pointerdown', onDocPointerDown, { capture: true });
    document.addEventListener('keydown', onDocKeyDown, { capture: true });

    // ---------- Per-host listeners + MutationObserver ----------
    const detachFns = new Set<() => void>();

    const attach = (host: PromptHost | null) => {
      for (const fn of detachFns) fn();
      detachFns.clear();
      lastHost = host;
      if (!host) {
        highlighter.detach();
        setState({ status: 'idle', findings: [], inputLength: 0 });
        return;
      }
      highlighter.attach(host);

      const scanLater = () => {
        queueMicrotask(() => runScan(readText(host.input, adapter)));
      };

      const onInput = () => scanLater();
      const onPaste = () => setTimeout(() => runScan(readText(host.input, adapter)), 0);

      host.input.addEventListener('input', onInput);
      host.input.addEventListener('paste', onPaste);

      const mo = new MutationObserver(() => scanLater());
      mo.observe(host.input, { childList: true, subtree: true, characterData: true });

      detachFns.add(() => host.input.removeEventListener('input', onInput));
      detachFns.add(() => host.input.removeEventListener('paste', onPaste));
      detachFns.add(() => mo.disconnect());

      runScan(readText(host.input, adapter));
      console.info(`[PromptShield/${adapter.name}] attached to prompt host`);
    };

    const stopHostWatcher = observePromptHost(adapter, attach);

    ctx.onInvalidated(() => {
      stopHostWatcher();
      stopAllowlistWatch();
      for (const fn of detachFns) fn();
      document.removeEventListener('click', onDocClick, { capture: true } as never);
      document.removeEventListener('pointerdown', onDocPointerDown, { capture: true } as never);
      document.removeEventListener('keydown', onDocKeyDown, { capture: true } as never);
      browser.storage.onChanged.removeListener(onStorageChange);
      highlighter.detach();
      ui.remove();
    });
  };
}

/**
 * Build the detector pool that scanText sees: the enabled built-ins plus
 * any custom user patterns that compile successfully.
 */
function buildDetectorPool(
  settings: Settings,
  enabledIds: ReadonlySet<string>,
): Detector[] {
  const pool: Detector[] = allDetectors.filter((d) => enabledIds.has(d.id));
  for (const p of settings.customPatterns) {
    const det = compileCustomPattern(p);
    if (det) pool.push(det);
  }
  return pool;
}
