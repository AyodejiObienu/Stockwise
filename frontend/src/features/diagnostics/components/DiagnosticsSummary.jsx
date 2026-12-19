import { OVERALL_STATUS_META } from '../constants/diagnosticTests.js';

/**
 * Displays the overall diagnostics report summary (Healthy / Needs Attention / Critical / Incomplete)
 * and lets the technician save the completed report against the selected device.
 */
export default function DiagnosticsSummary({
  summary,
  device,
  notes,
  onNotesChange,
  onSave,
  saving,
  saveError,
  saveSuccess,
}) {
  const meta = OVERALL_STATUS_META[summary.overallStatus] || OVERALL_STATUS_META.incomplete;
  const canSave = Boolean(device) && summary.completedCount > 0 && !saving;

  return (
    <section
      className={`sw-diag__card sw-diag__summary sw-diag__summary--${summary.overallStatus}`}
      aria-label="Diagnostic summary"
    >
      <div className="sw-diag__summary-top">
        <div>
          <h2 className="sw-diag__section-title">Diagnostics Report Summary</h2>
          <p className="sw-diag__test-desc">{summary.summaryText}</p>
        </div>
        <span className={`sw-diag__badge sw-diag__badge--${summary.overallStatus}`}>
          {meta.label}
        </span>
      </div>

      <p className="sw-diag__test-explanation">{meta.description}</p>

      <div className="sw-diag__summary-stats">
        <span>
          <strong>Passed:</strong> {summary.passedCount}
        </span>
        <span>
          <strong>Failed:</strong> {summary.failedCount}
        </span>
        <span>
          <strong>Errors:</strong> {summary.errorCount}
        </span>
        <span>
          <strong>Progress:</strong> {summary.completedCount}/{summary.totalCount}
        </span>
      </div>

      <div className="sw-diag__save-row">
        <div className="sw-diag__field">
          <label className="sw-diag__label" htmlFor="sw-diag-notes">
            Technician Notes (optional)
          </label>
          <input
            id="sw-diag-notes"
            type="text"
            className="sw-diag__select"
            placeholder="e.g. Customer noticed screen flicker after drop"
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            disabled={saving}
          />
        </div>

        <button
          type="button"
          className="sw-diag__btn sw-diag__btn--primary"
          onClick={onSave}
          disabled={!canSave}
        >
          {saving ? 'Saving Report…' : summary.isComplete ? 'Save Report' : 'Save Partial Report'}
        </button>
      </div>

      {!device && (
        <p className="sw-diag__hint">Select a device above before saving this report.</p>
      )}

      {saveError && (
        <div className="sw-diag__alert sw-diag__alert--error" role="alert">
          {saveError}
        </div>
      )}

      {saveSuccess && (
        <div className="sw-diag__alert sw-diag__alert--success" role="status">
          {saveSuccess}
        </div>
      )}
    </section>
  );
}
