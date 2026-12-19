import { useState } from 'react';
import { THRESHOLDS } from '../constants/diagnosticTests.js';

/**
 * Interactive 3x3 tap grid for verifying touchscreen responsiveness.
 * Technicians tap every tile; any untouched zones fail the test honestly.
 */
export default function ScreenTouchTestModal({ onComplete, onCancel }) {
  const totalTiles = THRESHOLDS.TOUCH_GRID_SIZE;
  const [touched, setTouched] = useState(() => new Set());

  function handleTileTap(index) {
    setTouched((prev) => {
      const next = new Set(prev);
      next.add(index);
      if (next.size === totalTiles) {
        // Complete automatically as soon as the final tile responds.
        setTimeout(() => onComplete(next.size, totalTiles), 120);
      }
      return next;
    });
  }

  return (
    <div
      className="sw-diag__modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sw-diag-touch-title"
    >
      <div className="sw-diag__modal">
        <h3 id="sw-diag-touch-title" className="sw-diag__section-title">
          Screen Touch Test
        </h3>
        <p className="sw-diag__test-desc">
          Tap every zone below ({touched.size} of {totalTiles} tapped). If a zone does not respond,
          click <strong>Finish &amp; Report Failed Zones</strong>.
        </p>

        <div className="sw-diag__touch-grid">
          {Array.from({ length: totalTiles }, (_, index) => {
            const isTouched = touched.has(index);
            return (
              <button
                key={index}
                type="button"
                className={`sw-diag__touch-tile ${
                  isTouched ? 'sw-diag__touch-tile--touched' : ''
                }`}
                onClick={() => handleTileTap(index)}
                aria-pressed={isTouched}
              >
                {isTouched ? 'OK' : `Zone ${index + 1}`}
              </button>
            );
          })}
        </div>

        <div className="sw-diag__modal-actions">
          <button
            type="button"
            className="sw-diag__btn sw-diag__btn--secondary sw-diag__btn--sm"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="sw-diag__btn sw-diag__btn--danger-outline sw-diag__btn--sm"
            onClick={() => onComplete(touched.size, totalTiles)}
          >
            Finish &amp; Report ({touched.size}/{totalTiles})
          </button>
        </div>
      </div>
    </div>
  );
}
