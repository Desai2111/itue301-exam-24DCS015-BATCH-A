const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c', border: '1px solid #fed7aa' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce', border: '1px solid #e9d5ff' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563', border: '1px solid #e5e7eb' },
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const pillStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <div className="parcel-card">
      <div>
        <div className="parcel-header">
          <span className="tracking-id">{trackingId}</span>
          <span className="badge" style={pillStyle}>
            {status}
          </span>
        </div>

        <div className="parcel-details" style={{ marginTop: '0.85rem' }}>
          <div className="detail-item">
            <span className="detail-label">Destination</span>
            <span className="detail-value">{destinationCity}</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Weight</span>
            <span className="detail-value">{weightKg} kg</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Service</span>
            <span className="detail-value">
              <span style={{ textTransform: 'capitalize' }}>{serviceType}</span>
              {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Charge</span>
            <span className="detail-value detail-charge">₹{charge}</span>
          </div>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-footer">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default ParcelCard;
