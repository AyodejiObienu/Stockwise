import { useCallback, useEffect, useRef, useState } from "react";
import { getRepairRequestById } from "../../services/repairRequestService";
import RepairStatusBadge from "./RepairStatusBadge";
import "./repairs.css";

function formatTimestamp(isoString) {
  if (!isoString) {
    return "N/A";
  }
  const date = new Date(isoString);
  return Number.isNaN(date.getTime()) ? isoString : date.toLocaleString();
}

export default function RepairStatus({ initialId = "" }) {
  const [requestIdInput, setRequestIdInput] = useState(
    initialId !== "" && initialId != null ? String(initialId) : ""
  );
  const [validationError, setValidationError] = useState("");
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);
  const [repairRequest, setRepairRequest] = useState(null);
  const [lastSearchedId, setLastSearchedId] = useState("");
  const abortControllerRef = useRef(null);

  const lookupRequest = useCallback(async (id) => {
    const trimmedId = String(id).trim();
    if (!trimmedId) {
      setValidationError("Please enter a repair request ID.");
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setValidationError("");
    setLoading(true);
    setNotFound(false);
    setError(null);
    setRepairRequest(null);
    setLastSearchedId(trimmedId);

    try {
      const data = await getRepairRequestById(trimmedId, {
        signal: controller.signal,
      });
      setRepairRequest(data);
    } catch (err) {
      if (err.name === "AbortError") {
        return;
      }

      const message = err.message || "Unable to load repair request.";
      if (message.toLowerCase().includes("not found")) {
        setNotFound(true);
      } else {
        setError(message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (initialId !== "" && initialId != null) {
      const nextId = String(initialId);
      setRequestIdInput(nextId);
      lookupRequest(nextId);
    }
  }, [initialId, lookupRequest]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    lookupRequest(requestIdInput);
  }

  return (
    <section className="repairs-scope repair-status" aria-labelledby="repair-status-heading">
      <h2 id="repair-status-heading">Check Repair Status</h2>

      <form className="repair-status__form" onSubmit={handleSubmit} noValidate>
        <div className="repair-status__field">
          <label htmlFor="repair-request-id">Request ID</label>
          <input
            id="repair-request-id"
            name="requestId"
            type="text"
            placeholder="e.g. 101"
            value={requestIdInput}
            onChange={(e) => {
              setRequestIdInput(e.target.value);
              if (validationError) {
                setValidationError("");
              }
            }}
            disabled={loading}
            aria-invalid={Boolean(validationError)}
          />
          {validationError && (
            <p className="repair-status__field-error" role="alert">
              {validationError}
            </p>
          )}
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Checking..." : "Check status"}
        </button>
      </form>

      {loading && (
        <p className="repair-status__state" role="status">
          Checking repair request status...
        </p>
      )}

      {!loading && notFound && (
        <div className="repair-status__state" role="status">
          <p>No repair request was found with ID #{lastSearchedId}.</p>
        </div>
      )}

      {!loading && error && (
        <div className="repair-status__state repair-status__state--error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => lookupRequest(lastSearchedId)}>
            Retry
          </button>
        </div>
      )}

      {!loading && !notFound && !error && repairRequest && (
        <article className="repair-status__card" aria-label={`Repair request #${repairRequest.id}`}>
          <header className="repair-status__card-header">
            <h3>Request #{repairRequest.id}</h3>
            <RepairStatusBadge status={repairRequest.status} />
          </header>

          <dl className="repair-status__details">
            <div>
              <dt>Device</dt>
              <dd>
                {repairRequest.deviceType} — {repairRequest.deviceModel}
              </dd>
            </div>
            <div>
              <dt>Issue</dt>
              <dd>{repairRequest.issueDescription}</dd>
            </div>
            <div>
              <dt>Technician</dt>
              <dd>#{repairRequest.technicianId}</dd>
            </div>
            <div>
              <dt>Created At</dt>
              <dd>{formatTimestamp(repairRequest.createdAt)}</dd>
            </div>
          </dl>
        </article>
      )}
    </section>
  );
}

