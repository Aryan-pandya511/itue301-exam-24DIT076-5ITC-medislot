import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock3, IndianRupee, Stethoscope, Video } from 'lucide-react';
import NavBar from '../components/NavBar.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { apiRequest } from '../services/api.js';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    doctorId: '',
    date: '',
    timeSlot: '',
    visitType: 'in-person'
  });

  useEffect(() => {
    async function loadDoctors() {
      try {
        const data = await apiRequest('/doctors');
        setDoctors(data.data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoadingDoctors(false);
      }
    }
    loadDoctors();
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctorId);
  const payableFee = selectedDoctor
    ? form.visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitBooking(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setSuccess(`Appointment booked successfully. Appointment number: ${data.data.appointmentNo}`);
      setForm((current) => ({ ...current, timeSlot: '' }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  const today = new Date();
  const minimumDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return (
    <div className="app-shell">
      <NavBar />
      <main className="page-content">
        <div className="page-heading">
          <div><span className="eyebrow">New visit</span><h1>Book an appointment</h1></div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success"><CheckCircle2 size={18} /> {success}</div>}

        {loadingDoctors ? (
          <LoadingSpinner label="Loading available doctors..." />
        ) : (
          <div className="booking-layout">
            <form className="booking-form panel" onSubmit={submitBooking}>
              <div className="form-section-title"><Stethoscope size={20} /><div><h2>Select your doctor</h2><p>Choose a specialist for your visit.</p></div></div>
              <label className="field-label">Doctor
                <select name="doctorId" value={form.doctorId} onChange={updateField} required>
                  <option value="">Choose a doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                      {doctor.name} - {doctor.specialization}{doctor.isAvailable ? '' : ' (Unavailable)'}
                    </option>
                  ))}
                </select>
              </label>

              {selectedDoctor && (
                <div className="doctor-summary">
                  <span className="doctor-avatar">{selectedDoctor.name.charAt(0)}</span>
                  <div><strong>{selectedDoctor.name}</strong><span>{selectedDoctor.specialization}</span></div>
                  <span className={selectedDoctor.isAvailable ? 'availability available' : 'availability'}>{selectedDoctor.isAvailable ? 'Available' : 'Unavailable'}</span>
                </div>
              )}

              <div className="form-grid">
                <label className="field-label">Appointment date
                  <span className="field-with-icon"><CalendarDays size={18} /><input type="date" name="date" min={minimumDate} value={form.date} onChange={updateField} required /></span>
                </label>
                <label className="field-label">Time slot
                  <span className="field-with-icon"><Clock3 size={18} /><select name="timeSlot" value={form.timeSlot} onChange={updateField} required>
                    <option value="">Choose a slot</option>
                    {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                  </select></span>
                </label>
              </div>

              <fieldset className="visit-type-field">
                <legend>Visit type</legend>
                <label className={form.visitType === 'in-person' ? 'visit-option selected' : 'visit-option'}>
                  <input type="radio" name="visitType" value="in-person" checked={form.visitType === 'in-person'} onChange={updateField} />
                  <Stethoscope size={20} /><span><strong>In-person</strong><small>Visit the clinic</small></span>
                </label>
                <label className={form.visitType === 'video' ? 'visit-option selected' : 'visit-option'}>
                  <input type="radio" name="visitType" value="video" checked={form.visitType === 'video'} onChange={updateField} />
                  <Video size={20} /><span><strong>Video</strong><small>Consult remotely</small></span>
                </label>
              </fieldset>

              <button className="primary-button" type="submit" disabled={submitting || !selectedDoctor?.isAvailable}>
                {submitting ? 'Booking...' : 'Confirm appointment'}
              </button>
            </form>

            <aside className="fee-summary panel">
              <span className="eyebrow">Booking summary</span>
              <div className="fee-icon"><IndianRupee size={24} /></div>
              <h2>{selectedDoctor ? selectedDoctor.name : 'Choose a doctor'}</h2>
              <p>{selectedDoctor?.specialization || 'Specialization appears here'}</p>
              <div className="fee-line"><span>Consultation fee</span><strong>₹{selectedDoctor?.consultationFee || 0}</strong></div>
              {form.visitType === 'video' && <div className="fee-line"><span>Video discount</span><strong>-20%</strong></div>}
              <div className="fee-total"><span>Payable fee</span><strong>₹{payableFee}</strong></div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
