/**
 * Individual phone diagnostic check runners.
 *
 * Strategy:
 * - Use real browser APIs when available (Battery, Storage, Network, Web Audio, MediaDevices).
 * - Where a browser does not expose native phone hardware telemetry (common on desktop browsers
 *   or iOS Safari), clearly disclose "(simulated demo reading)" in the explanation instead of
 *   pretending a real hardware measurement happened.
 * - Catch runtime/permission errors and return status: 'error' with a clear retry message.
 */

import { TEST_STATUS, THRESHOLDS } from '../constants/diagnosticTests.js';

function nowIso() {
  return new Date().toISOString();
}

function makeResult({ testId, name, status, value, unit = '', explanation }) {
  return {
    testId,
    name,
    status,
    value,
    unit,
    explanation,
    checkedAt: nowIso(),
  };
}

function formatGigabytes(bytes) {
  return (bytes / 1024 ** 3).toFixed(1);
}

/**
 * Creates a deterministic pseudo-reading per device ID so simulated fallback checks stay
 * predictable during development while still exercising both pass and fail outcomes.
 */
function seededValue(deviceId, seedOffset = 0) {
  const numeric = Number(String(deviceId ?? 1).replace(/\D/g, '')) || 1;
  return ((numeric * 37 + seedOffset * 19) % 100);
}

/**
 * Battery Health check.
 * Uses Battery Status API when available; otherwise returns a clearly labeled demo estimate.
 */
export async function runBatteryCheck({ deviceId } = {}) {
  const testId = 'battery';
  const name = 'Battery Health';

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
      const battery = await navigator.getBattery();
      const levelPercent = Math.round(battery.level * 100);
      const chargingNote = battery.charging ? 'Currently charging.' : 'Running on battery.';
      const passed = levelPercent >= THRESHOLDS.MIN_BATTERY_PERCENT || battery.charging;

      return makeResult({
        testId,
        name,
        status: passed ? TEST_STATUS.PASS : TEST_STATUS.FAIL,
        value: `${levelPercent}%`,
        unit: '%',
        explanation: passed
          ? `Battery level is ${levelPercent}%. ${chargingNote}`
          : `Battery level is low (${levelPercent}%, below ${THRESHOLDS.MIN_BATTERY_PERCENT}% threshold). ${chargingNote} Check battery wear or charging port.`,
      });
    }

    // Fallback: browser lacks Battery Status API. Map seed cleanly into realistic demo range.
    const raw = seededValue(deviceId, 1);
    const demoPercent = raw < 35 ? 32 + (raw % 16) : 68 + (raw % 28);
    const passed = demoPercent >= THRESHOLDS.MIN_BATTERY_PERCENT;

    return makeResult({
      testId,
      name,
      status: passed ? TEST_STATUS.PASS : TEST_STATUS.FAIL,
      value: `${demoPercent}%`,
      unit: '%',
      explanation: passed
        ? `Estimated battery level is ${demoPercent}% (simulated demo reading — this browser does not expose battery telemetry).`
        : `Estimated battery level is ${demoPercent}%, below ${THRESHOLDS.MIN_BATTERY_PERCENT}% (simulated demo reading — this browser does not expose battery telemetry).`,
    });
  } catch (err) {
    return makeResult({
      testId,
      name,
      status: TEST_STATUS.ERROR,
      value: 'N/A',
      explanation: `Could not read battery status: ${err?.message || 'unexpected error'}. Retry the test.`,
    });
  }
}

/**
 * Storage Usage check.
 * Uses StorageManager.estimate() when available; otherwise returns a labeled demo estimate.
 */
