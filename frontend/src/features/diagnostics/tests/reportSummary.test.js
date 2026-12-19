import assert from 'node:assert/strict';
import test from 'node:test';
import { OVERALL_STATUS, TEST_STATUS } from '../constants/diagnosticTests.js';
import {
  buildOrderedTestList,
  buildTroubleshootPayload,
  buildTroubleshootUrl,
  summarizeResults,
} from '../utils/reportSummary.js';
import { buildScreenTouchResult } from '../utils/runDiagnosticChecks.js';

function makeResult(testId, name, status, explanation = 'ok') {
  return {
    testId,
    name,
    status,
    value: status === TEST_STATUS.PASS ? 'OK' : 'Issue',
    unit: '',
    explanation,
    checkedAt: '2026-12-19T12:00:00.000Z',
  };
}

function allPassingResults() {
  return {
    battery: makeResult('battery', 'Battery Health', TEST_STATUS.PASS),
    storage: makeResult('storage', 'Storage Usage', TEST_STATUS.PASS),
    screen_touch: makeResult('screen_touch', 'Screen Touch Test', TEST_STATUS.PASS),
    speaker_mic: makeResult('speaker_mic', 'Speaker & Mic Test', TEST_STATUS.PASS),
    network: makeResult('network', 'Network Check', TEST_STATUS.PASS),
  };
}

test('summarizeResults returns incomplete when not all checks have finished', () => {
  const partial = {
    battery: makeResult('battery', 'Battery Health', TEST_STATUS.PASS),
    storage: makeResult('storage', 'Storage Usage', TEST_STATUS.FAIL),
  };
  const summary = summarizeResults(partial);
  assert.equal(summary.overallStatus, OVERALL_STATUS.INCOMPLETE);
  assert.equal(summary.isComplete, false);
  assert.equal(summary.completedCount, 2);
  assert.equal(summary.passedCount, 1);
  assert.equal(summary.failedCount, 1);
});

test('summarizeResults returns healthy when all 5 checks pass', () => {
  const summary = summarizeResults(allPassingResults());
  assert.equal(summary.overallStatus, OVERALL_STATUS.HEALTHY);
  assert.equal(summary.isComplete, true);
  assert.equal(summary.passedCount, 5);
  assert.equal(summary.failedCount, 0);
  assert.equal(summary.errorCount, 0);
});

test('summarizeResults returns needs_attention for a single failure or error', () => {
  const oneFail = allPassingResults();
  oneFail.network = makeResult('network', 'Network Check', TEST_STATUS.FAIL);
  assert.equal(summarizeResults(oneFail).overallStatus, OVERALL_STATUS.NEEDS_ATTENTION);

  const oneError = allPassingResults();
  oneError.speaker_mic = makeResult('speaker_mic', 'Speaker & Mic Test', TEST_STATUS.ERROR);
  const errorSummary = summarizeResults(oneError);
  assert.equal(errorSummary.overallStatus, OVERALL_STATUS.NEEDS_ATTENTION);
  assert.equal(errorSummary.errorCount, 1);
});

test('summarizeResults returns critical for 2+ failures including core hardware', () => {
  const results = allPassingResults();
  results.battery = makeResult('battery', 'Battery Health', TEST_STATUS.FAIL);
  results.network = makeResult('network', 'Network Check', TEST_STATUS.FAIL);
  assert.equal(summarizeResults(results).overallStatus, OVERALL_STATUS.CRITICAL);
});

test('summarizeResults returns critical for 3+ non-core failures', () => {
  const results = allPassingResults();
  results.storage = makeResult('storage', 'Storage Usage', TEST_STATUS.FAIL);
  results.speaker_mic = makeResult('speaker_mic', 'Speaker & Mic Test', TEST_STATUS.FAIL);
  results.network = makeResult('network', 'Network Check', TEST_STATUS.FAIL);
  assert.equal(summarizeResults(results).overallStatus, OVERALL_STATUS.CRITICAL);
});

test('buildScreenTouchResult passes only when all 9 touch zones respond', () => {
  assert.equal(buildScreenTouchResult(9, 9).status, TEST_STATUS.PASS);
  const failed = buildScreenTouchResult(7, 9);
  assert.equal(failed.status, TEST_STATUS.FAIL);
  assert.equal(failed.value, '7/9');
});

test('buildOrderedTestList preserves canonical test order', () => {
  const ordered = buildOrderedTestList(allPassingResults());
  assert.deepEqual(
    ordered.map((r) => r.testId),
    ['battery', 'storage', 'screen_touch', 'speaker_mic', 'network']
  );
});

test('buildTroubleshootUrl and payload encode test details cleanly', () => {
  const failed = makeResult(
    'speaker_mic',
    'Speaker & Mic Test',
    TEST_STATUS.FAIL,
    'No mic input detected.'
  );

  const url = buildTroubleshootUrl(failed, 3);
  assert.ok(url.startsWith('/troubleshooting?'));
  assert.ok(url.includes('test=speaker_mic'));
  assert.ok(url.includes('deviceId=3'));

  const payload = buildTroubleshootPayload(failed, 3, 'rep-1003');
  assert.deepEqual(payload, {
    testId: 'speaker_mic',
    testName: 'Speaker & Mic Test',
    deviceId: 3,
    explanation: 'No mic input detected.',
    reportId: 'rep-1003',
  });
});
