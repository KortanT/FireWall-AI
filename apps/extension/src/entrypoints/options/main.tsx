import React from 'react';
import ReactDOM from 'react-dom/client';

function Options() {
  return (
    <main style={{ fontFamily: 'system-ui', padding: 32, maxWidth: 720 }}>
      <h1>PromptShield Settings</h1>
      <p style={{ color: '#666' }}>
        Full settings UI is coming in Week 5. For now use the popup to change intervention mode.
      </p>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Options />
  </React.StrictMode>,
);
