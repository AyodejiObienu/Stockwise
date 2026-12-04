import "./repairs.css";

export default function TechnicianCard({ technician, isSelected = false, onSelect }) {
  const { name, specialty, location, phone, available, rating } = technician;

  return (
    <article
      className={`technician-card${isSelected ? " technician-card--selected" : ""}`}
      aria-label={name}
    >
      <header className="technician-card__header">
        <h3 className="technician-card__name">{name}</h3>
        <span
          className={`technician-card__status ${
            available ? "technician-card__status--available" : "technician-card__status--unavailable"
          }`}
        >
          {available ? "Available" : "Unavailable"}
        </span>
      </header>

      <dl className="technician-card__details">
        <div>
          <dt>Specialty</dt>
          <dd>{specialty}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{location}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{phone}</dd>
        </div>
        <div>
          <dt>Rating</dt>
          <dd>{typeof rating === "number" ? `${rating.toFixed(1)} / 5` : "N/A"}</dd>
        </div>
      </dl>

      {onSelect && (
        <button
          type="button"
          className="technician-card__select-btn"
          disabled={!available}
          onClick={() => onSelect(technician)}
          aria-pressed={isSelected}
        >
          {isSelected ? "Selected" : available ? "Select Technician" : "Unavailable"}
        </button>
      )}
    </article>
  );
}

