import { scanText } from '@promptshield/detectors';

export default defineContentScript({
  matches: ['https://chatgpt.com/*', 'https://chat.openai.com/*'],
  runAt: 'document_idle',
  main() {
    console.log('[PromptShield] ChatGPT content script loaded');

    const findPromptTextarea = (): HTMLElement | null => {
      return (
        document.querySelector<HTMLTextAreaElement>('textarea[data-id]') ??
        document.querySelector<HTMLElement>('div[contenteditable="true"]#prompt-textarea') ??
        document.querySelector<HTMLElement>('div[contenteditable="true"]')
      );
    };

    const attach = (el: HTMLElement) => {
      if (el.dataset.psAttached === '1') return;
      el.dataset.psAttached = '1';
      console.log('[PromptShield] attached to prompt input', el);

      el.addEventListener('input', () => {
        const text =
          el instanceof HTMLTextAreaElement ? el.value : (el.textContent ?? '');
        if (!text.trim()) return;
        const findings = scanText(text);
        if (findings.length > 0) {
          console.warn('[PromptShield] findings:', findings);
        }
      });
    };

    const tick = () => {
      const el = findPromptTextarea();
      if (el) attach(el);
    };

    tick();

    const observer = new MutationObserver(tick);
    observer.observe(document.body, { childList: true, subtree: true });
  },
});
