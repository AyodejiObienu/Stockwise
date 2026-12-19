/**
 * Shared constants, thresholds, and metadata for the StockWise diagnostics module.
 * Keep magic numbers and string statuses centralized here so UI, runners, and tests stay aligned.
 */

export const TEST_STATUS = {
  IDLE: 'idle',
  RUNNING: 'running',
  PASS: 'pass',
  FAIL: 'fail',
  ERROR: 'error',
};

export const OVERALL_STATUS = {
  INCOMPLETE: 'incomplete',
  HEALTHY: 'healthy',
  NEEDS_ATTENTION: 'needs_attention',
  CRITICAL: 'critical',
};

export const OVERALL_STATUS_META = {
  [OVERALL_STATUS.HEALTHY]: {
    label: 'Healthy',
    description: 'All diagnostic checks passed. This device looks ready for normal use.',
  },
  [OVERALL_STATUS.NEEDS_ATTENTION]: {
    label: 'Needs Attention',
    description: 'One or more checks failed or could not complete. Review flagged items below.',
  },
  [OVERALL_STATUS.CRITICAL]: {
    label: 'Critical',
    description: 'Multiple checks or core hardware failed. Troubleshoot before releasing the device.',
  },
  [OVERALL_STATUS.INCOMPLETE]: {
    label: 'Incomplete',
    description: 'Run all diagnostic checks to generate a complete health summary.',
  },
};

export const THRESHOLDS = {
  // Minimum acceptable battery percentage for a pass in the quick browser/simulated check.
  MIN_BATTERY_PERCENT: 50,
  // Minimum free storage percentage required to pass.
  MIN_FREE_STORAGE_PERCENT: 15,
  // Minimum number of touch grid tiles that must register to pass the interactive screen check.
  TOUCH_GRID_SIZE: 9,
  MIN_TOUCH_PASS_TILES: 9,
  // Minimum acceptable estimated downlink speed (Mbps) when Network Information API is available.
  MIN_DOWNLINK_MBPS: 1.0,
};

export const CORE_HARDWARE_TEST_IDS = ['battery', 'screen_touch'];

export const DIAGNOSTIC_TESTS = [
  {
    id: 'battery',
    name: 'Battery Health',
    shortDescription: 'Checks current charge level, charging state, and battery readiness.',
    interactive: false,
  },
  {
    id: 'storage',
    name: 'Storage Usage',
    shortDescription: 'Checks available storage capacity and flags low free space.',
    interactive: false,
  },
  {
    id: 'screen_touch',
    name: 'Screen Touch Test',
    shortDescription: 'Interactive grid tap check to spot dead zones or unresponsive areas.',
    interactive: true,
  },
  {
    id: 'speaker_mic',
    name: 'Speaker & Mic Test',
    shortDescription: 'Plays a short test tone and checks microphone input availability.',
    interactive: false,
  },
  {
    id: 'network',
    name: 'Network Check',
    shortDescription: 'Checks online connectivity and estimated connection quality.',
    interactive: false,
  },
];

export const TROUBLESHOOTING_BASE_ROUTE = '/troubleshooting';
