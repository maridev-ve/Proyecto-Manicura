import { STATUS_LABELS } from "../../utils/format";

// Colores de cada estado, como en las capturas: verde confirmada, ámbar pendiente…
const STATUS_CLASSES = {
  pendiente: "bg-amber-100 text-amber-800",
  confirmada: "bg-green-100 text-green-800",
  completada: "bg-gray-200 text-gray-700",
  no_asistio: "bg-gray-200 text-gray-700",
  cancelada: "bg-gray-100 text-gray-500",
};

const StatusBadge = ({ status }) => (
  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_CLASSES[status] || ""}`}>
    {STATUS_LABELS[status] || status}
  </span>
);

export default StatusBadge;
