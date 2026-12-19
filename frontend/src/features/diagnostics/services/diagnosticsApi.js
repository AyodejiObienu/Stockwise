/**
 * Diagnostics API service layer.
 *
 * All HTTP communication for diagnostics lives here so components never hardcode URLs
 * or fetch calls. Once feature/backend-api ships the real Spring Boot endpoints, set:
 *   VITE_API_BASE_URL=http://localhost:8080
 *   VITE_USE_MOCK_DIAGNOSTICS_API=false
 *
 * See API_CONTRACT.md in this folder for full endpoint and JSON specifications.
 */

import { MOCK_DEVICES, MOCK_INITIAL_REPORTS } from './diagnosticsMockData.js';

const STORAGE_KEY = 'stockwise_diagnostics_mock_reports_v1';
const MOCK_LATENCY_MS = 180;

function readEnv(key) {
  // Guarded so unit tests running directly in Node don't crash on import.meta.env.
  try {
    return import.meta.env?.[key];
  } catch {
    return undefined;
  }
}

export const API_CONFIG = {
  baseUrl: (readEnv('VITE_API_BASE_URL') || '').replace(/\/$/, ''),
  useMock: readEnv('VITE_USE_MOCK_DIAGNOSTICS_API') !== 'false',
};

let memoryReports = null;
let mockSequence = 1004;

function canUseLocalStorage() {
  return typeof window !== 'undefined' && Boolean(window.localStorage);
}

function loadMockReports() {
  if (memoryReports !== null) {
    return memoryReports;
  }

  if (canUseLocalStorage()) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          memoryReports = parsed;
          return memoryReports;
        }
      }
    } catch {
      // Corrupted storage falls back cleanly to initial seed data.
    }
  }

  memoryReports = structuredClone(MOCK_INITIAL_REPORTS);
  return memoryReports;
}

function persistMockReports(reports) {
  memoryReports = reports;
  if (canUseLocalStorage()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch {
      // Ignore quota/privacy errors; in-memory state still works for this session.
    }
  }
}

function delay(ms) {
  if (!ms) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildApiError(message, status = 500) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function requestJson(path, options = {}) {
  const url = `${API_CONFIG.baseUrl}${path}`;
  let response;

  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw buildApiError(
      'Unable to reach the StockWise server. Check your network connection and try again.',
      0
    );
  }

  let payload = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const message = payload?.message || payload?.error || `Request failed with status ${response.status}.`;
    throw buildApiError(message, response.status);
  }

  return payload;
}

function sortReportsNewestFirst(reports) {
  return [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function validateReportPayload(report) {
  if (!report || report.deviceId === undefined || report.deviceId === null || report.deviceId === '') {
    throw buildApiError('A valid deviceId is required to save a diagnostic report.', 400);
  }
  if (!Array.isArray(report.tests) || report.tests.length === 0) {
    throw buildApiError('At least one diagnostic test result is required to save a report.', 400);
  }
}

/**
 * Fetches available devices for the placeholder selector until device-discovery lands.
 * Assumed endpoint: GET /api/devices
 */
export async function getDevices({ useMock = API_CONFIG.useMock, latencyMs = MOCK_LATENCY_MS } = {}) {
  if (useMock) {
    await delay(latencyMs);
    return structuredClone(MOCK_DEVICES);
  }
  return requestJson('/api/devices');
}

/**
 * Fetches all past diagnostic reports for a specific device, sorted newest first.
 * Assumed endpoint: GET /api/devices/{id}/diagnostics/reports
 */
export async function getReportsByDevice(
  deviceId,
  { useMock = API_CONFIG.useMock, latencyMs = MOCK_LATENCY_MS } = {}
) {
  if (deviceId === undefined || deviceId === null || deviceId === '') {
    throw buildApiError('Please select a device before loading diagnostic history.', 400);
  }

  if (useMock) {
    await delay(latencyMs);
    const reports = loadMockReports();
    const filtered = reports.filter((item) => String(item.deviceId) === String(deviceId));
    return structuredClone(sortReportsNewestFirst(filtered));
  }

  const data = await requestJson(`/api/devices/${encodeURIComponent(deviceId)}/diagnostics/reports`);
  return Array.isArray(data) ? sortReportsNewestFirst(data) : [];
}

/**
 * Fetches a single diagnostic report by ID.
 * Assumed endpoint: GET /api/diagnostics/reports/{reportId}
 */
export async function getReportById(
  reportId,
  { useMock = API_CONFIG.useMock, latencyMs = MOCK_LATENCY_MS } = {}
) {
  if (!reportId) {
    throw buildApiError('Report ID is required.', 400);
  }

  if (useMock) {
    await delay(latencyMs);
    const found = loadMockReports().find((item) => String(item.id) === String(reportId));
    if (!found) {
      throw buildApiError(`Diagnostic report "${reportId}" was not found.`, 404);
    }
    return structuredClone(found);
  }

  return requestJson(`/api/diagnostics/reports/${encodeURIComponent(reportId)}`);
}

/**
 * Saves a diagnostic report against a device ID.
 * Assumed endpoint: POST /api/diagnostics/reports
 */
export async function saveReport(
  reportPayload,
  { useMock = API_CONFIG.useMock, latencyMs = MOCK_LATENCY_MS } = {}
) {
  validateReportPayload(reportPayload);

  if (useMock) {
    await delay(latencyMs);
    const reports = loadMockReports();
    const saved = {
      ...structuredClone(reportPayload),
      id: `rep-${mockSequence++}`,
      createdAt: new Date().toISOString(),
    };
    persistMockReports([saved, ...reports]);
    return structuredClone(saved);
  }

  return requestJson('/api/diagnostics/reports', {
    method: 'POST',
    body: JSON.stringify(reportPayload),
  });
}

/**
 * Helper for unit tests to reset the in-memory/localStorage mock store back to seed data.
 */
export function resetMockReports() {
  memoryReports = structuredClone(MOCK_INITIAL_REPORTS);
  mockSequence = 1004;
  if (canUseLocalStorage()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage cleanup errors.
    }
  }
}
