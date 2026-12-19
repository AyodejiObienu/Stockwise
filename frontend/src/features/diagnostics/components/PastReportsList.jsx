import { useState } from 'react';
import { OVERALL_STATUS_META, TEST_STATUS } from '../constants/diagnosticTests.js';
import { buildTroubleshootUrl } from '../utils/reportSummary.js';

function formatDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString || 'Unknown date';
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Lists saved diagnostic reports for the selected device with loading, error, empty,
 * expandable per-test details, and "Troubleshoot this" links on any failed test.
 */
export default function PastReportsList({
  device,
  reports,
  loading,
  error,
  onRetry,
  onTroubleshoot,
}) {
  const [expandedId, setExpandedId] = useState(null);

  function toggleReport(reportId) {
    setExpandedId((prev) => (prev === reportId ? null : reportId));
  }

  function handleTroubleshoot(event, testResult, reportId) {
    if (typeof onTroubleshoot === 'function') {
      event.preventDefault();
      onTroubleshoot(testResult, reportId);
    }
  }

  return (
    <section className="sw-diag__section" aria-label="Past diagnostic reports">
      <div className="sw-diag__section-header">
        <h2 className="sw-diag__section-title">
          Past Reports {device ? `— ${device.manufacturer} ${device.model}` : ''}
        </h2>
        {device && !loading && (
          <button
            type="button"
            className="sw-diag__btn sw-diag__btn--secondary sw-diag__btn--sm"
            onClick={onRetry}
          >
            Refresh
          </button>
        )}
      </div>

      {!device && (
        <div className="sw-diag__empty">Select a device to view its saved diagnostic history.</div>
      )}

      {device && loading && (
        <div className="sw-diag__empty">Loading past reports…</div>
      )}

      {device && !loading && error && (
        <div className="sw-diag__alert sw-diag__alert--error" role="alert">
          {error}{' '}
          <button
            type="button"
            className="sw-diag__btn sw-diag__btn--secondary sw-diag__btn--sm"
            onClick={onRetry}
          >
            Retry
          </button>
        </div>
      )}

      {device && !loading && !error && reports.length === 0 && (
        <div className="sw-diag__empty">
          No past diagnostic reports found for {device.manufacturer} {device.model}. Run the checks
          above and save a report to start tracking this device&apos;s health.
        </div>
      )}

      {device && !loading && !error && reports.length > 0 && (
        <div className="sw-diag__reports-list">
          {reports.map((report) => {
            const meta = OVERALL_STATUS_META[report.overallStatus] || OVERALL_STATUS_META.incomplete;
            const isExpanded = expandedId === report.id;

            return (
              <article key={report.id} className="sw-diag__card">
                <div className="sw-diag__report-header">
                  <div>
                    <strong>{report.summaryText || meta.label}</strong>
                    <p className="sw-diag__report-meta">
                      Report <code>{report.id}</code> • {formatDate(report.createdAt)}
                      {report.notes ? ` • Note: ${report.notes}` : ''}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className={`sw-diag__badge sw-diag__badge--${report.overallStatus}`}>
                      {meta.label}
                    </span>
                    <button
                      type="button"
                      className="sw-diag__btn sw-diag__btn--secondary sw-diag__btn--sm"
                      onClick={() => toggleReport(report.id)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? 'Hide Details' : 'View Details'}
                    </button>
                  </div>
                </div>

                {isExpanded && Array.isArray(report.tests) && (
                  <div className="sw-diag__report-details">
                    {report.tests.map((test) => {
                      const failed = test.status === TEST_STATUS.FAIL;
                      return (
                        <div key={`${report.id}-${test.testId}`} className="sw-diag__report-test-row">
                          <div>
                            <strong>{test.name}</strong> ({test.value}
                            {test.unit && !String(test.value).includes(test.unit)
                              ? ` ${test.unit}`
                              : ''}
                            )
                            <div className="sw-diag__test-desc">{test.explanation}</div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span className={`sw-diag__badge sw-diag__badge--${test.status}`}>
                              {test.status}
                            </span>
                            {failed && (
                              <a
                                href={buildTroubleshootUrl(test, report.deviceId)}
                                className="sw-diag__btn sw-diag__btn--danger-outline sw-diag__btn--sm"
                                onClick={(e) => handleTroubleshoot(e, test, report.id)}
                              >
                                Troubleshoot this
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
