import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav>
      <strong>SwiftParcel</strong>
      {!token && <Link to="/">Login</Link>}
      {token && <Link to="/book">Book parcel</Link>}
      {token && <Link to="/my-parcels">My parcels</Link>}
      {token && role === 'agent' && <Link to="/agent">Agent panel</Link>}
      <span className="spacer" />
      {token && <span>{customer?.name}</span>}
      {token && <button className="link" onClick={handleLogout}>Log out</button>}
    </nav>
  );
}
