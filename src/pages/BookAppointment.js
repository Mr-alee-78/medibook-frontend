import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const TIMES = ['09:00 AM','10:00 AM','11:00 AM','12:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM'];

export default function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: '', date: '', time: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/doctors').then(({ data }) => setDoctors(data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.doctorId) return setError('Please select a doctor');
    setLoading(true); setError('');
    try {
      await API.post('/appointments', form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    }
    setLoading(false);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="book-page">
      <h2>Book Appointment 📅</h2>
      <p>Select a doctor and your preferred time</p>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Doctor</label>
            {doctors.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: 14 }}>No doctors registered yet. Ask a doctor to register.</p>
            ) : (
              <div className="doctor-grid">
                {doctors.map(doc => (
                  <div
                    key={doc._id}
                    className={`doctor-option ${form.doctorId === doc._id ? 'selected' : ''}`}
                    onClick={() => setForm({...form, doctorId: doc._id})}
                  >
                    <h4>Dr. {doc.name}</h4>
                    <p>{doc.specialization || 'General'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Date</label>
            <input type="date" min={today} value={form.date}
              onChange={e => setForm({...form, date: e.target.value})} required />
          </div>

          <div className="form-group">
            <label>Time</label>
            <select value={form.time} onChange={e => setForm({...form, time: e.target.value})} required>
              <option value="">Select time...</option>
              {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Reason for Visit</label>
            <input placeholder="e.g. Regular checkup, fever, back pain..."
              value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} required />
          </div>

          {error && <p className="error">{error}</p>}

          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Booking...' : 'Confirm Appointment'}
          </button>
        </form>
      </div>
    </div>
  );
}
