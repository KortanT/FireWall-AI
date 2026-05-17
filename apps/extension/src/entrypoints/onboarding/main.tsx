import React from 'react';
import ReactDOM from 'react-dom/client';

function Onboarding() {
  return (
    <main style={{ fontFamily: 'system-ui', padding: 48, maxWidth: 640 }}>
      <h1>Welcome to PromptShield</h1>
      <p>
        Your AI privacy firewall is installed. The full onboarding wizard ships in Week 5 — for now,
        click the extension icon to set your intervention mode.
      </p>
      <p style={{ color: '#666', marginTop: 32 }}>
        Everything runs locally. No data leaves your browser.
      </p>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Onboarding />
  </React.StrictMode>,
);