export async function runStorageCheck({ deviceId } = {}) {
  const testId = 'storage';
  const name = 'Storage Usage';

  try {
    if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.estimate === 'function') {
      const estimate = await navigator.storage.estimate();
      const quota = estimate.quota || 0;
      const usage = estimate.usage || 0;

      if (quota > 0) {
        const freeBytes = Math.max(quota - usage, 0);
        const freePercent = Math.round((freeBytes / quota) * 100);
        const passed = freePercent >= THRESHOLDS.MIN_FREE_STORAGE_PERCENT;

        return makeResult({
          testId,
          name,
          status: passed ? TEST_STATUS.PASS : TEST_STATUS.FAIL,
          value: `${freePercent}%`,
          unit: '% free',
          explanation: passed
            ? `${formatGigabytes(freeBytes)} GB free of ${formatGigabytes(quota)} GB browser storage quota.`
            : `Only ${freePercent}% free (${formatGigabytes(freeBytes)} GB of ${formatGigabytes(quota)} GB). Free up space before running updates.`,
        });
      }
    }

    const raw = seededValue(deviceId, 2);
    const demoFree = raw < 25 ? 8 + (raw % 6) : 28 + (raw % 45);
    const passed = demoFree >= THRESHOLDS.MIN_FREE_STORAGE_PERCENT;

    return makeResult({
      testId,
      name,
      status: passed ? TEST_STATUS.PASS : TEST_STATUS.FAIL,
      value: `${demoFree}%`,
      unit: '% free',
      explanation: passed
        ? `${demoFree}% free space available (simulated demo reading — device storage API unavailable in this browser).`
        : `Only ${demoFree}% free space, below ${THRESHOLDS.MIN_FREE_STORAGE_PERCENT}% (simulated demo reading). Recommend clearing cache or media.`,
    });
  } catch (err) {
    return makeResult({
      testId,
      name,
      status: TEST_STATUS.ERROR,
      value: 'N/A',
      explanation: `Could not check storage usage: ${err?.message || 'unexpected error'}. Retry the test.`,
    });
  }
}

/**
 * Pure helper used by ScreenTouchTestModal once the technician taps through the grid.
 */
export function buildScreenTouchResult(touchedCount, totalCount = THRESHOLDS.TOUCH_GRID_SIZE) {
  const safeTotal = Math.max(totalCount, 1);
  const safeTouched = Math.max(0, Math.min(touchedCount, safeTotal));
  const passed = safeTouched >= Math.min(THRESHOLDS.MIN_TOUCH_PASS_TILES, safeTotal);

  return makeResult({
    testId: 'screen_touch',
    name: 'Screen Touch Test',
    status: passed ? TEST_STATUS.PASS : TEST_STATUS.FAIL,
    value: `${safeTouched}/${safeTotal}`,
    unit: 'zones',
    explanation: passed
      ? `All ${safeTotal} touch zones responded cleanly.`
      : `${safeTotal - safeTouched} of ${safeTotal} touch zones did not respond. Possible dead zone or loose display flex.`,
  });
}

async function playShortTestTone() {
  const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AudioCtx) {
    return { played: false, reason: 'Web Audio API unavailable in this browser.' };
  }

  const ctx = new AudioCtx();
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(520, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    await new Promise((resolve) => setTimeout(resolve, 260));
    oscillator.stop();
    return { played: true };
  } finally {
    if (typeof ctx.close === 'function') {
      await ctx.close().catch(() => {});
    }
  }
}

/**
 * Speaker & Mic Test.
 * Plays a short tone via Web Audio and checks microphone stream permission/availability.
 */
