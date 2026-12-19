import { TEST_STATUS } from '../constants/diagnosticTests.js';
import { buildTroubleshootUrl } from '../utils/reportSummary.js';

const STATUS_LABELS = {
  [TEST_STATUS.IDLE]: 'Not Run',
  [TEST_STATUS.RUNNING]: 'Running…',
  [TEST_STATUS.PASS]: 'Pass',
  [TEST_STATUS.FAIL]: 'Fail',
  [TEST_STATUS.ERROR]: 'Error',
};

/**
 * Displays a single diagnostic check with its status, reading, short explanation,
 * run/retry button, and a "Troubleshoot this" handoff action when the test fails.
 */
export default function DiagnosticTestCard({
  test,
  result,
  isRunning,
  disabled,
  deviceId,
  onRun,
  onTroubleshoot,
}) {
  const status = isRunning ? TEST_STATUS.RUNNING : result?.status || TEST_STATUS.IDLE;
  const label = STATUS_LABELS[status] || STATUS_LABELS.idle;
  const isFailed = status === TEST_STATUS.FAIL;
  const isError = status === TEST_STATUS.ERROR;
  const hasCompleted = [TEST_STATUS.PASS, TEST_STATUS.FAIL, TEST_STATUS.ERROR].includes(status);

  const troubleshootHref = isFailed && result ? buildTroubleshootUrl(result, deviceId) : '#';

  function handleTroubleshootClick(event) {
    if (typeof onTroubleshoot === 'function' && result) {
      event.preventDefault();
      onTroubleshoot(result);
    }
  }

  return (
    <article className="sw-diag__card sw-diag__test-card" aria-label={test.name}>
      <div>
        <div className="sw-diag__test-top">
          <h3 className="sw-diag__test-name">{test.name}</h3>
          <span className={`sw-diag__badge sw-diag__badge--${status}`}>{label}</span>
        </div>

        <p className="sw-diag__test-desc">{test.shortDescription}</p>

        {result && status !== TEST_STATUS.RUNNING && (
          <>
            <div className="sw-diag__test-reading">
              {result.value}
              {result.unit && !String(result.value).includes(result.unit) ? ` ${result.unit}` : ''}
            </div>
            <p className="sw-diag__test-explanation">{result.explanation}</p>
          </>
        )}
      </div>

      <div className="sw-diag__test-actions">
        <button
          type="button"
          className={`sw-diag__btn sw-diag__btn--sm ${
            hasCompleted ? 'sw-diag__btn--secondary' : 'sw-diag__btn--primary'
          }`}
          onClick={() => onRun(test.id)}
          disabled={disabled || isRunning}
        >
          {isRunning
            ? 'Running…'
            : test.interactive
            ? hasCompleted
              ? 'Re-test Touch'
              : 'Start Touch Test'
            : isError || isFailed
            ? 'Retry'
            : hasCompleted
            ? 'Re-run'
            : 'Run Test'}
        </button>

        {isFailed && result && (
          <a
            href={troubleshootHref}
            className="sw-diag__btn sw-diag__btn--sm sw-diag__btn--danger-outline"
            onClick={handleTroubleshootClick}
          >
            Troubleshoot this
          </a>
        )}
      </div>
    </article>
  );
}
