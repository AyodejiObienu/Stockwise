# StockWise Diagnostics Module — Assumed API & Integration Contract

> **Status:** Draft / Assumed Contract (waiting for confirmation from `feature/backend-api`)
> **Owner:** Obienu Baubajisos Ayodeji (`feature/diagnostics`)
> **Backend Implementation Owner:** Aigbedion John Osasenaga (`feature/backend-api`)

Until `feature/backend-api` provides these endpoints, `services/diagnosticsApi.js` uses mock data backed by in-memory state + `localStorage` persistence so the diagnostics module runs end-to-end without errors.

To switch from mock data to the real Spring Boot API:

1. Set `VITE_API_BASE_URL` (e.g. `http://localhost:8080`) in the frontend environment.
2. Set `VITE_USE_MOCK_DIAGNOSTICS_API=false` (or flip `USE_MOCK_API` in `services/diagnosticsApi.js`).

---

## 1. Shared Data Models

### Device (aligned with `ai_use_guidelines.md` Section 8)

```json
{
  "id": 1,
  "manufacturer": "Samsung",
  "model": "Galaxy A15",
  "category": "Smartphone"
}
```

### Diagnostic Test Result

```json
{
  "testId": "battery",
  "name": "Battery Health",
  "status": "pass",
  "value": "88%",
  "unit": "%",
  "explanation": "Battery charge/health level is good for daily use.",
  "checkedAt": "2026-12-19T14:22:10.000Z"
}
```

Allowed `testId` values:

| `testId` | `name` |
| --- | --- |
| `battery` | Battery Health |
| `storage` | Storage Usage |
| `screen_touch` | Screen Touch Test |
| `speaker_mic` | Speaker & Mic Test |
| `network` | Network Check |

Allowed per-test `status` values: `pass` | `fail` | `error`

- `pass`: check completed and met the healthy threshold.
- `fail`: check completed and detected a problem (exposes **Troubleshoot this** action).
- `error`: check could not finish (e.g. unsupported API, permission denied, network error) — offers **Retry** instead of presenting a fake pass.

### Diagnostic Report

```json
{
  "id": "rep-101",
  "deviceId": 1,
  "overallStatus": "needs_attention",
  "summaryText": "4 of 5 checks passed. 1 check needs attention.",
  "passedCount": 4,
  "failedCount": 1,
  "errorCount": 0,
  "notes": "Customer reported quick battery drain on standby.",
  "createdAt": "2026-12-19T14:22:15.000Z",
  "tests": [
    {
      "testId": "battery",
      "name": "Battery Health",
      "status": "fail",
      "value": "42%",
      "unit": "%",
      "explanation": "Battery charge/health is below the recommended 60% threshold.",
      "checkedAt": "2026-12-19T14:22:10.000Z"
    }
  ]
}
```

Allowed `overallStatus` values: `healthy` | `needs_attention` | `critical`

Classification rules (implemented in `utils/reportSummary.js`):

- `healthy`: all 5 tests have status `pass`.
- `critical`: 3 or more tests failed, **or** 2+ failed tests include core hardware (`battery` or `screen_touch`).
- `needs_attention`: any other case with at least one `fail` or `error`.

---

## 2. REST Endpoints

### 2.1 List Devices (temporary dependency fallback)

- **Method & URL:** `GET /api/devices`
- **Owner:** `feature/device-discovery` / `feature/backend-api`
- **Expected status codes:** `200 OK`, `500 Internal Server Error`
- **Response body:** Array of Device objects.

```json
[
  { "id": 1, "manufacturer": "Samsung", "model": "Galaxy A15", "category": "Smartphone" },
  { "id": 2, "manufacturer": "Tecno", "model": "Spark 20", "category": "Smartphone" }
]
```

### 2.2 Save a Diagnostic Report

- **Method & URL:** `POST /api/diagnostics/reports`
- **Owner:** `feature/diagnostics` / `feature/backend-api`
- **Expected status codes:** `201 Created`, `400 Bad Request`, `404 Not Found` (unknown `deviceId`), `500 Internal Server Error`
- **Request body:**

```json
{
  "deviceId": 1,
  "overallStatus": "needs_attention",
  "summaryText": "4 of 5 checks passed. 1 check needs attention.",
  "passedCount": 4,
  "failedCount": 1,
  "errorCount": 0,
  "notes": "Optional technician note",
  "tests": [
    {
      "testId": "battery",
      "name": "Battery Health",
      "status": "fail",
      "value": "42%",
      "unit": "%",
      "explanation": "Battery is below threshold.",
      "checkedAt": "2026-12-19T14:22:10.000Z"
    }
  ]
}
```

- **Response body (`201 Created`):** Saved Diagnostic Report object (including server-assigned `id` and `createdAt`).

### 2.3 List Past Reports for a Device

- **Method & URL:** `GET /api/devices/{id}/diagnostics/reports`
- **Owner:** `feature/diagnostics` / `feature/backend-api`
- **Expected status codes:** `200 OK`, `404 Not Found` (if device does not exist), `500 Internal Server Error`
- **Response body:** Array of Diagnostic Report objects sorted **newest first** (`createdAt` descending). Returns `[]` when the device has no past reports.

### 2.4 Get Single Diagnostic Report

- **Method & URL:** `GET /api/diagnostics/reports/{reportId}`
- **Owner:** `feature/diagnostics` / `feature/backend-api`
- **Expected status codes:** `200 OK`, `404 Not Found`, `500 Internal Server Error`
- **Response body:** Single Diagnostic Report object.

---

## 3. Standard Error Response Structure

All non-2xx responses are assumed to return JSON in Spring Boot's standard shape:

```json
{
  "timestamp": "2026-12-19T14:25:00.000Z",
  "status": 404,
  "error": "Not Found",
  "message": "Device with id 99 was not found.",
  "path": "/api/devices/99/diagnostics/reports"
}
```

---

## 4. Module Integration Hooks

### Input from `device-discovery` (Nifemi)

`DiagnosticsPage` accepts optional props so `device-discovery` can pass the active device directly once integrated:

```jsx
<DiagnosticsPage
  selectedDevice={device}          // Optional: { id, manufacturer, model, category }
  devices={devicesList}            // Optional: preloaded device list from device-discovery
  onSelectDevice={handleSelect}    // Optional: callback when technician switches device
  onTroubleshoot={handleTroubleshoot} // Optional: handoff to troubleshooting module
/>
```

When `selectedDevice` / `devices` are not provided, the module falls back to its built-in placeholder `DeviceSelector` component populated by `diagnosticsApi.getDevices()`.

### Output to `troubleshooting` (Ateli)

When a technician clicks **"Troubleshoot this"** on a failed test:

1. If `onTroubleshoot` is provided, it is called with:
   ```js
   {
     testId: 'battery',
     testName: 'Battery Health',
     deviceId: 1,
     explanation: 'Battery charge is critically low.',
     reportId: 'rep-101' // or null if report has not been saved yet
   }
   ```
2. If `onTroubleshoot` is **not** provided, the UI renders/navigates to a clean fallback URL:
   ```text
   /troubleshooting?test=battery&name=Battery+Health&deviceId=1
   ```

Ateli can either pass `onTroubleshoot` from the shared router/app shell or read those query parameters on the troubleshooting page.
