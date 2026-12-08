import { useState } from 'react';
import { HeartPulse, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { isAuthenticated, user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={user.role === 'doctor' ? '/doctor' : '/book'} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const savedUser = mode === 'login'
        ? await login({ email: form.email, password: form.password })
        : await register(form);
      const destination = savedUser.role === 'doctor'
        ? '/doctor'
        : location.state?.from?.pathname || '/book';
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <main className="login-shell">
      <section className="login-brand-panel">
        <div className="login-brand">
          <span className="brand-mark"><HeartPulse size={25} /></span>
          <span>MediSlot</span>
        </div>
        <div className="brand-message">
          <span className="eyebrow">Healthcare, simplified</span>
          <h1>Care appointments,<br />made effortless.</h1>
          <p>Book trusted specialists, manage visits and keep every appointment in one place.</p>
        </div>
        <div className="brand-stat-row">
          <div><strong>24/7</strong><span>Booking access</span></div>
          <div><strong>Secure</strong><span>Patient records</span></div>
        </div>
      </section>
      <section className="login-form-panel">
        <div className="login-card">
          <span className="eyebrow">{mode === 'login' ? 'Welcome back' : 'Create account'}</span>
          <h2>{mode === 'login' ? 'Sign in to MediSlot' : 'Register as a patient'}</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <label>Full name<div className="input-wrap"><UserRound size={18} /><input name="name" value={form.name} onChange={updateField} required /></div></label>
                <label>Phone number<div className="input-wrap"><Phone size={18} /><input name="phone" value={form.phone} onChange={updateField} pattern="[6-9][0-9]{9}" placeholder="10-digit number" required /></div></label>
              </>
            )}
            <label>Email address<div className="input-wrap"><Mail size={18} /><input type="email" name="email" value={form.email} onChange={updateField} required /></div></label>
            <label>Password<div className="input-wrap"><LockKeyhole size={18} /><input type="password" name="password" value={form.password} onChange={updateField} minLength={6} required /></div></label>
            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create patient account'}
            </button>
          </form>
          <p className="auth-switch">
            {mode === 'login' ? 'New to MediSlot?' : 'Already have an account?'}
            <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
