import { useEffect, useState } from 'react';

type Mode = 'warn' | 'redact' | 'block';

export function Popup() {
  const [mode, setMode] = useState<Mode>('warn');
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    browser.storage.local.get(['mode', 'enabled']).then((data) => {
      if (data.mode) setMode(data.mode as Mode);
      if (typeof data.enabled === 'boolean') setEnabled(data.enabled);
    });
  }, []);

  const updateMode = async (next: Mode) => {
    setMode(next);
    await browser.storage.local.set({ mode: next });
  };

  const toggleEnabled = async () => {
    const next = !enabled;
    setEnabled(next);
    await browser.storage.local.set({ enabled: next });
  };

  return (
    <div className="popup">
      <header>
        <h1>PromptShield</h1>
        <button type="button" className={enabled ? 'on' : 'off'} onClick={toggleEnabled}>
          {enabled ? 'ON' : 'OFF'}
        </button>
      </header>
      <section>
        <p className="label">Intervention mode</p>
        <div className="mode-group">
          {(['warn', 'redact', 'block'] as const).map((m) => (
            <button
              type="button"
              key={m}
              className={mode === m ? 'active' : ''}
              onClick={() => updateMode(m)}
            >
              {m}
            </button>
          ))}
        </div>
      </section>
      <footer>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            browser.runtime.openOptionsPage();
          }}
        >
          Open settings →
        </a>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            browser.tabs.create({ url: browser.runtime.getURL('/onboarding.html') });
          }}
        >
          Onboarding tour →
        </a>
      </footer>
    </div>
  );
}
