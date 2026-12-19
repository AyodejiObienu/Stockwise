import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getDevices,
  getReportById,
  getReportsByDevice,
  resetMockReports,
  saveReport,
} from '../services/diagnosticsApi.js';

test.beforeEach(() => {
  resetMockReports();
});

test('getDevices returns devices matching the shared StockWise schema', async () => {
  const devices = await getDevices({ useMock: true, latencyMs: 0 });
  assert.ok(devices.length >= 3);
  for (const device of devices) {
    assert.ok('id' in device);
    assert.ok('manufacturer' in device);
    assert.ok('model' in device);
    assert.ok('category' in device);
  }
});

test('getReportsByDevice returns reports newest-first and empty array when none exist', async () => {
  const device1Reports = await getReportsByDevice(1, { useMock: true, latencyMs: 0 });
  assert.equal(device1Reports.length, 1);
  assert.equal(device1Reports[0].deviceId, 1);

  const emptyDeviceReports = await getReportsByDevice(4, { useMock: true, latencyMs: 0 });
  assert.deepEqual(emptyDeviceReports, []);
});

test('getReportsByDevice rejects missing deviceId with 400 error', async () => {
  await assert.rejects(
    () => getReportsByDevice('', { useMock: true, latencyMs: 0 }),
    (err) => err.status === 400
  );
});

test('saveReport persists a report and places it at the top of device history', async () => {
  const created = await saveReport(
    {
      deviceId: 4,
      overallStatus: 'needs_attention',
      summaryText: '4 of 5 checks passed. 1 check failed.',
      passedCount: 4,
      failedCount: 1,
      errorCount: 0,
      notes: 'Replaced charging port.',
      tests: [
        {
          testId: 'battery',
          name: 'Battery Health',
          status: 'fail',
          value: '35%',
          unit: '%',
          explanation: 'Low battery.',
          checkedAt: '2026-12-19T15:00:00.000Z',
        },
      ],
    },
    { useMock: true, latencyMs: 0 }
  );

  assert.ok(created.id);
  assert.ok(created.createdAt);

  const fetched = await getReportById(created.id, { useMock: true, latencyMs: 0 });
  assert.equal(fetched.id, created.id);
  assert.equal(fetched.notes, 'Replaced charging port.');

  const history = await getReportsByDevice(4, { useMock: true, latencyMs: 0 });
  assert.equal(history.length, 1);
  assert.equal(history[0].id, created.id);
});

test('saveReport rejects invalid payload without deviceId or tests', async () => {
  await assert.rejects(
    () => saveReport({ tests: [] }, { useMock: true, latencyMs: 0 }),
    (err) => err.status === 400
  );
  await assert.rejects(
    () => saveReport({ deviceId: 1, tests: [] }, { useMock: true, latencyMs: 0 }),
    (err) => err.status === 400
  );
});

test('getReportById throws 404 error when report does not exist', async () => {
  await assert.rejects(
    () => getReportById('does-not-exist', { useMock: true, latencyMs: 0 }),
    (err) => err.status === 404
  );
});
