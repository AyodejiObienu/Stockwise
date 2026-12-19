import { useCallback, useEffect, useMemo, useState } from 'react';
import { DIAGNOSTIC_TESTS, TEST_STATUS } from '../constants/diagnosticTests.js';
import {
  API_CONFIG,
  getDevices,
  getReportsByDevice,
  saveReport,
} from '../services/diagnosticsApi.js';
import {
  buildOrderedTestList,
  buildTroubleshootPayload,
  summarizeResults,
} from '../utils/reportSummary.js';
import { buildScreenTouchResult, runDiagnosticCheck } from '../utils/runDiagnosticChecks.js';
import DeviceSelector from '../components/DeviceSelector.jsx';
import DiagnosticTestCard from '../components/DiagnosticTestCard.jsx';
import DiagnosticsSummary from '../components/DiagnosticsSummary.jsx';
import PastReportsList from '../components/PastReportsList.jsx';
import ScreenTouchTestModal from '../components/ScreenTouchTestModal.jsx';
import '../diagnostics.css';

/**
 * Main Diagnostics screen for StockWise.
 *
 * Integration props (all optional so the module runs standalone with mock data):
 * - selectedDevice: { id, manufacturer, model, category } from device-discovery
 * - devices: preloaded array of devices from device-discovery
 * - onSelectDevice: (device) => void
 * - onTroubleshoot: (payload) => void — handoff hook for troubleshooting module
 */
