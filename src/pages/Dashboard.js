import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import { AuthContext } from '../App';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const { data } = await API.get('/appointments/my');
      setAppointments(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const updateStatus = async (id, status) => {
    try {
      const { data } = await API.patch(`/appointments/${id}`, { status });
      setAppointments(appointments.map(a => a._id === id ? data : a));
    } catch (err) {
      alert('Failed to update');
    }
  };

  const deleteAppt = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await API.delete(`/appointments/${id}`);
      setAppointments(appointments.filter(a => a._id !== id));
    } catch (err) {
      alert('Failed to delete');
    }
  };

  const counts = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
  };

  return (
    <div className="dashboard">
      <h2>Welcome back, {user?.name}! 👋</h2>
      <p>{user?.role === 'doctor' ? 'Manage your patient appointments' : 'Your health appointments'}</p>

      <div className="stats-row">
        <div className="stat-card">
          <div className="num">{counts.total}</div>
          <div className="label">Total</div>
        </div>
        <div className="stat-card">
          <div className="num">{counts.pending}</div>
          <div className="label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="num">{counts.confirmed}</div>
          <div className="label">Confirmed</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3>Your Appointments</h3>
        {user?.role === 'patient' && (
          <Link to="/book" className="btn btn-primary btn-sm" style={{ width: 'auto', textDecoration: 'none' }}>
            + Book New
          </Link>
        )}
      </div>

      {loading ? <p>Loading...</p> : (
        <div className="appointments-list">
          {appointments.length === 0 ? (
            <div className="empty">
              <span>📅</span>
              <p>No appointments yet</p>
              {user?.role === 'patient' && <Link to="/book">Book your first appointment →</Link>}
            </div>
          ) : appointments.map(appt => (
            <div key={appt._id} className="appt-card">
              <div className="appt-info">
                <h4>
                  {user?.role === 'doctor'
                    ? `Patient: ${appt.patient?.name}`
                    : `Dr. ${appt.doctor?.name} — ${appt.doctor?.specialization}`}
                </h4>
                <p>📅 {appt.date} at {appt.time} &nbsp;|&nbsp; 📝 {appt.reason}</p>
              </div>
              <div className="appt-actions">
                <span className={`badge badge-${appt.status}`}>{appt.status}</span>
                {user?.role === 'doctor' && appt.status === 'pending' && (
                  <button className="btn btn-success btn-sm" onClick={() => updateStatus(appt._id, 'confirmed')}>
                    Confirm
                  </button>
                )}
                {appt.status !== 'cancelled' && (
                  <button className="btn btn-danger btn-sm" onClick={() => deleteAppt(appt._id)}>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
