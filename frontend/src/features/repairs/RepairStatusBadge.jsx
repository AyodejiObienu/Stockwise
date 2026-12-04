import "./repairs.css";

const STATUS_CLASS_MAP = {
  Pending: "repair-status-badge--pending",
  "In progress": "repair-status-badge--in-progress",
  Completed: "repair-status-badge--completed",
};

export default function RepairStatusBadge({ status }) {
  const modifier = STATUS_CLASS_MAP[status] || "repair-status-badge--unknown";

  return (
    <span className={`repair-status-badge ${modifier}`}>
      {status || "Unknown"}
    </span>
  );
}