export default function DiagnosticsPage({
  selectedDevice: externalDevice = null,
  devices: externalDevices = null,
  onSelectDevice,
  onTroubleshoot,
}) {
  const [devices, setDevices] = useState(() => externalDevices || []);
  const [devicesLoading, setDevicesLoading] = useState(!externalDevices);
  const [devicesError, setDevicesError] = useState('');

  const [selectedDeviceId, setSelectedDeviceId] = useState(() =>
    externalDevice ? String(externalDevice.id) : ''
  );

  const [resultsById, setResultsById] = useState({});
  const [runningIds, setRunningIds] = useState(() => new Set());
  const [runningAll, setRunningAll] = useState(false);
  const [showTouchModal, setShowTouchModal] = useState(false);

  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [lastSavedReportId, setLastSavedReportId] = useState(null);

  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState('');

  const [offlineWarning, setOfflineWarning] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );

  // Listen for browser online/offline transitions so technicians see network drops immediately.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleOnline = () => setOfflineWarning(false);
    const handleOffline = () => setOfflineWarning(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Keep local selection synced if parent device-discovery passes a new device.
  useEffect(() => {
    if (externalDevice?.id !== undefined && externalDevice?.id !== null) {
      setSelectedDeviceId(String(externalDevice.id));
    }
  }, [externalDevice]);

  useEffect(() => {
    if (Array.isArray(externalDevices)) {
      setDevices(externalDevices);
      setDevicesLoading(false);
    }
  }, [externalDevices]);

  const loadDevices = useCallback(async () => {
    if (Array.isArray(externalDevices)) return;
    setDevicesLoading(true);
    setDevicesError('');
    try {
      const list = await getDevices();
      setDevices(list);
      // Preselect the first device when none is chosen yet so the flow is ready right away.
      setSelectedDeviceId((prev) => (prev || (list[0] ? String(list[0].id) : '')));
    } catch (err) {
      setDevicesError(err?.message || 'Could not load devices.');
    } finally {
      setDevicesLoading(false);
    }
  }, [externalDevices]);

  useEffect(() => {
    loadDevices();
  }, [loadDevices]);

  const activeDevice = useMemo(() => {
    if (externalDevice && String(externalDevice.id) === String(selectedDeviceId)) {
      return externalDevice;
    }
    return devices.find((d) => String(d.id) === String(selectedDeviceId)) || null;
  }, [devices, externalDevice, selectedDeviceId]);

  const loadReports = useCallback(async (deviceId) => {
    if (!deviceId) {
      setReports([]);
      setReportsError('');
      return;
    }
    setReportsLoading(true);
    setReportsError('');
    try {
      const list = await getReportsByDevice(deviceId);
      setReports(list);
    } catch (err) {
      setReportsError(err?.message || 'Could not load past reports for this device.');
    } finally {
      setReportsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports(selectedDeviceId);
    // Reset current run state when switching devices so results never leak across phones.
    setResultsById({});
    setNotes('');
    setSaveError('');
    setSaveSuccess('');
    setLastSavedReportId(null);
  }, [selectedDeviceId, loadReports]);

  const summary = useMemo(() => summarizeResults(resultsById), [resultsById]);

  function handleDeviceChange(nextId) {
    setSelectedDeviceId(nextId);
    if (typeof onSelectDevice === 'function') {
      const found = devices.find((d) => String(d.id) === String(nextId)) || null;
      onSelectDevice(found);
    }
  }

  function setTestRunning(testId, isRunning) {
    setRunningIds((prev) => {
      const next = new Set(prev);
      if (isRunning) next.add(testId);
      else next.delete(testId);
      return next;
    });
  }

  const runSingleTest = useCallback(
    async (testId) => {
      if (testId === 'screen_touch') {
        setShowTouchModal(true);
        return;
      }

      setSaveSuccess('');
      setSaveError('');
      setTestRunning(testId, true);

      try {
        const result = await runDiagnosticCheck(testId, { deviceId: selectedDeviceId });
        setResultsById((prev) => ({ ...prev, [testId]: result }));
      } catch (err) {
        const meta = DIAGNOSTIC_TESTS.find((t) => t.id === testId);
        setResultsById((prev) => ({
          ...prev,
          [testId]: {
            testId,
            name: meta?.name || testId,
            status: TEST_STATUS.ERROR,
            value: 'Error',
            unit: '',
            explanation: err?.message || 'Test failed unexpectedly. Please retry.',
            checkedAt: new Date().toISOString(),
          },
        }));
      } finally {
        setTestRunning(testId, false);
      }
    },
    [selectedDeviceId]
  );

  async function handleRunAllAutomatic() {
    setRunningAll(true);
    setSaveSuccess('');
    setSaveError('');

    const autoTests = DIAGNOSTIC_TESTS.filter((t) => !t.interactive);
    for (const test of autoTests) {
      await runSingleTest(test.id);
    }

    setRunningAll(false);
    // Prompt technician to finish the interactive screen touch test right after auto checks.
    if (!resultsById.screen_touch) {
      setShowTouchModal(true);
    }
  }

  function handleTouchComplete(touchedCount, totalCount) {
    setShowTouchModal(false);
    const result = buildScreenTouchResult(touchedCount, totalCount);
    setResultsById((prev) => ({ ...prev, screen_touch: result }));
  }

  function handleResetRun() {
    setResultsById({});
    setNotes('');
    setSaveError('');
    setSaveSuccess('');
    setLastSavedReportId(null);
  }

  async function handleSaveReport() {
    if (!activeDevice) {
      setSaveError('Please select a device before saving a report.');
      return;
    }

    const orderedTests = buildOrderedTestList(resultsById);
    if (orderedTests.length === 0) {
      setSaveError('Run at least one diagnostic test before saving a report.');
      return;
    }

    setSaving(true);
    setSaveError('');
    setSaveSuccess('');

    try {
      const payload = {
        deviceId: activeDevice.id,
        overallStatus: summary.overallStatus,
        summaryText: summary.summaryText,
        passedCount: summary.passedCount,
        failedCount: summary.failedCount,
        errorCount: summary.errorCount,
        notes: notes.trim(),
        tests: orderedTests,
      };

      const saved = await saveReport(payload);
      setLastSavedReportId(saved.id);
      setSaveSuccess(`Saved report ${saved.id} for ${activeDevice.manufacturer} ${activeDevice.model}.`);
      setReports((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
    } catch (err) {
      setSaveError(err?.message || 'Could not save report. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleTroubleshoot(testResult, reportId = lastSavedReportId) {
    if (typeof onTroubleshoot === 'function') {
      onTroubleshoot(buildTroubleshootPayload(testResult, activeDevice?.id ?? selectedDeviceId, reportId));
    }
  }

  return (
    <div className="sw-diag">
      <header className="sw-diag__header">
        <div>
          <h1 className="sw-diag__title">Device Diagnostics</h1>
          <p className="sw-diag__subtitle">
            Run phone health checks, review clear pass/fail results, and save reports per device.
          </p>
        </div>
        <span className="sw-diag__mode-tag">
          {API_CONFIG.useMock ? 'Mock API Active' : 'Live API Connected'}
        </span>
      </header>

      {offlineWarning && (
        <div className="sw-diag__alert sw-diag__alert--error" role="alert">
          You appear to be offline. The Network Check will report offline, and live server requests
          will fail until connectivity returns.
        </div>
      )}

      <DeviceSelector
        devices={devices}
        selectedDeviceId={selectedDeviceId}
        onChange={handleDeviceChange}
        loading={devicesLoading}
        error={devicesError}
        onRetry={loadDevices}
        usingExternalDevice={Boolean(externalDevice)}
      />

      <section className="sw-diag__section" aria-label="Diagnostic tests">
        <div className="sw-diag__section-header">
          <h2 className="sw-diag__section-title">Health Checks</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button
              type="button"
              className="sw-diag__btn sw-diag__btn--primary sw-diag__btn--sm"
              onClick={handleRunAllAutomatic}
              disabled={!activeDevice || runningAll}
            >
              {runningAll ? 'Running Checks…' : 'Run All Checks'}
            </button>
            <button
              type="button"
              className="sw-diag__btn sw-diag__btn--secondary sw-diag__btn--sm"
              onClick={handleResetRun}
              disabled={runningAll || Object.keys(resultsById).length === 0}
            >
              Clear Results
            </button>
          </div>
        </div>

        <div className="sw-diag__tests-grid">
          {DIAGNOSTIC_TESTS.map((test) => (
            <DiagnosticTestCard
              key={test.id}
              test={test}
              result={resultsById[test.id]}
              isRunning={runningIds.has(test.id)}
              disabled={!activeDevice || runningAll}
              deviceId={activeDevice?.id ?? selectedDeviceId}
              onRun={runSingleTest}
              onTroubleshoot={typeof onTroubleshoot === 'function' ? handleTroubleshoot : undefined}
            />
          ))}
        </div>
      </section>

      <div className="sw-diag__section">
        <DiagnosticsSummary
          summary={summary}
          device={activeDevice}
          notes={notes}
          onNotesChange={setNotes}
          onSave={handleSaveReport}
          saving={saving}
          saveError={saveError}
          saveSuccess={saveSuccess}
        />
      </div>

      <PastReportsList
        device={activeDevice}
        reports={reports}
        loading={reportsLoading}
        error={reportsError}
        onRetry={() => loadReports(selectedDeviceId)}
        onTroubleshoot={typeof onTroubleshoot === 'function' ? handleTroubleshoot : undefined}
      />

      {showTouchModal && (
        <ScreenTouchTestModal
          onComplete={handleTouchComplete}
          onCancel={() => setShowTouchModal(false)}
        />
      )}
    </div>
  );
}
