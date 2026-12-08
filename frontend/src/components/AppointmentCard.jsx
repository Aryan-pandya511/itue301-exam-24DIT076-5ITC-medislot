import { CalendarDays, Clock3, Stethoscope, Video } from 'lucide-react';

function formatDate(dateString) {
  const date = new Date(dateString);
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getUTCFullYear()}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <div>
          <span className="appointment-number">{appointmentNo}</span>
          <h3><Stethoscope size={19} /> {doctorName}</h3>
        </div>
        <span className={`status-badge status-${status}`}>{status}</span>
      </div>
      <div className="appointment-details">
        <span><CalendarDays size={16} /> {formatDate(date)}</span>
        <span><Clock3 size={16} /> {timeSlot}</span>
        <span>{visitType}</span>
        {visitType === 'video' && <span className="video-tag"><Video size={14} /> VIDEO</span>}
      </div>
      <div className="appointment-card-footer">
        <strong>₹{fee}</strong>
        {status === 'booked' && (
          <button className="danger-button" type="button" onClick={() => onCancel(appointmentNo)}>
            Cancel appointment
          </button>
        )}
      </div>
    </article>
  );
}
