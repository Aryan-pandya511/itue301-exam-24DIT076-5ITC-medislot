import { CalendarX } from 'lucide-react';

export default function EmptyState({
  title = 'No appointments found',
  message = 'There are no items to display.'
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><CalendarX size={28} /></span>
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
