/**
 * Placeholder device selector used until feature/device-discovery lands.
 * Uses the agreed StockWise device shape: { id, manufacturer, model, category }.
 */
export default function DeviceSelector({
  devices,
  selectedDeviceId,
  onChange,
  loading,
  error,
  onRetry,
  usingExternalDevice = false,
}) {
  return (
    <section className="sw-diag__card" aria-label="Device selection">
      <div className="sw-diag__device-bar">
        <div className="sw-diag__field">
          <label className="sw-diag__label" htmlFor="sw-diag-device-select">
            Selected Device
          </label>
          <select
            id="sw-diag-device-select"
            className="sw-diag__select"
            value={selectedDeviceId ?? ''}
            onChange={(e) => onChange(e.target.value)}
            disabled={loading || devices.length === 0}
          >
            <option value="">
              {loading ? 'Loading devices...' : 'Choose a device to diagnose'}
            </option>
            {devices.map((device) => (
              <option key={device.id} value={String(device.id)}>
                {device.manufacturer} {device.model} (ID: {device.id} — {device.category})
              </option>
            ))}
          </select>
        </div>

        {error && (
          <button
            type="button"
            className="sw-diag__btn sw-diag__btn--secondary"
            onClick={onRetry}
          >
            Retry Devices
          </button>
        )}
      </div>

      {error && (
        <div className="sw-diag__alert sw-diag__alert--error" role="alert">
          {error}
        </div>
      )}

      {!error && !usingExternalDevice && (
        <p className="sw-diag__hint">
          Placeholder selector (mock device list). Will connect directly to{' '}
          <code>device-discovery</code> once merged on <code>develop</code>.
        </p>
      )}
    </section>
  );
}
