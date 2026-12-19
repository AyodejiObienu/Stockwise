/**
 * Public exports for the StockWise diagnostics module.
 * Other modules and the shared app router should import from here.
 */
export { default as DiagnosticsPage } from './pages/DiagnosticsPage.jsx';
export * as diagnosticsApi from './services/diagnosticsApi.js';
export { DIAGNOSTIC_TESTS, OVERALL_STATUS, TEST_STATUS } from './constants/diagnosticTests.js';
export { buildTroubleshootPayload, buildTroubleshootUrl, summarizeResults } from './utils/reportSummary.js';
