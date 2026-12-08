import { useEffect, useState } from 'react';
import { CheckCircle2, Clock3, ShieldCheck, Stethoscope } from 'lucide-react';
import NavBar from '../components/NavBar.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../services/api.js';

export default function DoctorPanel() {
  const { logout } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [appointmentId, setAppointmentId] = useState('');
  const [nextStatus, setNextStatus] = useState('checked-in');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadDoctors() {
      try {
        const data = await apiRequest('/doctors');
        setDoctors(data.data);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          window.location.replace('/');
          return;
        }
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }
    loadDoctors();
  }, [logout]);

  const selectedDoctor = doctors.find((doctor) => doctor._id === selectedDoctorId);

  async function updateAvailability(isAvailable) {
    if (!selectedDoctorId) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/doctors/${selectedDoctorId}`, {
        method: 'PATCH',
        body: JSON.stringify({ isAvailable })
      });
      setDoctors((current) => current.map((doctor) =>
        doctor._id === data.data._id ? data.data : doctor
      ));
      setSuccess(`Availability updated: ${data.data.isAvailable ? 'Available' : 'Unavailable'}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      });
      setSuccess(`Appointment moved to ${data.data.status}.`);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        window.location.replace('/');
        return;
      }
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app-shell">
      <NavBar />
      <main className="page-content">
        <div className="page-heading">
          <div><span className="eyebrow">Clinical workspace</span><h1><Stethoscope size={30} /> Doctor Panel</h1></div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success"><CheckCircle2 size={18} /> {success}</div>}

        {loading ? (
          <LoadingSpinner label="Loading doctor workspace..." />
        ) : (
          <div className="doctor-dashboard">
            <section className="panel availability-panel">
              <div className="form-section-title">
                <ShieldCheck size={20} />
                <div><h2>Availability</h2><p>Control whether patients can book this doctor.</p></div>
              </div>
              <label className="field-label">Doctor
                <select value={selectedDoctorId} onChange={(event) => setSelectedDoctorId(event.target.value)}>
                  <option value="">Select doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>{doctor.name} - {doctor.specialization}</option>
                  ))}
                </select>
              </label>
              {selectedDoctor && (
                <div className="availability-card">
                  <span className={selectedDoctor.isAvailable ? 'availability available' : 'availability'}>
                    {selectedDoctor.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                  <div className="availability-actions">
                    <button type="button" className="primary-button" disabled={saving || selectedDoctor.isAvailable} onClick={() => updateAvailability(true)}>Set available</button>
                    <button type="button" className="danger-button" disabled={saving || !selectedDoctor.isAvailable} onClick={() => updateAvailability(false)}>Set unavailable</button>
                  </div>
                </div>
              )}
            </section>

            <section className="panel status-panel">
              <div className="form-section-title">
                <Clock3 size={20} />
                <div><h2>Appointment status</h2><p>Move an appointment through the required clinical flow.</p></div>
              </div>
              <form onSubmit={updateStatus}>
                <label className="field-label">Appointment database ID
                  <input value={appointmentId} onChange={(event) => setAppointmentId(event.target.value)} placeholder="Paste the MongoDB appointment _id" required />
                </label>
                <label className="field-label">Next status
                  <select value={nextStatus} onChange={(event) => setNextStatus(event.target.value)}>
                    <option value="checked-in">checked-in</option>
                    <option value="in-consultation">in-consultation</option>
                    <option value="completed">completed</option>
                  </select>
                </label>
                <button className="primary-button" type="submit" disabled={saving || !appointmentId}>Update status</button>
              </form>
              <div className="transition-hint">Valid sequence: booked → checked-in → in-consultation → completed</div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
