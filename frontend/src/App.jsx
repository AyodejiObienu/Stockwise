import { useState } from 'react';
import { DiagnosticsPage, buildTroubleshootUrl } from './features/diagnostics';

// Temporary standalone dev shell for feature/diagnostics.
// When merging into develop, mount <DiagnosticsPage onTroubleshoot={...} /> in the shared router.
export default function App() {
  const [lastHandoff, setLastHandoff] = useState(null);

  function handleTroubleshoot(payload) {
    setLastHandoff(payload);
  }

  return (
    <div>
      {lastHandoff && (
        <div
          role="status"
          style={{
            maxWidth: 960,
            margin: '1rem auto 0',
            padding: '0.75rem 1rem',
            borderRadius: 8,
            background: '#eff6ff',
            border: '1px solid #93c5fd',
            color: '#1e3a8a',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            fontSize: '0.9rem',
          }}
        >
          <span>
            <strong>Troubleshooting handoff (dev shell preview):</strong>{' '}
            <code>
              {buildTroubleshootUrl(
                { testId: lastHandoff.testId, name: lastHandoff.testName },
                lastHandoff.deviceId
              )}
            </code>
          </span>
          <button
            type="button"
            onClick={() => setLastHandoff(null)}
            style={{
              background: 'transparent',
              border: '1px solid #93c5fd',
              borderRadius: 6,
              padding: '0.2rem 0.55rem',
              cursor: 'pointer',
              color: '#1e3a8a',
              fontWeight: 600,
            }}
          >
            Dismiss
          </button>
        </div>
      )}
      <DiagnosticsPage onTroubleshoot={handleTroubleshoot} />
    </div>
  );
}