export async function runSpeakerMicCheck() {
  const testId = 'speaker_mic';
  const name = 'Speaker & Mic Test';

  let speakerOk = false;
  let speakerNote = '';
  try {
    const tone = await playShortTestTone();
    speakerOk = tone.played;
    speakerNote = tone.played
      ? 'Test tone played through speaker output.'
      : `Speaker tone skipped (${tone.reason})`;
  } catch (err) {
    speakerNote = `Speaker test failed (${err?.message || 'audio blocked'}).`;
  }

  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return makeResult({
      testId,
      name,
      status: TEST_STATUS.ERROR,
      value: speakerOk ? 'Speaker only' : 'Unavailable',
      explanation: `${speakerNote} Microphone check cannot run because MediaDevices API is unavailable in this browser (use HTTPS or localhost).`,
    });
  }

  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const hasAudioTrack = stream.getAudioTracks().length > 0;

    if (speakerOk && hasAudioTrack) {
      return makeResult({
        testId,
        name,
        status: TEST_STATUS.PASS,
        value: 'OK',
        explanation: 'Test tone played and microphone input stream opened successfully.',
      });
    }

    return makeResult({
      testId,
      name,
      status: TEST_STATUS.FAIL,
      value: hasAudioTrack ? 'No speaker' : 'No mic',
      explanation: hasAudioTrack
        ? `Microphone works, but speaker tone did not play. ${speakerNote}`
        : 'No active microphone input track was detected. Check bottom mic/earpiece flex.',
    });
  } catch (err) {
    const denied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError';
    const missing = err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError';

    if (missing) {
      return makeResult({
        testId,
        name,
        status: TEST_STATUS.FAIL,
        value: 'No mic',
        explanation: `${speakerNote} No microphone hardware was detected on this device.`,
      });
    }

    return makeResult({
      testId,
      name,
      status: TEST_STATUS.ERROR,
      value: 'Blocked',
      explanation: denied
        ? `${speakerNote} Microphone permission was denied. Allow mic access and retry.`
        : `${speakerNote} Microphone check failed: ${err?.message || 'unexpected error'}.`,
    });
  } finally {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  }
}

/**
 * Network Check.
 * Verifies navigator.onLine and evaluates estimated downlink speed when available.
 */
export async function runNetworkCheck() {
  const testId = 'network';
  const name = 'Network Check';

  try {
    if (typeof navigator === 'undefined') {
      return makeResult({
        testId,
        name,
        status: TEST_STATUS.ERROR,
        value: 'N/A',
        explanation: 'Network status API is not available in this environment.',
      });
    }

    if (!navigator.onLine) {
      return makeResult({
        testId,
        name,
        status: TEST_STATUS.FAIL,
        value: 'Offline',
        explanation: 'Device is currently offline. Check Wi-Fi, mobile data, or airplane mode.',
      });
    }

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const downlink = typeof conn?.downlink === 'number' ? conn.downlink : null;
    const effectiveType = conn?.effectiveType ? conn.effectiveType.toUpperCase() : 'online';

    if (downlink !== null) {
      const passed = downlink >= THRESHOLDS.MIN_DOWNLINK_MBPS;
      return makeResult({
        testId,
        name,
        status: passed ? TEST_STATUS.PASS : TEST_STATUS.FAIL,
        value: downlink.toFixed(1),
        unit: 'Mbps',
        explanation: passed
          ? `Online (${effectiveType}) at approximately ${downlink.toFixed(1)} Mbps.`
          : `Online (${effectiveType}) but very slow (~${downlink.toFixed(1)} Mbps, below ${THRESHOLDS.MIN_DOWNLINK_MBPS} Mbps). Check antenna or SIM signal.`,
      });
    }

    return makeResult({
      testId,
      name,
      status: TEST_STATUS.PASS,
      value: 'Online',
      explanation: 'Device reports an active internet connection (speed estimate unavailable in this browser).',
    });
  } catch (err) {
    return makeResult({
      testId,
      name,
      status: TEST_STATUS.ERROR,
      value: 'N/A',
      explanation: `Network check failed to run: ${err?.message || 'unexpected error'}.`,
    });
  }
}

/**
 * Dispatches any non-interactive check by ID.
 * Note: 'screen_touch' is interactive and must be run through ScreenTouchTestModal.
 */
export async function runDiagnosticCheck(testId, context = {}) {
  switch (testId) {
    case 'battery':
      return runBatteryCheck(context);
    case 'storage':
      return runStorageCheck(context);
    case 'speaker_mic':
      return runSpeakerMicCheck(context);
    case 'network':
      return runNetworkCheck(context);
    default:
      throw new Error(`Unsupported automatic diagnostic test: "${testId}".`);
  }
}
