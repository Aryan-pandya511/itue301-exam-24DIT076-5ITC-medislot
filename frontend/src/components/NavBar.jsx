import { CalendarDays, HeartPulse, LogOut, Stethoscope, UserRound } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <NavLink className="brand" to={user?.role === 'doctor' ? '/doctor' : '/book'}>
        <span className="brand-mark"><HeartPulse size={22} /></span>
        <span>MediSlot</span>
      </NavLink>
      <nav className="nav-links" aria-label="Main navigation">
        {user?.role === 'doctor' ? (
          <NavLink to="/doctor"><Stethoscope size={18} /> Doctor Panel</NavLink>
        ) : (
          <>
            <NavLink to="/book"><CalendarDays size={18} /> Book Appointment</NavLink>
            <NavLink to="/my-appointments"><UserRound size={18} /> My Appointments</NavLink>
          </>
        )}
      </nav>
      <div className="nav-user">
        <span className="avatar">{user?.name?.charAt(0) || 'U'}</span>
        <span className="nav-user-name">{user?.name}</span>
        <button className="icon-button" type="button" onClick={handleLogout} aria-label="Log out">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
