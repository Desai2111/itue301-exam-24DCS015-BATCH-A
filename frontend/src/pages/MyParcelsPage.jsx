import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Request failed');
        }

        const data = await res.json();
        if (active) {
          setParcels(Array.isArray(data.parcels) ? data.parcels : []);
        }
      } catch {
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setActionError('');
    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${targetParcel._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not cancel parcel');
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
    } catch (err) {
      setActionError(err.message);
    }
  };

  // Derive filtered list and summary counts at render time without making extra API calls
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const activeCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const cancelledCount = parcels.filter((p) => p.status === 'cancelled').length;

  return (
    <div className="container">
      <div className="card">
        <div className="toolbar">
          <div>
            <h1 className="page-title">My Parcels</h1>
            <p className="page-subtitle" style={{ marginBottom: 0 }}>
              Track active shipments, filter by status, or cancel booked parcels.
            </p>
          </div>

          <div className="form-group" style={{ minWidth: '210px' }}>
            <label htmlFor="statusFilter">Filter by Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!loading && !error && (
          <div className="stats-grid">
            <div className="stat-tile">
              <div className="stat-label">Total Shipments</div>
              <div className="stat-value">{parcels.length}</div>
            </div>
            <div className="stat-tile">
              <div className="stat-label">Active</div>
              <div className="stat-value">{activeCount}</div>
            </div>
            <div className="stat-tile">
              <div className="stat-label">Delivered</div>
              <div className="stat-value">{deliveredCount}</div>
            </div>
            <div className="stat-tile">
              <div className="stat-label">Cancelled</div>
              <div className="stat-value">{cancelledCount}</div>
            </div>
          </div>
        )}

        {actionError && <div className="alert alert-error">{actionError}</div>}

        {loading && (
          <div className="loading-box">
            <span className="spinner" aria-hidden="true" />
            <span>Loading your parcels...</span>
          </div>
        )}

        {!loading && error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && filteredParcels.length === 0 && (
          <div className="empty-state">
            <p style={{ margin: '0 0 0.75rem', fontWeight: 600 }}>
              No parcels found for "{statusFilter}".
            </p>
            <Link to="/book" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Book a New Parcel
            </Link>
          </div>
        )}

        {!loading && !error && filteredParcels.length > 0 && (
          <div className="parcel-grid">
            {filteredParcels.map((parcel) => (
              <ParcelCard
                key={parcel._id || parcel.trackingId}
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyParcelsPage;
