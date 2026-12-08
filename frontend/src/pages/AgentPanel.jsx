import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { API_URL } from '../api';
import { useAuth } from '../context/AuthContext';

function AgentPanel() {
  const { role, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const res = await fetch(`${API_URL}/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Status update failed');
      }

      setMessage(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
      setParcelId('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1 className="page-title">Agent Panel — Parcel Status Updates</h1>
        <p className="page-subtitle">
          Lazy-loaded delivery agent workspace. Status updates enforce strict forward-only transitions:
        </p>

        <div className="flow-pills">
          <span className="flow-pill">booked</span>
          <span className="flow-arrow">→</span>
          <span className="flow-pill">in-transit</span>
          <span className="flow-arrow">→</span>
          <span className="flow-pill">out-for-delivery</span>
          <span className="flow-arrow">→</span>
          <span className="flow-pill">delivered</span>
        </div>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form className="form-grid" style={{ maxWidth: '460px' }} onSubmit={handleStatusUpdate}>
          <div className="form-group">
            <label htmlFor="parcelId">Parcel MongoDB ID</label>
            <input
              id="parcelId"
              type="text"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              placeholder="Paste parcel _id to advance status"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="nextStatus">Next Status</label>
            <select
              id="nextStatus"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary">
            Update Parcel Status
          </button>
        </form>
      </div>
    </div>
  );
}

export default AgentPanel;
