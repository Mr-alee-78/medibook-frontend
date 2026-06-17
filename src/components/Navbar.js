import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">Medi<span>Book</span></div>
      <div className="navbar-links">
        <span className="nav-user">👤 {user?.name}</span>
        <Link to="/dashboard" className="nav-link">Dashboard</Link>
        {user?.role === 'patient' && (
          <Link to="/book" className="nav-link">Book Appointment</Link>
        )}
        <button className="btn btn-danger btn-sm" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
