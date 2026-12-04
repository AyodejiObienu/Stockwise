import { useEffect, useState } from "react";
import { createRepairRequest } from "../../services/repairRequestService";
import { getTechnicians } from "../../services/technicianService";
import "./repairs.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_VALUES = {
  technicianId: "",
  deviceType: "",
  deviceModel: "",
  issueDescription: "",
  customerName: "",
  customerEmail: "",
};

function validateForm(values) {
  const errors = {};

  if (!values.technicianId) {
    errors.technicianId = "Please select a technician.";
  }
  if (!values.deviceType.trim()) {
    errors.deviceType = "Device type is required.";
  }
  if (!values.deviceModel.trim()) {
    errors.deviceModel = "Device model is required.";
  }
  if (!values.issueDescription.trim()) {
    errors.issueDescription = "Please describe the issue.";
  }
  if (!values.customerName.trim()) {
    errors.customerName = "Your name is required.";
  }
  if (!values.customerEmail.trim()) {
    errors.customerEmail = "Email address is required.";
  } else if (!EMAIL_REGEX.test(values.customerEmail.trim())) {
    errors.customerEmail = "Please enter a valid email address.";
  }

  return errors;
}

export default function RepairRequestForm({
  selectedTechnician = null,
  technicians: techniciansProp,
  onSuccess,
  onViewStatus,
}) {
  const [values, setValues] = useState({
    ...INITIAL_VALUES,
    technicianId: selectedTechnician ? String(selectedTechnician.id) : "",
  });
  const [technicians, setTechnicians] = useState(
    Array.isArray(techniciansProp) ? techniciansProp : []
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [createdRequest, setCreatedRequest] = useState(null);

  useEffect(() => {
    if (selectedTechnician?.id != null) {
      setValues((prev) => ({
        ...prev,
        technicianId: String(selectedTechnician.id),
      }));
      setFieldErrors((prev) => ({ ...prev, technicianId: undefined }));
    }
  }, [selectedTechnician]);

  useEffect(() => {
    if (Array.isArray(techniciansProp)) {
      setTechnicians(techniciansProp);
      return;
    }

    const controller = new AbortController();
    getTechnicians({ signal: controller.signal })
      .then((data) => {
        setTechnicians(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setTechnicians(selectedTechnician ? [selectedTechnician] : []);
        }
      });

    return () => controller.abort();
  }, [techniciansProp, selectedTechnician]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);

    const errors = validateForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);

    try {
      const created = await createRepairRequest({
        technicianId: Number(values.technicianId),
        deviceType: values.deviceType.trim(),
        deviceModel: values.deviceModel.trim(),
        issueDescription: values.issueDescription.trim(),
        customerName: values.customerName.trim(),
        customerEmail: values.customerEmail.trim(),
      });

      setCreatedRequest(created);
      setFieldErrors({});
      setValues({
        ...INITIAL_VALUES,
        technicianId: selectedTechnician ? String(selectedTechnician.id) : "",
      });
      onSuccess?.(created);
    } catch (err) {
      setSubmitError(err.message || "Failed to submit repair request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="repairs-scope repair-request-form"
      aria-labelledby="repair-form-heading"
    >
      <h2 id="repair-form-heading">Submit a Repair Request</h2>

      {createdRequest && (
        <div className="repair-request-form__success" role="status">
          <p>
            Repair request submitted. Your request ID is{" "}
            <strong>#{createdRequest.id}</strong>.
          </p>
          {onViewStatus ? (
            <button type="button" onClick={() => onViewStatus(createdRequest.id)}>
              Check request status
            </button>
          ) : (
            <a href={`#repair-status-${createdRequest.id}`}>Check request status</a>
          )}
        </div>
      )}

      {submitError && (
        <div className="repair-request-form__error" role="alert">
          <p>{submitError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="repair-request-form__field">
          <label htmlFor="technicianId">Technician</label>
          <select
            id="technicianId"
            name="technicianId"
            value={values.technicianId}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.technicianId)}
          >
            <option value="">Select a technician</option>
            {technicians.map((tech) => (
              <option key={tech.id} value={String(tech.id)} disabled={!tech.available}>
                {tech.name} — {tech.specialty} ({tech.location})
                {!tech.available ? " [Unavailable]" : ""}
              </option>
            ))}
          </select>
          {fieldErrors.technicianId && (
            <p className="repair-request-form__field-error" role="alert">
              {fieldErrors.technicianId}
            </p>
          )}
        </div>

        <div className="repair-request-form__field">
          <label htmlFor="deviceType">Device Type</label>
          <input
            id="deviceType"
            name="deviceType"
            type="text"
            placeholder="e.g. Laptop, Smartphone"
            value={values.deviceType}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.deviceType)}
          />
          {fieldErrors.deviceType && (
            <p className="repair-request-form__field-error" role="alert">
              {fieldErrors.deviceType}
            </p>
          )}
        </div>

        <div className="repair-request-form__field">
          <label htmlFor="deviceModel">Device Model</label>
          <input
            id="deviceModel"
            name="deviceModel"
            type="text"
            placeholder="e.g. MacBook Air M2"
            value={values.deviceModel}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.deviceModel)}
          />
          {fieldErrors.deviceModel && (
            <p className="repair-request-form__field-error" role="alert">
              {fieldErrors.deviceModel}
            </p>
          )}
        </div>

        <div className="repair-request-form__field">
          <label htmlFor="issueDescription">Issue Description</label>
          <textarea
            id="issueDescription"
            name="issueDescription"
            rows={4}
            placeholder="Describe the problem with your device..."
            value={values.issueDescription}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.issueDescription)}
          />
          {fieldErrors.issueDescription && (
            <p className="repair-request-form__field-error" role="alert">
              {fieldErrors.issueDescription}
            </p>
          )}
        </div>

        <div className="repair-request-form__field">
          <label htmlFor="customerName">Your Name</label>
          <input
            id="customerName"
            name="customerName"
            type="text"
            value={values.customerName}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.customerName)}
          />
          {fieldErrors.customerName && (
            <p className="repair-request-form__field-error" role="alert">
              {fieldErrors.customerName}
            </p>
          )}
        </div>

        <div className="repair-request-form__field">
          <label htmlFor="customerEmail">Your Email</label>
          <input
            id="customerEmail"
            name="customerEmail"
            type="email"
            value={values.customerEmail}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.customerEmail)}
          />
          {fieldErrors.customerEmail && (
            <p className="repair-request-form__field-error" role="alert">
              {fieldErrors.customerEmail}
            </p>
          )}
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Repair Request"}
        </button>
      </form>
    </section>
  );
}

