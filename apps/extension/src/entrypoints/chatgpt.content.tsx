import { scanText } from '@promptshield/detectors';
import { createRoot } from 'react-dom/client';
import { observePromptHost, readText, type PromptHost } from '../content/chatgpt-adapter';
import { Widget } from '../content/Widget';
import '../content/widget.css';
import { requestSendConfirmation, setState } from '../content/store';

export default defineContentScript({
  matches: ['https://chatgpt.com/*', 'https://chat.openai.com/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',

  async main(ctx) {
    console.info('[PromptShield] content script booted on', location.host);

    // Mount the floating widget UI inside a shadow root (CSS-isolated).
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
    setState({ status: 'idle' });

    // ----- Scan + send interception -----
    const runScan = (text: string) => {
      const findings = scanText(text);
      setState({
        findings,
        inputLength: text.length,
        status:
          text.trim().length === 0 ? 'idle' : findings.length > 0 ? 'findings' : 'clean',
      });
    };

    let bypassNextSubmit = false;

    const interceptSend = async (event: Event, host: PromptHost) => {
      if (bypassNextSubmit) {
        bypassNextSubmit = false;
        return;
      }
      const text = readText(host.input);
      const findings = scanText(text);
      if (findings.length === 0) return;

      event.preventDefault();
      event.stopImmediatePropagation();

      const confirmed = await requestSendConfirmation(findings);
      if (!confirmed) {
        setState({ status: 'blocked' });
        return;
      }

      bypassNextSubmit = true;
      // Always replay through the send button — its click handler is the most
      // reliable path that ChatGPT's React tree wires up.
      const btn =
        host.sendButton ?? document.querySelector<HTMLButtonElement>('[data-testid="send-button"]');
      btn?.click();
    };

    // ----- Attach to the current prompt host; re-attach when ChatGPT swaps it -----
    const detachFns = new Set<() => void>();

    const attach = (host: PromptHost | null) => {
      for (const fn of detachFns) fn();
      detachFns.clear();
      if (!host) {
        setState({ status: 'idle', findings: [], inputLength: 0 });
        return;
      }

      const onInput = () => runScan(readText(host.input));
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          void interceptSend(e, host);
        }
      };
      const onClick = (e: MouseEvent) => {
        void interceptSend(e, host);
      };

      host.input.addEventListener('input', onInput);
      host.input.addEventListener('keydown', onKeyDown, { capture: true });
      host.sendButton?.addEventListener('click', onClick, { capture: true });

      detachFns.add(() => host.input.removeEventListener('input', onInput));
      detachFns.add(() =>
        host.input.removeEventListener('keydown', onKeyDown, { capture: true } as never),
      );
      detachFns.add(() =>
        host.sendButton?.removeEventListener('click', onClick, { capture: true } as never),
      );

      runScan(readText(host.input));
      console.info('[PromptShield] attached to prompt host', host);
    };

    const stop = observePromptHost(attach);

    ctx.onInvalidated(() => {
      stop();
      for (const fn of detachFns) fn();
      ui.remove();
    });
  },
});
