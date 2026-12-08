import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const API = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API}/hubs`)
      .then((r) => r.json())
      .then((d) => setHubs(d.data || []))
      .catch(() => setError('Could not load hubs.'));
  }, []);

  // Derived during render, NOT stored in state
  const w = parseFloat(weightKg);
  let estimate = 0;
  if (!Number.isNaN(w) && w > 0) {
    estimate = 50 + 20 * w;
    if (serviceType === 'express') estimate *= 1.5;
    estimate = Math.round(estimate);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/parcels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: w, serviceType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.errors ? data.errors.join(', ') : data.message);
      setTrackingId(data.data.trackingId);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <h1>Book a parcel</h1>
      <form className="card" onSubmit={handleSubmit}>
        <label htmlFor="hub">Origin hub</label>
        <select id="hub" value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
          <option value="">Select a hub</option>
          {hubs.map((h) => (
            <option key={h._id} value={h._id}>
              {h.name} ({h.city}){h.isOperational ? '' : ' - not operational'}
            </option>
          ))}
        </select>

        <label htmlFor="city">Destination city</label>
        <input id="city" value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />

        <label htmlFor="weight">Weight (kg)</label>
        <input id="weight" type="number" step="0.1" min="0.1" max="30" value={weightKg}
               onChange={(e) => setWeightKg(e.target.value)} required />

        <label htmlFor="service">Service type</label>
        <select id="service" value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>

        <p className="estimate">Estimated charge: ₹{estimate}</p>

        {error && <p className="error">{error}</p>}
        {trackingId && <p className="success">Parcel booked. Tracking ID: {trackingId}</p>}
        <button type="submit" disabled={submitting}>{submitting ? 'Booking…' : 'Book parcel'}</button>
      </form>
    </div>
  );
}
