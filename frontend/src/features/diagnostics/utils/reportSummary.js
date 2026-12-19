/**
 * Pure summary and handoff helpers for diagnostic results.
 * No browser or React dependencies so this file is easy to unit-test.
 */

import {
  CORE_HARDWARE_TEST_IDS,
  DIAGNOSTIC_TESTS,
  OVERALL_STATUS,
  TEST_STATUS,
  TROUBLESHOOTING_BASE_ROUTE,
} from '../constants/diagnosticTests.js';

/**
 * Computes counts, overall health rating, and a plain-English summary for a set of test results.
 *
 * Rules:
 * - incomplete: fewer than all expected tests have finished (status pass/fail/error)
 * - healthy: all tests passed
 * - critical: 3+ tests failed, OR 2+ failed tests include core hardware (battery or screen_touch)
 * - needs_attention: 1-2 failed tests, OR any test errored out (could not complete)
 */
export function summarizeResults(resultsById, expectedTests = DIAGNOSTIC_TESTS) {
  const expectedIds = expectedTests.map((t) => t.id);
  const completed = expectedIds
    .map((id) => resultsById?.[id])
    .filter((r) => r && [TEST_STATUS.PASS, TEST_STATUS.FAIL, TEST_STATUS.ERROR].includes(r.status));

  const passedCount = completed.filter((r) => r.status === TEST_STATUS.PASS).length;
  const failedTests = completed.filter((r) => r.status === TEST_STATUS.FAIL);
  const failedCount = failedTests.length;
  const errorCount = completed.filter((r) => r.status === TEST_STATUS.ERROR).length;
  const totalCount = expectedIds.length;
  const isComplete = completed.length === totalCount;

  if (!isComplete) {
    return {
      overallStatus: OVERALL_STATUS.INCOMPLETE,
      isComplete: false,
      totalCount,
      completedCount: completed.length,
      passedCount,
      failedCount,
      errorCount,
      summaryText: `${completed.length} of ${totalCount} checks completed. Run remaining checks to finish.`,
    };
  }

  let overallStatus = OVERALL_STATUS.HEALTHY;
  const hasCoreFailure = failedTests.some((t) => CORE_HARDWARE_TEST_IDS.includes(t.testId));

  if (failedCount >= 3 || (failedCount >= 2 && hasCoreFailure)) {
    overallStatus = OVERALL_STATUS.CRITICAL;
  } else if (failedCount > 0 || errorCount > 0) {
    overallStatus = OVERALL_STATUS.NEEDS_ATTENTION;
  }

  const parts = [`${passedCount} of ${totalCount} checks passed.`];
  if (failedCount > 0) {
    parts.push(`${failedCount} check${failedCount === 1 ? '' : 's'} failed.`);
  }
  if (errorCount > 0) {
    parts.push(`${errorCount} check${errorCount === 1 ? '' : 's'} could not run.`);
  }

  return {
    overallStatus,
    isComplete: true,
    totalCount,
    completedCount: completed.length,
    passedCount,
    failedCount,
    errorCount,
    summaryText: parts.join(' '),
  };
}

/**
 * Builds the ordered array of test results expected by POST /api/diagnostics/reports.
 */
export function buildOrderedTestList(resultsById, expectedTests = DIAGNOSTIC_TESTS) {
  return expectedTests
    .map((test) => resultsById?.[test.id])
    .filter(Boolean);
}

/**
 * Builds the handoff payload passed to onTroubleshoot() from failed test cards or saved reports.
 */
export function buildTroubleshootPayload(testResult, deviceId, reportId = null) {
  return {
    testId: testResult.testId,
    testName: testResult.name,
    deviceId: deviceId ?? null,
    explanation: testResult.explanation || '',
    reportId: reportId ?? null,
  };
}

/**
 * Builds a fallback route URL for the troubleshooting module when no callback prop is provided.
 */
export function buildTroubleshootUrl(testResult, deviceId) {
  const params = new URLSearchParams({
    test: testResult.testId,
    name: testResult.name,
  });
  if (deviceId !== undefined && deviceId !== null && deviceId !== '') {
    params.set('deviceId', String(deviceId));
  }
  return `${TROUBLESHOOTING_BASE_ROUTE}?${params.toString()}`;
}
