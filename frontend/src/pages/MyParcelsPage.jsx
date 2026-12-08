import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const API = import.meta.env.VITE_API_URL;
const STATUSES = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) throw new Error('Request failed');
        const data = await res.json();
        setParcels(data.data);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false); // runs on success AND failure
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // onCancel receives trackingId; the API needs the Mongo _id, so look it up
  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;
    try {
      const res = await fetch(`${API}/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) { logout(); navigate('/'); return; }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      // update just this parcel from the response, no re-fetch
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? data.data : p)));
    } catch (err) {
      setError(err.message);
    }
  };

  // derived at render time; full array stays in state
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  if (loading) return <div className="container"><p>Loading your parcels…</p></div>;

  return (
    <div className="container">
      <h1>My parcels</h1>
      <div className="toolbar">
        <label htmlFor="status" style={{ margin: 0 }}>Status</label>
        <select id="status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {!error && visible.length === 0 && <p className="muted">No parcels to show.</p>}
      {visible.map((p) => (
        <ParcelCard
          key={p._id}
          trackingId={p.trackingId}
          destinationCity={p.destinationCity}
          weightKg={p.weightKg}
          serviceType={p.serviceType}
          status={p.status}
          charge={p.charge}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}
