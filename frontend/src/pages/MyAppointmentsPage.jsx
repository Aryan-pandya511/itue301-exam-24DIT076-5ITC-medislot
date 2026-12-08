import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import NavBar from '../components/NavBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../services/api.js';

export default function MyAppointmentsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitFilter, setVisitFilter] = useState('All');

  useEffect(() => {
    async function loadAppointments() {
      try {
        const data = await apiRequest('/appointments/my');
        setAppointments(data.data);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadAppointments();
  }, [logout, navigate]);

  const filteredAppointments = useMemo(() => appointments.filter((appointment) => {
    const statusMatches = statusFilter === 'All' || appointment.status === statusFilter;
    const visitMatches = visitFilter === 'All' || appointment.visitType === visitFilter;
    return statusMatches && visitMatches;
  }), [appointments, statusFilter, visitFilter]);

  async function handleCancel(appointmentNo) {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!appointment) return;

    try {
      const data = await apiRequest(`/appointments/${appointment._id}/cancel`, { method: 'PATCH' });
      setAppointments((current) => current.map((item) =>
        item._id === appointment._id ? data.data : item
      ));
      setError('');
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(requestError.message);
      }
    }
  }

  return (
    <div className="app-shell">
      <NavBar />
      <main className="page-content">
        <div className="page-heading">
          <div><span className="eyebrow">Visit history</span><h1>My appointments</h1></div>
          <span className="appointment-count">{appointments.length} total</span>
        </div>

        <div className="filter-bar panel">
          <label>Status
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label>Visit type
            <select value={visitFilter} onChange={(event) => setVisitFilter(event.target.value)}>
              {['All', 'in-person', 'video'].map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your appointments..." />
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : filteredAppointments.length === 0 ? (
          <EmptyState
            title="No appointments found"
            message="Try changing the filters or book a new appointment."
          />
        ) : (
          <div className="appointments-grid">
            {filteredAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment._id}
                appointmentNo={appointment.appointmentNo}
                doctorName={appointment.doctorId?.name || 'Doctor'}
                date={appointment.date}
                timeSlot={appointment.timeSlot}
                visitType={appointment.visitType}
                status={appointment.status}
                fee={appointment.fee}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
