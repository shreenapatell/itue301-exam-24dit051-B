// Presentational component: receives data + callback, never calls the API.
const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  return (
    <div className="card parcel">
      <div>
        <strong>{trackingId}</strong>
        {serviceType === 'express' && <span className="tag">EXPRESS</span>}
        <div className="meta">
          <span className="muted">Destination</span><span>{destinationCity}</span>
          <span className="muted">Weight</span><span>{weightKg} kg</span>
          <span className="muted">Service</span><span>{serviceType}</span>
          <span className="muted">Charge</span><span>₹{charge}</span>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <span className="pill" style={{ background: STATUS_COLORS[status] || '#6b7280' }}>
          {status}
        </span>
        {status === 'booked' && (
          <div style={{ marginTop: 12 }}>
            <button className="danger" onClick={() => onCancel(trackingId)}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
}
