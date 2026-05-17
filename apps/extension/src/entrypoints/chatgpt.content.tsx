import { redactText, scanText, type Finding } from '@promptshield/detectors';
import { createRoot } from 'react-dom/client';
import {
  isSendButtonEvent,
  observePromptHost,
  readText,
  replaceText,
  type PromptHost,
} from '../content/chatgpt-adapter';
import {
  DEFAULT_MODE,
  flashRedactToast,
  getState,
  requestSendDecision,
  setState,
  type InterventionMode,
} from '../content/store';
import { Widget } from '../content/Widget';
import '../content/widget.css';

export default defineContentScript({
  matches: ['https://chatgpt.com/*', 'https://chat.openai.com/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',

  async main(ctx) {
    console.info('[PromptShield] content script booted on', location.host);

    // ---------- Settings: pull mode + enabled from storage and watch for changes ----------
    const initial = await browser.storage.local.get(['mode', 'enabled']);
    setState({
      mode: ((initial.mode as InterventionMode | undefined) ?? DEFAULT_MODE),
      enabled: typeof initial.enabled === 'boolean' ? initial.enabled : true,
    });

    const onStorageChange = (
      changes: Record<string, { newValue?: unknown; oldValue?: unknown }>,
      area: string,
    ) => {
      if (area !== 'local') return;
      const patch: Parameters<typeof setState>[0] = {};
      if (changes.mode && typeof changes.mode.newValue === 'string') {
        patch.mode = changes.mode.newValue as InterventionMode;
      }
      if (changes.enabled && typeof changes.enabled.newValue === 'boolean') {
        patch.enabled = changes.enabled.newValue;
      }
      if (Object.keys(patch).length > 0) setState(patch);
    };
    browser.storage.onChanged.addListener(onStorageChange);

    // ---------- Mount the floating widget UI inside a shadow root ----------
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

    // ---------- Scan logic ----------
    const runScan = (text: string) => {
      if (!getState().enabled) return;
      const findings = scanText(text);
      setState({
        findings,
        inputLength: text.length,
        status:
          text.trim().length === 0 ? 'idle' : findings.length > 0 ? 'findings' : 'clean',
      });
    };

    // ---------- Send interception ----------
    // `bypassNextSubmit` is set when the user has explicitly confirmed; the
    // very next click/keydown we see is then allowed through unmodified.
    let bypassNextSubmit = false;

    const performRedact = (host: PromptHost, findings: Finding[]) => {
      const text = readText(host.input);
      const redacted = redactText(text, findings);
      replaceText(host.input, redacted);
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
      const text = readText(host.input);
      const findings = scanText(text);
      if (findings.length === 0) return;

      // Stop the original submission immediately so it doesn't race React.
      event.preventDefault();
      event.stopImmediatePropagation();

      const { mode } = getState();

      // --- redact mode: silently redact, then replay the submit. ---
      if (mode === 'redact') {
        performRedact(host, findings);
        bypassNextSubmit = true;
        // Wait one frame so React picks up the input change before replay.
        requestAnimationFrame(() => requestAnimationFrame(replay));
        return;
      }

      // --- warn / block: ask the user. ---
      const decision = await requestSendDecision(findings);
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
      // send-as-is
      bypassNextSubmit = true;
      replay();
    };

    // ---------- Document-level capture listeners ----------
    // Listening on document at capture phase guarantees we fire before
    // ChatGPT's React handlers (which delegate from the React root).
    let lastHost: PromptHost | null = null;

    const replaySend = () => {
      const host = lastHost;
      if (!host) return;
      // Re-fire by clicking the actual send button — gives us the real
      // pointer pipeline that React expects.
      const btn = host.sendButton ?? document.querySelector<HTMLButtonElement>(
        '[data-testid="send-button"]',
      );
      btn?.click();
    };

    const onDocClick = (e: MouseEvent) => {
      if (!isSendButtonEvent(e.target)) return;
      if (!lastHost) return;
      void interceptSend(e, lastHost, replaySend);
    };

    const onDocPointerDown = (e: PointerEvent) => {
      if (!isSendButtonEvent(e.target)) return;
      if (!lastHost) return;
      // For pointerdown we only need to swallow the event — the click event
      // will follow and `onDocClick` handles the actual scan/decision.
      // Stopping pointerdown is critical because some React builds resolve
      // the press there for instant feedback.
      const text = readText(lastHost.input);
      if (scanText(text).length === 0) return;
      if (bypassNextSubmit) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    const onDocKeyDown = (e: KeyboardEvent) => {
      if (!lastHost) return;
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
      // Only intercept Enter while the prompt input is focused.
      if (!lastHost.input.contains(e.target as Node) && e.target !== lastHost.input) return;
      void interceptSend(e, lastHost, () => {
        // Replay the Enter by clicking the button — the same flow that the
        // Enter key would have triggered.
        replaySend();
      });
    };

    document.addEventListener('click', onDocClick, { capture: true });
    document.addEventListener('pointerdown', onDocPointerDown, { capture: true });
    document.addEventListener('keydown', onDocKeyDown, { capture: true });

    // ---------- Per-host wiring: input + paste + MutationObserver ----------
    const detachFns = new Set<() => void>();

    const attach = (host: PromptHost | null) => {
      for (const fn of detachFns) fn();
      detachFns.clear();
      lastHost = host;
      if (!host) {
        setState({ status: 'idle', findings: [], inputLength: 0 });
        return;
      }

      const scanLater = () => {
        // Wait for the editor to flush internal state before reading.
        queueMicrotask(() => runScan(readText(host.input)));
      };

      const onInput = () => scanLater();
      const onPaste = () => {
        // Some editors swallow `input` after paste; force a re-scan a tick later.
        setTimeout(() => runScan(readText(host.input)), 0);
      };

      host.input.addEventListener('input', onInput);
      host.input.addEventListener('paste', onPaste);

      // Hard guarantee: any DOM mutation inside the prompt triggers a scan.
      // This covers paste, drag-drop, IME composition end, undo/redo, etc.
      const mo = new MutationObserver(() => scanLater());
      mo.observe(host.input, { childList: true, subtree: true, characterData: true });

      detachFns.add(() => host.input.removeEventListener('input', onInput));
      detachFns.add(() => host.input.removeEventListener('paste', onPaste));
      detachFns.add(() => mo.disconnect());

      runScan(readText(host.input));
      console.info('[PromptShield] attached to prompt host');
    };

    const stopHostWatcher = observePromptHost(attach);

    ctx.onInvalidated(() => {
      stopHostWatcher();
      for (const fn of detachFns) fn();
      document.removeEventListener('click', onDocClick, { capture: true } as never);
      document.removeEventListener('pointerdown', onDocPointerDown, { capture: true } as never);
      document.removeEventListener('keydown', onDocKeyDown, { capture: true } as never);
      browser.storage.onChanged.removeListener(onStorageChange);
      ui.remove();
    });
  },
});
