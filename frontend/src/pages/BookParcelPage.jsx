import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../api';
import { useAuth } from '../context/AuthContext';

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (data.hubs.length > 0) {
            setOriginHubId(data.hubs[0]._id);
          }
        }
      } catch {
        // Hub load errors surface cleanly on submission if unavailable
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derived directly during render from controlled state values (never stored in separate state)
  const parsedWeight = parseFloat(weightKg);
  const validWeight = Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0;
  const baseFare = validWeight > 0 ? 50 + 20 * validWeight : 0;
  const estimatedCharge =
    validWeight > 0
      ? Math.round(baseFare * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to book parcel');
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1 className="page-title">Book a Parcel</h1>
        <p className="page-subtitle">
          Select a dispatch hub, enter shipment details, and confirm your booking.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {bookedTrackingId && (
          <div className="alert alert-success">
            Parcel booked successfully! Tracking ID:{' '}
            <strong className="tracking-id">{bookedTrackingId}</strong>{' '}
            <Link to="/my-parcels" style={{ fontWeight: 600, marginLeft: '0.4rem' }}>
              View in My Parcels →
            </Link>
          </div>
        )}

        <div className="split-layout">
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="originHub">Origin Hub</label>
              <select
                id="originHub"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select origin hub
                </option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city}){hub.isOperational ? '' : ' [Inactive]'}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                required
                placeholder="Mumbai"
              />
            </div>

            <div className="form-group">
              <label htmlFor="weightKg">Weight (kg) — 0.1 to 30 kg</label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard (1.0×)</option>
                <option value="express">Express Priority (1.5×)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Confirming Booking...' : 'Confirm & Book Parcel'}
            </button>
          </form>

          <aside className="summary-panel">
            <h2 className="summary-title">Fare Breakdown</h2>
            <div className="summary-row">
              <span>Base fee</span>
              <span>₹50</span>
            </div>
            <div className="summary-row">
              <span>Weight charge (₹20 × {validWeight || 0} kg)</span>
              <span>₹{Math.round(20 * validWeight)}</span>
            </div>
            <div className="summary-row">
              <span>Service multiplier</span>
              <span>{serviceType === 'express' ? '1.5× (Express)' : '1.0× (Standard)'}</span>
            </div>

            <div className="estimate-box">
              <span>Estimated charge:</span>
              <span>₹{estimatedCharge}</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default BookParcelPage;
