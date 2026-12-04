import { useCallback, useEffect, useMemo, useState } from "react";
import { getTechnicians } from "../../services/technicianService";
import TechnicianCard from "./TechnicianCard";
import "./repairs.css";

export default function TechnicianDirectory({ selectedTechnicianId = null, onSelectTechnician }) {
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");

  const loadTechnicians = useCallback(async (signal) => {
    setLoading(true);
    setError(null);

    try {
      const data = await getTechnicians({ signal });
      setTechnicians(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name === "AbortError") {
        return;
      }
      setError(err.message || "Unable to load technicians.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadTechnicians(controller.signal);

    return () => controller.abort();
  }, [loadTechnicians]);

  const specialties = useMemo(() => {
    const unique = Array.from(new Set(technicians.map((tech) => tech.specialty).filter(Boolean)));
    return ["All", ...unique.sort()];
  }, [technicians]);

  const filteredTechnicians = useMemo(() => {
    if (selectedSpecialty === "All") {
      return technicians;
    }
    return technicians.filter((tech) => tech.specialty === selectedSpecialty);
  }, [technicians, selectedSpecialty]);

  return (
    <section
      className="repairs-scope technician-directory"
      aria-labelledby="technician-directory-heading"
    >
      <div className="technician-directory__toolbar">
        <h2 id="technician-directory-heading">Technician Directory</h2>

        <div className="technician-directory__filter">
          <label htmlFor="specialty-filter">Filter by specialty</label>
          <select
            id="specialty-filter"
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value)}
            disabled={loading || technicians.length === 0}
          >
            {specialties.map((specialty) => (
              <option key={specialty} value={specialty}>
                {specialty}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <p className="technician-directory__state" role="status">
          Loading technicians...
        </p>
      )}

      {!loading && error && (
        <div className="technician-directory__state technician-directory__state--error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => loadTechnicians()}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filteredTechnicians.length === 0 && (
        <div className="technician-directory__state">
          <p>
            {technicians.length === 0
              ? "No technicians are currently available."
              : `No technicians found for specialty "${selectedSpecialty}".`}
          </p>
          {selectedSpecialty !== "All" && (
            <button type="button" onClick={() => setSelectedSpecialty("All")}>
              Reset filter
            </button>
          )}
        </div>
      )}

      {!loading && !error && filteredTechnicians.length > 0 && (
        <div className="technician-directory__grid">
          {filteredTechnicians.map((technician) => (
            <TechnicianCard
              key={technician.id}
              technician={technician}
              isSelected={technician.id === selectedTechnicianId}
              onSelect={onSelectTechnician}
            />
          ))}
        </div>
      )}
    </section>
  );
}

